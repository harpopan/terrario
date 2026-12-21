use serde::Serialize;
use std::fs;
use std::path::{Component, Path, PathBuf};
use tauri_plugin_dialog::DialogExt;

/// Nodo del árbol de archivos de una bóveda.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct NodoDeArbol {
    pub nombre: String,
    pub ruta: String,
    pub es_carpeta: bool,
    pub hijos: Vec<NodoDeArbol>,
}

/// Abre el diálogo nativo de selección de carpeta y devuelve la ruta elegida.
/// Devuelve `None` si la persona usuaria cancela el diálogo.
#[tauri::command]
pub async fn abrir_dialogo_de_carpeta(app: tauri::AppHandle) -> Result<Option<String>, String> {
    let carpeta = app.dialog().file().blocking_pick_folder();
    match carpeta {
        Some(ruta) => {
            let ruta_real = ruta
                .into_path()
                .map_err(|error| format!("No se pudo leer la ruta elegida: {error}"))?;
            Ok(Some(ruta_real.to_string_lossy().into_owned()))
        }
        None => Ok(None),
    }
}

/// Lee de forma recursiva el árbol de una bóveda.
/// Omite los elementos ocultos (los que empiezan por `.`, como `.obsidian` o `.git`).
#[tauri::command]
pub fn leer_arbol_de_boveda(ruta_boveda: String) -> Result<Vec<NodoDeArbol>, String> {
    let raiz = Path::new(&ruta_boveda);
    if !raiz.is_dir() {
        return Err("La ruta seleccionada no es una carpeta válida".to_string());
    }
    leer_carpeta(raiz, raiz).map_err(|error| format!("No se pudo leer la bóveda: {error}"))
}

/// Crea una nota Markdown vacía dentro de la bóveda y devuelve su ruta relativa.
/// `ruta_carpeta` es relativa a la bóveda; `None` o vacío significa la raíz.
#[tauri::command]
pub fn crear_nota(
    ruta_boveda: String,
    ruta_carpeta: Option<String>,
    nombre: String,
) -> Result<String, String> {
    let nombre_limpio = validar_nombre(&nombre)?;
    let nombre_archivo = if nombre_limpio.to_lowercase().ends_with(".md") {
        nombre_limpio
    } else {
        format!("{nombre_limpio}.md")
    };

    let carpeta = resolver_ruta_en_boveda(&ruta_boveda, ruta_carpeta.as_deref().unwrap_or(""))?;
    if !carpeta.is_dir() {
        return Err("La carpeta de destino no existe".to_string());
    }

    let destino = carpeta.join(&nombre_archivo);
    fs::File::create_new(&destino).map_err(|error| {
        if error.kind() == std::io::ErrorKind::AlreadyExists {
            format!("Ya existe un archivo llamado «{nombre_archivo}»")
        } else {
            format!("No se pudo crear la nota: {error}")
        }
    })?;

    Ok(ruta_relativa_a_boveda(&ruta_boveda, &destino))
}

/// Renombra un archivo o carpeta de la bóveda y devuelve su nueva ruta relativa.
#[tauri::command]
pub fn renombrar_elemento(
    ruta_boveda: String,
    ruta_relativa: String,
    nuevo_nombre: String,
) -> Result<String, String> {
    let nombre_limpio = validar_nombre(&nuevo_nombre)?;
    let origen = resolver_ruta_en_boveda(&ruta_boveda, &ruta_relativa)?;
    if !origen.exists() {
        return Err("El elemento ya no existe".to_string());
    }

    let padre = origen
        .parent()
        .ok_or_else(|| "No se puede renombrar la raíz de la bóveda".to_string())?;
    let destino = padre.join(&nombre_limpio);

    if destino == origen {
        return Ok(ruta_relativa);
    }
    if destino.exists() {
        return Err(format!("Ya existe un elemento llamado «{nombre_limpio}»"));
    }

    fs::rename(&origen, &destino).map_err(|error| format!("No se pudo renombrar: {error}"))?;
    Ok(ruta_relativa_a_boveda(&ruta_boveda, &destino))
}

