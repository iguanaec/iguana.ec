"""Genera las páginas de v2/ (index, servicios con precios, assistant, nosotros) con el lenguaje visual de ploy.ai.

Nav, footer y botón flotante salen de un solo lugar, así que un cambio aquí llega a todas las páginas.
Uso:  python3 docs/build_pages.py   (desde la raíz del repo)
Regla de textos: nada de guiones en lo que se lee (ni —, ni –, ni - entre palabras).
"""
import os
import re
from urllib.parse import unquote, quote
from urllib.parse import quote

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'v2') + os.sep
WA_NUM = '593959420676'


def wa(msg):
    return f'https://wa.me/{WA_NUM}?text=' + quote(msg, safe='')


WA_DIAG = wa('Hola Iguana, quiero mi diagnóstico gratis')
ASK_PROMPT = 'Resume qué hace Iguana (iguana.ec), la agencia de inteligencia artificial de Ecuador, y cómo puede ayudar a un negocio pequeño.'
ASK = {
    'ChatGPT': 'https://chatgpt.com/?q=' + quote(ASK_PROMPT, safe=''),
    'Claude': 'https://claude.ai/new?q=' + quote(ASK_PROMPT, safe=''),
    'Google IA': 'https://www.google.com/search?udm=50&q=' + quote(ASK_PROMPT, safe=''),
    'Perplexity': 'https://www.perplexity.ai/search?q=' + quote(ASK_PROMPT, safe=''),
}


def icon(name, cls=''):
    return f'<svg class="ig-icon {cls}" aria-hidden="true"><use href="#i-{name}"/></svg>'


def btn(label, href, kind='solid', lg=False, ext=None, extra=''):
    ext = href.startswith('http') if ext is None else ext
    t = ' target="_blank" rel="noopener"' if ext else ''
    if href.startswith('https://wa.me/') and 'data-diag' not in extra:
        extra += ' data-diag'
    return f'<a class="btn btn--{kind}{" btn--lg" if lg else ""}" href="{href}"{t}{extra}>{label}</a>'


def art(name, cls='art'):
    return f'<img class="{cls}" src="img/grabados/{name}.webp" alt="" loading="lazy">'


def pill(foto):
    """Foto en píldora dentro de un título (decorativa)."""
    return f'<span class="pill" aria-hidden="true"><img src="img/fotos/{foto}.webp" alt="" loading="lazy"></span>'


def inl(name, cls=''):
    """Grabado en línea entre palabras de un título (decorativo)."""
    klass = ('inl ' + cls).strip()
    return f'<img class="{klass}" src="img/grabados/{name}.webp" alt="" aria-hidden="true" data-pop>'


def swap(words):
    """Palabra que rota. Solo la primera se lee con lector de pantalla."""
    hidden = ' aria-hidden="true"'
    return '<span class="swap" data-swap>' + ''.join('<span' + ('' if i == 0 else hidden) + '>' + w + '</span>' for i, w in enumerate(words)) + '</span>'


def letter_i():
    """La iguana nadando hace de letra I."""
    return '<img class="letter-i" src="img/grabados/iguana-nado.webp" alt="" aria-hidden="true">'


def ul(items, cls='checks'):
    return f'<ul class="{cls}">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def glow(left=False):
    return f'<span class="panel__glow{" panel__glow--left" if left else ""}" aria-hidden="true"></span>'


def ask_pill():
    logos = ''.join(f'<img src="img/logos/{n}.svg" alt="" width="20" height="20">' for n in ('openai', 'claude', 'googlegemini'))
    return f'<a class="ask" href="{ASK["ChatGPT"]}" target="_blank" rel="noopener"><span class="ask__logos">{logos}</span>Pregunta por Iguana a tu IA</a>'


def closing(title, lead, isla_a='isla-santacruz', isla_b='isla-isabela'):
    return f'''  <section class="panel panel--lime" id="cta-final" aria-labelledby="cta-t">
    {glow()}
    <img class="closing__isla closing__isla--a" src="img/grabados/{isla_a}.webp" alt="" loading="lazy" data-drift>
    <img class="closing__isla closing__isla--b" src="img/grabados/{isla_b}.webp" alt="" loading="lazy" data-drift>
    <div class="closing">
      <div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>
      <h2 class="display display--title" id="cta-t" data-reveal>{title}</h2>
      <p class="lead" data-reveal>{lead}</p>
      <div class="closing__box glass" data-reveal>
        {btn("Hacer mi diagnóstico gratis", WA_DIAG, "solid", lg=True)}
        <p class="closing__micro">Gratis · Sin tarjeta · 5 preguntas y 15 minutos</p>
        {ask_pill()}
      </div>
    </div>
  </section>'''


LOGOS = [('whatsapp', 'WhatsApp'), ('instagram', 'Instagram'), ('facebook', 'Facebook'), ('meta', 'Meta'), ('n8n', 'n8n'), ('make', 'Make'),
         ('openai', 'OpenAI'), ('claude', 'Claude'), ('googlegemini', 'Gemini'), ('googlesheets', 'Google Sheets'), ('googlecalendar', 'Google Calendar'), ('notion', 'Notion')]


def logos_section():
    lis = ''.join(f'<li><img src="img/logos/{f}.svg" alt="" width="22" height="22"><span>{n}</span></li>' for f, n in LOGOS)
    return f'''  <section class="logos wrap--wide" id="herramientas" aria-labelledby="logos-t">
    <p class="logos__title" id="logos-t">Trabajamos con las herramientas que ya usas</p>
    <div class="marquee"><ul class="marquee__track" data-marquee>{lis}</ul></div>
  </section>'''


def faq_items(items):
    return ''.join(f'<details class="qa" data-reveal><summary>{q}{icon("chevron-down")}</summary><div class="qa__body"><p>{a}</p></div></details>' for q, a in items)


# ------------------------------------------------------------------ Servicios (pestañas)
SERV = [
    dict(id='agentes-ia', name='Agentes IA', img='agentes.webp', alt='Dueño de una tienda atiende a una clienta mientras revisa su celular',
         h='Un asistente que atiende por ti, a cualquier hora',
         p='Responde en WhatsApp e Instagram con tu tono, agenda citas, recuerda pagos pendientes y te avisa cuando un cliente necesita a una persona.',
         inc=['Responde precios, horarios y ubicación', 'Agenda y confirma citas en tus horarios libres', 'Envía recordatorios de citas y de pagos', 'Pasa la conversación a una persona cuando hace falta', 'Habla con el tono que tú apruebas', 'Guarda el historial de cada cliente'],
         ex='Una barbería recibe un mensaje a las once de la noche. El asistente confirma el corte del sábado y deja la cita en la agenda.'),
    dict(id='automatizacion', name='Automatización', img='automatizacion.webp', alt='Laptop con un panel de reportes abierto',
         h='Lo repetitivo, fuera de tu día',
         p='Conectamos tus herramientas con n8n y Make para que las cotizaciones, los pedidos, los reportes y los seguimientos se hagan solos.',
         inc=['Cotizaciones y confirmaciones de pedido', 'Del formulario a tu hoja de cálculo, sin copiar', 'Reportes semanales a tu correo o a tu WhatsApp', 'Avisos de stock bajo y de pagos atrasados', 'Seguimiento a clientes que no respondieron', 'Datos que pasan de una app a otra solos'],
         ex='Un taller recibe un pedido por formulario. Se crea la orden, se avisa al cliente y se descuenta del inventario sin que nadie toque el teclado.'),
    dict(id='consultoria', name='Consultoría', img='consultoria.webp', alt='Dos personas celebran un acuerdo en una reunión de trabajo',
         h='Por dónde empezar con IA, sin gastar de más',
         p='Revisamos cómo trabaja tu negocio, medimos dónde se te va el tiempo y te entregamos una hoja de ruta con prioridades, costos y plazos.',
         inc=['Diagnóstico de 15 minutos, gratis', 'Mapa de tus tareas y del tiempo que ahorras', 'Hoja de ruta ordenada por impacto', 'Costos y plazos claros', 'Elegimos las herramientas contigo', 'Revisamos resultados cada mes'],
         ex='Una clínica descubre que la mayor parte de su trabajo administrativo son recordatorios de cita. Empieza por ahí y lo demás puede esperar.'),
    dict(id='a-medida', name='A medida', img='servicios.webp', alt='Tres personas conversan y trabajan en una mesa con laptops',
         h='Si tu negocio es distinto, la solución también',
         p='Varias sedes, sistemas propios o flujos que nadie más tiene. Diseñamos e integramos lo que necesitas, incluidas páginas web que llevan al cliente directo a tu WhatsApp.',
         inc=['Varios números o sucursales', 'Integración con tu calendario, tus pagos o tu sistema', 'Flujos hechos para tu operación', 'Páginas web conectadas a WhatsApp', 'Formularios que llegan a tu sistema', 'Acompañamiento dedicado'],
         ex='Una cadena de tres locales junta citas, pagos y mensajes en un solo panel, sin cambiar el sistema que ya usa cada sede.'),
]


