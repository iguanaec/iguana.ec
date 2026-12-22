# v2: diseño al estilo de Ploy con la marca de Iguana

Las 4 páginas (`v2/index.html`, `servicios.html`, `precios.html`, `nosotros.html`) se generan con `python3 docs/build_pages.py`.
Nav, footer y botón flotante salen de ese script. Los textos no llevan guiones de ningún tipo.

## Tipografía

- Títulos: `--font-heading: "FK Screamer", "Anton"` en mayúscula. **Solo** el H1 de cada página y un titular por panel (máximo 92 px y 60 px).
- Todo lo demás (cifras, precios, horas de la calculadora, "11 días", equipo): Plus Jakarta Sans 800.
- FK Screamer es de pago. Al subir el archivo con licencia a `v2/fonts/fk-screamer.woff2` y descomentar el `@font-face` de `v2/css/iguana.css`, cambia en todo el sitio.

## Opacidades (solo tonos Iguana)

Variables en `v2/css/iguana.css`: tinta al 70, 58, 55, 25, 16, 8 y 6 %; lima al 60, 42 y 18 %; blanco al 94 y 60 %.

- Paneles: lima 42 % (`panel--lime`), lima 18 % (`panel--mint`) y tinta 6 % (`panel--mist`), con un resplandor lima que se mueve con el scroll.
- Tarjetas translúcidas (`.glass`): blanco al 60 % con desenfoque y respaldo sólido.
- Logos de herramientas al 25 % (55 % al pasar el mouse). Frases que pasan de tinta 25 % a tinta completa con el scroll.

## Animaciones

GSAP 3.15.1 con ScrollTrigger y SplitText (licencia estándar sin costo), guardados en `v2/js/vendor/`. Todo está en `v2/js/anim.js`; las pestañas, los acordeones y la calculadora en `v2/js/site.js`.

- Con movimiento reducido, sin JS o si GSAP no carga, todo el contenido queda visible y quieto.
- Nada fija el scroll durante varias pantallas: las animaciones usan el recorrido normal.

## Estructura (altura aproximada en escritorio)

| Página | Altura | Secciones |
|---|---|---|
| Inicio | 7.400 px | aviso y hero · herramientas · cifras · chat de WhatsApp con 3 beneficios · servicios en pestañas · cómo empezamos · calculadora · planes · preguntas · cierre |
| Servicios | 4.000 px | hero · ejemplos · 4 servicios en pestañas (anclas `#agentes-ia`, `#automatizacion`, `#consultoria`, `#a-medida`) · preguntas · cierre |
| Precios | 4.000 px | hero · planes · comparativa · preguntas de pagos y planes · cierre |
| Nosotros | 3.600 px | hero de mar · manifiesto · lo que aprendimos de la iguana · "11 días" · equipo · cierre |

## Pendiente

- Los créditos de las fotos están en `docs/creditos-fotos.md` de la rama principal del repositorio. Las fotos de `v2/img/fotos/` son las mismas de la versión anterior (Unsplash).
- Faltan fotos propias de servicios y del equipo.

## Ronda 3: Inicio más largo, títulos con gráficos y Nosotros con la historia de la iguana

