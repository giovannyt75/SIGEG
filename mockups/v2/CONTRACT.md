# ATHLOS mockup v2 — contrato entre módulos

Archivos (todo en esta carpeta):
- `index.html` — núcleo (lo escribe la sesión principal): CSS, login, shell, datos base, deportistas, ficha integral, niveles, sesiones, pruebas, gamificación, padres, admin (facturación, tienda, etc.). Define `window.AX` en un `<script>` inline, luego carga `<script src="forms.js">` y `<script src="tour.js">`, y al final llama `AX.boot()`.
- `forms.js` — módulo Bienestar/Formatos/Permisos (agente "forms").
- `tour.js` — módulo Torneos (agente "tour").

Reglas generales para los módulos:
- Envolver todo en `(function(){ ... })();`. No usar librerías externas. Español. Sin emojis como iconos (usar `AX.ic(name)`).
- Todo texto de datos va escapado con `AX.esc()` antes de entrar en HTML.
- No usar `alert/confirm/prompt`. Confirmaciones con `AX.openModal`.
- Mutaciones: modificar `AX.S` y luego `AX.save(); AX.render();` (o `AX.form` lo hace solo al cerrar). Registrar en auditoría con `AX.log('texto')`.
- Debe verse bien a 390 px de ancho (celular) y en escritorio. Tablas dentro de `<div class="scroll">`. Para tablas en celular usar `class="t stack"` con `data-l="Etiqueta"` en cada `<td>`.
- Tema negro fijo (ver clases). No definir estilos globales; si necesitas CSS extra, inyecta UNA etiqueta `<style>` desde el módulo con selectores prefijados (`.fm-...` o `.tr-...`), usando las variables CSS del núcleo.

## API del núcleo (`window.AX`)
Estado y utilidades:
- `AX.S` — estado persistido (objeto). Los módulos agregan sus propias claves mediante `AX.seedHooks.push(S=>{...})` (se ejecuta al crear la semilla; también se ejecuta si la clave del módulo no existe en un estado cargado de localStorage: el núcleo llama cada hook con `S` y el hook debe ser idempotente: `if(!S.tours){...}`).
- `AX.save()`, `AX.render(scrollTop?)`, `AX.go(view)` (cambia de vista y renderiza).
- `AX.ui` — estado de interfaz no persistido (objeto libre; usa claves prefijadas `fm_*` o `t_*`).
- `AX.esc(s)`, `AX.uid(prefix)`, `AX.today()` (YYYY-MM-DD local), `AX.addDays(d,n)`, `AX.now()` (HH:MM), `AX.fDate(d)` (texto corto), `AX.age(birth)`, `AX.catOf(birth)` → 'U8'|'U10'|'U12'|'U14'|'U16'|'U18', `AX.sum(arr)`, `AX.rng(seed)` → función que devuelve 0..1 determinista.
- `AX.user()` → usuario actual `{email,name,role,title,...}`; `AX.role()` → clave de rol efectiva actual; `AX.isSuper()` → true si el usuario es superadmin (acceso total de pruebas).
- `AX.ath(id)` → deportista; `AX.S.athletes` lista. Campos: `{id,name,birth,sede,pid,pos,num,level:'N1'..'N5',xp,...}`. `AX.par(pid)` → acudiente `{id,name,tel}`.
- `AX.log(texto)` auditoría; `AX.alertTo(destino, texto)` destino = id de acudiente ('P1'...) o 'staff'; `AX.toast(texto)`.
- `AX.openModal(titulo, htmlCuerpo, htmlPie?)`, `AX.closeModal()`.
- `AX.form({title, intro?, fields:[{id,label,type:'text|number|date|time|select|textarea|check|html',options,value,req,half,min,max,step,ph,html}], submit?, ok?, onSubmit(v)→ string de error | void | Promise, after?()})` — formulario modal; al cerrar guarda y renderiza.
- `AX.head(titulo, subtituloHTML?, accionesHTML?)` → encabezado de vista.
- `AX.kpi(label, valorHTML, subHTML?, color?)` color ∈ 'o' (naranja) | 'l' (lima) | 'b' (azul) | undefined.
- `AX.badge(texto, tipo?)` tipo ∈ ok|warn|bad|pri|blue|lime.
- `AX.av(id,nombre,tam?)` avatar circular; tam ∈ undefined|'lg'|'xl'.
- `AX.ic(nombre)` → SVG inline 18px currentColor. Nombres: home, users, user, check, qr, heart, calendar, money, cart, briefcase, star, trophy, chat, megaphone, shield, gear, flame, bolt, lock, mic, send, plus, chart, whistle, map, target, medal, bell, logout, clipboard, ball, clock, eye, x, play, wifi, wifioff.
- `AX.V` — vistas: `AX.V[nombre] = () => html`; opcional `AX.V['_'+nombre] = () => {...}` se ejecuta tras insertar el HTML (para enlazar eventos de inputs).
- `AX.A` — acciones por clic: cualquier elemento con `data-act="nombre" data-id="valor"` llama `AX.A[nombre](valor, elemento)`. Prefija tus acciones: `fm_` o `t_`.
- `AX.NAV` — registro de entradas de menú: `AX.NAV.push({view, label, icon, group, roles:[...]})`. `roles` = claves de rol que lo ven (el superadmin ve todo). `group` ∈ 'Deportivo'|'Bienestar'|'Administrativo'|'Torneos'|'Plataforma'.

