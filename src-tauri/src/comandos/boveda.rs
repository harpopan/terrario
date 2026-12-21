use serde::Serialize;
use std::fs;
use std::path::Path;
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