- **Inicio sin precios.** Los planes viven solo en `precios.html`. La calculadora muestra el nombre del plan, sin precio, y enlaza a "Ver precios y planes".
- **Secciones nuevas del Inicio:** "Soluciones listas" (panel `panel--mist`, dos filas de tarjetas que se deslizan en sentidos opuestos) y "La iguana marina se adaptó" (panel `panel--ink` con tres datos y botón a Nosotros).
- **Gráficos en los títulos.** Ayudantes del generador: `pill(foto)` (foto en píldora), `inl(grabado, clase)` (grabado en línea), `swap([...])` (palabra rotativa del hero) y `letter_i()` (la "I" de IGUANA hecha con la iguana nadando). GSAP los anima con rebote, parallax y balanceo; sin JS o con movimiento reducido quedan quietos y el título se lee completo.
- **Nosotros** cuenta qué es Iguana y la iguana marina en seis datos (dato grande + "En Iguana:"). Las cifras vienen de Wikipedia (Iguana marina, Amblyrhynchus cristatus) y deben confirmarse con una fuente científica antes de publicar.
- **Grabados generados con Higgsfield** (`gpt_image_2_6`, calidad baja, 1k): `reloj`, `telefono`, `tienda`, `engranaje`, `sol`, `alga`, `tortuga` en `v2/img/grabados/`. Estilo: grabado a tinta con fondo transparente exterior, WebP de 360 px (24 a 67 KB). Prompt base: "Vintage pen and ink cross-hatched engraving illustration of ..., black ink lines on a plain white background, no text, no color, single object centered". Costo total: 5,25 de 7,6 créditos. No se generó video (35 créditos por 5 s).

## Ronda 4: móvil, sin datos de la iguana y diagnóstico con filtro

- **Se quitaron** el bloque oscuro de la iguana del Inicio y la sección de seis datos de Nosotros (inmersión de 15 minutos, encogimiento, sal, sol, algas) junto con su fuente y los grabados `sol` y `alga`. Quedan la "I" iguana del título, el manifiesto y los grabados decorativos. Ya no hay cifras científicas que confirmar.
- **Diagnóstico con filtro.** Todo botón o enlace al diagnóstico (`data-diag`) abre un `<dialog>` de 5 preguntas: tipo de negocio, qué quiere quitarse de encima, tiempo que pierde al día, cuándo quiere empezar y si puede invertir desde $15 al mes. Si respondió "Aún no tengo negocio", "Solo estoy mirando", "Solo estoy investigando" o no acepta el presupuesto, se corta ahí con un mensaje amable y salidas a la calculadora, los precios o Instagram, y no se abre WhatsApp. Quien pasa deja su nombre y se abre WhatsApp con las respuestas escritas (y el cálculo de la calculadora si lo usó). Las preguntas y los motivos de salida viven en `v2/js/site.js` (`Q` y `OUT`); el diálogo se genera en `DIAG` de `docs/build_pages.py`. Sin JS o sin `<dialog>`, los enlaces siguen yendo directo a WhatsApp. No se guarda nada en servidor.
- **Móvil.** Pestañas de servicios en cuadrícula (3 pestañas: dos arriba y una abajo en pantallas chicas), pasos de "Cómo empezamos" en una columna, tabla comparativa de Precios sin recorte lateral y diálogo como hoja inferior con botones de 54 px.

## Ronda 5: Servicios y precios en una sola página

- `precios.html` desapareció. `servicios.html` ahora lleva servicios, planes (`#planes`), comparativa y preguntas juntas. Los enlaces a precios van a `servicios.html#planes`.
- El menú ya no tiene desplegable: un solo enlace "Servicios y precios" (y Nosotros). Las anclas `servicios.html#agentes-ia`, `#automatizacion`, `#consultoria` y `#a-medida` siguen abriendo su pestaña.

## Ronda 6

- Todo botón de WhatsApp (planes, "Cotizar", pestañas, tarjetas, cierre, flotante, hoja del menú) pasa por el diagnóstico. `btn()` añade `data-diag` a cualquier enlace `wa.me`; el listener va en fase de captura y el plan elegido se agrega al mensaje final ("Me interesa: ..."). Solo el enlace social del pie va directo.
- "Tu negocio abrió": los beneficios aparecen solos al entrar (`ST.batch`) y el chat arranca al 92 % y dura unos 4 s.
- Menú móvil: pantalla completa gris Iguana con desenfoque, enlaces grandes numerados con entrada escalonada, botón que se vuelve X, bloqueo de scroll y cierre con Esc, toque fuera o navegación.
- Sin fuentes citadas. Las cifras de terceros se reemplazaron por una banda en movimiento con datos propios (`#cifras`, `BAND`).
- "Cómo empezamos" en móvil: línea de tiempo vertical con la línea dibujada por scroll.
- Header: el enlace dice "Servicios" y se mantiene "Nosotros".