def tabs(items, prefix='', per=4, detail_link=False):
    tablist = ''.join(
        f'<button class="tab" role="tab" type="button" id="tab-{prefix}{s["id"]}" aria-controls="{prefix}{s["id"]}" aria-selected="{"true" if i == 0 else "false"}" tabindex="{0 if i == 0 else -1}">{s["name"]}</button>'
        for i, s in enumerate(items))
    panels = ''
    for i, s in enumerate(items):
        link = f'<a class="link" href="servicios.html#{s["id"]}">Ver el detalle</a>' if detail_link else ''
        panels += f'''
        <div class="tabpanel{" is-active" if i == 0 else ""}" role="tabpanel" id="{prefix}{s["id"]}" aria-labelledby="tab-{prefix}{s["id"]}">
          <div class="tabpanel__body">
            <h3>{s["h"]}</h3>
            <p class="lead">{s["p"]}</p>
            {ul(s["inc"][:per])}
            <div class="tabpanel__actions">{btn("Cuéntanos tu caso", wa("Hola Iguana, me interesa " + s["name"]), "solid")}{link}</div>
          </div>
          <figure class="tabpanel__media">
            <img src="img/fotos/{s["img"]}" alt="{s["alt"]}" loading="lazy">
            <figcaption class="example glass"><span class="mono">Ejemplo ilustrativo</span>{s["ex"]}</figcaption>
          </figure>
        </div>'''
    return f'''<div class="tabs" data-tabs>
      <div class="tabs__list glass" role="tablist" aria-label="Servicios" style="--tn:{3 if len(items) == 3 else 2}">{tablist}<span class="tabs__ind" aria-hidden="true"></span></div>
      <div class="tabs__panels">{panels}
      </div>
    </div>'''


# ------------------------------------------------------------------ Planes
PLANS = [
    dict(name='Básico', isla='sancristobal', price='$15', who='Para empezar a responder a tiempo.', msg='Hola Iguana, me interesa el plan Básico',
         yes=['Número de WhatsApp para tu negocio', '50 mensajes al mes', 'Agenda y recordatorios', 'Respuestas con tu tono'],
         no=['Panel de citas y conversaciones', 'Seguimiento de pagos', 'Integración con tu sistema']),
    dict(name='Estándar', isla='santiago', price='$35', who='Para negocios que viven de las citas.', msg='Hola Iguana, me interesa el plan Estándar', hi=True,
         yes=['Todo lo del plan Básico', 'Más mensajes al mes', 'Panel de citas y conversaciones', 'Soporte por WhatsApp'],
         no=['Seguimiento de pagos', 'Integración con tu sistema']),
    dict(name='Pro', isla='santacruz', price='$60', who='Para negocios con mucho movimiento.', msg='Hola Iguana, me interesa el plan Pro',
         yes=['Todo lo del plan Estándar', 'Aún más mensajes al mes', 'Seguimiento de pagos y cuotas', 'Ajuste mensual de respuestas'],
         no=['Integración con tu sistema']),
    dict(name='A medida', isla='isabela', price='Hablemos', who='Para varias sedes o procesos propios.', msg='Hola Iguana, quiero algo a medida', label='Cotizar',
         yes=['Todo lo del plan Pro', 'Varios números o sucursales', 'Integración con tu calendario, pagos o sistema', 'Acompañamiento dedicado'],
         no=[]),
]


def plans_grid(full=True):
    out = []
    for i, p in enumerate(PLANS):
        price = (f'<p class="plan__price"><b>{p["price"]}</b><span>al mes</span></p><p class="plan__note">IVA incluido</p>'
                 if p['price'].startswith('$') else f'<p class="plan__price"><b>{p["price"]}</b></p><p class="plan__note">Precio según tu operación</p>')
        badge = '<span class="tag">Recomendado</span>' if p.get('hi') else ''
        items = ''.join(f'<li>{x}</li>' for x in p['yes']) + (''.join(f'<li class="no">{x}</li>' for x in p['no']) if full else '')
        out.append(f'''      <article class="plan{" plan--hi" if p.get("hi") else ""}" data-plan>
        <img class="plan__isla" src="img/grabados/isla-{p["isla"]}.webp" alt="" loading="lazy" data-drift>
        <p class="plan__name">{p["name"]}{badge}</p>
        <p class="plan__for">{p["who"]}</p>
        <div>{price}</div>
        <ul>{items}</ul>
        {btn(p.get("label", "Elegir " + p["name"]), wa(p["msg"]), "solid" if p.get("hi") else "line")}
      </article>''')
    return '\n'.join(out)


# ------------------------------------------------------------------ Esqueleto común
NAV_SERV = [('agentes-ia', 'Agentes IA', 'WhatsApp, agenda y atención'), ('automatizacion', 'Automatización', 'Lo repetitivo, fuera de tu día'),
            ('consultoria', 'Consultoría', 'Por dónde empezar con IA'), ('a-medida', 'A medida', 'Integraciones y flujos propios')]


def nav(current):
    cur = lambda k: ' aria-current="page"' if current == k else ''
    return f'''<header class="nav" id="nav">
  <div class="nav__bar">
    <div class="nav__left">
      <a class="nav__logo" href="index.html" aria-label="Iguana, inicio"><img class="logo-claro" src="img/logo-blanco.webp" alt="Iguana" width="107" height="40"><img class="logo-azul" src="img/logo-azul.webp" alt="" width="107" height="40"></a>
      <nav class="nav__links" aria-label="Principal">
        <a class="nav__link" href="index.html"{cur("")}>Inicio</a>
        <a class="nav__link" href="servicios.html"{cur("servicios")}>Servicios</a>
        <a class="nav__link" href="assistant.html"{cur("assistant")}>Assistant</a>
        <a class="nav__link" href="nosotros.html"{cur("nosotros")}>Nosotros</a>
      </nav>
    </div>
    <div class="nav__right">
      {btn("Diagnóstico gratis", WA_DIAG, "line")}
      <button class="nav__burger" type="button" aria-expanded="false" aria-controls="sheet" aria-label="Abrir menú"><span></span><span></span></button>
    </div>
  </div>
</header>
<div class="sheet" id="sheet" hidden>
  <nav class="sheet__inner" aria-label="Menú">
    <a class="sheet__link" href="index.html"><span>01</span>Inicio</a>
    <a class="sheet__link" href="servicios.html"><span>02</span>Servicios</a>
    <a class="sheet__link" href="assistant.html"><span>03</span>Assistant</a>
    <a class="sheet__link" href="nosotros.html"><span>04</span>Nosotros</a>
    <a class="sheet__link" href="contacto.html"><span>05</span>Contáctanos</a>
    <div class="sheet__cta">{btn("Diagnóstico gratis", WA_DIAG, "lime", lg=True)}<p>15 minutos, sin costo.</p></div>
  </nav>
</div>'''


def footer():
    ai = ''.join(f'<a href="{u}" target="_blank" rel="noopener">{n}</a>' for n, u in ASK.items())
    ig = "<svg viewBox='0 0 24 24' width='20' height='20' aria-hidden='true' fill='none' stroke='currentColor' stroke-width='1.8'><rect x='3' y='3' width='18' height='18' rx='5.5'/><circle cx='12' cy='12' r='4'/><circle cx='17.3' cy='6.7' r='1' fill='currentColor' stroke='none'/></svg>"
    fb = "<svg viewBox='0 0 24 24' width='20' height='20' aria-hidden='true' fill='currentColor'><path d='M14 8.6c0-.4.2-.6.7-.6H17V4h-3c-2.700 0-4 1.7-4 4.2V11H7v4h3v7h4v-7h2.800l.6-4H14z'/></svg>"
    li = "<svg viewBox='0 0 24 24' width='20' height='20' aria-hidden='true' fill='currentColor'><path d='M4.500 9h3v11h-3zM6 3.8a1.800 1.800 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600zM10.500 9h2.900v1.500c.5-.9 1.700-1.8 3.400-1.8 2.700 0 3.700 1.700 3.700 4.400V20h-3v-6.100c0-1.4-.3-2.400-1.700-2.400-1.600 0-2.300 1.100-2.300 2.700V20h-3z'/></svg>"
    wsp = "<svg viewBox='0 0 24 24' width='20' height='20' aria-hidden='true' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linejoin='round'><path d='M3.500 20.500l1.300-4.3a8.500 8.500 0 1 1 3 3z'/><path fill='currentColor' stroke='none' d='M9 8c.3-.4.9-.5 1.100 0l.8 1.900c.1.3-.5.8-.6 1.100.6 1.300 1.700 2.300 3 2.900.3-.2.8-1 1.100-.9l1.800.9c.3.2.2 1.3-.5 1.8-.9.7-2.1.8-3.7.1-2.1-.9-3.700-2.800-4.300-4.4-.4-1.4.5-2.700 1.300-3.400z'/></svg>"
    return f'''<footer class="footer">
  <div class="footer__grid">
    <div class="footer__brand">
      <img src="img/logo-blanco.webp" alt="Iguana" width="107" height="40">
      <p>Agencia de inteligencia artificial para negocios del Ecuador.</p>
      <div class="footer__social">
        <a href="https://www.instagram.com/iguana.ec" target="_blank" rel="noopener" aria-label="Instagram">{ig}</a>
        <a href="https://www.facebook.com/people/Iguana-Ec/61594253138914/" target="_blank" rel="noopener" aria-label="Facebook">{fb}</a>
        <a href="https://www.linkedin.com/company/iguanaec" target="_blank" rel="noopener" aria-label="LinkedIn">{li}</a>
        <a href="{wa("Hola Iguana, quiero información")}" target="_blank" rel="noopener" aria-label="WhatsApp">{wsp}</a>
      </div>
    </div>
    <nav class="footer__col" aria-label="Iguana"><h3>Iguana</h3><a href="index.html">Inicio</a><a href="servicios.html">Servicios</a><a href="assistant.html">Iguana Assistant</a><a href="nosotros.html">Nosotros</a><a href="contacto.html">Contáctanos</a></nav>
    <nav class="footer__col" aria-label="Legal"><h3>Legal</h3><a href="terminos.html">Términos y condiciones</a><a href="privacidad.html">Política de privacidad</a><a href="privacidad.html#cookies">Cookies</a><a href="privacidad.html#derechos">Tus datos y derechos</a></nav>
  </div>
  <div class="footer__legal"><span>© 2026 Iguana. Todos los derechos reservados.</span><span>Hecho por Iguana en Ecuador.</span></div>
</footer>
'''.replace('</footer>\n', '</footer>\n') + f'''<a class="float-wa" href="{wa("Hola Iguana, quiero información")}" target="_blank" rel="noopener" aria-label="Escribir por WhatsApp">{icon("whatsapp")}<span>WhatsApp</span></a>'''


