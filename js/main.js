/* Mond Web Design — efectos del sitio (sin Squarespace) */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Animaciones de entrada (fade / flex al hacer scroll) */
  var animated = document.querySelectorAll('.preFlex, .preFade, .preScale, .preSlide, .animation-segment-parent-hidden');
  function reveal(el) {
    if (el.classList.contains('preFlex')) el.classList.add('flexIn');
    if (el.classList.contains('preFade')) el.classList.add('fadeIn');
    if (el.classList.contains('preScale')) el.classList.add('scaleIn');
    if (el.classList.contains('preSlide')) el.classList.add('slideIn');
    el.classList.remove('animation-segment-parent-hidden');
  }
  if (reduce || !('IntersectionObserver' in window)) {
    animated.forEach(reveal);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    animated.forEach(function (el) { io.observe(el); });
  }

  /* 2. Header: se esconde al bajar y aparece al subir */
  var header = document.getElementById('header');
  if (header) {
    header.style.transform = '';
    /* Altura del header (el hero la usa para su espacio superior) */
    var firstSection = document.querySelector('article .page-section');
    var setHeaderHeight = function () {
      var hh = header.getBoundingClientRect().height;
      document.documentElement.style.setProperty('--header-height', hh + 'px');
      if (firstSection) firstSection.style.paddingTop = hh + 'px';
    };
    setHeaderHeight();
    window.addEventListener('resize', setHeaderHeight);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(setHeaderHeight);
    var lastY = window.scrollY;
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        if (document.body.classList.contains('header--menu-open')) { ticking = false; return; }
        header.classList.toggle('shrink', y > 10);
        if (y > lastY && y > 120) header.style.transform = 'translateY(-100%)';
        else header.style.transform = '';
        lastY = y;
        ticking = false;
      });
    }, { passive: true });

    /* Menú móvil */
    var burgers = header.querySelectorAll('.header-burger-btn');
    var openT = header.querySelectorAll('.js-header-burger-open-title');
    var closeT = header.querySelectorAll('.js-header-burger-close-title');
    function setMenu(open) {
      header.classList.toggle('header--menu-open', open);
      document.body.classList.toggle('header--menu-open', open);
      burgers.forEach(function (b) { b.classList.toggle('burger--active', open); b.setAttribute('aria-expanded', open); });
      openT.forEach(function (t) { t.hidden = open; });
      closeT.forEach(function (t) { t.hidden = !open; });
    }
    burgers.forEach(function (b) {
      b.addEventListener('click', function () { setMenu(!header.classList.contains('header--menu-open')); });
    });
    header.querySelectorAll('.header-menu a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
  }

  /* 3. Slideshow del hero (fade automático cada 3 s) */
  document.querySelectorAll('.sqs-gallery-design-stacked').forEach(function (g) {
    var slides = g.querySelectorAll('.slide');
    if (!slides.length) return;
    var i = 0;
    slides.forEach(function (s, n) {
      s.style.cssText = '';
      s.classList.toggle('is-active', n === 0);
      var im = s.querySelector('img');
      if (im) im.loading = 'eager';
    });
    if (slides.length < 2 || reduce) return;
    setInterval(function () {
      slides[i].classList.remove('is-active');
      i = (i + 1) % slides.length;
      slides[i].classList.add('is-active');
    }, 3000);
  });

  /* 4. Carrusel del portafolio */
  document.querySelectorAll('.user-items-list-carousel').forEach(function (c) {
    var list = c.querySelector('.user-items-list-carousel__slides');
    if (!list) return;
    var slides = Array.prototype.slice.call(list.children);
    var prev = c.querySelectorAll('.user-items-list-carousel__arrow-button--left');
    var next = c.querySelectorAll('.user-items-list-carousel__arrow-button--right');
    var live = c.querySelector('.user-items-list-carousel__gutter [aria-live], [aria-live]');
    var index = 0;
    var N = slides.length;
    var maxCols = parseInt(c.getAttribute('data-max-columns'), 10) || 3;
    var lastPos = [];
    function perView() { return window.innerWidth < 768 ? 1 : maxCols; }
    /* Carrusel infinito: todas las slides viven en la misma celda del grid
       y se acomodan con translate, igual que en Squarespace. */
    function update() {
      var per = perView();
      list.style.gridTemplateColumns = 'repeat(' + per + ', minmax(0, 1fr))';
      var gap = parseFloat(getComputedStyle(list).columnGap) || 0;
      var step = slides[0].getBoundingClientRect().width + gap;
      index = ((index % N) + N) % N;
      slides.forEach(function (s, n) {
        var p = ((n - index) % N + N) % N;
        if (p === N - 1 && N > per + 1) p = -1;
        var jump = lastPos[n] !== undefined && Math.abs(lastPos[n] - p) > 1;
        s.style.transition = jump ? 'none' : 'transform .8s cubic-bezier(0.19, 1, 0.22, 1)';
        s.style.transform = 'translate3d(' + (p * step) + 'px,0,0)';
        s.setAttribute('aria-hidden', p < 0 || p >= per);
        lastPos[n] = p;
      });
      if (live) live.textContent = 'Item ' + (index + 1) + ' of ' + N;
    }
    prev.forEach(function (b) { b.addEventListener('click', function () { index--; update(); }); });
    next.forEach(function (b) { b.addEventListener('click', function () { index++; update(); }); });
    window.addEventListener('resize', update);
    /* deslizar con el dedo */
    var x0 = null;
    list.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    list.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { index += dx < 0 ? 1 : -1; update(); }
      x0 = null;
    });
    update();
  });

  /* 5. Acordeón de FAQs */
  document.querySelectorAll('.accordion-item__click-target').forEach(function (btn) {
    var dd = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', open);
      if (dd) dd.classList.toggle('accordion-item__dropdown--open', open);
      btn.closest('.accordion-item').classList.toggle('accordion-item--open', open);
    });
  });

  /* 6. Fondo "bokeh" animado (sección del portafolio) */
  document.querySelectorAll('[data-controller="BackgroundBokeh"]').forEach(function (host) {
    host.innerHTML = '';
    var cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
    host.style.position = 'absolute';
    host.style.inset = '0';
    host.appendChild(cv);
    var ctx = cv.getContext('2d');
    var colors = ['hsla(40,53%,40%,', 'hsla(40,60%,55%,', 'hsla(344,55%,26%,'];
    var seed = 19;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    var dots = [];
    for (var k = 0; k < 320; k++) {
      dots.push({
        x: rnd(), band: rnd(), r: .8 + rnd() * rnd() * 7, c: colors[k % 3 === 2 ? 2 : (rnd() > .5 ? 1 : 0)],
        a: .12 + rnd() * .4, sp: .00002 + rnd() * .00005, ph: rnd() * Math.PI * 2, blur: rnd() > .6
      });
    }
    var w, h, dpr, running = !reduce, t0 = performance.now();
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = host.clientWidth; h = host.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function draw(now) {
      var t = now - t0;
      ctx.clearRect(0, 0, w, h);
      dots.forEach(function (d) {
        var x = ((d.x + t * d.sp) % 1.1 - .05) * w;
        var wave = Math.sin(x / w * Math.PI * 2 + d.ph + t * .0003) * .12;
        var y = (0.42 + (d.band - .5) * .38 + wave) * h;
        var r = d.r * (d.blur ? 2.2 : 1);
        var g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, d.c + d.a + ')');
        g.addColorStop(d.blur ? .2 : .6, d.c + (d.a * .6) + ')');
        g.addColorStop(1, d.c + '0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      });
      if (running) requestAnimationFrame(draw);
    }
    size();
    window.addEventListener('resize', size);
    requestAnimationFrame(draw);
    var btn = document.createElement('button');
    btn.className = 'bokeh-toggle';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Pause background animation');
    btn.innerHTML = '<span></span><span></span>';
    btn.addEventListener('click', function () {
      running = !running;
      btn.classList.toggle('is-paused', !running);
      btn.setAttribute('aria-label', running ? 'Pause background animation' : 'Play background animation');
      if (running) requestAnimationFrame(draw);
    });
    if (!reduce) host.closest('section').appendChild(btn);
  });

  /* 7. Subrayados de palabras clave: Squarespace los dibujaba en px fijos.
        Aquí se pasan al texto mismo para que sigan a la palabra en cualquier ancho. */
  document.querySelectorAll('.TextShape-node').forEach(function (n) {
    var span = document.querySelector('.sqsrte-text-highlight[data-text-attribute-id="' + n.getAttribute('data-text-attribute-id') + '"]');
    if (span && !span.classList.contains('mond-underline') && !span.classList.contains('mond-marker')) {
      span.classList.add(n.getAttribute('data-shape') === 'marker' ? 'mond-marker' : 'mond-underline');
      span.style.setProperty('--u-color', n.style.getPropertyValue('--stroke') || 'hsla(var(--accent-hsl),1)');
      span.style.setProperty('--u-width', n.style.getPropertyValue('--stroke-width') || '0.05em');
    }
    n.remove();
  });

  /* 8. Cajas de fondo redondeadas (shape blocks): se redibujan al tamaño real */
  var shapes = document.querySelectorAll('.sqs-shape-block-container[data-shape-name="rectangle"]');
  function drawShape(c) {
    var svg = c.querySelector('svg.sqs-shape');
    var path = svg && svg.querySelector('path');
    if (!path) return;
    var w = svg.clientWidth || c.clientWidth, h = svg.clientHeight || c.clientHeight;
    if (!w || !h) return;
    var lim = Math.min(w, h) / 2;
    var tl = Math.min(+c.getAttribute('data-border-top-left-radius') || 0, lim);
    var tr = Math.min(+c.getAttribute('data-border-top-right-radius') || 0, lim);
    var br = Math.min(+c.getAttribute('data-border-bottom-right-radius') || 0, lim);
    var bl = Math.min(+c.getAttribute('data-border-bottom-left-radius') || 0, lim);
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    path.setAttribute('d',
      'M' + tl + ',0 H' + (w - tr) + ' A' + tr + ',' + tr + ' 0 0 1 ' + w + ',' + tr +
      ' V' + (h - br) + ' A' + br + ',' + br + ' 0 0 1 ' + (w - br) + ',' + h +
      ' H' + bl + ' A' + bl + ',' + bl + ' 0 0 1 0,' + (h - bl) +
      ' V' + tl + ' A' + tl + ',' + tl + ' 0 0 1 ' + tl + ',0 Z');
  }
  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(function (entries) { entries.forEach(function (e) { drawShape(e.target); }); });
    shapes.forEach(function (c) { ro.observe(c); });
  } else {
    shapes.forEach(drawShape);
    window.addEventListener('resize', function () { shapes.forEach(drawShape); });
  }

  /* 9. Imágenes con alto fijo (fotos circulares de testimonios, iconos):
        el alto se recalcula según el ancho para que no se deformen */
  var fixedImgs = Array.prototype.filter.call(document.querySelectorAll('.fluid-image-component-root'), function (el) {
    return /px/.test(el.style.getPropertyValue('--image-component-container-height'));
  });
  function sizeImg(el) {
    var ratio = parseFloat(el.style.getPropertyValue('--image-component-native-aspect-ratio')) || 1;
    var w = el.clientWidth;
    if (w) el.style.setProperty('--image-component-container-height', (w / ratio) + 'px');
  }
  if ('ResizeObserver' in window) {
    var ro2 = new ResizeObserver(function (entries) { entries.forEach(function (e) { sizeImg(e.target); }); });
    fixedImgs.forEach(function (el) { ro2.observe(el); });
  } else {
    fixedImgs.forEach(sizeImg);
    window.addEventListener('resize', function () { fixedImgs.forEach(sizeImg); });
  }

  /* 10. Fondos con parallax (la imagen se mueve más lento que el scroll) */
  var plx = document.querySelectorAll('img.background-image-fx');
  if (plx.length && !reduce) {
    plx.forEach(function (img) {
      img.parentElement.style.overflow = 'hidden';
      img.style.position = 'absolute';
      img.style.left = '0';
      img.style.width = '100%';
      img.style.height = '130%';
      img.style.top = '-15%';
      img.style.objectFit = 'cover';
      img.style.willChange = 'transform';
    });
    var plxTick = false;
    var runPlx = function () {
      plxTick = false;
      var vh = window.innerHeight;
      plx.forEach(function (img) {
        var r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var progress = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2); /* -1 … 1 */
        img.style.transform = 'translate3d(0,' + (progress * r.height * 0.12) + 'px,0)';
      });
    };
    window.addEventListener('scroll', function () { if (!plxTick) { plxTick = true; requestAnimationFrame(runPlx); } }, { passive: true });
    window.addEventListener('resize', runPlx);
    runPlx();
  }

  /* 11. Texto en movimiento (marquee) */
  document.querySelectorAll('.Marquee').forEach(function (m) {
    var display = m.querySelector('.Marquee-display');
    var measure = m.querySelector('.Marquee-item');
    if (!display || !measure) return;
    var text = measure.textContent.trim();
    var tag = measure.tagName.toLowerCase();
    var speed = parseFloat(m.getAttribute('data-animation-speed')) || 0.5;
    var dir = m.getAttribute('data-animation-direction') === 'right' ? 'reverse' : 'normal';
    display.innerHTML = '';
    var track = document.createElement('div');
    track.className = 'mond-marquee-track';
    display.appendChild(track);
    function fill() {
      track.innerHTML = '';
      var group = document.createElement('div');
      group.className = 'mond-marquee-group';
      track.appendChild(group);
      var item = document.createElement(tag);
      item.className = 'Marquee-item Marquee-item--text mond-marquee-item';
      item.textContent = text;
      group.appendChild(item);
      var w = item.getBoundingClientRect().width || 300;
      var copies = Math.max(2, Math.ceil(display.clientWidth / w) + 1);
      for (var k = 1; k < copies; k++) group.appendChild(item.cloneNode(true));
      track.appendChild(group.cloneNode(true)).setAttribute('aria-hidden', 'true');
      var groupW = group.getBoundingClientRect().width;
      track.style.animationDuration = (groupW / (120 * speed)) + 's';
      track.style.animationDirection = dir;
    }
    fill();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fill);
    window.addEventListener('resize', fill);
    if (m.getAttribute('data-paused-on-hover') === 'true') m.classList.add('mond-marquee-pause');
  });

  /* 12. Año del footer */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