## Ronda 7: hero del cielo

Hero del Inicio rehecho como la referencia (Wingly): degradado de cielo a lima, título en lima detrás del sujeto, iguana sobre roca recortada, nubes de contorno, ondas lima al frente, tarjetas oscuras flotantes y píldora lima de CTA. Capas en `v2/img/hero/` (recortadas de la imagen enviada con OpenCV). Entrada por capas con GSAP, nubes y tarjetas flotando, título con parallax.

## Ronda 8

- Una sola línea gráfica sobre blanco: títulos condensados en mayúsculas, botones píldora con círculo y flecha (cambia la regla anterior de botones sin flecha), menú plano, tarjetas oscuras, nubes de contorno.
- Secciones y heroes a sangre, sin márgenes. El banner del Inicio conserva el cielo azul a verde.
- Movimiento sutil: flotación de pocos píxeles, marquesinas más lentas, sin rebotes.

## Ronda 9

- Banner de cielo en las 3 páginas. Secciones con color alterno: lima, lima suave, celeste, bloques de cielo y blanco.
- El header fijo al bajar no lleva el botón grande; en móvil tampoco arriba. Menú abierto con el degradado azul.

## Ronda 10

- Sin bloques verdes ni carrusel lima. Titulares con jerarquía: `.ttl__main` grande y `.ttl__sub` ligera, en todas las páginas.
- Servicios del Inicio en carrusel de tarjetas. "Cómo empezamos" es un mazo que se descarta al hacer scroll.
- Calculadora nueva por botones. Página `contacto.html`. Menú: Inicio, Servicios, Nosotros, Contáctanos. Logo más grande.

## Ronda 11

- Logo lima sobre azul, menú y footer; verde oscuro sobre blanco.
- Mazo: se van las 5 tarjetas y queda la iguana con las tarjetas regadas, clicables, con botón Volver. Dibujos en lugar de números.
- Diagnóstico con la línea gráfica de cielo. Sin avances dobles; WhatsApp solo se abre al tocar el botón.
- Footer compacto: Inicio, Nosotros, redes y legales.

## Ronda 12

- Los botones del diagnóstico usan `#diagnostico` (sin enlace a WhatsApp): el visor ya no abre la redirección encima.
- Header de vidrio con logo blanco; el verde oscuro pasa a azul noche. Vidrio líquido en header, tarjetas sobre color y botón flotante.
- iPhone 16, footer completo con íconos y legales (`privacidad.html`, `terminos.html`, borradores por revisar).
- Banner propio en Nosotros, precios en azul noche, comparativa de un plan a la vez en móvil, 5 preguntas, diagnóstico dentro de Contacto.

## Ronda 13

- El azul noche pasa a gris oscuro. Header transparente arriba y vidrio gris al bajar.
- Los botones de WhatsApp abren WhatsApp directo (sin filtro); los de diagnóstico abren el diagnóstico.
- Diagnóstico en dos columnas; Contacto con redes pequeñas. Más movimiento en el hero.

## Ronda 14

- Nubes por sección con tamaños y capas distintas (`DECOR` en el generador); Contacto suma iguana, islas y tortuga.
- Precios claros con las islas; banner de Nosotros en cielo claro; "De la iguana a tu negocio" reemplaza el bloque de 11 días.
- Servicios en el footer, sin franja blanca antes del footer, botón de menú centrado.

## Ronda 15

- Nubes solo en huecos libres: `site.js` las reubica (o las oculta) para que no queden sobre textos ni controles.
- Espaciado único entre secciones, sin cortes; celeste sólido en algunas en lugar del degradado.
- Precios: tres tarjetas, "A medida" en franja y comparativa plegada. Contacto con menos elementos.
- Header claro de vidrio al bajar; titular del Inicio detrás de la iguana; sin "Ver servicios".
