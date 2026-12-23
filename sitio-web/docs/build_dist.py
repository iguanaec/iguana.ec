"""Arma dist/, lo que se publica en iguana.ec: el sitio v2 más lo que ya tiene el sitio actual.

Uso: python3 docs/build_dist.py CARPETA_DEL_SITIO_ACTUAL  (de ahí salen los íconos y la imagen para redes)
"""
import re
import shutil
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LIVE = Path(sys.argv[1])
DIST = ROOT / 'dist'
BASE = 'https://iguana.ec'
PAGES = {'index.html': '/', 'servicios.html': '/servicios', 'assistant.html': '/assistant', 'nosotros.html': '/nosotros',
         'contacto.html': '/contacto', 'privacidad.html': '/privacidad', 'terminos.html': '/terminos'}

shutil.copytree(ROOT / 'v2', DIST, dirs_exist_ok=True)
(DIST / 'images').mkdir(exist_ok=True)
for name in ('favicon.ico', 'favicon-32.png', 'apple-touch-icon.png', 'og-image.jpg'):
    shutil.copy(LIVE / 'images' / name, DIST / 'images' / name)
shutil.copy(LIVE / 'images' / 'favicon.ico', DIST / 'favicon.ico')

for name, path in PAGES.items():
    html = (DIST / name).read_text()
    html = html.replace('<meta name="robots" content="noindex">\n', '')
    title = re.search(r'<title>(.*?)</title>', html).group(1)
    desc = re.search(r'<meta name="description" content="(.*?)">', html).group(1)
    head = f'''<link rel="canonical" href="{BASE}{path}">
<link rel="icon" href="/images/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/images/favicon-32.png">
<link rel="apple-touch-icon" href="/images/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Iguana">
<meta property="og:locale" content="es_EC">
<meta property="og:url" content="{BASE}{path}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{BASE}/images/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">'''
    html = html.replace('<link rel="icon" href="../favicon.ico">', head)
    (DIST / name).write_text(html)

# Las direcciones del sitio anterior siguen funcionando
(DIST / '_redirects').write_text('/chatbot /assistant 301\n/iguana-assistant /assistant 301\n/precios /servicios 301\n/precios.html /servicios 301\n/es-para-ti / 301\n/es-para-ti.html / 301\n')
(DIST / 'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n')
urls = ''.join(f'  <url><loc>{BASE}{p}</loc><lastmod>{date.today()}</lastmod></url>\n' for p in PAGES.values())
(DIST / 'sitemap.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n')
print('dist listo')
