// Evita que se abra una ventana de consola en Windows en la versión de release.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    terrario_lib::run();
}