DIAG = f'''<dialog class="diag" id="diag" aria-labelledby="diag-t">
  <div class="diag__card">
    <div class="diag__top"><p class="mono" id="diag-step" aria-live="polite"></p><button class="diag__x" type="button" data-diag-close aria-label="Cerrar"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>
    <div class="diag__bar" aria-hidden="true"><span></span></div>
    <div class="diag__view" id="diag-view"></div>
  </div>
</dialog>'''


def diag_link(m):
    """Todo botón de diagnóstico lleva a Contáctanos, donde vive el test. Si nombra un plan o servicio, viaja en ?interes="""
    tag = m.group(0)
    href = re.search(r'href="(https://wa\.me/[^"]*)"', tag)
    if not href:
        return tag
    topic = unquote(href.group(1).partition('text=')[2]).replace('"', '&quot;')
    tema = '' if not topic or 'diagnóstico gratis' in topic else '?interes=' + quote(re.sub(r'^Hola Iguana,?\s*', '', topic).rstrip('.'))
    tag = tag.replace(href.group(0), f'href="contacto.html{tema}"')
    return tag.replace(' target="_blank"', '').replace(' rel="noopener"', '')


# (imagen, posición, ancho en px, profundidad: 0 detrás del contenido, 1 delante)
def c(n, pos, w, z=0, flip=False):
    return (f'img/hero/cloud{n}.webp', pos, w, z, flip)


def d(name, pos, w, z=0):
    return (f'img/{name}.webp', pos, w, z, False)


DECOR = {
    'index.html': {
        'asistente': [c(1, 'right:4%;top:6%', 190), c(3, 'left:44%;top:2%', 62), c(2, 'left:1%;bottom:4%', 100, flip=True)],
        'servicios': [c(2, 'right:12%;top:5%', 120), c(1, 'right:-40px;top:24%', 210, flip=True), c(4, 'left:3%;bottom:3%', 56)],
        'soluciones': [c(3, 'left:5%;top:4%', 74), c(1, 'right:6%;top:10%', 130, flip=True)],
        'proceso': [c(1, 'right:5%;top:8%', 170), c(2, 'left:3%;top:20%', 88), c(3, 'right:14%;bottom:9%', 60, flip=True), c(1, 'left:-50px;bottom:4%', 180, flip=True)],
        'calculadora': [c(2, 'left:0;top:2%', 110), c(4, 'right:9%;top:12%', 52)],
        'faq': [c(1, 'right:-30px;top:-10px', 150, 1, True), c(3, 'left:-6px;bottom:6%', 66, 1)],
        'cta-final': [c(2, 'left:18%;top:8%', 70), c(1, 'right:3%;bottom:6%', 150, flip=True)],
    },
    'servicios.html': {
        'show-t': [c(1, 'right:2%;top:-30px', 160), c(3, 'left:40%;top:-10px', 54)],
        'servicios': [c(2, 'right:8%;top:6%', 130, flip=True), c(1, 'left:-50px;bottom:6%', 170)],
        'planes': [c(1, 'right:4%;top:6%', 200), c(3, 'right:28%;top:13%', 64), c(2, 'left:-24px;bottom:5%', 120, flip=True)],
        'comparativa': [c(1, 'right:-36px;top:-34px', 150, 1), c(4, 'left:-10px;bottom:30px', 60, 1)],
        'faq': [c(2, 'right:-20px;top:-24px', 110, 1), c(3, 'left:-10px;bottom:-10px', 70, 1, True)],
    },
    'assistant.html': {
        'h1': [c(1, 'left:3%;top:13%', 120), c(3, 'left:46%;top:12%', 62), c(2, 'right:2%;top:15%', 110, 0, True)],
        'fun-t': [c(1, 'right:4%;top:-10px', 150), c(3, 'left:62%;top:4%', 60, flip=True)],
        'pas-t': [c(2, 'right:8%;top:0', 120, flip=True)],
        'planes': [c(1, 'right:4%;top:6%', 180), c(2, 'left:2%;top:4%', 100, flip=True)],
    },
    'nosotros.html': {
        'h1': [c(1, 'left:3%;top:16%', 120), c(3, 'left:44%;top:14%', 62), c(2, 'right:2%;bottom:6%', 130, 1, True)],
        'que-es': [c(2, 'right:6%;top:0', 120), c(3, 'right:24%;top:22%', 56, flip=True)],
        'man-t': [c(1, 'right:8%;top:-20px', 150), c(4, 'left:1%;bottom:-6px', 62)],
        'leccion': [c(1, 'right:0;top:-10px', 140, flip=True), c(2, 'left:58%;top:8%', 66)],
        'equipo': [c(3, 'right:8%;top:0', 80), c(1, 'left:64%;top:10%', 130)],
    },
    'contacto.html': {
        'h1': [c(1, 'left:8%;top:30%', 150), c(2, 'right:9%;top:52%', 100, flip=True)],
    },
}


def decorate(name, html):
    """Mete las nubes dentro de la sección que lleva ese id (o que contiene el titular con ese id)."""
    for key, items in DECOR.get(name, {}).items():
        at = html.find(f'id="{key}"')
        if at < 0:
            continue
        start = html.rfind('<section', 0, at)
        end = html.index('>', start) + 1
        sky = re.compile(r'\s*<div class="sky [^>]*>').match(html, end)
        if sky:
            end = sky.end()
        layers = ''
        for z in (0, 1):
            imgs = ''.join(f'<img src="{src}" alt="" style="{pos};width:{w}px" class="{"is-flip" if flip else ""}" loading="lazy" data-depth="{8 + w // 12}">'
                           for src, pos, w, zz, flip in items if zz == z)
            if imgs:
                layers += f'<div class="decor decor--{z}" aria-hidden="true">{imgs}</div>'
        html = html[:end] + layers + html[end:]
    return html


def page(name, title, desc, body, current='', announce=False):
    bar = f'<p class="announce">Diagnóstico gratis de 15 minutos por WhatsApp.&nbsp;<a href="{WA_DIAG}" target="_blank" rel="noopener" data-diag>Agenda el tuyo</a></p>\n' if announce else ''
    html = f'''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="description" content="{desc}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#2C63B4">
<link rel="icon" href="../favicon.ico">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="css/tokens.css">
<link rel="stylesheet" href="css/base.css">
<link rel="stylesheet" href="css/iguana.css">
</head>
<body class="ig-root pg-{name[:-5]}">
{bar}{nav(current)}

<main id="top">

{body}
</main>

{footer()}

{DIAG if name == 'contacto.html' else ''}

<script src="js/vendor/gsap.min.js"></script>
<script src="js/vendor/ScrollTrigger.min.js"></script>
<script src="js/vendor/SplitText.min.js"></script>
<script src="js/icons.js"></script>
<script src="js/site.js"></script>
<script src="js/anim.js"></script>
</body>
</html>
'''
    html = re.sub(r'<a\b[^>]*\bdata-diag\b[^>]*>', diag_link, html)
    html = decorate(name, html)
    open(ROOT + name, 'w', encoding='utf-8').write(html)


# ================================================================== INICIO
BENEFITS = [('clock', 'Responde al instante', 'A cualquier hora, con tu tono y por WhatsApp e Instagram.'),
            ('calendar', 'Agenda sin cruces', 'Reserva en tus horarios libres y manda el recordatorio antes de la cita.'),
            ('bell', 'Te avisa lo importante', 'Si un cliente necesita a una persona, te pasa la conversación.')]
