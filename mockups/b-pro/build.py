"""Genera la demo para Arena B-PRO a partir de ../v2.
La marca NO se pinta aquí: se carga el logo del club en la configuración de "Marca del club"
y la app toma de él los colores institucionales, igual que lo haría cualquier otro club.
Aquí solo se cambian datos del club de la demo (nombre, país) y se agrega la cinta de propuesta.
Uso: python3 build.py   (vuelve a ejecutarlo cada vez que cambie v2)"""
import base64, pathlib, shutil
H = pathlib.Path(__file__).parent; SRC = H.parent / 'v2'
LOGO = H.parent.parent / 'marca' / 'b-pro' / 'logo-bpro.svg'
def rep(s, a, b):
    if a not in s: raise SystemExit(f'No encontrado: {a[:60]}')
    return s.replace(a, b)
def names(s):
    for a, b in [('Club Halcones Básquet', 'Arena B-PRO'), ('Coliseo Halcones', 'Arena B-PRO'), ('Club Halcones', 'Arena B-PRO'),
                 ('Copa Halcones', 'Copa B-PRO'), ('Halcones', 'B-PRO')]:
        s = s.replace(a, b)
    return s
logo = 'data:image/svg+xml;base64,' + base64.b64encode(LOGO.read_bytes()).decode()
s = names((SRC / 'index.html').read_text())
s = rep(s, "country:'CO'", "country:'MX'")
s = rep(s, "city:'Guadalajara'", "city:'México'")
s = rep(s, "Cali, Colombia", "México")
s = rep(s, "Colegio de Jueces del Valle", "Colegio de Jueces Regional")
s = rep(s, "athlos-demo-v5", "athlos-bpro-v1")
s = rep(s, "<title>", "<title>Arena B-PRO · ")
s = rep(s, '<div class="clubmark big"></div><div class="logo"><i></i>ATHLOS</div>', '<div class="clubmark big"></div><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><div class="logo"><i></i>ATHLOS</div><span style="font-size:12.5px;color:var(--mut)">Propuesta para Arena B-PRO · demostración</span></div>')
s = rep(s, '<script src="brand.js"></script>',
        f'<script>AX.BRAND_SEED={{logo:"{logo}",auto:true}};</script>\n<script src="brand.js"></script>')
(H / 'index.html').write_text(s)
t = names((SRC / 'tour.js').read_text())
t = rep(t, 'Coliseo El Pueblo · Cali', 'Gimnasio Municipal')
t = t.replace('Jueces del Valle', 'Jueces Regional')
for c in ['Cali', 'Palmira', 'Tuluá', 'Jamundí', 'Buenaventura', 'Yumbo', 'Buga']:
    t = t.replace(' ' + c, '')
(H / 'tour.js').write_text(t)
for f in ['forms.js', 'groups.js']:
    (H / f).write_text(names((SRC / f).read_text()).replace('Cali', 'México'))
shutil.copy(SRC / 'brand.js', H / 'brand.js')
for old in ['logo-bpro.svg']:
    (H / old).unlink(missing_ok=True)
print('ok')
