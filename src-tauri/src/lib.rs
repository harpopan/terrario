mod comandos;

/// Punto de entrada del backend de Terrario.
/// Registra los plugins de Tauri y los comandos de sistema de archivos.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            comandos::boveda::abrir_dialogo_de_carpeta,
            comandos::boveda::leer_arbol_de_boveda,
            comandos::boveda::crear_nota,
            comandos::boveda::renombrar_elemento,
            comandos::boveda::borrar_elemento,
            comandos::boveda::leer_archivo_de_texto,
            comandos::boveda::escribir_archivo_de_texto,
            comandos::boveda::leer_imagen_de_boveda,
            comandos::boveda::leer_pdf_de_boveda,
            comandos::boveda::leer_hoja_de_calculo_de_boveda
        ])
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error al arrancar la aplicación Tauri");
}
