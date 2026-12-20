/// Punto de entrada del backend de Terrario.
/// En la Fase 0 solo arranca la ventana de Tauri; los comandos de
/// sistema de archivos llegarán en fases posteriores.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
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
