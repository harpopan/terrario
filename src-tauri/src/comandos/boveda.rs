use base64::{engine::general_purpose::STANDARD, Engine as _};
use serde::Serialize;
use std::fs;
use std::path::{Component, Path, PathBuf};
use tauri_plugin_dialog::DialogExt;

/// Límite de tamaño para mostrar archivos de texto (5 MB).
const TAMANO_MAXIMO_TEXTO: u64 = 5 * 1024 * 1024;
/// Límite de tamaño para mostrar imágenes (25 MB).
const TAMANO_MAXIMO_IMAGEN: u64 = 25 * 1024 * 1024;
/// Límite de tamaño para mostrar archivos PDF (50 MB).
const TAMANO_MAXIMO_PDF: u64 = 50 * 1024 * 1024;
/// Límite de tamaño para mostrar hojas de cálculo (25 MB).
const TAMANO_MAXIMO_HOJA_CALCULO: u64 = 25 * 1024 * 1024;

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

/// Lee el contenido de un archivo de texto, Markdown, HTML o CSV de la bóveda.
#[tauri::command]
pub fn leer_archivo_de_texto(ruta_boveda: String, ruta_relativa: String) -> Result<String, String> {
    let extension = extension_de(&ruta_relativa)?;
    if !matches!(extension.as_str(), "md" | "markdown" | "txt" | "html" | "htm" | "csv") {
        return Err("Este archivo no es de un formato de texto compatible".to_string());
    }
    let ruta = resolver_ruta_en_boveda(&ruta_boveda, &ruta_relativa)?;
    let metadatos = fs::metadata(&ruta).map_err(|_| "El archivo ya no existe".to_string())?;
    if !metadatos.is_file() {
        return Err("El elemento indicado no es un archivo".to_string());
    }
    if metadatos.len() > TAMANO_MAXIMO_TEXTO {
        return Err("El archivo es demasiado grande para mostrarlo".to_string());
    }
    let bytes = fs::read(&ruta).map_err(|error| format!("No se pudo leer el archivo: {error}"))?;
    Ok(String::from_utf8_lossy(&bytes).into_owned())
}

/// Guarda contenido en una nota Markdown existente de la bóveda.
/// Escribir vacío es válido: la nota queda vacía.
#[tauri::command]
pub fn escribir_archivo_de_texto(
    ruta_boveda: String,
    ruta_relativa: String,
    contenido: String,
) -> Result<(), String> {
    let extension = extension_de(&ruta_relativa)?;
    if !matches!(extension.as_str(), "md" | "markdown") {
        return Err("Solo se pueden editar archivos Markdown".to_string());
    }
    let ruta = resolver_ruta_en_boveda(&ruta_boveda, &ruta_relativa)?;
    if !ruta.is_file() {
        return Err("El archivo ya no existe".to_string());
    }
    fs::write(&ruta, contenido.as_bytes())
        .map_err(|error| format!("No se pudo guardar la nota: {error}"))
}

/// Lee una imagen de la bóveda y la devuelve como data URL en base64.
/// Así el frontend no necesita permisos de acceso al sistema de archivos.
#[tauri::command]
pub fn leer_imagen_de_boveda(ruta_boveda: String, ruta_relativa: String) -> Result<String, String> {
    let extension = extension_de(&ruta_relativa)?;
    let tipo = match extension.as_str() {
        "jpg" | "jpeg" => "image/jpeg",
        "png" => "image/png",
        "gif" => "image/gif",
        "webp" => "image/webp",
        "bmp" => "image/bmp",
        "svg" => "image/svg+xml",
        "avif" => "image/avif",
        _ => return Err("Este archivo no es una imagen compatible".to_string()),
    };
    let ruta = resolver_ruta_en_boveda(&ruta_boveda, &ruta_relativa)?;
    let metadatos = fs::metadata(&ruta).map_err(|_| "El archivo ya no existe".to_string())?;
    if !metadatos.is_file() {
        return Err("El elemento indicado no es un archivo".to_string());
    }
    if metadatos.len() > TAMANO_MAXIMO_IMAGEN {
        return Err("La imagen es demasiado grande para mostrarla".to_string());
    }
    let bytes = fs::read(&ruta).map_err(|error| format!("No se pudo leer la imagen: {error}"))?;
    Ok(format!("data:{tipo};base64,{}", STANDARD.encode(bytes)))
}

/// Lee un PDF de la bóveda y lo devuelve como data URL en base64.
#[tauri::command]
pub fn leer_pdf_de_boveda(ruta_boveda: String, ruta_relativa: String) -> Result<String, String> {
    let extension = extension_de(&ruta_relativa)?;
    if extension != "pdf" {
        return Err("Este archivo no es un PDF".to_string());
    }
    let ruta = resolver_ruta_en_boveda(&ruta_boveda, &ruta_relativa)?;
    let metadatos = fs::metadata(&ruta).map_err(|_| "El archivo ya no existe".to_string())?;
    if !metadatos.is_file() {
        return Err("El elemento indicado no es un archivo".to_string());
    }
    if metadatos.len() > TAMANO_MAXIMO_PDF {
        return Err("El PDF es demasiado grande para mostrarlo".to_string());
    }
    let bytes = fs::read(&ruta).map_err(|error| format!("No se pudo leer el PDF: {error}"))?;
    Ok(format!("data:application/pdf;base64,{}", STANDARD.encode(bytes)))
}

/// Lee una hoja de cálculo (`.xlsx`/`.xls`) de la bóveda y la devuelve como data URL en base64.
#[tauri::command]
pub fn leer_hoja_de_calculo_de_boveda(
    ruta_boveda: String,
    ruta_relativa: String,
) -> Result<String, String> {
    let extension = extension_de(&ruta_relativa)?;
    if !matches!(extension.as_str(), "xlsx" | "xls") {
        return Err("Este archivo no es una hoja de cálculo compatible".to_string());
    }
    let ruta = resolver_ruta_en_boveda(&ruta_boveda, &ruta_relativa)?;
    let metadatos = fs::metadata(&ruta).map_err(|_| "El archivo ya no existe".to_string())?;
    if !metadatos.is_file() {
        return Err("El elemento indicado no es un archivo".to_string());
    }
    if metadatos.len() > TAMANO_MAXIMO_HOJA_CALCULO {
        return Err("La hoja de cálculo es demasiado grande para mostrarla".to_string());
    }
    let bytes = fs::read(&ruta)
        .map_err(|error| format!("No se pudo leer la hoja de cálculo: {error}"))?;
    Ok(format!(
        "data:application/octet-stream;base64,{}",
        STANDARD.encode(bytes)
    ))
}

/// Devuelve la extensión de una ruta en minúsculas.
fn extension_de(ruta: &str) -> Result<String, String> {
    Path::new(ruta)
        .extension()
        .and_then(|extension| extension.to_str())
        .map(|extension| extension.to_lowercase())
        .ok_or_else(|| "El archivo no tiene extensión".to_string())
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
