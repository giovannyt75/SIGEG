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
import json
CLUB = {
    'name': 'Arena B-PRO', 'city': '', 'sedes': [{'n': 'Arena B-PRO', 'canchas': 2}],
    'billing': {'mensual': True, 'anual': True, 'descAnual': 0, 'diaPago': 10}, 'setupDone': True,
    'groups': [
        {'k': 'g20', 'n': '2020 y menores', 'from': 2020, 'to': 2022, 'rama': 'X', 'track': '', 'comp': False},
        {'k': 'g18', 'n': '2018-2019', 'from': 2018, 'to': 2019, 'rama': 'X', 'track': '', 'comp': True},
        {'k': 'g16f', 'n': '2016-2017 femenil', 'from': 2016, 'to': 2017, 'rama': 'F', 'track': '', 'comp': True},
        {'k': 'g16v-i', 'n': '2016-2017 varonil iniciales', 'from': 2016, 'to': 2017, 'rama': 'M', 'track': 'ini', 'comp': True},
        {'k': 'g16v-c', 'n': '2016-2017 varonil competitivos', 'from': 2016, 'to': 2017, 'rama': 'M', 'track': 'comp', 'comp': True},
        {'k': 'g15f', 'n': '2015 femenil', 'from': 2015, 'to': 2015, 'rama': 'F', 'track': '', 'comp': True},
        {'k': 'g15v-i', 'n': '2015 varonil iniciales', 'from': 2015, 'to': 2015, 'rama': 'M', 'track': 'ini', 'comp': True},
        {'k': 'g15v-c', 'n': '2015 varonil competitivos', 'from': 2015, 'to': 2015, 'rama': 'M', 'track': 'comp', 'comp': True},
        {'k': 'g13f', 'n': '2012-2014 femenil', 'from': 2012, 'to': 2014, 'rama': 'F', 'track': '', 'comp': True},
        {'k': 'g13v-i', 'n': '2013-2014 varonil iniciales', 'from': 2013, 'to': 2014, 'rama': 'M', 'track': 'ini', 'comp': True},
        {'k': 'g13v-c', 'n': '2013-2014 varonil competitivos', 'from': 2013, 'to': 2014, 'rama': 'M', 'track': 'comp', 'comp': True},
        {'k': 'g12v-i', 'n': '2012 y mayores varonil iniciales', 'from': 2008, 'to': 2012, 'rama': 'M', 'track': 'ini', 'comp': True},
        {'k': 'g12v-c', 'n': '2012 y mayores varonil competitivos', 'from': 2008, 'to': 2012, 'rama': 'M', 'track': 'comp', 'comp': True},
    ],
    # la semilla genérica usa categorías U8-U18: así se llevan a los grupos de B-PRO
    'remap': {'U8': ['g20', 'g18'], 'U10': ['g16v-i', 'g16v-c', 'g16f'], 'U12': ['g15v-c', 'g15v-i', 'g15f'],
              'U14': ['g13v-c', 'g13v-i', 'g13f'], 'U16': ['g12v-c', 'g12v-i'], 'U18': ['g12v-c']},
    'plans': [['D7', 'anual', '01'], ['D12', 'anual', '08']],
}
logo = 'data:image/svg+xml;base64,' + base64.b64encode(LOGO.read_bytes()).decode()
s = names((SRC / 'index.html').read_text())
s = rep(s, "country:'CO'", "country:'MX'")
s = rep(s, "city:'Guadalajara'", "city:'México'")
s = rep(s, "Colegio de Jueces del Valle", "Colegio de Jueces Regional")
s = rep(s, "athlos-demo-v5", "athlos-bpro-v1")
s = rep(s, "<title>", "<title>Arena B-PRO · ")
s = rep(s, '<div class="clubmark big"></div><div class="logo"><i></i>ATHLOS</div>', '<div class="clubmark big"></div><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><div class="logo"><i></i>ATHLOS</div><span style="font-size:12.5px;color:var(--mut)">Propuesta para Arena B-PRO · demostración</span></div>')
s = rep(s, '<script src="club.js"></script>', f'<script>AX.CLUB_SEED={json.dumps(CLUB, ensure_ascii=False)};</script>\n<script src="club.js"></script>')
# en B-PRO las femeniles van de 2012 a 2018: dos jugadoras de la semilla se ajustan a esos años
s = rep(s, "'D10','Sofía Mejía','2011-12-01'", "'D10','Sofía Mejía','2012-12-01'")
s = rep(s, "'D12','Antonella Ruiz','2010-10-10'", "'D12','Antonella Ruiz','2012-10-10'")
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
for f in ['brand.js', 'club.js', 'help.js']:
    shutil.copy(SRC / f, H / f)
for old in ['logo-bpro.svg']:
    (H / old).unlink(missing_ok=True)
print('ok')