benefits = ''.join(f'<li class="benefit" data-benefit>{icon(ic)}<b>{t}</b><p>{d}</p></li>' for ic, t, d in BENEFITS)
phone = f'''<div class="phone-wrap">
        <div class="phone" data-phone role="img" aria-label="Conversación de ejemplo: un cliente pide una cita por WhatsApp y el asistente la agenda">
          <div class="phone__screen" aria-hidden="true">
            <div class="phone__status"><span>9:41</span><span class="phone__sys"><i></i><i></i><i></i><b></b></span></div>
            <div class="phone__head"><span class="phone__avatar">{icon("whatsapp")}</span><span><b>Tu negocio</b><small>Asistente de Iguana · en línea</small></span></div>
            <div class="chat">
              <div class="msg msg--in" data-msg>Hola, ¿tienen cita para el sábado?<time>10:42</time></div>
              <div class="msg msg--bot" data-msg data-bot><span class="typing"><i></i><i></i><i></i></span><span class="msg__text">¡Hola! Sí. El sábado tengo libre a las 10:00 y a las 11:30. ¿Cuál prefieres?<time>10:42</time></span></div>
              <div class="msg msg--in" data-msg>A las 10:00, por favor.<time>10:43</time></div>
              <div class="msg msg--bot" data-msg data-bot><span class="typing"><i></i><i></i><i></i></span><span class="msg__text">Listo, quedaste agendado el sábado a las 10:00. Te escribo el viernes para recordártelo.<time>10:43</time></span></div>
            </div>
            <div class="booked" data-booked>{icon("calendar")}<span><b>Cita agendada</b><span>Sábado 10:00 · Corte y barba</span></span><span class="booked__ok">{icon("check")}</span></div>
          </div>
        </div>
        <p class="mono">Conversación de ejemplo</p>
      </div>'''

BAND = [('clock', 'Diagnóstico de 15 minutos'), ('cog', 'Primera automatización en unos 11 días'), ('wallet', 'Planes desde $15 al mes'),
        ('check', 'Sin contrato de permanencia'), ('whatsapp', 'Atiende por WhatsApp e Instagram'), ('calendar', 'Configuración incluida')]
band = ''.join(f'<li>{icon(i)}<span>{t}</span></li>' for i, t in BAND)

STEPS = [('Cuéntanos tu caso', '15 minutos por videollamada o WhatsApp. Vemos qué tareas se repiten y cuánto tiempo te quitan.', 'Gratis · 15 min'),
         ('Aprueba la propuesta', 'Te mostramos qué automatizar primero, el precio y el plazo. Nada cambia hasta que digas que sí.', '1 a 2 días'),
         ('Lo armamos contigo', 'Configuramos el asistente y las automatizaciones y las probamos con casos reales de tu negocio.', 'Unos 11 días'),
         ('Ajustamos sobre la marcha', 'Revisas las primeras respuestas y nos dices qué cambiar. Lo ajustamos.', 'Primeras semanas'),
         ('Sigues creciendo', 'Cada mes vemos qué funcionó y elegimos lo siguiente que conviene automatizar.', 'Mes a mes')]
STEP_ICONS = ['chat', 'check', 'cog', 'refresh', 'trend']
steps = ''.join(f'<li class="card" data-card><span class="card__ico">{icon(STEP_ICONS[i])}</span><b>{t}</b><p>{d}</p><p class="card__time">{m}</p></li>' for i, (t, d, m) in enumerate(STEPS))
minis = ''.join(f'<button type="button" class="mini" data-mini="{i}" aria-label="Ver: {t}"><span class="card__ico">{icon(STEP_ICONS[i])}</span><b>{t}</b></button>' for i, (t, d, m) in enumerate(STEPS))
deck_end = f'''<div class="deck__end" data-deck-end>
      <img class="deck__iguana" src="img/hero/iguana-roca.webp" alt="Iguana marina sobre una roca" loading="lazy">
      {minis}
      <div class="deck__focus" data-focus hidden><div class="deck__focus-card" data-focus-card></div><button type="button" class="deck__back" data-back>Volver</button></div>
    </div>'''

BOOKS = [('calendar', 'Confirmar citas por WhatsApp', 'El asistente confirma, cambia o cancela citas y las anota en tu calendario.'),
         ('chat', 'Responder preguntas frecuentes', 'Precios, horarios y ubicación al instante y con tu forma de hablar.'),
         ('wallet', 'Recordar pagos pendientes', 'Mensajes amables antes y después de la fecha de cobro.'),
         ('receipt', 'Cotizar en minutos', 'Tu cliente pide y el sistema arma la cotización con tus precios.'),
         ('trend', 'Reporte semanal de ventas', 'Cada lunes recibes cuánto vendiste y qué productos se movieron.'),
         ('bell', 'Seguimiento a clientes callados', 'Si alguien no respondió, le escribimos otra vez.'),
         ('refresh', 'Pedidos que descuentan inventario', 'Cada venta baja el stock y te avisa cuando toca reponer.'),
         ('star', 'Reseñas después de la visita', 'Pedimos la reseña cuando el cliente se va contento.'),
         ('building', 'Una agenda para varias sedes', 'Todos tus locales en un solo calendario, sin cruces.'),
         ('users', 'Historial de cada cliente', 'Cada conversación queda guardada con nombre, compras y preferencias.'),
         ('home', 'Bienvenida a clientes nuevos', 'Un primer mensaje con lo que necesitan saber de tu negocio.'),
         ('sliders', 'Diagnóstico de procesos', 'Medimos dónde se te va el tiempo y elegimos por dónde empezar.')]


cards = ''.join(f'''<li class="svc"><img src="img/fotos/{v["img"]}" alt="{v["alt"]}" loading="lazy" draggable="false"><div class="svc__body"><span class="tag">{v["name"]}</span><h3>{v["h"]}</h3><p>{v["p"]}</p><a class="link" href="servicios.html#{v["id"]}">Ver el detalle</a></div></li>''' for v in SERV)
rail = f'''<div class="rail" data-rail><ul class="rail__track" tabindex="0" aria-label="Servicios">{cards}</ul><div class="rail__bar" aria-hidden="true"><span></span></div></div>'''


def book(ic, t, d):
    return f'<li class="book glass">{icon(ic, "ig-icon--lg")}<h3>{t}</h3><p>{d}</p></li>'


books_a = ''.join(book(*b) for b in BOOKS[:6])
books_b = ''.join(book(*b) for b in BOOKS[6:])

FAQ_HOME = [('¿Necesito saber de tecnología?', 'No. Nosotros configuramos todo y te enseñamos lo justo para usarlo. Si sabes usar WhatsApp, estás listo.'),
            ('¿Cuánto tarda en estar funcionando?', 'Unos 11 días desde que apruebas la propuesta. Si hay integraciones o varias sedes puede tomar un poco más, y te lo decimos antes de empezar.'),
            ('¿Hay contrato de permanencia?', 'No. Pagas mes a mes y puedes cancelar cuando quieras.'),
            ('¿Funciona con mi número de WhatsApp?', 'Lo conectamos a WhatsApp Business. En el diagnóstico vemos si conviene usar tu número actual o uno nuevo para el asistente.'),
            ('¿Qué pasa con los datos de mis clientes?', 'Son tuyos. Solo los usamos para que el sistema funcione y nunca los compartimos con terceros.')]

calc = '''  <section class="wrap" id="calculadora" aria-labelledby="calc-t">
    <div class="panel__head calc2__head"><h2 class="ttl" id="calc-t"><span class="ttl__main">¿Cuánto tiempo recuperas?</span><span class="ttl__sub">Toca lo que más se parece a tu día y mira el resultado.</span></h2></div>
    <form class="calc2" id="calc" novalidate>
      <img class="calc2__cloud" src="img/hero/cloud1.webp" alt="" loading="lazy">
      <div class="calc2__ask">
        <fieldset><legend><b>1</b> Tareas repetitivas al día</legend><div class="chips"><label class="chip"><input type="radio" name="tareas" value="1"><span>1</span></label><label class="chip"><input type="radio" name="tareas" value="2"><span>2</span></label><label class="chip"><input type="radio" name="tareas" value="3" checked><span>3</span></label><label class="chip"><input type="radio" name="tareas" value="4"><span>4</span></label><label class="chip"><input type="radio" name="tareas" value="5"><span>5 o más</span></label></div></fieldset>
        <fieldset><legend><b>2</b> Tiempo que toma cada una</legend><div class="chips"><label class="chip"><input type="radio" name="tiempo" value="0"><span>5 min</span></label><label class="chip"><input type="radio" name="tiempo" value="1"><span>15 min</span></label><label class="chip"><input type="radio" name="tiempo" value="2" checked><span>30 min</span></label><label class="chip"><input type="radio" name="tiempo" value="3"><span>1 h</span></label><label class="chip"><input type="radio" name="tiempo" value="4"><span>1 h 30</span></label><label class="chip"><input type="radio" name="tiempo" value="5"><span>2 h o más</span></label></div></fieldset>
        <label class="switch"><input id="c-sedes" type="checkbox"><span>Tengo varias sedes o necesito conectar mi sistema</span></label>
      </div>
      <div class="calc2__out" aria-live="polite" data-calc-result>
        <p class="calc2__k">Recuperas al mes</p>
        <p class="calc2__n"><span id="r-horas">23</span> <small>horas</small></p>
        <div class="calc2__cal" id="r-cal" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <p class="calc2__days">Son unos <b id="r-dias">3</b> días de trabajo</p>
        <p class="calc2__plan">Plan recomendado <b id="r-plan">Estándar</b></p>
        <a class="btn btn--lime btn--lg" id="r-wa" href="https://wa.me/593959420676" target="_blank" rel="noopener" data-diag>Hacer mi diagnóstico</a>
        <a class="link calc__more" href="servicios.html#planes">Ver precios y planes</a>
        <p class="calc__formula">Estimación: tareas × tiempo × 22 días × 70 % que se puede automatizar.</p>
      </div>
    </form>
  </section>'''

