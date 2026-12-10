# ATHLOS

Plataforma SaaS para gestión de clubes deportivos (baloncesto primero, multidisciplina; Colombia y México).

- `mockups/v1/` — primer mockup interactivo (un solo archivo HTML).
- `mockups/v2/` — mockup v2: superadministrador de pruebas, ficha integral con privacidad por rol, formatos con asistente IA, niveles y promoción, torneos de baloncesto con planilla en vivo y camino gamificado del deportista. Abrir `mockups/v2/index.html` en el navegador. `CONTRACT.md` describe la API interna entre módulos.
  - `club.js` — **Configuración del club** (Plataforma → Configuración del club): asistente de configuración inicial en 5 pasos (club, sedes y canchas, grupos de entrenamiento por año de nacimiento, rama, nivel de grupo y si compiten, cobro mensual o anual, marca). La app asigna cada deportista a su grupo con esas reglas.
  - `help.js` — **Ayuda sin capacitación**: buscador "¿Qué quieres hacer?" (tecla /), recorrido de bienvenida la primera vez de cada usuario y lista de primeros pasos por rol que se marca sola.
  - `brand.js` — **Marca del club** (Plataforma → Marca del club): cada club sube su logo (si trae fondo sólido se quita solo) y la app toma de él los colores institucionales, que el club puede ajustar. Solo se personalizan logo y colores; tipografías, distribución y colores de estado no cambian.
- `mockups/b-pro/` — demo para la propuesta a Arena B-PRO, generada desde v2 con `python3 mockups/b-pro/build.py` (club, país México, 1 sede con 2 canchas, sus 13 grupos de entrenamiento, cobro mensual y anual, y logo precargado; los colores salen del logo). Abrir `mockups/b-pro/index.html`.
- `marca/b-pro/` — logo de Arena B-PRO redibujado en vectores y sin fondo: `logo-bpro.svg` / `.png` (fondos oscuros), `logo-bpro-fondo-claro.svg` / `.png`, `logo-bpro-dark.svg` (con fondo negro) y `logo-bpro-blanco.svg` (una tinta).

Cuentas demo: contraseña `Demo2026!` (la cuenta de superadministrador aparece resaltada en el login). Códigos de partido: `ARB-001` (PIN `1234`) y `PLA-001`.