Roles (claves): `super` (Superadministrador de pruebas), `dir` (Directivo), `coord` (Coordinador deportivo), `coach` (Entrenador), `psy` (Psicóloga), `nut` (Nutricionista), `fis` (Fisioterapeuta), `pf` (Preparador físico), `adm` (Tesorería), `parent` (Acudiente), `athlete` (Deportista), `org` (Organizador de torneos), `ref` (Árbitro), `scorer` (Planillero/estadístico), `partner`.
Usuarios demo (email → rol): super@athlos.demo, direccion@halcones.demo, coordinacion@halcones.demo, coach@halcones.demo, psicologia@halcones.demo, nutricion@halcones.demo, fisio@halcones.demo, prepfisica@halcones.demo, tesoreria@halcones.demo, familia@halcones.demo (P1, hijos D1 y D2), samuel@halcones.demo (D1), torneos@jueces.demo, partner@andina.demo. Contraseña `Demo2026!`.

## Clases CSS disponibles (tema negro deportivo)
Variables: `--bg #0A0A0C`, `--s1 #141418` (superficie), `--s2 #1E1E24` (tarjeta elevada), `--line #2A2A33`, `--ink #F5F5F7`, `--mut #A0A0AB`, `--o #FF6B1A` (naranja acción), `--l #C6FF3D` (lima logro), `--b #2F80FF` (azul datos), `--r #FF3B5C` (error), `--grad` (degradado naranja→rosa). Fuentes: `--fd` Bebas Neue (titulares/números), `--fm` JetBrains Mono (marcadores/estadísticas).
- Botones: `.btn` + `.pri` (naranja) | `.lime` | `.blue` | `.ghost` | `.danger` | `.sm` | `.lg`. `.iconbtn` botón cuadrado de ícono.
- Tarjetas: `.card` (+ franja superior de color: `.c-o` `.c-l` `.c-b` `.c-r`), `.card.flat` sin borde. `.hero` bloque destacado con textura de cancha y brillo naranja.
- Rejillas: `.g2`, `.g3`, `.g21` (2/1), `.g12` (1/2); se apilan en celular. `.kpis` + `.kpi`.
- Listas: `.list` > `.li` (fila con espacio entre). Tablas `.t`, `.stack`, envoltorio `.scroll`.
- Texto: `.mut`, `.note`, `.big` (número grande Bebas), `.mono`, `.num` (tabular, sin salto).
- `.badge` (+ ok|warn|bad|pri|blue|lime), `.chip` (seleccionable; `.chip.on`).
- `.tabs` > `button` (`.on`), `.seg` > `button` (`.on`) control segmentado.
- `.track > i` barra de progreso (style width%), `.track.xp > i` usa el degradado.
- `.locked` caja de dato reservado (candado). `.sens` etiqueta pequeña "Sensible".
- `.sim` aviso amarillo de simulación. `.empty` estado vacío.
- Chat: `.chat` contenedor con scroll; `.msg.ai` / `.msg.me` burbujas; `.chatbar` barra de entrada.
- `.score` marcador grande (usa `--fm`). `.court` fondo de líneas de cancha (para encabezados).
- Formularios: `.f` (label con input/select/textarea dentro), `.chk` (checkbox + texto), `.fr` (fila de 2 campos).