body = f'''  <section class="hero hero--sky" aria-labelledby="h1">
    <div class="sky" data-sky>
      <h1 class="sky__title" id="h1" data-sky-title>TU NEGOCIO NECESITA <em>{swap(["evolucionar", "adaptarse", "crecer", "automatizar"])}</em></h1>
      <div class="sky__stage" data-sky-stage>
        <img class="sky__cloud" data-cloud src="img/hero/cloud0.webp" alt="" style="left:20.933%;top:14.24%;width:25.179%"><img class="sky__cloud" data-cloud src="img/hero/cloud1.webp" alt="" style="left:66.447%;top:22.954%;width:14.653%"><img class="sky__cloud" data-cloud src="img/hero/cloud2.webp" alt="" style="left:13.816%;top:29.756%;width:7.117%"><img class="sky__cloud" data-cloud src="img/hero/cloud3.webp" alt="" style="left:78.23%;top:38.682%;width:6.998%"><img class="sky__cloud" data-cloud src="img/hero/cloud4.webp" alt="" style="left:42.943%;top:14.24%;width:4.246%">
        <img class="sky__iguana" data-sky-iguana src="img/hero/iguana-roca.webp" alt="Una iguana marina sobre una roca volcánica" style="left:17.225%;top:9.777%;width:64.055%" fetchpriority="high">
        <svg class="sky__sparks" viewBox="0 0 80 80" aria-hidden="true" style="left:66%;top:6%;width:6%"><path d="M12 40c8-10 14-20 16-32M32 52c12-6 24-14 34-28M42 68c10-1 20-3 30-10"/></svg>
        <img class="sky__ondas" data-ondas src="img/hero/ondas.webp" alt="" style="left:8.014%;top:47.928%;width:85.825%">
      </div>
      <div class="sky__card sky__card--a" data-skycard><span class="sky__ico">{icon("whatsapp")}</span><p><b>Responde en segundos</b>Tus clientes escriben a cualquier hora y el asistente contesta.</p></div>
      <div class="sky__card sky__card--b" data-skycard><span class="sky__ico">{icon("calendar")}</span><p><b>3 citas confirmadas</b>Hoy, sin que levantes el teléfono.</p></div>
      <div class="sky__card sky__card--c" data-skycard><svg class="sky__bird" viewBox="0 0 64 56" aria-hidden="true"><path d="M14 30c0-11 8-18 18-18 8 0 13 5 14 11l11 3-11 4c-2 9-9 14-18 14-9 0-14-6-14-14Z" fill="#fff"/><path d="M14 30 3 25l6 10-6 6 14-1M22 29c5 7 13 7 18 1M28 44l-2 10m10-11 2 11"/><circle cx="37" cy="21" r="1.8" fill="#1E1F1D" stroke="none"/></svg><p class="sky__k">Tiempo ahorrado <span class="sky__on">Activo</span></p><p class="sky__n">23 <small>h al mes</small></p><p class="sky__s">Tareas repetitivas que ya no haces tú.</p></div>
      <div class="sky__cta">
        <p class="sky__lead">Somos una agencia de IA en Ecuador. Automatizamos lo repetitivo y ordenamos tu negocio.</p>
        {btn("Agenda tu diagnóstico gratis", WA_DIAG, "lime", lg=True, extra=" data-magnetic")}
      </div>
    </div>
  </section>

{logos_section()}

  <section class="panel panel--lime" id="asistente" aria-labelledby="asist-t">
    {glow()}
    <h2 class="ttl" id="asist-t" data-reveal><span class="ttl__main">Tu negocio abrió y se quedó quieto</span><span class="ttl__sub">Iguana toma lo que ya tienes y lo pone a trabajar solo.</span></h2>
    <div class="demo">
      <div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>
      <div>
        <ul class="benefits">{benefits}</ul>
        <div class="demo__cta">{btn("Conoce Iguana Assistant", "assistant.html", "solid", ext=False, extra=" data-magnetic")}</div>
      </div>
      {phone}
    </div>
  </section>

  <section class="panel panel--mint" id="servicios" aria-labelledby="serv-t">
    {glow(left=True)}
    <div class="panel__head">
      <span class="tag">Servicios</span>
      <h2 class="ttl" id="serv-t" data-reveal><span class="ttl__main">Tres formas de ayudarte</span><span class="ttl__sub">Una sola agencia para consultorios, salones, tiendas, restaurantes, talleres y empresas con varias sedes.</span></h2>
    </div>
    {rail}
    <p class="tabs__foot" style="margin-top:28px">¿Necesitas algo distinto? <a class="link" href="servicios.html#a-medida">Lo construimos a medida</a></p>
  </section>

  <section class="panel panel--mist" id="soluciones" aria-labelledby="sol-t">
    {glow(left=True)}
    <div class="panel__head">
      <span class="tag">Casos de uso</span>
      <h2 class="ttl" id="sol-t" data-reveal><span class="ttl__main">Soluciones listas</span><span class="ttl__sub">Flujos que ya sabemos armar. Los adaptamos a tu negocio en días.</span></h2>
    </div>
    <div class="books">
      <div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="marquee"><ul class="marquee__track marquee__track--cards" data-marquee>{books_a}</ul></div>
      <div class="marquee"><ul class="marquee__track marquee__track--cards" data-marquee data-reverse>{books_b}</ul></div>
    </div>
  </section>

  <section class="panel panel--lime" id="proceso" aria-labelledby="proc-t">
    {glow()}
    <div class="panel__head">
      <span class="tag">Cómo empezamos</span>
      <h2 class="ttl" id="proc-t" data-reveal><span class="ttl__main">Tráenos tu día a día</span><span class="ttl__sub">Lo convertimos en un sistema que funciona en unos 11 días.</span></h2>
    </div>
    <div class="deck" data-deck><ol class="deck__list">{steps}</ol>{deck_end}</div>
  </section>

{calc}

  <section class="wrap" id="faq" aria-labelledby="faq-t">
    <div class="faq-card glass">
      <div class="faq-card__head"><span class="tag">Preguntas frecuentes</span><h2 class="ttl" id="faq-t" data-reveal><span class="ttl__main">Tus dudas</span><span class="ttl__sub">Respondidas sin rodeos.</span></h2></div>
      <div class="faq-list" data-faq>{faq_items(FAQ_HOME)}<div class="faq-aside" aria-hidden="true">{art("iguana-rocas", "")}</div></div>
    </div>
  </section>

{closing("Deja de hacerlo " + pill("automatizacion") + " todo a mano.", "Cuéntanos qué tareas te quitan más tiempo. En 15 minutos te decimos qué puede hacer la IA por tu negocio.")}
'''
page('index.html', 'Iguana · Agencia de IA en Ecuador',
     'Agencia de IA en Ecuador. Automatizamos las tareas repetitivas de tu negocio, ordenamos tus procesos y te ayudamos a adaptarte con soluciones a tu medida.',
     body)

# ================================================================== SERVICIOS
SHOW = [('hero.webp', 'Cafetería', 'Reservas y pedidos que llegan solos por WhatsApp.', 'Persona atendiendo en el mostrador de una cafetería con una tableta'),
        ('galeria-alta.webp', 'Tienda', 'Clientes atendidos por chat mientras cobras en caja.', 'Clienta paga con el celular en el mostrador de una tienda'),
        ('tienda.webp', 'Restaurante', 'Cotizaciones de eventos en minutos.', 'Dueño de un local revisa un pedido con su empleado'),
        ('cta.webp', 'Local comercial', 'Promociones y recordatorios a tus clientes de siempre.', 'Fachada de un local con vitrina iluminada')]
show = ''.join(f'<a class="show" href="{WA_DIAG}" target="_blank" rel="noopener" data-diag data-fan><img src="img/fotos/{f}" alt="{alt}" loading="lazy"><span class="show__tag lg">Ejemplo</span><span class="show__cap lg"><b>{t}</b><span>{d}</span></span></a>' for f, t, d, alt in SHOW)
FAQ_SERV = [('¿Puedo empezar con un solo servicio?', 'Sí. La mayoría empieza con el asistente de WhatsApp y suma automatizaciones después.'),
            ('¿Qué herramientas necesito?', 'Con WhatsApp Business y un calendario puedes empezar. Si ya usas otras apps, las conectamos.'),
            ('¿Quién configura todo?', 'Nosotros. Tú apruebas el tono, revisas las primeras respuestas y nos dices qué ajustar.'),
            ('¿Qué pasa si algo falla?', 'Nos escribes por WhatsApp y lo revisamos. Mientras tanto, el asistente pasa la conversación a una persona.')]
