/* iguana.ec v2 · Animaciones con GSAP (ScrollTrigger + SplitText).
   Con movimiento reducido, sin JS o si GSAP no carga, todo el contenido queda visible y quieto:
   los estados iniciales (ocultos) solo se aplican aquí, dentro de gsap.matchMedia(). */
(function () {
  var g = window.gsap;
  if (!g || !window.ScrollTrigger) return;
  g.registerPlugin(window.ScrollTrigger, window.SplitText);
  var ST = window.ScrollTrigger;
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var fmt = function (n, d) { return n.toFixed(d).replace('.', ','); };

  g.matchMedia().add('(prefers-reduced-motion: no-preference)', function () {
    var cleanups = [];

    /* ---------- Hero: aparece suave y flota apenas ---------- */
    $$('[data-sky]').forEach(function (sky) {
      var iguana = sky.querySelector('[data-sky-iguana]'), clouds = $$('[data-cloud]', sky), cards = $$('[data-skycard]', sky);
      g.from([sky.querySelector('[data-sky-title]'), sky.querySelector('[data-sky-stage]'), sky.querySelector('.sky__cta')].filter(Boolean), { y: 14, opacity: 0, duration: .9, stagger: .1, ease: 'power2.out', clearProps: 'transform,opacity' });
      g.from(cards, { opacity: 0, duration: .8, delay: .5, stagger: .1, clearProps: 'opacity' });
      // Al bajar, el banner se abre por capas: el título se queda, la iguana avanza y las tarjetas salen a los lados
      var layer = function (el, to) { if (el) g.to(el, Object.assign({ ease: 'none', scrollTrigger: { trigger: sky, start: 'top top', end: 'bottom top', scrub: .5 } }, to)); };
      if (iguana && window.innerWidth > 700) {
        layer(sky.querySelector('[data-sky-title]'), { yPercent: 38 });
        layer(iguana, { scale: 1.1 });
      }
      cards.forEach(function (c) { layer(c, { xPercent: c.classList.contains('sky__card--c') ? 130 : -130 }); });
      clouds.forEach(function (c, i) { g.to(c, { x: i % 2 ? 16 : -16, y: i % 2 ? -5 : 5, duration: 4.5 + i * .6, ease: 'sine.inOut', yoyo: true, repeat: -1 }); });
      if (iguana) g.to(iguana, { y: -12, rotate: .8, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      var waves = sky.querySelector('[data-ondas]'), sparks = sky.querySelector('.sky__sparks'), bird = sky.querySelector('.sky__bird');
      if (waves) g.to(waves, { scaleX: 1.035, scaleY: .96, y: 4, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      if (sparks) g.to(sparks, { scale: 1.18, rotate: 8, transformOrigin: '0% 100%', duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      if (bird) g.to(bird, { y: -6, rotate: -6, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      cards.forEach(function (c, i) { g.to(c, { y: i % 2 ? 9 : -9, duration: 3.6 + i * .5, ease: 'sine.inOut', yoyo: true, repeat: -1 }); });
    });

    /* ---------- Nubes y dibujos: flotan y se desplazan según su profundidad ---------- */
    $$('.decor img').forEach(function (el, i) {
      var depth = +el.dataset.depth || 12;
      g.to(el, { x: i % 2 ? depth / 2 : -depth / 2, duration: 4 + (i % 4), ease: 'sine.inOut', yoyo: true, repeat: -1 });
      g.fromTo(el, { y: depth }, { y: -depth, ease: 'none', scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: .6 } });
    });

    /* ---------- Titulares y hero ---------- */
    $$('main h1').forEach(function (h1) {
      window.SplitText.create(h1, {
        type: 'lines', mask: 'lines', autoSplit: true, ignore: '.swap, .pill, .inl, .letter-i',
        onSplit: function (self) { return g.from(self.lines, { yPercent: 115, duration: 1.1, stagger: .12, delay: .1, ease: 'power4.out' }); }
      });
    });
    $$('[data-hero]').forEach(function (hero) {
      var media = hero.querySelector('.hero__media');
      g.fromTo(hero, { clipPath: 'inset(5% 3% round 36px)' }, { clipPath: 'inset(0% 0% round 16px)', duration: 1.3, ease: 'power3.out', clearProps: 'clipPath' });
      g.from(media, { scale: 1.2, duration: 1.9, ease: 'power3.out' });
      g.fromTo(media, { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      g.from($$('.hero__copy .lead, .hero__ctas', hero), { y: 26, opacity: 0, duration: .9, delay: .6, stagger: .12, ease: 'power3.out' });
    });

    /* ---------- Nav: se oculta al bajar y vuelve al subir ---------- */
    var nav = document.getElementById('nav'), hidden = false;
    if (nav) {
      ST.create({
        start: 0, end: 'max',
        onUpdate: function (self) {
          var open = nav.querySelector('[aria-expanded="true"]');
          var should = self.direction === 1 && self.scroll() > 240 && !open;
          if (self.direction === -1 || open) should = false;
          if (should !== hidden) { hidden = should; g.to(nav, { yPercent: hidden ? -130 : 0, duration: .4, ease: 'power3.out', overwrite: true }); }
        }
      });
      cleanups.push(function () { g.set(nav, { clearProps: 'transform' }); });
    }

    /* ---------- Marquesinas: avanzan con el ticker y se aceleran con la velocidad del scroll ---------- */
    $$('[data-marquee]').forEach(function (track) {
      track.classList.add('is-gsap');
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0, rev = track.hasAttribute('data-reverse');
      var period = function () { return (track.scrollWidth + gap) / 2; };
      var tween = g.fromTo(track, { x: function () { return rev ? -period() : 0; } }, { x: function () { return rev ? 0 : -period(); }, duration: 90, ease: 'none', repeat: -1 });
      ST.addEventListener('refreshInit', function () { tween.invalidate(); });
      ST.create({
        trigger: track, start: 'top bottom', end: 'bottom top',
        onUpdate: function (self) {
          var v = Math.abs(self.getVelocity());
          if (v < 60) return;
          tween.timeScale(1 + Math.min(v / 2000, .6));
          g.to(tween, { timeScale: 1, duration: 1, ease: 'power2.out', overwrite: true });
        }
      });
      track.addEventListener('mouseenter', function () { g.to(tween, { timeScale: 0, duration: .5, overwrite: true }); });
      track.addEventListener('mouseleave', function () { g.to(tween, { timeScale: 1, duration: .5, overwrite: true }); });
      cleanups.push(function () { track.classList.remove('is-gsap'); g.set(track, { clearProps: 'transform' }); });
    });

    /* ---------- Gráficos dentro de los títulos ---------- */
    $$('.pill, [data-pop]').forEach(function (el) {
      var isPill = el.classList.contains('pill');
      g.from(el, { scale: .9, opacity: 0, duration: .7, delay: .3, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
      if (isPill) {
        var img = el.querySelector('img');
        g.fromTo(img, { scale: 1.1, xPercent: -2 }, { scale: 1, xPercent: 2, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
        el.addEventListener('mouseenter', function () { g.to(el, { scale: 1.03, duration: .4, ease: 'power2.out', overwrite: 'auto' }); });
        el.addEventListener('mouseleave', function () { g.to(el, { rotate: 0, scale: 1, duration: .4, ease: 'power2.out', overwrite: 'auto' }); });
      } else {
        g.to(el, { y: -2, duration: 4, delay: 1.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      }
    });
    $$('.letter-i').forEach(function (el) {
      g.from(el, { y: -12, opacity: 0, duration: .9, delay: .6, ease: 'power2.out' });
      g.to(el, { rotation: 1.5, duration: 3, delay: 2.2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    });
    // La palabra que rota se busca de nuevo en cada vuelta: SplitText reconstruye el título cuando carga la fuente
    if (document.querySelector('[data-swap]')) {
      var swapIdx = 0;
      var swapWords = function () { return $$('span', document.querySelector('[data-swap]')); };
      var swapReset = function () { g.set(swapWords(), { visibility: 'visible', yPercent: function (k) { return k === swapIdx ? 0 : 110; } }); };
      swapReset();
      var swapNext = function () {
        swapReset();
        var w = swapWords(), cur = w[swapIdx], nx = w[(swapIdx + 1) % w.length];
        g.timeline({ onComplete: function () { swapIdx = (swapIdx + 1) % w.length; g.delayedCall(3.8, swapNext); } })
          .to(cur, { yPercent: -110, duration: .6, ease: 'power3.in' })
          .fromTo(nx, { yPercent: 110 }, { yPercent: 0, duration: .7, ease: 'power3.out' }, '-=.15');
      };
      g.delayedCall(3, swapNext);
    }

    /* ---------- Apariciones al entrar en pantalla ---------- */
    // Títulos de sección: cada línea sube desde su propia máscara
    var heads = $$('h2.ttl[data-reveal]');
    heads.forEach(function (h) {
      var main = h.querySelector('.ttl__main'), subt = h.querySelector('.ttl__sub');
      g.set(h, { autoAlpha: 0 });
      ST.create({ trigger: h, start: 'top 88%', once: true, onEnter: function () {
        g.set(h, { autoAlpha: 1 });
        var sp = window.SplitText.create(main, { type: 'lines', mask: 'lines' });
        sp.masks.forEach(function (k) { k.style.paddingTop = '.4em'; k.style.marginTop = '-.4em'; });
        g.from(sp.lines, { yPercent: 140, rotate: 2.5, transformOrigin: '0% 100%', duration: .95, stagger: .12, ease: 'power4.out', onComplete: function () { sp.revert(); } });
        if (subt) g.from(subt, { y: 22, opacity: 0, duration: .8, delay: .3, ease: 'power3.out', clearProps: 'transform,opacity' });
      } });
    });
    var reveals = $$('[data-reveal]').filter(function (e) { return heads.indexOf(e) < 0; });
    g.set(reveals, { opacity: 0, y: 28 });
    ST.batch(reveals, {
      start: 'top 90%', once: true, interval: .08, batchMax: 6,
      onEnter: function (batch) { g.to(batch, { opacity: 1, y: 0, duration: .9, stagger: .09, ease: 'power3.out', overwrite: true, clearProps: 'transform,opacity' }); }
    });

    /* ---------- Iguana Assistant: burbujas del banner y la noche que pasa ---------- */
    var asst = document.querySelector('[data-asst]');
    if (asst) {
      g.from(asst.querySelector('.asst__iguana'), { y: 60, opacity: 0, duration: 1, ease: 'power3.out' });
      g.from($$('[data-bubble]', asst), { scale: .4, opacity: 0, y: 30, duration: .6, stagger: .55, delay: .7, ease: 'back.out(1.7)' });
      g.to(asst, { yPercent: -8, ease: 'none', scrollTrigger: { trigger: asst, start: 'top 20%', end: 'bottom top', scrub: .6 } });
    }
    var noche = document.querySelector('[data-noche]');
    if (noche) {
      var astro = noche.querySelector('[data-astro]');
      g.timeline({ scrollTrigger: { trigger: noche, start: 'top 75%', end: 'bottom 60%', scrub: .8 } })
        .fromTo(astro, { x: function () { return noche.offsetWidth > 700 ? -60 : 0; }, y: function () { return noche.offsetWidth > 700 ? noche.offsetHeight * .5 : 50; }, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 1, ease: 'sine.out' }, 0)
        .fromTo(astro, { backgroundColor: '#ffffff', boxShadow: '0 0 40px 6px rgba(255,255,255,.35)' }, { backgroundColor: '#a6ff5c', boxShadow: '0 0 90px 30px rgba(166,255,92,.45)', duration: .5 }, .5);
      g.from($$('[data-night]', noche), { y: 80, opacity: 0, duration: .8, stagger: .16, ease: 'power3.out', scrollTrigger: { trigger: noche.querySelector('.noche__list'), start: 'top 85%', once: true } });
    }

    /* ---------- Tarjetas que se levantan al entrar ---------- */
    var flips = $$('[data-flip], .svc');
    g.set(flips, { opacity: 0, y: 70, rotateX: -38, transformPerspective: 900, transformOrigin: '50% 100%' });
    ST.batch(flips, { start: 'top 92%', once: true, onEnter: function (b) { g.to(b, { opacity: 1, y: 0, rotateX: 0, duration: 1, stagger: .12, ease: 'power3.out', clearProps: 'transform,opacity' }); } });

    /* ---------- Servicios: las fotos salen de un mazo y se abren en fila ---------- */
    var fan = $$('[data-fan]');
    if (fan.length) {
      var box = fan[0].parentElement, mid = (fan.length - 1) / 2, big = window.innerWidth > 860;
      g.from(fan, {
        x: function (i, el) { return big ? box.offsetWidth / 2 - el.offsetLeft + box.offsetLeft - el.offsetWidth / 2 : (i % 2 ? 40 : -40); },
        y: big ? 40 : 60, rotate: function (i) { return big ? (i - mid) * 7 : (i % 2 ? 5 : -5); },
        ease: 'power2.out', stagger: big ? 0 : .1,
        scrollTrigger: { trigger: box, start: 'top 95%', end: big ? 'top 40%' : 'top 55%', scrub: .6, invalidateOnRefresh: true }
      });
    }

    /* ---------- Bloques que crecen hasta su tamaño con el scroll ---------- */
    $$('.calc2, [data-sea], .faq-card').forEach(function (el) {
      g.from(el, { scale: .9, y: 50, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 45%', scrub: .5 } });
    });
    $$('.tabs__panels').forEach(function (el) {
      g.from(el, { y: 60, opacity: 0, duration: 1, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
    });
    $$('.closing__box').forEach(function (el) {
      g.fromTo(el, { scale: .86, rotateX: 24, transformPerspective: 900 }, { scale: 1, rotateX: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 62%', scrub: .5 } });
    });

    /* ---------- Luces de color detrás del vidrio ---------- */
    $$('.aurora i').forEach(function (el, i) {
      g.to(el, { x: i % 2 ? -50 : 50, y: i % 2 ? 26 : -26, duration: 7 + i % 3, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    });

    /* ---------- Nosotros: el collage se reparte y la iguana cruza nadando ---------- */
    $$('.collage figure').forEach(function (f, i) {
      g.from(f, { x: [90, -90, 0][i], y: [60, 60, -70][i], rotate: [14, -14, 8][i], scale: .7, opacity: 0, duration: 1.1, delay: .25 + i * .14, ease: 'back.out(1.3)' });
      g.to(f.querySelector('img'), { yPercent: 0, scale: 1.12, ease: 'none', scrollTrigger: { trigger: f.parentElement, start: 'top 20%', end: 'bottom top', scrub: true } });
    });
    var swim = document.querySelector('[data-swim]');
    if (swim) {
      var sea = swim.closest('[data-sea]');
      g.fromTo(swim, { x: function () { return -swim.offsetHeight; } }, { x: function () { return sea.offsetWidth + swim.offsetHeight * .4; }, ease: 'none', scrollTrigger: { trigger: sea, start: 'top 80%', end: 'bottom 10%', scrub: 1, invalidateOnRefresh: true } });
      g.fromTo(swim, { rotate: -96, y: -10 }, { rotate: -84, y: 10, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      $$('.sea__ondas path', sea).forEach(function (w, i) { g.to(w, { x: '+=' + (i % 2 ? -120 : 120), duration: 9 + i * 2, ease: 'none', repeat: -1 }); });
    }

    /* ---------- Cifras: cuentan y suben escalonadas ---------- */
    $$('[data-count]').forEach(function (el) {
      var end = parseFloat(el.dataset.count), d = parseInt(el.dataset.decimals || '0', 10), suf = el.dataset.suffix || '', o = { v: 0 };
      el.textContent = fmt(0, d) + suf;
      ST.create({
        trigger: el, start: 'top 88%', once: true,
        onEnter: function () { g.to(o, { v: end, duration: 1.7, ease: 'power2.out', onUpdate: function () { el.textContent = fmt(o.v, d) + suf; } }); }
      });
      cleanups.push(function () { el.textContent = fmt(end, d) + suf; });
    });

    /* ---------- Frases que se llenan de tinta palabra por palabra ---------- */
    $$('[data-fill]').forEach(function (el) {
      window.SplitText.create(el, {
        type: 'words', autoSplit: true,
        onSplit: function (self) {
          return g.fromTo(self.words, { opacity: .25 }, { opacity: 1, ease: 'none', stagger: .1, scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: true } });
        }
      });
    });

    /* ---------- Chat de WhatsApp: se escribe solo ---------- */
    var phone = document.querySelector('[data-phone]');
    if (phone) {
      // El teléfono llega de lado y se endereza con el scroll
      g.fromTo(phone, { rotateY: -24, rotateX: 10, scale: .93, transformPerspective: 1100 }, { rotateY: 0, rotateX: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: phone, start: 'top bottom', end: 'top 25%', scrub: .6 } });
      var msgs = $$('[data-msg]', phone), booked = phone.querySelector('[data-booked]'), bens = $$('[data-benefit]');
      // Se mide el tamaño final de cada globo del asistente antes de achicarlo al tamaño de "escribiendo"
      var sizes = msgs.map(function (m) { return m.hasAttribute('data-bot') ? { w: m.offsetWidth, h: m.offsetHeight } : null; });
      g.set(msgs, { autoAlpha: 0, y: 16, scale: .94 });
      msgs.forEach(function (m, i) { if (sizes[i]) g.set(m, { width: 62, height: 38, overflow: 'hidden' }); });
      g.set($$('.msg__text', phone), { autoAlpha: 0 });
      g.set(booked, { autoAlpha: 0, y: 18 });
      g.set(bens, { autoAlpha: 0, x: -24 });
      var tl = g.timeline({ paused: true, defaults: { ease: 'power3.out' } });
      ST.batch(bens, { start: 'top 92%', once: true, onEnter: function (b) { g.to(b, { autoAlpha: 1, x: 0, stagger: .1, duration: .5, ease: 'power3.out', overwrite: true }); } });
      var t = .1;
      msgs.forEach(function (m, i) {
        var bot = !!sizes[i];
        tl.to(m, { autoAlpha: 1, y: 0, scale: 1, duration: .35, ease: 'back.out(1.6)', transformOrigin: bot ? '100% 100%' : '0% 100%' }, t);
        if (bot) {
          var typing = m.querySelector('.typing'), text = m.querySelector('.msg__text');
          tl.set(typing, { display: 'flex' }, t)
            .set(typing, { display: 'none' }, t + .6)
            .to(m, { width: sizes[i].w, height: sizes[i].h, duration: .3, ease: 'power2.out', clearProps: 'width,height,overflow' }, t + .6)
            .to(text, { autoAlpha: 1, duration: .25 }, t + .68);
          t += 1.1;
        } else {
          t += .55;
        }
      });
      tl.to(booked, { autoAlpha: 1, y: 0, duration: .6, ease: 'back.out(1.4)' }, t + .05)
        .from(booked.querySelector('.booked__ok'), { scale: 0, rotate: -90, duration: .5, ease: 'back.out(2)' }, t + .45);
      ST.create({
        trigger: phone, start: 'top 92%', end: 'bottom top',
        onEnter: function () { tl.restart(); },
        onEnterBack: function () { tl.restart(); },
        onLeaveBack: function () { tl.pause(0); }
      });
    }

    /* ---------- Pasos: la línea se dibuja y las tarjetas suben ---------- */
    var steps = document.querySelector('[data-steps]');
    if (steps) {
      var line = steps.querySelector('.steps__line'), cards = $$('[data-step]', steps);
      g.set(cards, { opacity: 0, y: 36 });
      var mm = window.matchMedia('(max-width: 560px)');
      var drawLine = function () {
        if (drawLine.tw) { drawLine.tw.scrollTrigger.kill(); drawLine.tw.kill(); }
        drawLine.tw = mm.matches
          ? g.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: steps, start: 'top 70%', end: 'bottom 70%', scrub: .5 } })
          : g.fromTo(line, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: steps, start: 'top 78%', end: 'bottom 60%', scrub: .5 } });
      };
      drawLine(); mm.addEventListener('change', function () { g.set(line, { clearProps: 'transform' }); drawLine(); });
      ST.batch(cards, { start: 'top 90%', once: true, onEnter: function (b) { g.to(b, { opacity: 1, y: 0, stagger: .1, duration: .8, ease: 'power3.out', clearProps: 'transform,opacity' }); } });
    }

    /* ---------- Cómo empezamos: mazo que se descarta y termina en la iguana con las tarjetas regadas ---------- */
    var deck = document.querySelector('[data-deck]');
    if (deck) {
      var section = deck.closest('section'), pile = $$('[data-card]', deck);
      var end = deck.querySelector('[data-deck-end]'), minis = $$('[data-mini]', deck), focus = deck.querySelector('[data-focus]');
      var focusCard = deck.querySelector('[data-focus-card]'), back = deck.querySelector('[data-back]'), from = null;
      section.classList.add('is-deck');
      pile.forEach(function (c, i) { g.set(c, { zIndex: pile.length - i, y: i * 10, scale: 1 - i * .035, rotate: i ? (i % 2 ? 2 : -2) : 0 }); });
      g.set(end, { autoAlpha: 0 });
      var flow = g.timeline({ scrollTrigger: { trigger: section, start: 'top top', end: function () { return '+=' + (pile.length + 1) * 240; }, pin: true, scrub: .4, invalidateOnRefresh: true } });
      pile.forEach(function (c, i) {
        var side = i % 2 ? 1 : -1;
        flow.to(c, { x: function () { return side * (window.innerWidth * .5 + c.offsetWidth * .8); }, rotate: side * 16, ease: 'power1.in', duration: 1 }, i);
        pile.slice(i + 1).forEach(function (n, k) { flow.to(n, { y: k * 10, scale: 1 - k * .035, rotate: k ? (k % 2 ? 2 : -2) : 0, duration: 1, ease: 'none' }, i); });
      });
      flow.to(end, { autoAlpha: 1, duration: .5 }, pile.length - .3);
      flow.from(deck.querySelector('.deck__iguana'), { scale: .6, duration: .8, ease: 'power2.out' }, pile.length - .3);
      flow.from(minis, { x: function (i, m) { return end.offsetWidth / 2 - m.offsetLeft - m.offsetWidth / 2; }, y: function (i, m) { return end.offsetHeight / 2 - m.offsetTop - m.offsetHeight / 2; }, scale: .3, duration: .8, stagger: .08, ease: 'power2.out' }, pile.length - .2);
      flow.to({}, { duration: .5 });

      // Las posiciones se recalculan cuando ya cargaron fuentes e imágenes, para que el bloque fijo no pise la sección siguiente
      window.addEventListener('load', function () { ST.refresh(); });
      if (document.fonts) document.fonts.ready.then(function () { ST.refresh(); });

      // Tocar una tarjeta regada la trae al centro; Volver la regresa a su sitio
      var offset = function (m) {
        var a = m.getBoundingClientRect(), b = focusCard.getBoundingClientRect();
        return { x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height / 2 - b.top - b.height / 2, scale: a.width / b.width };
      };
      var openMini = function (m) {
        from = m;
        focusCard.innerHTML = pile[+m.dataset.mini].innerHTML;
        focus.hidden = false;
        var o = offset(m);
        m.style.visibility = 'hidden';
        g.fromTo(focusCard, { x: o.x, y: o.y, scale: o.scale }, { x: 0, y: 0, scale: 1, duration: .55, ease: 'power3.out' });
        g.fromTo(back, { opacity: 0 }, { opacity: 1, duration: .3, delay: .25 });
        back.focus({ preventScroll: true });
      };
      var closeMini = function () {
        if (!from) return;
        var m = from, o = offset(m);
        from = null;
        g.to(back, { opacity: 0, duration: .15 });
        g.to(focusCard, { x: o.x, y: o.y, scale: o.scale, duration: .4, ease: 'power2.inOut', onComplete: function () { focus.hidden = true; m.style.visibility = ''; g.set(focusCard, { clearProps: 'transform' }); m.focus({ preventScroll: true }); } });
      };
      var pick = function (e) {
        var m = e.target.closest('[data-mini]');
        if (m && !from) openMini(m);
        else if (e.target.closest('[data-back]') || e.target === focus) closeMini();
      };
      var esc = function (e) { if (e.key === 'Escape') closeMini(); };
      end.addEventListener('click', pick);
      document.addEventListener('keydown', esc);
      cleanups.push(function () { section.classList.remove('is-deck'); end.removeEventListener('click', pick); document.removeEventListener('keydown', esc); focus.hidden = true; g.set(pile.concat(end, minis), { clearProps: 'all' }); });
    }

    /* ---------- Planes: suben escalonados ---------- */
    $$('[data-plans]').forEach(function (grid) {
      var cards = $$('[data-plan]', grid);
      g.set(cards, { opacity: 0, y: 20 });
      ST.batch(cards, { start: 'top 90%', once: true, onEnter: function (b) { g.to(b, { opacity: 1, y: 0, stagger: .12, duration: .9, ease: 'power3.out', clearProps: 'transform,opacity' }); } });
    });

    /* ---------- Grabados que flotan con el scroll ---------- */
    $$('[data-drift], .faq-aside img').forEach(function (el) {
      g.fromTo(el, { yPercent: 3 }, { yPercent: -3, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    window.addEventListener('load', function () { ST.refresh(); });
    return function () { cleanups.forEach(function (fn) { fn(); }); };
  });
})();
