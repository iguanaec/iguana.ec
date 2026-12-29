/* iguana.ec v2 · Comportamiento común: nav, marquesinas, formulario de WhatsApp, pestañas, acordeones y calculadora.
   Funciona sin GSAP; si GSAP está cargado y no hay movimiento reducido, suma transiciones. Las animaciones con scroll viven en js/anim.js. */
(function () {
  var g = window.gsap;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var animate = !!g && !reduce;
  var $ = function (id) { return document.getElementById(id); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Nav: fondo blanco cuando se deja atrás el inicio del banner ---------- */
  (function () {
    var bar = $('nav');
    if (!bar) return;
    var last = window.scrollY, back = false;
    // Al subir, el header vuelve con un desenfoque suave; al bajar y al inicio de la página va sin fondo
    var paint = function () {
      var y = window.scrollY;
      if (Math.abs(y - last) > 2) { back = y < last; last = y; }
      bar.classList.toggle('is-solid', y > 24);
      bar.classList.toggle('is-back', y > 24 && (back || !animate));
      tone();
    };
    // Header de escritorio sin fondo: logo, enlaces y botón toman el color que contrasta con lo que tienen detrás
    var bits = $$('.nav__logo, .nav__link, .nav__right .btn, .nav__burger', bar);
    // Color que hay detrás de un punto del header: [r, g, b]
    var SKY = [[0, 44, 99, 180], [.45, 75, 143, 220], [.78, 159, 208, 243], [1, 255, 255, 255]];
    var mix = function (at) {
      for (var i = 1; i < SKY.length; i++) if (at <= SKY[i][0]) {
        var a = SKY[i - 1], b = SKY[i], k = (at - a[0]) / (b[0] - a[0]);
        return [1, 2, 3].map(function (n) { return Math.round(a[n] + (b[n] - a[n]) * k); });
      }
      return [255, 255, 255];
    };
    var behind = function (x, y) {
      var list = document.elementsFromPoint(x, y);
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        if (bar.contains(el) || el.closest('.sheet, .float-wa')) continue;
        if (el.tagName === 'IMG' && /fotos\//.test(el.src)) return [40, 48, 62];
        var r = el.getBoundingClientRect(), at = Math.max(0, (y - r.top) / r.height);
        if (el.matches('.sky, .calc2')) return mix(at);
        if (el.matches('.sea, .offer, .diag__card')) return [58, 121, 200];
        var c = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
        if (c && (c.length < 4 || +c[3] > .5)) return c.slice(0, 3).map(Number);
        if (el.tagName === 'SECTION' && /220, 239, 255/.test(getComputedStyle(el).backgroundImage + getComputedStyle(el, '::before').backgroundImage) && y - r.top > 90 && r.bottom - y > 90) return [220, 239, 255];
      }
      return [255, 255, 255];
    };
    function tone() {
      bits.forEach(function (b) {
        var r = b.getBoundingClientRect();
        if (!r.width) return;
        var c = behind(r.left + r.width / 2, 42);
        b.classList.toggle('on-dark', c[0] * .299 + c[1] * .587 + c[2] * .114 < 158);
      });
    }
    var due = false;
    var later = function () { if (!due) { due = true; requestAnimationFrame(function () { due = false; paint(); }); } };
    window.addEventListener('scroll', later, { passive: true });
    window.addEventListener('resize', later);
    window.addEventListener('load', later);
    paint();
  })();

  /* ---------- Iguana Assistant: demostración por tipo de negocio ---------- */
  (function () {
    var root = document.querySelector('[data-demo]');
    if (!root) return;
    var TALK = {
      barberia: ['Barbería', ['Hola, ¿cuánto cuesta corte y barba?', 'Hola, el corte con barba cuesta $12 y toma 45 minutos. ¿Te reservo?', 'Sí, el sábado', 'Tengo libre a las 10:00. Te lo dejo anotado y te escribo el viernes.'], ['calendar', 'Cita agendada', 'Sábado 10:00 · Corte y barba'], 'Da el precio, ofrece un horario libre y deja la cita en la agenda.'],
      clinica: ['Clínica', ['Necesito cambiar mi cita de mañana', 'Claro. Tienes control a las 9:00. ¿Prefieres el jueves a las 11:00 o a las 16:00?', 'Jueves a las 16:00', 'Listo, tu cita quedó para el jueves a las 16:00.'], ['refresh', 'Cita cambiada', 'Jueves 16:00 · Control'], 'Encuentra la cita, propone otras horas y libera el espacio anterior.'],
      restaurante: ['Restaurante', ['¿Hacen eventos para 30 personas?', '¡Sí! ¿Qué día lo necesitas y a qué hora?', 'El 14, en la noche. Quiero un menú especial', 'Le paso tu pedido a la persona encargada para que arme el menú contigo.'], ['users', 'Pasó a una persona', 'Evento · 30 personas'], 'Pide los datos que faltan y te pasa la conversación cuando hace falta.']
    };
    var chat = root.querySelector('[data-demo-chat]'), end = root.querySelector('[data-demo-done]'), note = root.querySelector('[data-demo-note]');
    var picks = $$('[data-demo-pick]', root), tl = null;
    var show = function (key) {
      var t = TALK[key];
      picks.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.demoPick === key)); });
      root.querySelector('[data-demo-name]').textContent = t[0];
      note.textContent = t[3];
      chat.innerHTML = t[1].map(function (m, i) { return '<div class="msg ' + (i % 2 ? 'msg--bot' : 'msg--in') + '">' + m + '</div>'; }).join('');
      root.querySelector('[data-demo-ico] use').setAttribute('href', '#i-' + t[2][0]);
      end.querySelector('b').textContent = t[2][1];
      end.querySelector('b + span').textContent = t[2][2];
      if (tl) tl.kill();
      if (!animate) return;
      g.set(end, { clearProps: 'all' });
      tl = g.timeline().fromTo(note, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .4 }, 0);
      $$('.msg', chat).forEach(function (m, i) { tl.fromTo(m, { opacity: 0, y: 18, scale: .86, transformOrigin: i % 2 ? '100% 100%' : '0% 100%' }, { opacity: 1, y: 0, scale: 1, duration: .45, ease: 'back.out(1.6)' }, .15 + i * .75); });
      tl.fromTo(end, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .5, ease: 'power3.out' }, 3.2);
    };
    root.addEventListener('click', function (e) { var b = e.target.closest('[data-demo-pick]'); if (b) show(b.dataset.demoPick); });
    show('barberia');
    if (animate && 'IntersectionObserver' in window) {
      tl.pause(0);
      new IntersectionObserver(function (en, io) { if (en[0].isIntersecting) { io.disconnect(); if (tl.paused()) tl.play(); } }, { threshold: .35 }).observe(root.querySelector('.phone'));
    }
  })();

  /* ---------- Nav: menú móvil a pantalla completa ---------- */
  (function () {
    var burger = document.querySelector('.nav__burger'), sheet = $('sheet');
    if (!burger || !sheet) return;
    var links = $$('.sheet__link, .sheet__cta', sheet), html = document.documentElement;
    function set(open) {
      if (open === (burger.getAttribute('aria-expanded') === 'true')) return;
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      html.classList.toggle('is-menu', open);
      if (open) {
        sheet.hidden = false;
        if (animate) {
          g.fromTo(sheet, { opacity: 0 }, { opacity: 1, duration: .3, ease: 'power2.out' });
          g.fromTo(links, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .08, delay: .1, ease: 'power3.out', clearProps: 'transform,opacity' });
        }
      } else if (animate) {
        g.to(sheet, { opacity: 0, duration: .22, ease: 'power1.in', onComplete: function () { sheet.hidden = true; g.set(sheet, { clearProps: 'opacity' }); } });
      } else sheet.hidden = true;
    }
    burger.addEventListener('click', function (e) { e.stopPropagation(); set(burger.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    sheet.addEventListener('click', function (e) { if (e.target === sheet || e.target.closest('a')) set(false); });
    window.matchMedia('(min-width: 901px)').addEventListener('change', function (m) { if (m.matches) { set(false); sheet.hidden = true; } });
  })();

  /* ---------- Marquesinas: se duplica cada pista para un bucle continuo ---------- */
  $$('[data-marquee]').forEach(function (track) {
    Array.prototype.slice.call(track.children).forEach(function (li) {
      var c = li.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      $$('a, button', c).forEach(function (el) { el.tabIndex = -1; });
      track.appendChild(c);
    });
  });

  /* ---------- Diagnóstico con filtro: 5 preguntas y solo pasa a WhatsApp quien de verdad quiere empezar ----------
     Sin JS o sin <dialog>, los enlaces siguen yendo directo a WhatsApp. */
  var dlg = $('diag');
  if (dlg && typeof dlg.showModal === 'function') {
    var view = $('diag-view'), stepEl = $('diag-step'), bar = dlg.querySelector('.diag__bar span');
    var WA = 'https://wa.me/593992499566';
    var CORREO = 'https://formsubmit.co/ajax/iguanacorpec@gmail.com';
    // Cada opción: [texto, frase para el mensaje, motivo de salida si no califica]
    var Q = [
      { t: '¿Qué tipo de negocio tienes?', o: [['Consultorio o clínica'], ['Salón o barbería'], ['Tienda'], ['Restaurante o cafetería'], ['Taller o servicios'], ['Varias sedes'], ['Otro negocio'], ['Aún no tengo negocio', '', 'nobiz']] },
      { t: '¿Qué quieres quitarte de encima?', o: [['Responder a los clientes', 'responder a los clientes'], ['Agendar citas', 'agendar citas'], ['Cobros y recordatorios', 'cobros y recordatorios'], ['Pedidos e inventario', 'pedidos e inventario'], ['Reportes y seguimiento', 'reportes y seguimiento'], ['Solo estoy mirando', '', 'mirando']] },
      { t: '¿Cuánto tiempo pierdes al día en tareas repetitivas?', o: [['Menos de 30 min', 'menos de 30 minutos'], ['De 30 min a 1 h', 'entre 30 minutos y 1 hora'], ['De 1 a 2 h', 'entre 1 y 2 horas'], ['Más de 2 h', 'más de 2 horas']] },
      { t: '¿Cuándo quieres empezar?', o: [['Esta semana', 'esta semana'], ['Este mes', 'este mes'], ['El próximo mes', 'el próximo mes'], ['Solo estoy investigando', '', 'tarde']] },
      { t: 'Los planes parten desde $15 al mes. ¿Puedes invertir eso en tu negocio?', o: [['Sí, desde $15 al mes', 'desde $15 al mes'], ['Aún no', '', 'precio'], ['Primero quiero ver los precios', '', 'precio']] }
    ];
    var OUT = {
      nobiz: ['Todavía es pronto', 'El diagnóstico es para negocios que ya están funcionando. Cuando abras, vuelve y en 15 minutos vemos por dónde empezar.'],
      mirando: ['Elige primero una tarea', 'El diagnóstico rinde más cuando llegas con una tarea concreta que quieres quitarte de encima. La calculadora te ayuda a descubrir cuál te cuesta más tiempo.'],
      tarde: ['Vuelve cuando quieras empezar', 'Atendemos primero a los negocios que quieren arrancar pronto. Mientras investigas, mira los servicios y los precios, y escríbenos cuando estés listo.'],
      precio: ['Mira los precios primero', 'Los planes parten desde $15 al mes, con IVA y configuración incluidos. Revisa la comparativa y, si te encaja, vuelve y hacemos el diagnóstico.']
    };
    var ans = [], cur = 0, opener = null, busy = false;
    var esc = function (t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };

    var render = function (html, label, pct, nodes) {
      view.innerHTML = html;
      stepEl.textContent = label;
      bar.style.width = pct + '%';
      var h = view.querySelector('.diag__q');
      if (h && !quiet) h.focus({ preventScroll: true });
      if (animate) g.fromTo(view.querySelectorAll(nodes || '.diag__q, .opt, .diag__form, .diag__note, p, .diag__exits a'), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .35, stagger: .035, ease: 'power3.out', clearProps: 'opacity,transform' });
    };
    var ask = function (i) {
      cur = i;
      var q = Q[i];
      var opts = q.o.map(function (o, n) {
        return '<button type="button" class="opt" data-n="' + n + '" aria-pressed="' + (ans[i] === n) + '">' + esc(o[0]) + '</button>';
      }).join('');
      render('<h2 class="diag__q" id="diag-t" tabindex="-1">' + q.t + '</h2><div class="diag__opts" role="group" aria-labelledby="diag-t">' + opts + '</div>' +
        (i ? '<button type="button" class="diag__back">Atrás</button>' : ''), 'Pregunta ' + (i + 1) + ' de 5', (i / 6) * 100);
    };
    var askName = function () {
      cur = 5;
      render('<h2 class="diag__q" id="diag-t" tabindex="-1">Casi listo. ¿Cómo te llamas?</h2>' +
        '<form class="diag__form" novalidate><label class="sr-only" for="diag-name">Tu nombre y el de tu negocio</label>' +
        '<input id="diag-name" name="name" type="text" required minlength="2" maxlength="80" autocomplete="name" placeholder="Tu nombre y el de tu negocio">' +
        '<label class="sr-only" for="diag-tel">Tu número de WhatsApp</label>' +
        '<input id="diag-tel" name="tel" type="tel" required maxlength="20" autocomplete="tel" inputmode="tel" placeholder="Tu número de WhatsApp">' +
        '<p class="diag__err" id="diag-err" role="alert" hidden>Escribe tu nombre y un número de WhatsApp válido.</p>' +
        '<button class="btn btn--solid btn--lg" type="submit">Continuar</button></form>' +
        '<p class="diag__note">Recibimos tus respuestas por correo y en el siguiente paso puedes enviarlas por WhatsApp.</p><button type="button" class="diag__back">Atrás</button>', 'Último paso', (5 / 6) * 100);
    };
    var message = function (who) {
      var pick = function (i) { return Q[i].o[ans[i]]; };
      var m = 'Hola Iguana, soy ' + who + '. Tengo ' + pick(0)[0].toLowerCase() + '. Quiero resolver: ' + pick(1)[1] + '. Pierdo ' + pick(2)[1] +
        ' al día en tareas repetitivas. Quiero empezar ' + pick(3)[1] + ' y puedo invertir ' + pick(4)[1] + '. Quiero mi diagnóstico gratis.';
      if (topic) m += ' Me interesa: ' + topic + '.';
      return m + (window.IG_CALC ? ' ' + window.IG_CALC : '');
    };
    // Copia del diagnóstico al correo de Iguana; si falla, WhatsApp sigue funcionando
    var enviarCorreo = function (who, tel) {
      var datos = { _subject: 'Nuevo diagnóstico: ' + who, _template: 'table', _captcha: 'false', Nombre: who, WhatsApp: tel };
      ['Negocio', 'Quiere resolver', 'Tiempo que pierde', 'Cuándo empezar', 'Presupuesto'].forEach(function (k, i) { datos[k] = Q[i].o[ans[i]][0]; });
      if (topic) datos['Le interesa'] = topic;
      if (window.IG_CALC) datos['Calculadora'] = window.IG_CALC;
      fetch(CORREO, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(datos) }).catch(function () {});
    };
    var done = function (url) {
      render('<h2 class="diag__q" id="diag-t" tabindex="-1">Listo, abre tu chat</h2><p>Tus respuestas ya están escritas. Toca el botón para enviarlas.</p>' +
        '<div class="diag__exits"><a class="btn btn--solid btn--lg" href="' + url + '" target="_blank" rel="noopener">Abrir WhatsApp</a><button type="button" class="btn btn--line btn--lg" data-diag-close>Cerrar</button></div>', 'Enviado', 100);
    };
    var fail = function (key) {
      var o = OUT[key];
      render('<h2 class="diag__q" id="diag-t" tabindex="-1">' + o[0] + '</h2><p>' + o[1] + '</p>' +
        '<div class="diag__exits"><a class="btn btn--solid btn--lg" href="index.html#calculadora" data-diag-close>Usar la calculadora</a><a class="btn btn--line btn--lg" href="servicios.html#planes">Ver precios y planes</a>' +
        '<a class="btn btn--line btn--lg" href="https://www.instagram.com/iguana.ec" target="_blank" rel="noopener">Seguir a Iguana</a></div>', 'Gracias por tu interés', 100);
    };
    // El plan o servicio elegido en otra página llega en ?interes=
    var topic = (new URLSearchParams(location.search).get('interes') || '').replace(/^(me interesa|quiero)\s+/i, '').slice(0, 120), quiet = false, inline = document.querySelector('[data-diag-inline]');
    if (!topic && inline) topic = inline.dataset.topic || '';
    var open = function (from) {
      var bur = document.querySelector('.nav__burger');
      if (bur && bur.getAttribute('aria-expanded') === 'true') bur.click();
      opener = from || document.activeElement;
      var q = (from && from.dataset.topic) || '';
      if (q && q.indexOf('diagnóstico gratis') < 0) topic = q.replace(/^Hola Iguana,?\s*/i, '').replace(/\.$/, '');
      if (inline) {
        inline.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        var first = view.querySelector('.diag__q');
        if (first) first.focus({ preventScroll: true });
        return;
      }
      ans = [];
      ask(0);
      dlg.showModal();
      document.documentElement.classList.add('is-diag');
      var h = view.querySelector('.diag__q');
      if (h) h.focus({ preventScroll: true });
    };
    var close = function () { if (dlg.open) dlg.close(); };

    view.addEventListener('click', function (e) {
      var o = e.target.closest('.opt');
      if (busy) return;
      if (o) {
        busy = true;
        var n = +o.dataset.n, pick = Q[cur].o[n];
        ans[cur] = n;
        $$('.opt', view).forEach(function (b) { b.setAttribute('aria-pressed', String(b === o)); });
        setTimeout(function () {
          busy = false;
          if (pick[2]) fail(pick[2]);
          else if (cur < Q.length - 1) ask(cur + 1);
          else askName();
        }, animate ? 180 : 0);
        return;
      }
      if (e.target.closest('.diag__back')) { if (cur === 5) ask(4); else ask(cur - 1); }
    });
    view.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = $('diag-name'), who = input.value.trim();
      var phone = $('diag-tel'), tel = phone.value.trim();
      var mal = who.length < 2 ? input : (tel.replace(/\D/g, '').length < 9 ? phone : null);
      input.removeAttribute('aria-invalid'); phone.removeAttribute('aria-invalid');
      if (mal) { $('diag-err').hidden = false; mal.setAttribute('aria-invalid', 'true'); mal.focus(); return; }
      enviarCorreo(who, tel);
      var url = WA + '?text=' + encodeURIComponent(message(who));
      done(url);
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-diag-close]')) close(); });
    dlg.addEventListener('close', function () {
      document.documentElement.classList.remove('is-diag');
      if (opener && opener.focus) opener.focus({ preventScroll: true });
    });
    if (inline) {
      // En Contacto el diagnóstico vive dentro de la página
      inline.appendChild(dlg.querySelector('.diag__card'));
      inline.querySelector('.diag__x').remove();
      quiet = true;
      ask(0);
      quiet = false;
    }
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-diag]');
      if (!t || e.button || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      try { open(t); } catch (er) { dlg.setAttribute('open', ''); }
    }, true);
  }

  /* ---------- Pestañas (servicios) ---------- */
  $$('[data-tabs]').forEach(function (root) {
    var tabs = $$('[role="tab"]', root), panels = $$('[role="tabpanel"]', root);
    var ind = root.querySelector('.tabs__ind'), list = root.querySelector('[role="tablist"]');
    var current = 0;
    root.classList.add('tabs--js');

    function place() {
      var t = tabs[current];
      ind.style.width = t.offsetWidth + 'px';
      ind.style.height = t.offsetHeight + 'px';
      ind.style.transform = 'translate(' + t.offsetLeft + 'px,' + t.offsetTop + 'px)';
    }
    function show(i, withMotion) {
      if (i === current) return;
      var oldP = panels[current], newP = panels[i];
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
      current = i;
      place();
      newP.classList.add('is-active');
      if (animate && withMotion) {
        g.killTweensOf([oldP, newP]);
        g.to(oldP, { autoAlpha: 0, y: -12, duration: .22, ease: 'power2.in', onComplete: function () {
          oldP.classList.remove('is-active');
          g.set(oldP, { clearProps: 'opacity,visibility,transform' });
        } });
        g.fromTo(newP, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: .5, delay: .12, ease: 'power3.out', clearProps: 'opacity,visibility,transform' });
        var img = newP.querySelector('.tabpanel__media img');
        if (img) g.fromTo(img, { clipPath: 'inset(0 100% 0 0)', scale: 1.12 }, { clipPath: 'inset(0 0% 0 0)', scale: 1, duration: .9, delay: .12, ease: 'power3.inOut', clearProps: 'clipPath,transform' });
        g.from(newP.querySelectorAll('.tabpanel__body > *'), { y: 16, opacity: 0, duration: .5, delay: .2, stagger: .06, ease: 'power3.out', clearProps: 'opacity,transform' });
      } else {
        oldP.classList.remove('is-active');
      }
    }
    tabs.forEach(function (t, i) { t.addEventListener('click', function () { show(i, true); }); });
    list.addEventListener('keydown', function (e) {
      var k = e.key, n = tabs.length, to = -1;
      if (k === 'ArrowRight' || k === 'ArrowDown') to = (current + 1) % n;
      else if (k === 'ArrowLeft' || k === 'ArrowUp') to = (current - 1 + n) % n;
      else if (k === 'Home') to = 0;
      else if (k === 'End') to = n - 1;
      if (to < 0) return;
      e.preventDefault();
      tabs[to].focus();
      show(to, true);
    });
    // Un enlace con ancla (servicios.html#consultoria) abre su pestaña
    function fromHash(scroll) {
      var id = decodeURIComponent((location.hash || '').slice(1));
      var idx = panels.findIndex(function (p) { return p.id === id; });
      if (idx < 0) return;
      show(idx, false);
      if (scroll) setTimeout(function () { root.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }, 60);
    }
    window.addEventListener('hashchange', function () { fromHash(true); });
    window.addEventListener('resize', place);
    place();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    window.addEventListener('load', function () { place(); fromHash(true); });
    fromHash(false);
  });

  /* ---------- Preguntas frecuentes: apertura con altura animada ---------- */
  $$('[data-faq] details').forEach(function (d) {
    var sum = d.querySelector('summary'), body = d.querySelector('.qa__body');
    if (!sum || !body) return;
    sum.addEventListener('click', function (e) {
      if (!animate) return;
      e.preventDefault();
      g.killTweensOf(body);
      if (d.open) {
        d.classList.add('is-closing');
        g.to(body, { height: 0, duration: .35, ease: 'power2.inOut', onComplete: function () {
          d.open = false; d.classList.remove('is-closing'); g.set(body, { clearProps: 'height' });
        } });
      } else {
        d.open = true;
        g.fromTo(body, { height: 0 }, { height: 'auto', duration: .45, ease: 'power2.out', clearProps: 'height' });
      }
    });
  });

  /* ---------- Calculadora: de 1 a 5+ tareas al día y de 5 min a 2 h+ cada una ---------- */
  var form = $('calc');
  if (form) {
    var MIN = [5, 15, 30, 60, 90, 120];
    var MIN_LABEL = ['5 min', '15 min', '30 min', '1 h', '1 h 30', '2 h o más'];
    var shown = { h: 0 }, first = true;
    var plan = function (h, multi) {
      if (multi) return { name: 'A medida', label: 'A medida · hablemos' };
      if (h < 10) return { name: 'Básico', label: 'Básico' };
      if (h <= 40) return { name: 'Estándar', label: 'Estándar' };
      return { name: 'Pro', label: 'Pro' };
    };
    var calc = function () {
      var t = +form.querySelector('[name="tareas"]:checked').value, i = +form.querySelector('[name="tiempo"]:checked').value;
      var tText = (t === 5 ? '5 o más' : String(t)) + (t === 1 ? ' tarea' : ' tareas');
      var h = Math.round(t * (MIN[i] / 60) * 22 * 0.7);
      var p = plan(h, $('c-sedes').checked);
      $('r-dias').textContent = Math.max(1, Math.round(h / 8));
      $('r-plan').textContent = p.label;
      $$('#r-cal i').forEach(function (c, k) { c.classList.toggle('is-on', k < Math.min(22, Math.max(1, Math.round(h / 8)))); });
      if (animate && !first) {
        // Las horas cuentan hasta el valor nuevo y el panel da un pequeño pulso
        g.to(shown, { h: h, duration: .6, ease: 'power2.out', overwrite: true, onUpdate: function () { $('r-horas').textContent = Math.round(shown.h); } });
        g.fromTo(form.querySelector('[data-calc-result]'), { scale: 1 }, { scale: 1.012, duration: .14, yoyo: true, repeat: 1, ease: 'power1.out', clearProps: 'scale' });
      } else {
        shown.h = h;
        $('r-horas').textContent = h;
      }
      first = false;
      var msg = 'Hola Iguana, calculé ' + h + ' horas al mes con ' + tText + ' al día de ' + MIN_LABEL[i] +
        '. Me recomendaron el plan ' + p.name + '.';
      if (!first) window.IG_CALC = 'Mi cálculo: ' + h + ' horas al mes con ' + tText + ' al día de ' + MIN_LABEL[i] + ', plan ' + p.name + '.';
    };
    form.addEventListener('change', calc);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    calc();
  }

  /* ---------- Carrusel de servicios: se desliza solo, con el dedo o arrastrando ---------- */
  $$('[data-rail]').forEach(function (root) {
    var track = root.querySelector('.rail__track'), bar = root.querySelector('.rail__bar span');
    var paused = false, down = null, moved = false;
    var step = function () { var c = track.firstElementChild; return c.offsetWidth + (parseFloat(getComputedStyle(track).columnGap) || 0); };
    var progress = function () {
      var max = track.scrollWidth - track.clientWidth;
      var vis = track.clientWidth / track.scrollWidth;
      bar.style.width = (vis * 100) + '%';
      bar.style.left = (max > 0 ? (track.scrollLeft / max) * (1 - vis) * 100 : 0) + '%';
    };
    track.addEventListener('scroll', progress, { passive: true });
    window.addEventListener('resize', progress);
    ['pointerenter', 'touchstart', 'focusin'].forEach(function (e) { root.addEventListener(e, function () { paused = true; }, { passive: true }); });
    ['pointerleave', 'touchend', 'focusout'].forEach(function (e) { root.addEventListener(e, function () { paused = false; }, { passive: true }); });
    track.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = { x: e.clientX, s: track.scrollLeft }; moved = false; });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      if (Math.abs(e.clientX - down.x) > 4) { moved = true; track.classList.add('is-drag'); }
      track.scrollLeft = down.s - (e.clientX - down.x);
    });
    window.addEventListener('pointerup', function () { down = null; track.classList.remove('is-drag'); });
    track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
    if (!reduce) {
      setInterval(function () {
        var r = root.getBoundingClientRect();
        if (paused || down || document.hidden || r.bottom < 0 || r.top > window.innerHeight) return;
        var end = track.scrollLeft >= track.scrollWidth - track.clientWidth - 8;
        track.scrollTo({ left: end ? 0 : track.scrollLeft + step(), behavior: 'smooth' });
      }, 4500);
    }
    progress();
  });

  /* ---------- Comparativa en móvil: se ve un plan a la vez ---------- */
  $$('.cmp-pick button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      $$('.cmp-pick button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      document.querySelector('.cmp').dataset.show = btn.dataset.col;
    });
  });

  /* ---------- Nubes: solo en huecos libres, nunca detrás de un texto o un control ---------- */
  (function () {
    var BLOCK = '.lead-box, .offer, .demo2, a, button, input, summary, label, figure, table, .phone, .card, .deck, .rail, .books, .marquee, .calc2, .faq-card, .plan, .svc, .way, .lessons li, .member, .about article, .diag-inline, .sky__card, .sky__iguana, .collage, .tabs__panels, .show, .demo, .closing__box, .cmp-more, .mini-social, .sea';
    // Medida sin transformaciones: así una tarjeta a mitad de su animación cuenta en su sitio final
    var still = function (e) {
      if (e.offsetWidth === undefined) return e.getBoundingClientRect();
      var x = 0, y = 0, n = e;
      while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      x -= window.scrollX; y -= window.scrollY;
      return { left: x, top: y, right: x + e.offsetWidth, bottom: y + e.offsetHeight, width: e.offsetWidth, height: e.offsetHeight };
    };
    var textRects = function (root) {
      var out = [], walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), node, range = document.createRange();
      while ((node = walker.nextNode())) {
        if (!node.nodeValue.trim()) continue;
        range.selectNodeContents(node);
        Array.prototype.push.apply(out, Array.prototype.slice.call(range.getClientRects()));
      }
      return out;
    };
    var hits = function (a, b, m) { return a.left < b.right + m && a.right > b.left - m && a.top < b.bottom + m && a.bottom > b.top - m; };
    var place = function () {
      $$('main section').forEach(function (sec) {
        var clouds = $$('.decor img, .sky__cloud', sec).filter(function (c) { return !(window.innerWidth <= 700 && c.matches('.pg-index .sky__cloud')); });
        if (!clouds.length) return;
        clouds.forEach(function (c) { ['display', 'left', 'top', 'right', 'bottom'].forEach(function (k) { c.style.removeProperty(k); }); if (c.dataset.style) c.setAttribute('style', c.dataset.style); else c.dataset.style = c.getAttribute('style') || ''; });
        var busy = textRects(sec).concat($$(BLOCK, sec).map(function (e) { return e.closest('.is-deck, .sky, .rail, .marquee') ? e.getBoundingClientRect() : still(e); })).filter(function (r) { return r.width > 1 && r.height > 1; });
        var box = sec.getBoundingClientRect(), top0 = box.top + (sec.classList.contains('hero') ? 90 : 40), low = box.bottom - 40, vw = document.documentElement.clientWidth, taken = [];
        clouds.forEach(function (c) {
          var r = c.getBoundingClientRect();
          if (!r.width) return;
          var w = r.width, h = r.height, m = 30, best = null, bestD = 1e9;
          var free = function (x, y) {
            var t = { left: x, top: y, right: x + w, bottom: y + h };
            return !busy.some(function (b) { return hits(t, b, m); }) && !taken.some(function (b) { return hits(t, b, 170); });
          };
          if (free(r.left, r.top) && r.top >= top0 && r.bottom <= low) { taken.push(r); return; }
          for (var y = top0; y <= low - h; y += 24) {
            for (var x = 4; x <= vw - w - 4; x += 24) {
              var d = Math.abs(x - r.left) + Math.abs(y - r.top);
              if (d < bestD && free(x, y)) { best = { x: x, y: y }; bestD = d; }
            }
          }
          if (!best) { c.style.setProperty('display', 'none', 'important'); return; }
          c.style.setProperty('left', (c.offsetLeft + best.x - r.left) + 'px', 'important');
          c.style.setProperty('top', (c.offsetTop + best.y - r.top) + 'px', 'important');
          c.style.setProperty('right', 'auto', 'important');
          c.style.setProperty('bottom', 'auto', 'important');
          taken.push({ left: best.x, top: best.y, right: best.x + w, bottom: best.y + h });
        });
      });
    };
    var timer, width = window.innerWidth;
    var later = function (ms) { clearTimeout(timer); timer = setTimeout(place, ms); };
    window.addEventListener('load', function () { later(1800); });
    window.addEventListener('resize', function () { if (window.innerWidth !== width) { width = window.innerWidth; later(300); } });
  })();
})();