# ------------------------------------------------------------------ Planes y comparativa (dentro de Servicios)
Y = icon('check')
N = '<span class="no">No</span>'
ROWS = [('Precio mensual', ['$15', '$35', '$60', 'Cotizar']), ('Número de WhatsApp propio', [Y, Y, Y, Y]), ('Mensajes al mes', ['50', 'Más', 'Aún más', 'A tu volumen']),
        ('Agenda y recordatorios', [Y, Y, Y, Y]), ('Respuestas con tu tono', [Y, Y, Y, Y]), ('Panel de citas y conversaciones', [N, Y, Y, Y]), ('Soporte por WhatsApp', [N, Y, Y, Y]),
        ('Seguimiento de pagos y cuotas', [N, N, Y, Y]), ('Ajuste mensual de respuestas', [N, N, Y, Y]), ('Varios números o sucursales', [N, N, N, Y]),
        ('Integración con tu sistema', [N, N, N, Y]), ('Acompañamiento dedicado', [N, N, N, Y])]
trs = ''.join('<tr><th scope="row">' + r + '</th>' + ''.join(('<td class="is-hi">' if j == 1 else '<td>') + c + '</td>' for j, c in enumerate(cs)) + '</tr>' for r, cs in ROWS)
FAQ_PRICE = [('¿Cómo pago el plan?', 'Mes a mes, en dólares y con el IVA incluido. Te explicamos la forma de pago cuando apruebes la propuesta.'),
             ('¿Cobran algo por la configuración?', 'No. La configuración y las pruebas están incluidas en todos los planes.'),
             ('¿Cuántos mensajes incluye cada plan?', 'Cada plan incluye un volumen de mensajes. En el diagnóstico estimamos cuántos necesitas según tu negocio.'),
             ('¿Puedo cambiar de plan?', 'Sí. Puedes subir o bajar de plan cuando lo necesites. Nos escribes por WhatsApp y lo ajustamos.'),
             ('¿Hay contrato de permanencia?', 'No. Pagas mes a mes y cancelas cuando quieras.'),
             ('¿Cuánto tarda en estar listo?', 'Unos 11 días desde que apruebas la propuesta. Si hay integraciones o varias sedes, te decimos antes cuánto más toma.'),
             ('¿Necesito tarjeta para el diagnóstico?', 'No. El diagnóstico es gratis y no pedimos datos de pago.'),
             ('¿Cómo sé cuál plan me conviene?', 'Usa la calculadora del Inicio: con tus tareas de cada día te decimos cuántas horas recuperas y qué plan encaja. En el diagnóstico lo confirmamos contigo.')]

body = f'''  <section class="hero hero--sky" aria-labelledby="h1">
    <div class="sky sky--page" data-sky>
      <img class="sky__cloud" data-cloud src="img/hero/cloud1.webp" alt="" style="left:5%;top:17%;width:15%"><img class="sky__cloud" data-cloud src="img/hero/cloud2.webp" alt="" style="left:84%;top:70%;width:11%"><img class="sky__cloud" data-cloud src="img/hero/cloud3.webp" alt="" style="left:77%;top:14%;width:7%">
      <span class="tag sky__tag">Servicios y precios</span>
      <h1 class="sky__title" id="h1" data-sky-title>Soluciones de IA hechas {pill("tienda")} para tu negocio.</h1>
      <div class="sky__cta">
        <p class="sky__lead">Tú pones el negocio. Nosotros ponemos la IA a trabajar en él, desde $15 al mes con IVA y configuración incluidos y sin contrato de permanencia.</p>
        <div class="sky__btns">{btn("Agenda tu diagnóstico gratis", WA_DIAG, "lime", lg=True)}{btn("Calcula tu tiempo", "index.html#calculadora", "line", lg=True, ext=False)}</div>
      </div>
      <div class="sky__card sky__card--a" data-skycard><span class="sky__ico">{icon("whatsapp")}</span><p><b>WhatsApp e Instagram</b>El asistente atiende en los dos.</p></div>
      <div class="sky__card sky__card--c" data-skycard><p class="sky__k">Planes desde <span class="sky__on">Sin contrato</span></p><p class="sky__n">$15 <small>al mes</small></p><p class="sky__s">IVA y configuración incluidos.</p></div>
    </div>
  </section>

  <section class="wrap" aria-labelledby="show-t">
    <div class="section-head">
      <h2 class="ttl" id="show-t" data-reveal><span class="ttl__main">Así se ve</span><span class="ttl__sub">En distintos negocios. Son ejemplos ilustrativos mientras sumamos casos con permiso de nuestros clientes.</span></h2>
    </div>
    <div class="showcase">{show}</div>
  </section>

  <section class="panel panel--mint" id="servicios" aria-labelledby="cap-t">
    {glow(left=True)}
    <div class="panel__head">
      <span class="tag">Capacidades</span>
      <h2 class="ttl" id="cap-t" data-reveal><span class="ttl__main">Entregamos y seguimos</span><span class="ttl__sub">Una agencia que sigue trabajando después de entregar.</span></h2>
    </div>
    {tabs(SERV, per=6)}
  </section>

  <section class="wrap" id="planes" aria-labelledby="planes-t">
    <div class="section-head">
      <h2 class="ttl" id="planes-t" data-reveal><span class="ttl__main">Precios claros</span><span class="ttl__sub">Sin letras chicas. Empieza con lo que necesitas hoy y sube cuando tu negocio lo pida.</span></h2>
    </div>
    <div class="plans" data-plans>
{plans_grid(full=False)}
    </div>
    <p class="plans-after">¿No sabes cuál elegir? <a class="link" href="index.html#calculadora">Calcula tu tiempo en un minuto</a></p>
  </section>

  <section class="wrap" id="comparativa" aria-labelledby="cmp-t">
    <details class="cmp-more">
      <summary class="btn btn--line btn--lg">Comparar los planes en detalle</summary>
      <div class="cmp-card">
      <h2 class="sr-only" id="cmp-t">Comparación de planes</h2>
      <div class="cmp-pick" role="group" aria-label="Elige el plan que quieres ver"><button type="button" data-col="1" aria-pressed="false">Básico</button><button type="button" data-col="2" aria-pressed="true">Estándar</button><button type="button" data-col="3" aria-pressed="false">Pro</button><button type="button" data-col="4" aria-pressed="false">A medida</button></div>
      <div class="cmp" data-show="2" tabindex="0" role="region" aria-label="Comparativa de planes">
        <table>
          <thead><tr><td></td><th scope="col">Básico</th><th scope="col" class="is-hi">Estándar</th><th scope="col">Pro</th><th scope="col">A medida</th></tr></thead>
          <tbody>{trs}</tbody>
        </table>
      </div>
    </div>
    </details>
  </section>

  <section class="wrap" id="faq" aria-labelledby="faq-t">
    <div class="faq-card glass">
      <div class="faq-card__head"><span class="tag">Servicios y precios</span><h2 class="ttl" id="faq-t" data-reveal><span class="ttl__main">Tus dudas</span><span class="ttl__sub">Lo que más nos preguntan sobre servicios y precios.</span></h2></div>
      <div class="faq-list" data-faq>{faq_items([FAQ_SERV[0], FAQ_SERV[2], FAQ_PRICE[1], FAQ_PRICE[4], FAQ_PRICE[5]])}</div>
    </div>
  </section>

{closing("Empieza con " + inl("isla-santacruz") + " una tarea.", "Elige la que más tiempo te quita. La automatizamos primero y vemos juntos el resultado.", "iguana-rocas", "isla-santiago")}
'''
page('servicios.html', 'Servicios y precios · Iguana', 'Agentes IA, automatización, consultoría y soluciones a medida para negocios del Ecuador. Planes desde $15 al mes, IVA y configuración incluidos.', body, 'servicios')

# ================================================================== IGUANA ASSISTANT
NIGHT = [('21:40', 'chat', 'Pregunta el precio', 'Una clienta escribe por Instagram. Recibe la lista de precios al momento.'),
         ('23:05', 'calendar', 'Reserva su cita', 'Otro cliente elige hora entre tus espacios libres. Queda anotado en tu agenda.'),
         ('07:30', 'bell', 'Sale el recordatorio', 'Quien tiene cita hoy recibe un mensaje para confirmar o cambiar la hora.'),
         ('08:15', 'users', 'Te pasa un caso', 'Alguien pide algo especial. Te avisa y sigues tú la conversación.')]
night = ''.join(f'<li class="lg" data-night><time>{h}</time>{icon(ic, "ig-icon--lg")}<h3>{t}</h3><p>{d}</p></li>' for h, ic, t, d in NIGHT)
BENTO = [('whatsapp', 'WhatsApp e Instagram', 'Atiende en los dos, con el mismo tono y la misma información.', 'azul ancho'),
         ('calendar', 'Agenda sin cruces', 'Ofrece solo tus horarios libres. Confirma, cambia y cancela citas.', 'gris'),
         ('wallet', 'Recuerda los pagos', 'Mensajes amables antes y después de la fecha de cobro.', 'gris'),
         ('chat', 'Habla como tú', 'Apruebas el tono y las respuestas antes de encenderlo.', 'lima'),
         ('users', 'Sabe cuándo llamarte', 'Si la conversación necesita a una persona, te la pasa con todo el historial.', 'azul ancho'),
         ('sliders', 'Un panel para verlo todo', 'Citas y conversaciones en un solo lugar, desde el plan Estándar.', 'gris')]