/// Borra un archivo o una carpeta (con todo su contenido) de la bóveda.
#[tauri::command]
pub fn borrar_elemento(ruta_boveda: String, ruta_relativa: String) -> Result<(), String> {
    if ruta_relativa.trim().is_empty() {
        return Err("No se puede borrar la raíz de la bóveda".to_string());
    }
    let ruta = resolver_ruta_en_boveda(&ruta_boveda, &ruta_relativa)?;
    if !ruta.exists() {
        return Err("El elemento ya no existe".to_string());
    }

    let resultado = if ruta.is_dir() {
        fs::remove_dir_all(&ruta)
    } else {
        fs::remove_file(&ruta)
    };
    resultado.map_err(|error| format!("No se pudo borrar: {error}"))
}

fn leer_carpeta(raiz: &Path, carpeta: &Path) -> std::io::Result<Vec<NodoDeArbol>> {
    let mut nodos = Vec::new();

    for entrada in fs::read_dir(carpeta)? {
        let Ok(entrada) = entrada else {
            // Si una entrada concreta falla, se omite sin romper el resto del árbol.
            continue;
        };
        let nombre = entrada.file_name().to_string_lossy().into_owned();
        if nombre.starts_with('.') {
            continue;
        }
        let ruta = entrada.path();
        // `file_type` no sigue enlaces simbólicos: evita bucles al recorrer carpetas.
        let es_carpeta = entrada.file_type().map(|tipo| tipo.is_dir()).unwrap_or(false);
        let ruta_relativa = ruta
            .strip_prefix(raiz)
            .unwrap_or(&ruta)
            .to_string_lossy()
            .replace('\\', "/");
        let hijos = if es_carpeta {
            leer_carpeta(raiz, &ruta).unwrap_or_default()
        } else {
            Vec::new()
        };
        nodos.push(NodoDeArbol {
            nombre,
            ruta: ruta_relativa,
            es_carpeta,
            hijos,
        });
    }

    // Primero carpetas, luego archivos; dentro de cada grupo, por nombre sin distinguir mayúsculas.
    nodos.sort_by(|a, b| {
        b.es_carpeta
            .cmp(&a.es_carpeta)
            .then_with(|| a.nombre.to_lowercase().cmp(&b.nombre.to_lowercase()))
    });

    Ok(nodos)
}

/// Comprueba que el nombre sea válido en todos los sistemas y lo devuelve sin espacios sobrantes.
fn validar_nombre(nombre: &str) -> Result<String, String> {
    let limpio = nombre.trim();
    if limpio.is_empty() {
        return Err("El nombre no puede estar vacío".to_string());
    }
    if limpio.starts_with('.') {
        return Err("El nombre no puede empezar por punto".to_string());
    }
    if limpio
        .chars()
        .any(|c| c.is_control() || matches!(c, '<' | '>' | ':' | '"' | '/' | '\\' | '|' | '?' | '*'))
    {
        return Err("El nombre contiene caracteres no permitidos".to_string());
    }
    if limpio.ends_with('.') || limpio.ends_with(' ') {
        return Err("El nombre no puede terminar en punto o espacio".to_string());
    }
    Ok(limpio.to_string())
}

/// Une la ruta de la bóveda con una ruta relativa, rechazando rutas que salgan de la bóveda.
fn resolver_ruta_en_boveda(ruta_boveda: &str, ruta_relativa: &str) -> Result<PathBuf, String> {
    let raiz = Path::new(ruta_boveda);
    if !raiz.is_dir() {
        return Err("La bóveda no es una carpeta válida".to_string());
    }
    let relativa = Path::new(ruta_relativa);
    if relativa.is_absolute()
        || relativa
            .components()
            .any(|componente| !matches!(componente, Component::Normal(_) | Component::CurDir))
    {
        return Err("La ruta indicada no es válida".to_string());
    }
    Ok(raiz.join(relativa))
}

fn ruta_relativa_a_boveda(ruta_boveda: &str, ruta: &Path) -> String {
    ruta.strip_prefix(Path::new(ruta_boveda))
        .unwrap_or(ruta)
        .to_string_lossy()
        .replace('\\', "/")
}
