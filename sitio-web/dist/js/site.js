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
    var WA = 'https://wa.me/593959420676';
    var params = new URLSearchParams(location.search);
    var isLocalHost = ['localhost', '127.0.0.1'].indexOf(location.hostname) >= 0;
    var API_BASE = (params.get('api') || (isLocalHost ? 'http://localhost:8787' : '')).replace(/\/+$/, '');
    var STORAGE_KEY = 'iguana_ob1_state_v1';

    var BUSINESS_TYPES = [
      'Consultorio o clínica', 'Salón o barbería', 'Tienda o catálogo',
      'Restaurante o cafetería', 'Taller o servicios', 'Otro negocio'
    ];
    var PAINS = [
      { id: 'responder_clientes', label: 'Responder clientes' },
      { id: 'agendar_citas', label: 'Agendar citas y cupos' },
      { id: 'pedidos_entregas', label: 'Pedidos y entregas' },
      { id: 'cobros_finanzas', label: 'Cobros y finanzas' },
      { id: 'cerrar_asesor', label: 'Cerrar con asesor' },
      { id: 'reportes_seguimiento', label: 'Reportes y seguimiento' }
    ];
    var HOURS = [
      { id: 'lt_30m', label: 'Menos de 30 min', saved: 10 },
      { id: '30m_1h', label: 'De 30 min a 1 h', saved: 20 },
      { id: '1_2h', label: 'De 1 a 2 h', saved: 35 },
      { id: 'gt_2h', label: 'Más de 2 h', saved: 55 }
    ];
    var STYLES = [
      { id: 'formal', label: 'Formal' },
      { id: 'semiformal', label: 'Semiformal' },
      { id: 'friend', label: 'Amigo' }
    ];
    var FALLBACK_PLANS = [
      {
        code: 'basico',
        name: 'Básico',
        monthlyCents: 1500,
        annualCents: 15000,
        tagline: 'Empieza a automatizar hoy.',
        gainLabel: 'Empieza a automatizar hoy',
        gainSummary: 'Asistente 24/7 con tu tono, agenda de citas y registro básico de caja.',
        matrix: { attendance: true, ordersAndPanel: false, financePro: false },
        features: ['Asistente WhatsApp con tu tono', 'Agenda de citas y recordatorios', 'Precios, horarios y ubicación 24/7', 'Registro de caja y gastos']
      },
      {
        code: 'estandar',
        name: 'Estándar',
        recommended: true,
        monthlyCents: 3500,
        annualCents: 35000,
        tagline: 'Panel completo, pedidos y cobros.',
        gainLabel: '+ Panel completo, pedidos y cobros',
        gainSummary: 'Suma pedidos, control desde tu WhatsApp, seguimiento de deudas y comprobantes.',
        matrix: { attendance: true, ordersAndPanel: true, financePro: false },
        features: ['Asistente WhatsApp con tu tono', 'Citas, pedidos y seguimiento', 'Panel web + control desde tu WhatsApp', 'Cobros, deudas y comprobantes', 'Soporte prioritario']
      },
      {
        code: 'pro',
        name: 'Pro',
        monthlyCents: 6500,
        annualCents: 65000,
        tagline: 'Finanzas avanzadas, PDFs y ajuste mensual.',
        gainLabel: '+ Finanzas avanzadas, PDFs y ajuste mensual',
        gainSummary: 'Suma presupuestos con alertas, carga de catálogos PDF, reglas temporales y ajuste mensual.',
        matrix: { attendance: true, ordersAndPanel: true, financePro: true },
        features: ['Asistente WhatsApp con tu tono', 'Citas, pedidos y panel completo', 'Finanzas, presupuestos y alertas', 'Documentos PDF y reglas a medida', 'Ajuste mensual personalizado']
      }
    ];

    var originRaw = (params.get('origen') || '').toLowerCase();
    var originChannel = ['ig', 'feria', 'google'].indexOf(originRaw) >= 0 ? originRaw : 'google';
    var topic = (params.get('interes') || '').replace(/^(me interesa|quiero)\s+/i, '').slice(0, 120);
    var plans = FALLBACK_PLANS.slice();
    var quiet = false, inline = document.querySelector('[data-diag-inline]'), opener = null;

    var defaultState = function () {
      return {
        step: 0,
        originChannel: originChannel,
        businessType: '',
        customBusinessType: '',
        pains: ['agendar_citas'],
        hoursLostBucket: '30m_1h',
        businessName: '',
        city: 'Quito',
        cityChoice: 'Quito',
        customCity: '',
        communicationStyle: 'semiformal',
        previewSlideIdx: 0,
        legalEntityType: 'natural',
        legalBusinessName: '',
        ownerFullName: '',
        ownerEmail: '',
        taxIdType: 'cedula',
        taxId: '',
        billingCycle: 'monthly',
        planCode: 'estandar',
        ownerPhone: '',
        whatsappOptIn: false,
        telegramEnabled: false,
        telegramChatId: '',
        useAlternateBilling: false,
        billingName: '',
        billingTaxIdType: 'ruc',
        billingTaxId: '',
        billingEmail: '',
        billingAddress: '',
        paymentMethod: 'payphone',
        paymentReferenceNote: '',
        checkoutId: null,
        referenceCode: null,
        checkoutStatus: null,
        statusCopy: null,
        activationUrl: null,
        lastAlert: null,
        skippedToPrices: false
      };
    };

    var CITIES = ['Quito', 'Guayaquil', 'Cuenca', 'Ambato', 'Manta', 'Loja', 'Santo Domingo', 'Machala', 'Ibarra', 'Otra ciudad'];

    var loadState = function () {
      try {
        var raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return defaultState();
        var parsed = JSON.parse(raw);
        var s = Object.assign(defaultState(), parsed || {});
        if (originRaw && ['ig', 'feria', 'google'].indexOf(originRaw) >= 0) s.originChannel = originRaw;
        return s;
      } catch (e) { return defaultState(); }
    };
    var st = loadState();
    var lastRenderedStep = null;
    var previewTimer = null;
    var previewPaused = false;
    var PREVIEW_INTERVAL_MS = 5000;
    var saveState = function () { try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (e) {} };

    var esc = function (t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
    var usd = function (cents) {
      var n = (Number(cents || 0) / 100);
      return '$' + (n % 1 === 0 ? String(n) : n.toFixed(2).replace('.', ','));
    };
    var PREVIEW_CASES = [
      {
        id: 'appointments',
        pains: ['agendar_citas'],
        tabLabel: 'Citas',
        incoming: 'Hola! ¿Qué espacios tienen hoy?',
        footerLead: 'Así respondería ',
        footerAccent: 'a tus clientes',
        replies: {
          formal: function (bn) { return 'Estimado cliente, será un gusto atenderle en ' + bn + '. Disponemos de espacios hoy a las 15:00 y 16:30. ¿Cuál horario le resulta más conveniente?'; },
          semiformal: function (bn) { return 'Hola, con gusto te ayudo en ' + bn + '. Tenemos espacios disponibles hoy a las 15:00 y 16:30. ¿Cuál prefieres?'; },
          friend: function (bn) { return '¡Hola! Qué alegría saludarte 💖 En ' + bn + ' tenemos espacio hoy a las 15:00 y 16:30 ✨ ¿Cuál te queda mejor para agendarte? 😊'; }
        }
      },
      {
        id: 'sales_orders',
        pains: ['pedidos_entregas', 'responder_clientes', 'cerrar_asesor'],
        tabLabel: 'Pedidos y ventas',
        incoming: 'Hola! ¿Me pasas precios y cómo hago un pedido?',
        footerLead: 'Así respondería ',
        footerAccent: 'a tus clientes',
        replies: {
          formal: function (bn) { return 'Estimado cliente, con mucho gusto le atiendo en ' + bn + '. Nuestro servicio principal tiene un valor de $25 con entrega hoy mismo. Si desea confirmarlo, indíqueme su dirección o le conecto con un asesor.'; },
          semiformal: function (bn) { return '¡Hola! En ' + bn + ' el pedido base cuesta $25 y lo entregamos hoy mismo. Si quieres confirmarlo, pásame tu dirección y lo dejamos listo.'; },
          friend: function (bn) { return '¡Hola! Qué gusto saludarte 🙌 En ' + bn + ' arranca en $25 y te lo dejamos listo hoy mismo ✨ ¿Te lo anoto de una o prefieres que te escriba un asesor? 😊'; }
        }
      },
      {
        id: 'owner_finance',
        pains: ['cobros_finanzas', 'reportes_seguimiento'],
        tabLabel: 'Finanzas',
        incoming: 'Gasté $18 en insumos en efectivo. ¿Cómo voy esta semana?',
        footerLead: 'Así te respondería ',
        footerAccent: 'a ti como dueño',
        replies: {
          formal: function (bn) { return 'Registrado su gasto de $18,00 en Insumos (Caja Efectivo) para ' + bn + '. Esta semana acumula $420,00 en ingresos y $95,00 en gastos; tiene 2 cobros pendientes por $60,00.'; },
          semiformal: function (bn) { return 'Listo, anoté tu gasto de $18 en Insumos en ' + bn + '. Esta semana llevas $420 cobrados, $95 en gastos y $60 pendientes por cobrar.'; },
          friend: function (bn) { return '¡Anotadísimo! ✅ Gasto de $18 en Insumos guardado en ' + bn + '. Vas súper bien esta semana: $420 cobrados, $95 en gastos y $60 por cobrar 💪'; }
        }
      }
    ];
    var activePreviewCases = function () {
      var pains = Array.isArray(st.pains) ? st.pains : [];
      var matched = PREVIEW_CASES.filter(function (c) {
        return c.pains.some(function (pid) { return pains.indexOf(pid) >= 0; });
      });
      return matched.length ? matched : [PREVIEW_CASES[0]];
    };
    var buildPreviewCase = function (caseObj, name, style) {
      var bn = (name || '').trim() || 'tu negocio';
      var key = (style === 'formal' || style === 'friend') ? style : 'semiformal';
      return {
        id: caseObj.id,
        tabLabel: caseObj.tabLabel,
        incoming: caseObj.incoming,
        reply: caseObj.replies[key](bn),
        footerLead: caseObj.footerLead,
        footerAccent: caseObj.footerAccent
      };
    };
    var recommendedCode = function () {
      if (st.hoursLostBucket === 'gt_2h' || st.pains.length >= 4) return 'pro';
      if (st.pains.length <= 1 && st.hoursLostBucket === 'lt_30m') return 'basico';
      return 'estandar';
    };
    var hoursSaved = function () {
      for (var i = 0; i < HOURS.length; i++) if (HOURS[i].id === st.hoursLostBucket) return HOURS[i].saved;
      return 20;
    };
    var getPlan = function (code) {
      for (var i = 0; i < plans.length; i++) if (plans[i].code === code) return plans[i];
      return plans[1] || plans[0];
    };
    var apiFetch = function (path, opts) {
      if (!API_BASE) return Promise.reject(new Error('API_NOT_CONFIGURED'));
      return fetch(API_BASE + path, opts || {}).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (data) {
          if (!r.ok) { var err = new Error(data.error || 'No pudimos completar la solicitud.'); err.status = r.status; throw err; }
          return data;
        });
      });
    };

    // Cargar catálogo real desde backend (fallback inmediato a $15 / $35 / $65)
    if (API_BASE) {
      apiFetch('/api/onboarding/plans').then(function (d) {
        if (d && Array.isArray(d.plans) && d.plans.length) {
          plans = d.plans;
          if (st.step === 5) renderPaywall();
        }
      }).catch(function () {});
    }

    var barWrap = dlg.querySelector('.diag__bar');
    var STEP_LABELS = ['01 · Negocio', '02 · Tareas', '03 · Tiempo', '04 · Tu asistente', '05 · Tu acceso', '06 · Tu plan'];
    var renderStepper = function (activeIndex) {
      if (!barWrap) return;
      barWrap.classList.add('ob-stepper');
      var total = 6;
      var segs = '';
      for (var i = 0; i < total; i++) {
        var cls = 'ob-seg' + (i < activeIndex ? ' is-done' : (i === activeIndex ? ' is-active' : ''));
        segs += '<i class="' + cls + '"></i>';
      }
      barWrap.innerHTML = segs;
    };

    var scrollCardToTop = function () {
      if (inline) {
        var card = inline.querySelector('.diag__card') || inline;
        requestAnimationFrame(function () {
          var y = Math.max(0, Math.round(card.getBoundingClientRect().top + window.scrollY - 92));
          window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
        });
      } else if (dlg) {
        dlg.scrollTop = 0;
      }
    };

    var render = function (html, label, stepIndex) {
      var stepChanged = lastRenderedStep !== null && lastRenderedStep !== st.step;
      lastRenderedStep = st.step;
      if (st.step !== 3) stopPreviewAutoplay();
      view.innerHTML = html;
      stepEl.textContent = label;
      stepEl.className = 'ob-step-meta';
      renderStepper(typeof stepIndex === 'number' ? stepIndex : 0);
      var h = view.querySelector('.diag__q');
      if (h && !quiet) h.focus({ preventScroll: true });
      if (animate) {
        g.fromTo(view.querySelectorAll('.diag__q, .ob-sub, .opt, .ob-wa-wrap, .ob-plan-card, .ob-summary, .ob-panel, .ob-journey, .ob-status'), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .3, stagger: .028, ease: 'power3.out', clearProps: 'opacity,transform' });
      }
      if (stepChanged && !quiet) scrollCardToTop();
      saveState();
    };

    var resolvedBusinessType = function () {
      if (st.businessType === 'Otro negocio') return (st.customBusinessType || '').trim();
      return (st.businessType || '').trim();
    };
    var resolvedCity = function () {
      if (st.cityChoice === 'Otra ciudad') return (st.customCity || '').trim();
      return (st.cityChoice || st.city || '').trim();
    };

    var renderStep0 = function () {
      st.step = 0;
      var isOther = st.businessType === 'Otro negocio';
      var opts = BUSINESS_TYPES.map(function (t) {
        return '<button type="button" class="opt" data-btype="' + esc(t) + '" aria-pressed="' + (st.businessType === t) + '">' + esc(t) + '</button>';
      }).join('');
      render(
        '<h2 class="diag__q" id="diag-t" tabindex="-1">¿Qué tipo de negocio tienes?</h2>' +
        '<p class="ob-sub">Adaptamos tu asistente en minutos. Sin contratos ni sorpresas.</p>' +
        '<div class="diag__opts" role="group" aria-labelledby="diag-t">' + opts + '</div>' +
        (isOther
          ? '<div class="ob-field ob-field--lg ob-inline-extra">' +
              '<label for="ob-other-btype">¿A qué se dedica tu negocio?</label>' +
              '<input id="ob-other-btype" type="text" maxlength="80" placeholder="Ej. Veterinaria, academia, consultora…" value="' + esc(st.customBusinessType) + '">' +
              '<p class="diag__err" id="ob-err" role="alert" hidden></p>' +
              '<button type="button" class="ob-cta ob-cta--full" data-next-other-btype>Continuar →</button>' +
            '</div>'
          : '') +
        '<button type="button" class="ob-link-inline" data-jump-prices>Solo quiero ver los precios →</button>',
        STEP_LABELS[0], 0
      );
      if (isOther && $('ob-other-btype') && !quiet) $('ob-other-btype').focus({ preventScroll: true });
    };

    var renderStep1 = function () {
      st.step = 1;
      var opts = PAINS.map(function (p) {
        var on = st.pains.indexOf(p.id) >= 0;
        return '<button type="button" class="opt opt--check" data-pain="' + p.id + '" aria-pressed="' + on + '"><span class="opt__box" aria-hidden="true">' + (on ? '✓' : '') + '</span><span>' + esc(p.label) + '</span></button>';
      }).join('');
      render(
        '<h2 class="diag__q" id="diag-t" tabindex="-1">¿Qué quieres quitarte de encima?</h2>' +
        '<p class="ob-sub">Puedes elegir varias opciones a la vez.</p>' +
        '<div class="diag__opts" role="group" aria-labelledby="diag-t">' + opts + '</div>' +
        '<p class="diag__err" id="ob-err" role="alert" hidden>Elige al menos una opción para continuar.</p>' +
        '<div class="ob-nav-row"><button type="button" class="diag__back" data-go="0">Atrás</button><button type="button" class="ob-cta" data-next-pains>Continuar →</button></div>' +
        '<button type="button" class="ob-link-inline" data-jump-prices>Solo quiero ver los precios →</button>',
        STEP_LABELS[1], 1
      );
    };

    var renderStep2 = function () {
      st.step = 2;
      var opts = HOURS.map(function (h) {
        return '<button type="button" class="opt" data-hours="' + h.id + '" aria-pressed="' + (st.hoursLostBucket === h.id) + '">' + esc(h.label) + '</button>';
      }).join('');
      render(
        '<h2 class="diag__q" id="diag-t" tabindex="-1">¿Cuánto tiempo pierdes al día en mensajes repetitivos?</h2>' +
        '<p class="ob-sub">Así calculamos cuántas horas te devuelve Iguana cada mes.</p>' +
        '<div class="diag__opts" role="group" aria-labelledby="diag-t">' + opts + '</div>' +
        '<div class="ob-nav-row"><button type="button" class="diag__back" data-go="1">Atrás</button></div>',
        STEP_LABELS[2], 2
      );
    };

    var stopPreviewAutoplay = function () {
      if (previewTimer) {
        clearInterval(previewTimer);
        previewTimer = null;
      }
    };
    var startPreviewAutoplay = function () {
      stopPreviewAutoplay();
      if (st.step !== 3 || activePreviewCases().length <= 1) return;
      previewTimer = setInterval(function () {
        if (st.step !== 3 || !$('ob-preview-text')) {
          stopPreviewAutoplay();
          return;
        }
        if (previewPaused) return;
        var cases = activePreviewCases();
        if (cases.length <= 1) {
          stopPreviewAutoplay();
          return;
        }
        st.previewSlideIdx = ((Number(st.previewSlideIdx) || 0) + 1) % cases.length;
        saveState();
        syncLivePreview(true);
      }, PREVIEW_INTERVAL_MS);
    };

    var syncLivePreview = function (withMotion) {
      var cases = activePreviewCases();
      var idx = Math.max(0, Math.min(Number(st.previewSlideIdx) || 0, cases.length - 1));
      st.previewSlideIdx = idx;
      var active = buildPreviewCase(cases[idx], st.businessName, st.communicationStyle);
      var inEl = $('ob-preview-in');
      var bubble = $('ob-preview-text');
      var caseEl = $('ob-preview-case');
      var footLeadEl = $('ob-preview-foot-lead');
      var footHiEl = $('ob-preview-foot-hi');
      if (inEl) inEl.textContent = active.incoming;
      if (bubble) bubble.textContent = active.reply;
      if (caseEl) caseEl.textContent = active.tabLabel;
      if (footLeadEl) footLeadEl.textContent = active.footerLead;
      if (footHiEl) footHiEl.textContent = active.footerAccent;
      if (withMotion === true && animate) {
        g.fromTo(view.querySelectorAll('.ob-wa__msg'), { y: 6, opacity: 0.35 }, { y: 0, opacity: 1, duration: .28, stagger: .05, ease: 'power2.out', clearProps: 'opacity,transform' });
      }
      var reqName = st.businessName.trim();
      var reqStyle = st.communicationStyle;
      if (active.id === 'appointments' && API_BASE && reqName.length >= 2) {
        apiFetch('/api/onboarding/personality-preview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ businessName: reqName, communicationStyle: reqStyle })
        }).then(function (d) {
          var curCases = activePreviewCases();
          var curIdx = Math.max(0, Math.min(Number(st.previewSlideIdx) || 0, curCases.length - 1));
          var curActive = curCases[curIdx];
          if (
            curActive &&
            curActive.id === 'appointments' &&
            st.businessName.trim() === reqName &&
            st.communicationStyle === reqStyle &&
            d && d.sampleReply && $('ob-preview-text')
          ) {
            $('ob-preview-text').textContent = d.sampleReply;
          }
        }).catch(function () {});
      }
    };

    var renderStep3 = function () {
      st.step = 3;
      var sBtns = STYLES.map(function (s) {
        return '<button type="button" class="opt" data-style="' + s.id + '" aria-pressed="' + (st.communicationStyle === s.id) + '">' + esc(s.label) + '</button>';
      }).join('');
      var currentChoice = st.cityChoice || (CITIES.indexOf(st.city) >= 0 ? st.city : (st.city ? 'Otra ciudad' : 'Quito'));
      var isOtherCity = currentChoice === 'Otra ciudad';
      var cityOpts = CITIES.map(function (c) {
        return '<option value="' + esc(c) + '"' + (currentChoice === c ? ' selected' : '') + '>' + esc(c) + '</option>';
      }).join('');
      var cases = activePreviewCases();
      var idx = Math.max(0, Math.min(Number(st.previewSlideIdx) || 0, cases.length - 1));
      st.previewSlideIdx = idx;
      var isSlider = cases.length > 1;
      var active = buildPreviewCase(cases[idx], st.businessName, st.communicationStyle);
      var barHtml = isSlider
        ? '<div class="ob-wa__bar" role="group" aria-label="Cambiar ejemplo">' +
            '<span class="ob-wa__case" id="ob-preview-case">' + esc(active.tabLabel) + '</span>' +
            '<div class="ob-wa__arrows">' +
              '<button type="button" class="ob-wa-arrow" data-preview-step="-1" aria-label="Ejemplo anterior"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>' +
              '<button type="button" class="ob-wa-arrow" data-preview-step="1" aria-label="Siguiente ejemplo"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>' +
            '</div>' +
          '</div>'
        : '';

      render(
        '<div class="ob-step4">' +
          '<h2 class="diag__q" id="diag-t" tabindex="-1">Ponle nombre y tono a tu asistente</h2>' +
          '<div class="ob-row2">' +
            '<div class="ob-field ob-field--lg"><label for="ob-bname">Nombre comercial</label>' +
            '<input id="ob-bname" type="text" maxlength="100" placeholder="Ej. Barbería El Parque" value="' + esc(st.businessName) + '"></div>' +
            '<div class="ob-field ob-field--lg"><label for="ob-city">Ciudad</label>' +
            '<select id="ob-city">' + cityOpts + '</select></div>' +
          '</div>' +
          (isOtherCity
            ? '<div class="ob-field ob-field--lg">' +
                '<label for="ob-other-city">¿En qué ciudad está tu negocio?</label>' +
                '<input id="ob-other-city" type="text" maxlength="80" placeholder="Ej. Riobamba, Esmeraldas, Latacunga…" value="' + esc(st.customCity) + '">' +
              '</div>'
            : '') +
          '<div class="ob-field ob-field--lg">' +
            '<label id="ob-tone-lbl">Escoge la personalidad</label>' +
            '<div class="ob-styles" role="group" aria-labelledby="ob-tone-lbl">' + sBtns + '</div>' +
          '</div>' +
          '<div class="ob-wa-wrap">' +
            '<div class="ob-wa' + (isSlider ? ' ob-wa--has-bar' : '') + '" role="region" aria-label="Ejemplo de conversación en WhatsApp">' +
              '<div class="ob-wa__msg ob-wa__msg--out">' +
                '<span class="ob-wa__text" id="ob-preview-in">' + esc(active.incoming) + '</span>' +
                '<span class="ob-wa__time">14:02 <span class="ob-wa__ticks" aria-hidden="true">✓✓</span></span>' +
              '</div>' +
              '<div class="ob-wa__msg ob-wa__msg--in">' +
                '<span class="ob-wa__text" id="ob-preview-text">' + esc(active.reply) + '</span>' +
                '<span class="ob-wa__time">14:02</span>' +
              '</div>' +
              barHtml +
            '</div>' +
            '<span class="ob-wa__foot"><span id="ob-preview-foot-lead">' + esc(active.footerLead) + '</span><span class="ob-wa__foot-hi" id="ob-preview-foot-hi">' + esc(active.footerAccent) + '</span></span>' +
          '</div>' +
          '<p class="diag__err" id="ob-err" role="alert" hidden></p>' +
          '<div class="ob-nav-row"><button type="button" class="diag__back" data-go="2">Atrás</button><button type="button" class="ob-cta" data-go-access>Continuar →</button></div>' +
        '</div>',
        STEP_LABELS[3], 3
      );
      syncLivePreview();
      previewPaused = false;
      var waBox = view.querySelector('.ob-wa');
      if (waBox) {
        waBox.addEventListener('mouseenter', function () { previewPaused = true; });
        waBox.addEventListener('mouseleave', function () { previewPaused = false; });
        waBox.addEventListener('focusin', function () { previewPaused = true; });
        waBox.addEventListener('focusout', function () { previewPaused = false; });
      }
      startPreviewAutoplay();
    };

    var renderStepAccess = function () {
      st.step = 4;
      var bn = (st.businessName || '').trim() || 'tu negocio';
      var isJur = st.legalEntityType === 'juridica';
      render(
        '<div class="ob-stack">' +
          '<h2 class="diag__q diag__q--plan" id="diag-t" tabindex="-1">¿Dónde enviamos el acceso de <span class="ob-bname-hi">' + esc(bn) + '</span>?</h2>' +
          '<div class="ob-field ob-field--lg">' +
            '<label>¿Cómo opera tu negocio?</label>' +
            '<div class="ob-seg-pair" role="group" aria-label="Tipo de titular">' +
              '<button type="button" class="opt ob-opt-entity" data-entity="natural" aria-pressed="' + (!isJur) + '"><span>Persona natural</span><small>Negocio propio o independiente</small></button>' +
              '<button type="button" class="opt ob-opt-entity" data-entity="juridica" aria-pressed="' + isJur + '"><span>Empresa (Jurídica)</span><small>S.A.S., S.A., Cía. Ltda.</small></button>' +
            '</div>' +
          '</div>' +
          (isJur
            ? '<div class="ob-field ob-field--lg"><label for="ob-legal-name">Razón social de la empresa</label>' +
                '<input id="ob-legal-name" type="text" maxlength="160" placeholder="Ej. Clínica Dental Aurora S.A.S." value="' + esc(st.legalBusinessName) + '"></div>'
            : '') +
          '<div class="ob-field ob-field--lg"><label for="ob-fname">' + (isJur ? 'Tu nombre y apellido (persona de contacto)' : 'Tu nombre y apellido') + '</label>' +
            '<input id="ob-fname" type="text" maxlength="120" autocomplete="name" placeholder="Ej. Juan Pérez" value="' + esc(st.ownerFullName) + '"></div>' +
          '<div class="ob-field ob-field--lg"><label for="ob-email">Tu correo electrónico</label>' +
            '<input id="ob-email" type="email" maxlength="160" autocomplete="email" placeholder="juan@tunegocio.com" value="' + esc(st.ownerEmail) + '">' +
            '<span class="ob-field-note">Aquí te enviamos el acceso a tu agente.</span></div>' +
          '<p class="diag__err" id="ob-err" role="alert" hidden></p>' +
          '<div class="ob-nav-row"><button type="button" class="diag__back" data-go="3">Atrás</button><button type="button" class="ob-cta" data-build-plan>Ver mi plan ideal →</button></div>' +
        '</div>',
        STEP_LABELS[4], 4
      );
    };

    var renderPaywall = function () {
      st.step = 5;
      var rec = recommendedCode();
      if (!getPlan(st.planCode)) st.planCode = rec;
      var activePlan = getPlan(st.planCode);
      var isAnnual = st.billingCycle === 'annual';
      var priceCents = isAnnual ? activePlan.annualCents : activePlan.monthlyCents;
      var savingsCents = Math.max(0, activePlan.monthlyCents * 12 - activePlan.annualCents);
      var hasCustomName = !st.skippedToPrices && Boolean(st.businessName && st.businessName.trim().length >= 2);
      var displayName = hasCustomName ? st.businessName.trim() : 'tu negocio';
      var painLabels = st.pains.map(function (id) {
        var found = PAINS.filter(function (p) { return p.id === id; })[0];
        return found ? found.label : '';
      }).filter(Boolean);
      var waHref = WA + '?text=' + encodeURIComponent('Hola Iguana, estoy viendo el plan ' + activePlan.name + ' para ' + displayName + ' y tengo una duda.');

      var miniPlansHtml = plans.map(function (p) {
        var pr = isAnnual ? p.annualCents : p.monthlyCents;
        var gain = p.gainLabel || p.tagline || '';
        var summary = p.gainSummary || '';
        return '<button type="button" class="ob-mini-plan" data-pick-plan="' + p.code + '" aria-pressed="' + (p.code === activePlan.code) + '">' +
          '<div class="ob-mp-top"><strong>' + esc(p.name) + (p.code === rec ? ' ★' : '') + '</strong><span class="ob-mp-price">' + usd(pr) + '<small>' + (isAnnual ? '/año' : '/mes') + '</small></span></div>' +
          (gain ? '<span class="ob-mp-gain">' + esc(gain) + '</span>' : '') +
          (summary ? '<span class="ob-mp-summary">' + esc(summary) + '</span>' : '') +
          '</button>';
      }).join('');

      var matrixRows = [
        { label: 'Atención 24/7 y citas', key: 'attendance' },
        { label: 'Panel web, pedidos y cobros', key: 'ordersAndPanel' },
        { label: 'Presupuestos, PDFs y ajuste mensual', key: 'financePro' }
      ];
      var matrixHeaderPrices = plans.map(function (p) {
        return '<span>' + usd(isAnnual ? p.annualCents : p.monthlyCents) + '</span>';
      }).join('');
      var matrixHtml = '<div class="ob-matrix" role="table" aria-label="Comparativa rápida de planes">' +
        '<div class="ob-matrix__head" role="row"><span>Qué ganas</span>' + matrixHeaderPrices + '</div>' +
        matrixRows.map(function (row) {
          return '<div class="ob-matrix__row" role="row"><span>' + esc(row.label) + '</span>' +
            plans.map(function (p) {
              var has = Boolean(p.matrix && p.matrix[row.key]);
              return '<span class="' + (has ? 'is-yes' : 'is-no') + '">' + (has ? '✓' : '—') + '</span>';
            }).join('') +
            '</div>';
        }).join('') +
        '</div>';

      var featuresPillsHtml = (activePlan.features || []).map(function (f) {
        return '<span class="ob-plan-pill"><span aria-hidden="true">✓</span> ' + esc(f) + '</span>';
      }).join('');

      render(
        '<h2 class="diag__q diag__q--plan" id="diag-t" tabindex="-1">' + (hasCustomName
          ? 'Tu plan para <span class="ob-bname-hi">' + esc(displayName) + '</span> está listo'
          : 'Tu plan para <span class="ob-bname-hi">tu negocio</span>') + '</h2>' +
        (!st.skippedToPrices
          ? '<div class="ob-outcome">' +
              '<div class="ob-hours"><strong>~' + hoursSaved() + ' h/mes</strong><span>recuperadas en atención y seguimiento</span></div>' +
              '<div class="ob-chips">' + painLabels.map(function (l) { return '<span class="ob-chip">✓ ' + esc(l) + '</span>'; }).join('') + '</div>' +
            '</div>'
          : '<p class="ob-sub">Todos los planes incluyen IVA, configuración y cero permanencia.</p>') +
        '<div class="ob-toggle" role="group" aria-label="Ciclo de pago">' +
          '<button type="button" data-cycle="monthly" aria-pressed="' + (!isAnnual) + '">Mensual</button>' +
          '<button type="button" data-cycle="annual" aria-pressed="' + isAnnual + '">Anual <span class="ob-badge-save">2 meses gratis</span></button>' +
        '</div>' +
        '<div class="ob-plan-card">' +
          '<div class="ob-plan-head">' +
            '<p class="ob-plan-name">Plan ' + esc(activePlan.name) + '</p>' +
            (activePlan.code === rec ? '<span class="ob-plan-rec">Recomendado</span>' : '') +
          '</div>' +
          '<div class="ob-plan-price"><b>' + usd(priceCents) + '</b><span>' + (isAnnual ? 'al año · Ahorras ' + usd(savingsCents) : 'al mes · IVA incluido') + '</span></div>' +
          '<div class="ob-plan-pills">' + featuresPillsHtml + '</div>' +
        '</div>' +
        '<details class="ob-compare"' + (st.skippedToPrices ? ' open' : '') + '>' +
          '<summary>Comparar los 3 planes ($15 · $35 · $65)</summary>' +
          '<div class="ob-plans-grid">' + miniPlansHtml + '</div>' +
          matrixHtml +
        '</details>' +
        '<div class="ob-journey" aria-label="Tu arranque con Iguana">' +
          '<ol class="ob-tl">' +
            '<li class="ob-tl__item is-now"><span class="ob-tl__dot" aria-hidden="true"></span><div class="ob-tl__copy"><b>Ahora</b><span>Respondes todo a mano y pierdes horas cada día.</span></div></li>' +
            '<li class="ob-tl__item"><span class="ob-tl__dot" aria-hidden="true"></span><div class="ob-tl__copy"><b>En 5 min</b><span>Configuras tu negocio desde tu compu o por nota de voz.</span></div></li>' +
            '<li class="ob-tl__item is-goal"><span class="ob-tl__dot" aria-hidden="true">✓</span><div class="ob-tl__copy"><b>En 10 min</b><span>Ya estás atendiendo y vendiendo con Iguana.</span></div></li>' +
          '</ol>' +
        '</div>' +
        '<button type="button" class="ob-cta ob-cta--full" data-go-checkout>Activar mi Iguana →</button>' +
        '<p class="ob-guarantee">Sin permanencia · Cancela cuando quieras</p>' +
        '<div class="ob-nav-row"><button type="button" class="diag__back" data-go="' + (st.skippedToPrices ? '0' : '4') + '">Atrás</button>' +
          '<a class="ob-link-inline" href="' + waHref + '" target="_blank" rel="noopener">Prefiero preguntar por WhatsApp</a></div>',
        st.skippedToPrices ? 'Planes Iguana' : STEP_LABELS[5], 5
      );
    };

    var hasCapturedAccessProfile = function () {
      var isJur = st.legalEntityType === 'juridica';
      return Boolean(
        st.ownerFullName.trim().length >= 2 &&
        (!isJur || st.legalBusinessName.trim().length >= 2) &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(st.ownerEmail.trim()) &&
        resolvedCity().length >= 2
      );
    };

    var isSocietyRuc = function (digits) {
      return typeof digits === 'string' && digits.length >= 3 && (digits.charAt(2) === '6' || digits.charAt(2) === '9');
    };

    var renderCheckout = function () {
      st.step = 6;
      var activePlan = getPlan(st.planCode);
      var isAnnual = st.billingCycle === 'annual';
      var priceCents = isAnnual ? activePlan.annualCents : activePlan.monthlyCents;
      var savingsCents = Math.max(0, activePlan.monthlyCents * 12 - activePlan.annualCents);
      var isManual = st.paymentMethod === 'transfer' || st.paymentMethod === 'deuna_qr';
      var hasProfile = !st.skippedToPrices && hasCapturedAccessProfile();
      var isJur = st.legalEntityType === 'juridica';
      if (isJur) st.taxIdType = 'ruc';
      var isBaseRuc = isJur || st.taxIdType === 'ruc';
      var showAltForm = st.useAlternateBilling;
      var isAltRuc = st.billingTaxIdType === 'ruc';
      var showSocietyHint = !isJur && st.taxIdType === 'ruc' && isSocietyRuc(st.taxId);
      var currentChoice = st.cityChoice || (CITIES.indexOf(st.city) >= 0 ? st.city : (st.city ? 'Otra ciudad' : 'Quito'));
      var isOtherCity = currentChoice === 'Otra ciudad';
      var cityOpts = CITIES.map(function (c) {
        return '<option value="' + esc(c) + '"' + (currentChoice === c ? ' selected' : '') + '>' + esc(c) + '</option>';
      }).join('');
      var holderDisplay = isJur ? (st.legalBusinessName || 'Tu empresa') : (st.ownerFullName || 'Tu nombre');

      var summaryHtml =
        '<div class="ob-summary">' +
          '<div class="ob-summary__left">' +
            '<span class="ob-summary__k">Plan ' + esc(activePlan.name) + '</span>' +
            '<span class="ob-summary__sub">' + (isAnnual ? 'Facturación anual · Ahorras ' + usd(savingsCents) : 'Facturación mensual · IVA incluido') + '</span>' +
          '</div>' +
          '<div class="ob-summary__right">' +
            '<b>' + usd(priceCents) + '</b>' +
            '<button type="button" class="ob-summary__edit" data-go="5">Cambiar plan</button>' +
          '</div>' +
        '</div>';

      var channelsHtml =
        '<div class="ob-panel">' +
          '<div class="ob-field ob-field--lg">' +
            '<label for="ob-phone">Tu número de WhatsApp</label>' +
            '<input id="ob-phone" type="tel" inputmode="tel" placeholder="099 123 4567" value="' + esc(st.ownerPhone) + '">' +
          '</div>' +
          '<label class="ob-check-row">' +
            '<input id="ob-wa-optin" type="checkbox"' + (st.whatsappOptIn ? ' checked' : '') + '>' +
            '<span>Confirmo que he proporcionado un número del que tengo propiedad y deseo recibir notificaciones por el mismo.</span>' +
          '</label>' +
          '<label class="ob-check-row ob-check-row--soft">' +
            '<input id="ob-tg-toggle" type="checkbox"' + (st.telegramEnabled ? ' checked' : '') + '>' +
            '<span>Activar también notificaciones por Telegram</span>' +
          '</label>' +
          (st.telegramEnabled
            ? '<div class="ob-field ob-field--lg ob-reveal">' +
                '<label for="ob-tg">Tu ID de Telegram</label>' +
                '<input id="ob-tg" type="text" placeholder="Ej. 123456789" value="' + esc(st.telegramChatId) + '">' +
              '</div>'
            : '') +
        '</div>';

      var taxInputHtml = isJur
        ? '<div class="ob-field">' +
            '<label for="ob-taxid">RUC de la empresa (13 dígitos)</label>' +
            '<input id="ob-taxid" type="text" inputmode="numeric" maxlength="13" placeholder="Ej. 1791234567001" value="' + esc(st.taxId) + '">' +
          '</div>'
        : '<div class="ob-field">' +
            '<label for="ob-taxid">Cédula o RUC</label>' +
            '<div class="ob-seg-pair ob-seg-pair--light" role="group">' +
              '<button type="button" class="opt" data-taxtype="cedula" aria-pressed="' + (!isBaseRuc) + '">Cédula</button>' +
              '<button type="button" class="opt" data-taxtype="ruc" aria-pressed="' + isBaseRuc + '">RUC</button>' +
            '</div>' +
            '<input id="ob-taxid" type="text" inputmode="numeric" maxlength="' + (isBaseRuc ? 13 : 10) + '" placeholder="' + (isBaseRuc ? 'Ej. 1712345678001 (13 dígitos)' : 'Ej. 1712345678 (10 dígitos)') + '" value="' + esc(st.taxId) + '">' +
            '<div class="ob-society-hint" id="ob-society-hint"' + (showSocietyHint ? '' : ' hidden') + '>' +
              '<span>Este RUC parece ser de una empresa (sociedad).</span>' +
              '<button type="button" class="ob-society-btn" data-switch-juridica>Cambiar a Empresa (Persona jurídica)</button>' +
            '</div>' +
          '</div>';

      var filledField = function (lbl, val) {
        return '<div class="ob-filled-field">' +
          '<span class="ob-filled-field__lbl">' + esc(lbl) + '</span>' +
          '<div class="ob-filled-box"><span>' + esc(val) + '</span><span class="ob-filled-badge" aria-hidden="true">✓</span></div>' +
        '</div>';
      };

      var billingHtml = hasProfile
        ? '<div class="ob-panel ob-panel--light">' +
            '<span class="ob-bill-k">Factura electrónica SRI · ' + (showAltForm ? 'Otros datos' : (isJur ? 'Persona jurídica' : 'Persona natural')) + '</span>' +
            '<label class="ob-switch-row ob-switch-row--top">' +
              '<span>Facturar con otros datos</span>' +
              '<input id="ob-alt-bill" type="checkbox"' + (showAltForm ? ' checked' : '') + '>' +
              '<i class="ob-switch-ui" aria-hidden="true"></i>' +
            '</label>' +
            (showAltForm
              ? '<div class="ob-bill-fields">' +
                  '<div class="ob-field"><label for="ob-b-name">Razón social o nombre completo</label><input id="ob-b-name" type="text" placeholder="Ej. Comercial Andes S.A." value="' + esc(st.billingName) + '"></div>' +
                  '<div class="ob-field"><label for="ob-b-email">Correo de facturación</label><input id="ob-b-email" type="email" placeholder="facturacion@empresa.com" value="' + esc(st.billingEmail) + '"></div>' +
                  '<div class="ob-field"><label for="ob-b-addr">Dirección fiscal</label><input id="ob-b-addr" type="text" placeholder="Ciudad, sector o calle principal" value="' + esc(st.billingAddress) + '"></div>' +
                  '<div class="ob-field"><label for="ob-b-taxid">Cédula o RUC</label>' +
                    '<div class="ob-seg-pair ob-seg-pair--light" role="group">' +
                      '<button type="button" class="opt" data-btaxtype="cedula" aria-pressed="' + (!isAltRuc) + '">Cédula</button>' +
                      '<button type="button" class="opt" data-btaxtype="ruc" aria-pressed="' + isAltRuc + '">RUC</button>' +
                    '</div>' +
                    '<input id="ob-b-taxid" type="text" inputmode="numeric" maxlength="' + (isAltRuc ? 13 : 10) + '" placeholder="' + (isAltRuc ? '13 dígitos' : '10 dígitos') + '" value="' + esc(st.billingTaxId) + '">' +
                  '</div>' +
                '</div>'
              : '<div class="ob-bill-fields">' +
                  filledField(isJur ? 'Razón social' : 'Nombre en la factura', holderDisplay) +
                  filledField('Correo de facturación', st.ownerEmail) +
                  filledField('Ciudad / Dirección', resolvedCity()) +
                  taxInputHtml +
                '</div>') +
          '</div>'
        : '<div class="ob-panel ob-panel--light">' +
            '<span class="ob-bill-k">Datos para tu acceso y factura electrónica SRI</span>' +
            '<div class="ob-alt-fields">' +
              '<div class="ob-seg-pair ob-seg-pair--light" role="group" aria-label="Tipo de titular">' +
                '<button type="button" class="opt" data-entity="natural" aria-pressed="' + (!isJur) + '">Persona natural</button>' +
                '<button type="button" class="opt" data-entity="juridica" aria-pressed="' + isJur + '">Empresa (Jurídica)</button>' +
              '</div>' +
              '<div class="ob-row2">' +
                '<div class="ob-field"><label for="ob-bname">Nombre comercial</label><input id="ob-bname" type="text" placeholder="Ej. Barbería El Parque" value="' + esc(st.businessName) + '"></div>' +
                '<div class="ob-field"><label for="ob-city">Ciudad</label><select id="ob-city">' + cityOpts + '</select></div>' +
              '</div>' +
              (isOtherCity
                ? '<div class="ob-field"><label for="ob-other-city">¿En qué ciudad está tu negocio?</label><input id="ob-other-city" type="text" placeholder="Ej. Riobamba" value="' + esc(st.customCity) + '"></div>'
                : '') +
              (isJur
                ? '<div class="ob-field"><label for="ob-legal-name">Razón social de la empresa</label><input id="ob-legal-name" type="text" placeholder="Ej. Clínica Aurora S.A.S." value="' + esc(st.legalBusinessName) + '"></div>'
                : '') +
              '<div class="ob-field"><label for="ob-fname">' + (isJur ? 'Tu nombre y apellido (contacto)' : 'Tu nombre y apellido') + '</label><input id="ob-fname" type="text" placeholder="Ej. Juan Pérez" value="' + esc(st.ownerFullName) + '"></div>' +
              '<div class="ob-field"><label for="ob-email">Tu correo electrónico</label><input id="ob-email" type="email" placeholder="juan@tunegocio.com" value="' + esc(st.ownerEmail) + '"></div>' +
              taxInputHtml +
            '</div>' +
          '</div>';

      render(
        '<div class="ob-stack">' +
          '<h2 class="diag__q" id="diag-t" tabindex="-1">Activa tu cuenta</h2>' +
          summaryHtml +
          channelsHtml +
          billingHtml +
          '<div class="ob-methods" role="group" aria-label="Forma de pago">' +
            '<button type="button" class="opt" data-pm="payphone" aria-pressed="' + (!isManual) + '"><span>Tarjeta (PayPhone)</span><small>Activación inmediata</small></button>' +
            '<button type="button" class="opt" data-pm="deuna_qr" aria-pressed="' + isManual + '"><span>Transferencia / QR Deuna</span><small>0% comisión</small></button>' +
          '</div>' +
          (isManual
            ? '<div class="ob-upload">' +
                '<div class="ob-bank"><b>Banco Pichincha · Cta. Ahorros 2200000000 · Iguana EC</b><br>Monto exacto: <b>' + usd(priceCents) + '</b></div>' +
                '<div class="ob-field"><label for="ob-note">Número de comprobante (opcional)</label><input id="ob-note" type="text" placeholder="Ej. Deuna #4821" value="' + esc(st.paymentReferenceNote) + '"></div>' +
                '<div class="ob-field"><label for="ob-proof">Foto o PDF del comprobante (máx. 5 MB)</label><input id="ob-proof" type="file" accept="image/jpeg,image/png,image/webp,application/pdf"></div>' +
                '<button type="button" class="ob-cta ob-cta--full" data-submit-proof>Enviar comprobante y activar →</button>' +
              '</div>'
            : '<button type="button" class="ob-cta ob-cta--full" data-pay-payphone>Pagar ' + usd(priceCents) + ' con tarjeta →</button>') +
          '<p class="diag__err" id="ob-err" role="alert" hidden></p>' +
          '<p class="ob-guarantee">Sin permanencia · Cancela cuando quieras</p>' +
          '<div class="ob-nav-row"><button type="button" class="diag__back" data-go="5">Atrás</button></div>' +
        '</div>',
        'Activar · Pago', 6
      );
    };

    var renderStatus = function () {
      st.step = 7;
      var copy = st.statusCopy || {
        title: st.checkoutStatus === 'paid' ? '¡Tu pago quedó confirmado!' : 'Recibimos tu comprobante',
        body: 'Guardamos todas tus respuestas para ' + (st.businessName || 'tu negocio') + '.',
        detail: st.referenceCode || 'CHK-LOCAL',
        ctaLabel: 'Escribir a soporte por WhatsApp →',
        footer: 'No perderás nada de lo que ya configuraste.'
      };
      var tagCls = st.checkoutStatus === 'paid' ? 'ob-status__tag--paid' : (st.checkoutStatus === 'rejected' ? 'ob-status__tag--rejected' : 'ob-status__tag--pending');
      var tagLbl = st.checkoutStatus === 'paid' ? 'Pago confirmado' : (st.checkoutStatus === 'rejected' ? 'Requiere revisión' : 'En revisión');
      var alertText = st.lastAlert && st.lastAlert.text ? st.lastAlert.text : '';
      var opLink = isLocalHost ? (API_BASE + '/operador-feria.html') : '';

      render(
        '<h2 class="diag__q" id="diag-t" tabindex="-1">' + esc(copy.title) + '</h2>' +
        '<div class="ob-status">' +
          '<span class="ob-status__tag ' + tagCls + '">' + tagLbl + '</span>' +
          '<p>' + esc(copy.body) + '</p>' +
          '<div class="ob-status__detail">' + esc(copy.detail || st.referenceCode || '') + '</div>' +
          (st.activationUrl ? '<div class="ob-alert-log"><b>Enlace de activación (24 h · un solo uso):</b>\n' + esc(st.activationUrl) + '</div>' : '') +
          (alertText ? '<div class="ob-alert-log"><b>Mensaje enviado a la alerta conversacional (Telegram / WhatsApp):</b>\n' + esc(alertText) + '</div>' : '') +
          (st.checkoutStatus === 'pending_payment'
            ? '<button type="button" class="ob-cta ob-cta--full" data-refresh-status>Actualizar estado ahora</button>'
            : '') +
          (st.checkoutStatus === 'rejected'
            ? '<button type="button" class="ob-cta ob-cta--full" data-go="6">Reintentar pago →</button>'
            : '') +
          (opLink && st.checkoutStatus === 'pending_payment'
            ? '<a class="ob-cta ob-cta--full" style="background:#1f4b99;color:#fff" href="' + opLink + '" target="_blank" rel="noopener">Abrir panel Operador para aprobar →</a>'
            : '') +
          '<p style="font-size:12.5px">' + esc(copy.footer || '') + '</p>' +
        '</div>' +
        '<div class="ob-nav-row"><button type="button" class="diag__back" data-restart>Empezar otro diagnóstico</button></div>',
        st.checkoutStatus === 'paid' ? 'Activado' : 'En revisión', 5
      );
    };

    var showError = function (msg) {
      var el = $('ob-err');
      if (!el) return;
      el.textContent = msg;
      el.hidden = false;
    };

    var ensurePreSignup = function () {
      var rec = recommendedCode();
      var bType = resolvedBusinessType() || 'Otro negocio';
      var cityVal = resolvedCity() || 'Quito';
      var payload = {
        checkoutId: st.checkoutId || undefined,
        originChannel: st.originChannel,
        businessName: st.businessName.trim() || 'Mi Negocio',
        businessType: bType,
        city: cityVal,
        pains: st.pains.length ? st.pains : ['agendar_citas'],
        hoursLostBucket: st.hoursLostBucket,
        communicationStyle: st.communicationStyle,
        planCode: st.planCode || rec,
        billingCycle: st.billingCycle,
        legalEntityType: st.legalEntityType || 'natural',
        legalBusinessName: st.legalEntityType === 'juridica' ? (st.legalBusinessName.trim() || undefined) : undefined,
        ownerFullName: st.ownerFullName.trim() || undefined,
        ownerEmail: st.ownerEmail.trim() || undefined,
        taxIdType: st.taxId ? (st.legalEntityType === 'juridica' ? 'ruc' : st.taxIdType) : undefined,
        taxId: st.taxId.trim() || undefined,
        ownerPhone: st.ownerPhone || undefined,
        whatsappOptIn: Boolean(st.whatsappOptIn),
        telegramEnabled: Boolean(st.telegramEnabled),
        telegramChatId: st.telegramEnabled ? (st.telegramChatId.trim() || undefined) : undefined,
        useAlternateBilling: Boolean(st.useAlternateBilling),
        billingName: st.useAlternateBilling ? (st.billingName.trim() || undefined) : undefined,
        billingTaxIdType: st.useAlternateBilling && st.billingTaxId ? st.billingTaxIdType : undefined,
        billingTaxId: st.useAlternateBilling ? (st.billingTaxId.trim() || undefined) : undefined,
        billingEmail: st.useAlternateBilling ? (st.billingEmail.trim() || undefined) : undefined,
        billingAddress: st.useAlternateBilling ? (st.billingAddress.trim() || undefined) : undefined
      };
      return apiFetch('/api/onboarding/pre-signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (d) {
        st.checkoutId = d.checkout.id;
        st.referenceCode = d.checkout.referenceCode;
        st.checkoutStatus = d.checkout.status;
        st.statusCopy = d.statusCopy;
        saveState();
        return d.checkout;
      });
    };

    var validateAccessFields = function () {
      if (st.businessName.trim().length < 2) return 'Escribe el nombre comercial de tu negocio.';
      if (resolvedCity().length < 2) return 'Escribe en qué ciudad está tu negocio.';
      if (st.legalEntityType === 'juridica' && st.legalBusinessName.trim().length < 2) {
        return 'Ingresa la Razón social de la empresa.';
      }
      if (st.ownerFullName.trim().length < 2) {
        return st.legalEntityType === 'juridica'
          ? 'Ingresa el nombre y apellido de la persona de contacto.'
          : 'Ingresa tu nombre y apellido.';
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(st.ownerEmail.trim())) return 'Ingresa un correo electrónico válido.';
      return null;
    };

    var validateCheckoutReady = function () {
      if (st.ownerPhone.replace(/\D/g, '').length < 9) return 'Ingresa un número de WhatsApp válido (ej. 099 123 4567).';
      if (!st.whatsappOptIn) return 'Marca la casilla confirmando que el número de WhatsApp es tuyo para recibir notificaciones.';
      if (st.telegramEnabled && !st.telegramChatId.trim()) return 'Ingresa tu ID de Telegram o desmarca la opción de Telegram.';
      var accErr = validateAccessFields();
      if (accErr) return accErr;
      if (st.useAlternateBilling) {
        if (st.billingName.trim().length < 2) return 'Ingresa la Razón Social o nombre para la factura.';
        var bdigits = String(st.billingTaxId || '').replace(/\D/g, '');
        if (bdigits === '9999999999999') return 'No emitimos a Consumidor Final; ingresa una Cédula o RUC válido.';
        if (st.billingTaxIdType === 'ruc' && bdigits.length !== 13) return 'El RUC de facturación debe tener 13 dígitos.';
        if (st.billingTaxIdType !== 'ruc' && bdigits.length !== 10) return 'La Cédula de facturación debe tener 10 dígitos.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(st.billingEmail.trim())) return 'Ingresa un correo de facturación válido.';
        if (st.billingAddress.trim().length < 3) return 'Ingresa la dirección fiscal para la factura.';
      } else {
        var digits = String(st.taxId || '').replace(/\D/g, '');
        if (digits === '9999999999999') return 'No emitimos a Consumidor Final; ingresa una Cédula de 10 dígitos o un RUC de 13 dígitos.';
        if (st.legalEntityType === 'juridica' || st.taxIdType === 'ruc') {
          if (digits.length !== 13) return 'El RUC debe tener exactamente 13 dígitos.';
        } else if (digits.length !== 10) {
          return 'La Cédula debe tener exactamente 10 dígitos.';
        }
      }
      return null;
    };

    var goStep = function (n) {
      if (n === 0) renderStep0();
      else if (n === 1) renderStep1();
      else if (n === 2) renderStep2();
      else if (n === 3) renderStep3();
      else if (n === 4) renderStepAccess();
      else if (n === 5) renderPaywall();
      else if (n === 6) renderCheckout();
      else if (n === 7) renderStatus();
    };

    view.addEventListener('input', function (e) {
      if (e.target.id === 'ob-other-btype') { st.customBusinessType = e.target.value; saveState(); }
      if (e.target.id === 'ob-other-city') { st.customCity = e.target.value; st.city = e.target.value; saveState(); }
      if (e.target.id === 'ob-bname') { st.businessName = e.target.value; saveState(); syncLivePreview(); startPreviewAutoplay(); }
      if (e.target.id === 'ob-legal-name') { st.legalBusinessName = e.target.value; saveState(); }
      if (e.target.id === 'ob-fname') { st.ownerFullName = e.target.value; saveState(); }
      if (e.target.id === 'ob-email') { st.ownerEmail = e.target.value; saveState(); }
      if (e.target.id === 'ob-taxid') {
        st.taxId = e.target.value.replace(/\D/g, '');
        e.target.value = st.taxId;
        saveState();
        var hint = $('ob-society-hint');
        if (hint) hint.hidden = !(st.legalEntityType !== 'juridica' && st.taxIdType === 'ruc' && isSocietyRuc(st.taxId));
      }
      if (e.target.id === 'ob-phone') { st.ownerPhone = e.target.value; saveState(); }
      if (e.target.id === 'ob-tg') { st.telegramChatId = e.target.value; saveState(); }
      if (e.target.id === 'ob-note') { st.paymentReferenceNote = e.target.value; saveState(); }
      if (e.target.id === 'ob-b-name') { st.billingName = e.target.value; saveState(); }
      if (e.target.id === 'ob-b-taxid') { st.billingTaxId = e.target.value.replace(/\D/g, ''); e.target.value = st.billingTaxId; saveState(); }
      if (e.target.id === 'ob-b-email') { st.billingEmail = e.target.value; saveState(); }
      if (e.target.id === 'ob-b-addr') { st.billingAddress = e.target.value; saveState(); }
    });

    view.addEventListener('change', function (e) {
      if (e.target.id === 'ob-city') {
        st.cityChoice = e.target.value;
        st.city = e.target.value === 'Otra ciudad' ? st.customCity : e.target.value;
        saveState();
        if (st.step === 3) renderStep3();
        else if (st.step === 6) renderCheckout();
      }
      if (e.target.id === 'ob-wa-optin') { st.whatsappOptIn = e.target.checked; saveState(); }
      if (e.target.id === 'ob-tg-toggle') { st.telegramEnabled = e.target.checked; renderCheckout(); }
      if (e.target.id === 'ob-alt-bill') { st.useAlternateBilling = e.target.checked; renderCheckout(); }
    });

    view.addEventListener('click', function (e) {
      var el;
      if ((el = e.target.closest('[data-btype]'))) {
        st.businessType = el.dataset.btype;
        st.skippedToPrices = false;
        if (st.businessType === 'Otro negocio') {
          renderStep0();
          return;
        }
        setTimeout(function () { renderStep1(); }, animate ? 120 : 0);
        return;
      }
      if (e.target.closest('[data-next-other-btype]')) {
        if ((st.customBusinessType || '').trim().length < 2) {
          showError('Cuéntanos brevemente a qué se dedica tu negocio.');
          if ($('ob-other-btype')) $('ob-other-btype').focus();
          return;
        }
        renderStep1();
        return;
      }
      if ((el = e.target.closest('[data-pain]'))) {
        var pid = el.dataset.pain;
        var idx = st.pains.indexOf(pid);
        if (idx >= 0) st.pains.splice(idx, 1); else st.pains.push(pid);
        var on = idx < 0;
        st.previewSlideIdx = 0;
        el.setAttribute('aria-pressed', String(on));
        el.querySelector('.opt__box').textContent = on ? '✓' : '';
        saveState();
        return;
      }
      if (e.target.closest('[data-next-pains]')) {
        if (!st.pains.length) { showError('Elige al menos una tarea para continuar.'); return; }
        renderStep2();
        return;
      }
      if ((el = e.target.closest('[data-hours]'))) {
        st.hoursLostBucket = el.dataset.hours;
        setTimeout(function () { renderStep3(); }, animate ? 120 : 0);
        return;
      }
      if ((el = e.target.closest('[data-style]'))) {
        st.communicationStyle = el.dataset.style;
        $$('[data-style]', view).forEach(function (b) { b.setAttribute('aria-pressed', String(b === el)); });
        saveState();
        syncLivePreview();
        startPreviewAutoplay();
        return;
      }
      if ((el = e.target.closest('[data-preview-step]'))) {
        var cases = activePreviewCases();
        var delta = Number(el.dataset.previewStep) || 0;
        st.previewSlideIdx = ((Number(st.previewSlideIdx) || 0) + delta + cases.length) % cases.length;
        saveState();
        syncLivePreview(true);
        startPreviewAutoplay();
        return;
      }
      if (e.target.closest('[data-go-access]')) {
        if (st.businessName.trim().length < 2) { showError('Escribe el nombre de tu negocio para continuar.'); $('ob-bname').focus(); return; }
        if (resolvedCity().length < 2) {
          showError('Escribe en qué ciudad está tu negocio.');
          if ($('ob-other-city')) $('ob-other-city').focus();
          return;
        }
        renderStepAccess();
        return;
      }
      if ((el = e.target.closest('[data-entity]'))) {
        st.legalEntityType = el.dataset.entity === 'juridica' ? 'juridica' : 'natural';
        if (st.legalEntityType === 'juridica') st.taxIdType = 'ruc';
        saveState();
        if (st.step === 4) renderStepAccess(); else renderCheckout();
        return;
      }
      if (e.target.closest('[data-switch-juridica]')) {
        st.legalEntityType = 'juridica';
        st.taxIdType = 'ruc';
        st.skippedToPrices = true;
        saveState();
        renderCheckout();
        return;
      }
      if ((el = e.target.closest('[data-taxtype]'))) {
        st.taxIdType = el.dataset.taxtype;
        st.taxId = st.taxId.slice(0, st.taxIdType === 'ruc' ? 13 : 10);
        renderCheckout();
        return;
      }
      if ((el = e.target.closest('[data-btaxtype]'))) {
        st.billingTaxIdType = el.dataset.btaxtype;
        st.billingTaxId = st.billingTaxId.slice(0, st.billingTaxIdType === 'ruc' ? 13 : 10);
        renderCheckout();
        return;
      }
      if (e.target.closest('[data-build-plan]')) {
        var idErr = validateAccessFields();
        if (idErr) { showError(idErr); return; }
        st.skippedToPrices = false;
        st.planCode = recommendedCode();
        if (API_BASE) ensurePreSignup().catch(function () {});
        renderPaywall();
        return;
      }
      if (e.target.closest('[data-jump-prices]')) {
        st.skippedToPrices = true;
        st.planCode = st.planCode || 'estandar';
        renderPaywall();
        return;
      }
      if ((el = e.target.closest('[data-cycle]'))) {
        st.billingCycle = el.dataset.cycle;
        renderPaywall();
        return;
      }
      if ((el = e.target.closest('[data-pick-plan]'))) {
        st.planCode = el.dataset.pickPlan;
        renderPaywall();
        return;
      }
      if (e.target.closest('[data-go-checkout]')) {
        renderCheckout();
        return;
      }
      if ((el = e.target.closest('[data-pm]'))) {
        st.paymentMethod = el.dataset.pm;
        renderCheckout();
        return;
      }
      if ((el = e.target.closest('[data-go]'))) {
        goStep(Number(el.dataset.go));
        return;
      }
      if (e.target.closest('[data-restart]')) {
        st = defaultState();
        saveState();
        renderStep0();
        return;
      }
      if (e.target.closest('[data-pay-payphone]')) {
        var btn = e.target.closest('[data-pay-payphone]');
        var errMsg = validateCheckoutReady();
        if (errMsg) { showError(errMsg); return; }
        btn.disabled = true;
        btn.textContent = 'Confirmando pago...';
        ensurePreSignup().then(function () {
          return apiFetch('/api/onboarding/checkouts/' + st.checkoutId + '/payphone', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              simulateSuccess: isLocalHost,
              legalEntityType: st.legalEntityType || 'natural',
              legalBusinessName: st.legalEntityType === 'juridica' ? st.legalBusinessName.trim() : undefined,
              ownerFullName: st.ownerFullName.trim(),
              ownerEmail: st.ownerEmail.trim(),
              city: resolvedCity(),
              taxIdType: st.legalEntityType === 'juridica' ? 'ruc' : st.taxIdType,
              taxId: st.taxId.trim(),
              ownerPhone: st.ownerPhone,
              whatsappOptIn: true,
              telegramEnabled: Boolean(st.telegramEnabled),
              telegramChatId: st.telegramEnabled ? (st.telegramChatId.trim() || undefined) : undefined,
              useAlternateBilling: Boolean(st.useAlternateBilling),
              billingName: st.useAlternateBilling ? st.billingName.trim() : undefined,
              billingTaxIdType: st.useAlternateBilling ? st.billingTaxIdType : undefined,
              billingTaxId: st.useAlternateBilling ? st.billingTaxId.trim() : undefined,
              billingEmail: st.useAlternateBilling ? st.billingEmail.trim() : undefined,
              billingAddress: st.useAlternateBilling ? st.billingAddress.trim() : undefined,
              planCode: st.planCode,
              billingCycle: st.billingCycle
            })
          });
        }).then(function (res) {
          if (res.gateway && res.gateway.checkoutUrl) { location.href = res.gateway.checkoutUrl; return; }
          st.checkoutStatus = res.checkout.status;
          st.referenceCode = res.checkout.referenceCode;
          st.statusCopy = res.statusCopy;
          st.activationUrl = res.activationUrl || null;
          st.lastAlert = res.alert || res.checkout.lastAlert || null;
          renderStatus();
        }).catch(function (err) {
          btn.disabled = false;
          btn.textContent = 'Reintentar pago →';
          showError(err.message === 'API_NOT_CONFIGURED'
            ? 'No pudimos conectar con el servicio de pago en este momento.'
            : err.message);
        });
        return;
      }
      if (e.target.closest('[data-submit-proof]')) {
        var sbtn = e.target.closest('[data-submit-proof]');
        var fileInput = $('ob-proof');
        var pErr = validateCheckoutReady();
        if (pErr) { showError(pErr); return; }
        if (!fileInput || !fileInput.files || !fileInput.files[0]) {
          showError('Adjunta la foto o PDF de tu comprobante de transferencia o QR Deuna.');
          return;
        }
        sbtn.disabled = true;
        sbtn.textContent = 'Subiendo comprobante...';
        ensurePreSignup().then(function () {
          var fd = new FormData();
          fd.append('paymentMethod', 'deuna_qr');
          fd.append('ownerPhone', st.ownerPhone);
          fd.append('legalEntityType', st.legalEntityType || 'natural');
          if (st.legalEntityType === 'juridica') fd.append('legalBusinessName', st.legalBusinessName.trim());
          fd.append('ownerFullName', st.ownerFullName.trim());
          fd.append('ownerEmail', st.ownerEmail.trim());
          fd.append('city', resolvedCity());
          fd.append('taxIdType', st.legalEntityType === 'juridica' ? 'ruc' : st.taxIdType);
          fd.append('taxId', st.taxId.trim());
          fd.append('whatsappOptIn', 'true');
          fd.append('telegramEnabled', st.telegramEnabled ? 'true' : 'false');
          if (st.telegramEnabled && st.telegramChatId.trim()) fd.append('telegramChatId', st.telegramChatId.trim());
          fd.append('useAlternateBilling', st.useAlternateBilling ? 'true' : 'false');
          if (st.useAlternateBilling) {
            fd.append('billingName', st.billingName.trim());
            fd.append('billingTaxIdType', st.billingTaxIdType);
            fd.append('billingTaxId', st.billingTaxId.trim());
            fd.append('billingEmail', st.billingEmail.trim());
            fd.append('billingAddress', st.billingAddress.trim());
          }
          if (st.paymentReferenceNote) fd.append('paymentReferenceNote', st.paymentReferenceNote);
          fd.append('proof', fileInput.files[0]);
          return apiFetch('/api/onboarding/checkouts/' + st.checkoutId + '/manual-proof', {
            method: 'POST',
            body: fd
          });
        }).then(function (res) {
          st.checkoutStatus = res.checkout.status;
          st.referenceCode = res.checkout.referenceCode;
          st.statusCopy = res.statusCopy;
          st.lastAlert = res.alert || res.checkout.lastAlert || null;
          renderStatus();
        }).catch(function (err) {
          sbtn.disabled = false;
          sbtn.textContent = 'Enviar comprobante y reservar mi plan →';
          showError(err.message === 'API_NOT_CONFIGURED'
            ? 'Conecta el servidor local en localhost:8787 para subir el comprobante.'
            : err.message);
        });
        return;
      }
      if (e.target.closest('[data-refresh-status]') && st.checkoutId) {
        apiFetch('/api/onboarding/checkouts/' + st.checkoutId).then(function (res) {
          st.checkoutStatus = res.checkout.status;
          st.statusCopy = res.statusCopy;
          st.lastAlert = res.checkout.lastAlert || st.lastAlert;
          renderStatus();
        }).catch(function (err) { showError(err.message); });
      }
    });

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
      goStep(st.step || 0);
      dlg.showModal();
      document.documentElement.classList.add('is-diag');
    };
    var close = function () { if (dlg.open) dlg.close(); };

    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-diag-close]')) close(); });
    dlg.addEventListener('close', function () {
      stopPreviewAutoplay();
      document.documentElement.classList.remove('is-diag');
      if (opener && opener.focus) opener.focus({ preventScroll: true });
    });
    if (inline) {
      inline.appendChild(dlg.querySelector('.diag__card'));
      inline.querySelector('.diag__x').remove();
      quiet = true;
      goStep(st.step || 0);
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