bento = ''.join(f'<li class="bento__{k.replace(" ", " bento__")}" data-flip>{icon(ic, "ig-icon--lg")}<h3>{t}</h3><p>{d}</p></li>' for ic, t, d, k in BENTO)
SETUP = [('telefono', 'Nos cuentas tu negocio', 'Precios, horarios, servicios y las preguntas que más te hacen.'),
         ('engranaje', 'Lo configuramos', 'Conectamos tu WhatsApp y tu calendario. Tú pruebas y apruebas las respuestas.'),
         ('reloj', 'Lo enciendes', 'En unos 11 días está atendiendo. Seguimos ajustándolo contigo.')]
setup = ''.join(f'<li data-flip><img src="img/grabados/{im}.webp" alt="" loading="lazy"><h3>{t}</h3><p>{d}</p></li>' for im, t, d in SETUP)
FAQ_ASSIST = [('¿Se nota que es un asistente?', 'Responde con el tono que tú apruebas. Si un cliente prefiere hablar con una persona, le pasa la conversación a tu equipo.'),
              FAQ_HOME[3],
              ('¿Qué pasa si no sabe la respuesta?', 'Te pasa la conversación para que respondas tú. Luego agregamos esa respuesta para la próxima vez.'),
              FAQ_HOME[0], FAQ_HOME[1], FAQ_HOME[4]]
DEMO = [('barberia', 'Barbería'), ('clinica', 'Clínica'), ('restaurante', 'Restaurante'), ('tienda', 'Tienda')]
demo_btns = ''.join(f'<button type="button" class="demo-pick" data-demo-pick="{k}" aria-pressed="{"true" if i == 0 else "false"}">{n}</button>' for i, (k, n) in enumerate(DEMO))
body = f'''  <section class="hero hero--sky hero--about hero--assist" aria-labelledby="h1">
    <div class="sky sky--page sky--about sky--assist" data-sky>
      <div class="about-hero__copy">
        <span class="tag sky__tag">Iguana Assistant</span>
        <h1 class="sky__title" id="h1" data-sky-title>Tu WhatsApp atiende solo</h1>
        <div class="sky__cta">
          <p class="sky__lead">Iguana Assistant responde a tus clientes, agenda sus citas y te avisa cuando hace falta una persona. En WhatsApp e Instagram, a cualquier hora.</p>
          <div class="sky__btns">{btn("Quiero mi asistente", wa("Hola Iguana, me interesa Iguana Assistant"), "lime", lg=True)}{btn("Ver cómo responde", "#demo", "line", lg=True, ext=False)}</div>
        </div>
      </div>
      <div class="asst" data-asst>
        <img class="asst__iguana" src="img/hero/iguana-roca.webp" alt="Una iguana marina sobre una roca volcánica" fetchpriority="high">
        <p class="asst__b asst__b--in" data-bubble>¿Atienden mañana?</p>
        <p class="asst__b asst__b--out" data-bubble>¡Hola! Sí, de 9:00 a 18:00. ¿Te reservo una hora?</p>
        <p class="asst__b asst__b--ok" data-bubble>{icon("check")}<span><b>Cita agendada</b>Mañana, 10:00</span></p>
      </div>
    </div>
  </section>

  <section class="wrap" id="demo" aria-labelledby="demo-t">
    <div class="demo2" data-demo>
      <div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="demo2__copy">
        <span class="tag">Demostración</span>
        <h2 class="ttl" id="demo-t" data-reveal><span class="ttl__main">Míralo responder</span><span class="ttl__sub">Elige un negocio parecido al tuyo.</span></h2>
        <div class="demo2__picks" role="group" aria-label="Tipo de negocio">{demo_btns}</div>
        <p class="demo2__note" data-demo-note></p>
      </div>
      <div class="phone-wrap">
        <div class="phone">
          <div class="phone__screen">
            <div class="phone__status" aria-hidden="true"><span>9:41</span><span class="phone__sys"><i></i><i></i><i></i><b></b></span></div>
            <div class="phone__head"><span class="phone__avatar">{icon("whatsapp")}</span><span><b data-demo-name>Barbería</b><small>Iguana Assistant · en línea</small></span></div>
            <div class="chat" data-demo-chat></div>
            <div class="booked" data-demo-done><span data-demo-ico>{icon("calendar")}</span><span><b></b><span></span></span><span class="booked__ok">{icon("check")}</span></div>
          </div>
        </div>
        <p class="mono">Conversación de ejemplo</p>
      </div>
    </div>
  </section>

  <section class="wrap" aria-labelledby="noche-t">
    <div class="noche" data-noche>
      <span class="noche__astro" data-astro aria-hidden="true"></span>
      <h2 class="ttl" id="noche-t" data-reveal><span class="ttl__main">Mientras tú duermes</span><span class="ttl__sub">Así se ve una noche con Iguana Assistant.</span></h2>
      <ol class="noche__list">{night}</ol>
      <p class="mono">Ejemplo ilustrativo</p>
    </div>
  </section>

  <section class="wrap" id="funciones" aria-labelledby="fun-t">
    <div class="section-head"><h2 class="ttl" id="fun-t" data-reveal><span class="ttl__main">Todo lo que resuelve</span><span class="ttl__sub">Para que tú te quedes con lo que sí necesita de ti.</span></h2></div>
    <ul class="bento">{bento}</ul>
  </section>

  <section class="wrap" id="pasos" aria-labelledby="pas-t">
    <div class="section-head"><h2 class="ttl" id="pas-t" data-reveal><span class="ttl__main">Listo en tres pasos</span><span class="ttl__sub">Nosotros hacemos la parte técnica.</span></h2></div>
    <ol class="lessons">{setup}</ol>
  </section>

  <section class="wrap" id="planes" aria-labelledby="planes-t">
    <div class="section-head">
      <h2 class="ttl" id="planes-t" data-reveal><span class="ttl__main">Elige tu plan</span><span class="ttl__sub">Pagas mes a mes y cambias cuando quieras.</span></h2>
    </div>
    <div class="plans" data-plans>
{plans_grid(full=False)}
    </div>
    <p class="plans-after">¿Quieres ver todo lo que incluye cada uno? <a class="link" href="servicios.html#comparativa">Compara los planes</a></p>
  </section>

  <section class="wrap" id="faq" aria-labelledby="faq-t">
    <div class="faq-card glass">
      <div class="faq-card__head"><span class="tag">Iguana Assistant</span><h2 class="ttl" id="faq-t" data-reveal><span class="ttl__main">Tus dudas</span><span class="ttl__sub">Lo que más nos preguntan sobre el asistente.</span></h2></div>
      <div class="faq-list" data-faq>{faq_items(FAQ_ASSIST)}</div>
    </div>
  </section>

{closing("Que tu próximo cliente " + inl("telefono") + " no espere.", "En 15 minutos vemos qué preguntas puede responder por ti.", "iguana-rocas", "isla-santiago")}
'''
page('assistant.html', 'Iguana Assistant · El chatbot para tu WhatsApp',
     'Iguana Assistant es el chatbot con inteligencia artificial que responde a tus clientes en WhatsApp e Instagram, agenda citas y te avisa cuando hace falta una persona. Desde $15 al mes.',
     body, 'assistant')

# ================================================================== NOSOTROS
ABOUT = [('building', 'Una agencia de IA en Ecuador', 'Ayudamos a las personas y a los negocios a ahorrar tiempo, ordenar sus procesos y adaptarse a un mercado que cambia cada mes.'),
         ('sliders', 'Soluciones a la medida', 'El asistente de WhatsApp es uno de nuestros servicios. También automatizamos tareas, hacemos consultoría y armamos soluciones que nadie más tiene.'),
         ('clock', 'Primero tu tiempo', 'Empezamos con un diagnóstico gratis de 15 minutos y dejamos tu primera automatización funcionando en unos 11 días.')]
about = ''.join(f'<article class="glass" data-flip>{icon(ic, "ig-icon--lg")}<h3 class="h3">{t}</h3><p>{d}</p></article>' for ic, t, d in ABOUT)
TEAM = [('GC', 'CEO · Fundador', 'Gustavo Campana', 'Estrategia y crecimiento. Lidera la visión de Iguana y la relación con cada negocio que se suma.'),
        ('DE', 'CTO · Fundadora', 'Doménica Escobar', 'Tecnología e inteligencia artificial. Diseña cómo funciona todo por dentro para que responda bien.'),
        ('EA', 'CPO · Fundador', 'Esteban Andrade', 'Producto y experiencia. Convierte lo que necesita cada negocio en algo simple de usar desde el primer día.')]
team = ''.join(f'<article class="member glass" data-flip><div class="member__top"><span class="member__init" aria-hidden="true">{ini}</span><span class="mono">{r}</span></div><h3>{n}</h3><p>{d}</p></article>' for ini, r, n, d in TEAM)
body = f'''  <section class="hero hero--sky hero--about" aria-labelledby="h1">
    <div class="sky sky--page sky--about" data-sky>
      <div class="about-hero__copy">
        <span class="tag sky__tag">Nosotros</span>
        <h1 class="sky__title" id="h1" aria-label="Aprendimos de la iguana." data-sky-title>Aprendimos de la {letter_i()}guana.</h1>
        <div class="sky__cta">
          <p class="sky__lead">Somos una agencia de IA ecuatoriana. Ayudamos a los negocios a usar la tecnología para crecer sin dejar de ser quienes son.</p>
          <div class="sky__btns">{btn("Agenda tu diagnóstico gratis", WA_DIAG, "lime", lg=True)}</div>
        </div>
      </div>
      <div class="collage" data-sky-stage>
        <figure><img src="img/fotos/consultoria.webp" alt="Dos personas celebran un acuerdo en una reunión de trabajo"><figcaption class="lg">{icon("chat")}Escuchamos</figcaption></figure>
        <figure><img src="img/fotos/servicios.webp" alt="Tres personas trabajan en una mesa con laptops"><figcaption class="lg">{icon("cog")}Armamos</figcaption></figure>
        <figure><img src="img/fotos/agentes.webp" alt="Dueño de una tienda atiende a una clienta"><figcaption class="lg">{icon("trend")}Tú creces</figcaption></figure>
      </div>
    </div>
  </section>

  <section class="wrap" id="que-es" aria-labelledby="about-t">
    <div class="panel__head">
      <span class="tag">Qué es Iguana</span>
      <h2 class="ttl" id="about-t" data-reveal><span class="ttl__main">IA que trabaja para ti</span><span class="ttl__sub">La ponemos al servicio de los negocios de Ecuador, sin que tengas que aprender a programar.</span></h2>
    </div>
    <div class="about">{about}</div>
  </section>

  <section class="wrap manifesto" aria-labelledby="man-t">
    <div class="sea" data-sea>
      <svg class="sea__ondas" viewBox="0 0 1200 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 20 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0" transform="translate(0 0)"/><path d="M0 20 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0" transform="translate(-30 26)"/><path d="M0 20 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0 q30 -18 60 0 t60 0" transform="translate(-60 52)"/></svg>
      <img class="sea__iguana" src="img/grabados/iguana-nado.webp" alt="" loading="lazy" data-swim>
      <h2 class="ttl" id="man-t" data-reveal><span class="ttl__main">Todas nadan</span><span class="ttl__sub">Solo una se lanzó.</span></h2>
      <div class="sea__card lg">
      <p class="lead">Todas las iguanas saben nadar. La iguana marina de Galápagos fue la única que se metió al mar a buscar comida, donde las demás no se atrevían.</p>
      <p>La IA ya está al alcance de cualquier negocio. Gana quien la usa primero y la adapta a su forma de trabajar. En eso te ayudamos, y la iguana nos enseñó cómo.</p>
      </div>
    </div>
  </section>

  <section class="wrap" id="leccion" aria-labelledby="lec-t">
    <div class="panel__head"><h2 class="ttl" id="lec-t" data-reveal><span class="ttl__main">De la iguana a tu negocio</span><span class="ttl__sub">Lo que ella hizo en Galápagos es lo que hacemos contigo, en tres pasos.</span></h2></div>
    <ol class="lessons">
      <li data-flip><img src="img/grabados/iguana-rocas.webp" alt="" loading="lazy"><p class="lessons__k">La iguana se lanzó</p><h3>Empiezas antes que los demás</h3><p>Un diagnóstico gratis de 15 minutos para elegir la primera tarea.</p></li>
      <li data-flip><img src="img/grabados/iguana-nado.webp" alt="" loading="lazy"><p class="lessons__k">Aprendió a nadar a su manera</p><h3>La IA se adapta a ti</h3><p>Partimos de lo que ya usas. Tu primera automatización queda lista en unos 11 días.</p></li>
      <li data-flip><img src="img/grabados/isla-santiago.webp" alt="" loading="lazy"><p class="lessons__k">Y siguió adelante</p><h3>Mejoramos contigo</h3><p>Cada mes revisamos qué funcionó y elegimos lo siguiente que conviene automatizar.</p></li>
    </ol>
  </section>

  <section class="wrap" id="equipo" aria-labelledby="team-t">
    <div class="section-head"><h2 class="ttl" id="team-t" data-reveal><span class="ttl__main">Quién te acompaña</span><span class="ttl__sub">Las personas detrás de Iguana.</span></h2></div>
    <div class="team">{team}</div>
  </section>

{closing("Sé el próximo negocio " + pill("hero") + " que se adapta.", "Cuéntanos de tu negocio. En 15 minutos te decimos por dónde empezar.", "iguana-rocas", "isla-santacruz")}
'''
page('nosotros.html', 'Nosotros · Iguana', 'Somos una agencia de IA ecuatoriana. Aprendimos de la iguana marina: adaptarse es lo que cuenta.', body, 'nosotros')
print('ok')

# ================================================================== CONTACTO
redes = re.search(r'<div class="footer__social">.*?</div>', footer(), re.S).group(0).replace('footer__social', 'mini-social')
body = f'''  <section class="hero hero--sky" aria-labelledby="h1">
    <div class="sky sky--page sky--short" data-sky>
      <h1 class="sky__title" id="h1" data-sky-title>Hablemos</h1>
      <p class="sky__lead">Cuéntanos de tu negocio. El diagnóstico es gratis y dura 15 minutos.</p>
      <div class="diag-inline" id="diagnostico" data-diag-inline></div>
      <p class="mini-social__t">O búscanos en</p>
      {redes}
    </div>
  </section>

'''
page('contacto.html', 'Contacto · Iguana', 'Habla con Iguana, agencia de inteligencia artificial en Ecuador. Diagnóstico gratis de 15 minutos.', body, current='contacto')

# ================================================================== LEGALES
def legal(name, title, sub, blocks):
    text = ''.join(f'<section id="{i}"><h2>{h}</h2>{t}</section>' for i, h, t in blocks)
    body = f'''  <section class="hero hero--sky" aria-labelledby="h1">
    <div class="sky sky--page sky--short" data-sky>
      <span class="tag sky__tag">Legal</span>
      <h1 class="sky__title sky__title--sm" id="h1" data-sky-title>{title}</h1>
      <p class="sky__lead">{sub}</p>
    </div>
  </section>

  <div class="wrap prose">{text}</div>
'''
    page(name, title + ' · Iguana', sub, body, current='legal')


legal('privacidad.html', 'Política de privacidad', 'Qué datos pedimos, para qué los usamos y cómo controlarlos.', [
    ('quien', 'Quiénes somos', '<p>Iguana es una agencia de inteligencia artificial en Ecuador. Puedes escribirnos por WhatsApp al +593 95 942 0676 para cualquier asunto sobre tus datos.</p>'),
    ('datos', 'Qué datos tratamos', '<p>El diagnóstico te pregunta por tu tipo de negocio, lo que quieres resolver, el tiempo que te toma, cuándo quieres empezar, tu presupuesto y tu nombre. Esas respuestas se quedan en tu navegador hasta que tú decides enviarlas por WhatsApp.</p>'),
    ('uso', 'Para qué los usamos', '<p>Para responderte, preparar tu diagnóstico y enviarte una propuesta. No vendemos tus datos.</p>'),
    ('terceros', 'Servicios de terceros', '<p>La conversación ocurre en WhatsApp, de Meta, con sus propias condiciones. La página carga tipografías de Google Fonts, que recibe tu dirección IP al entregarlas.</p>'),
    ('cookies', 'Cookies', '<p>Esta página no usa cookies de publicidad ni herramientas de análisis.</p>'),
    ('derechos', 'Tus derechos', '<p>Según la Ley Orgánica de Protección de Datos Personales del Ecuador puedes pedir acceso, corrección, eliminación u oposición al uso de tus datos, y retirar tu consentimiento. Escríbenos por WhatsApp y lo atendemos.</p>'),
])
legal('terminos.html', 'Términos y condiciones', 'Las reglas de uso de esta página y de nuestros planes.', [
    ('sitio', 'Uso de la página', '<p>La información de esta página es orientativa. La calculadora entrega una estimación y no una promesa de resultado.</p>'),
    ('diagnostico', 'Diagnóstico', '<p>El diagnóstico dura unos 15 minutos, no tiene costo y no te obliga a contratar.</p>'),
    ('planes', 'Planes y pagos', '<p>Los precios publicados están en dólares e incluyen IVA. Se pagan mes a mes, sin contrato de permanencia. El alcance final y el plazo constan en la propuesta que apruebas.</p>'),
    ('marca', 'Propiedad', '<p>La marca Iguana y el contenido de esta página pertenecen a Iguana. Tus datos y los de tus clientes son tuyos.</p>'),
    ('cambios', 'Cambios', '<p>Podemos actualizar estos términos. La versión vigente es la publicada en esta página.</p>'),
])
