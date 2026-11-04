/* Resalta en el índice la sección que se está leyendo. Sin dependencias. */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('.toc a[href^="#"]'));
  if (!links.length) return;

  var items = links.map(function (a) {
    return { link: a, head: document.getElementById(a.hash.slice(1)) };
  }).filter(function (i) { return i.head; });

  var current = null, queued = false;

  function update() {
    queued = false;
    // La sección activa es la última cuyo título ya pasó el 30 % superior de la ventana.
    var line = window.innerHeight * 0.3, active = null;
    for (var i = 0; i < items.length; i++) {
      if (items[i].head.getBoundingClientRect().top <= line) active = items[i].link;
      else break;
    }
    if (active === current) return;
    if (current) current.removeAttribute('aria-current');
    if (active) active.setAttribute('aria-current', 'true');
    current = active;
  }

  function schedule() {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  update();
})();

/* Inclinación 3D que sigue al puntero (solo ratón y sin "movimiento reducido").
   Se acerca al objetivo con suavizado exponencial: tiene inercia y se puede interrumpir. */
(function () {
  if (!window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;

  function tilt(target, area, max, compose) {
    var rx = 0, ry = 0, tx = 0, ty = 0, raf = 0;

    function frame() {
      rx += (tx - rx) * 0.12;
      ry += (ty - ry) * 0.12;
      var settled = Math.abs(tx - rx) < 0.01 && Math.abs(ty - ry) < 0.01;
      if (settled && tx === 0 && ty === 0) { target.style.transform = ''; raf = 0; return; }
      target.style.transform = compose(rx, ry);
      raf = settled ? 0 : requestAnimationFrame(frame);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }

    area.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = area.getBoundingClientRect();
      ty = ((e.clientX - r.left) / r.width - 0.5) * 2 * max;
      tx = -((e.clientY - r.top) / r.height - 0.5) * 2 * max;
      kick();
    });
    area.addEventListener('pointerleave', function () { tx = ty = 0; kick(); });
  }

  // Hero: el abanico de teléfonos se inclina entero (un solo elemento, el resto va por herencia 3D).
  var hero = document.querySelector('.hero');
  var phones = document.querySelector('.hero .phones');
  if (hero && phones) {
    tilt(phones, hero, 9, function (x, y) {
      return 'perspective(1200px) rotateX(' + x.toFixed(2) + 'deg) rotateY(' + y.toFixed(2) + 'deg)';
    });
  }

  // Portada: el teléfono de cada tarjeta se inclina hacia el cursor.
  Array.prototype.forEach.call(document.querySelectorAll('.card'), function (card) {
    var phone = card.querySelector('.stage .phone');
    if (phone) tilt(phone, card, 14, function (x, y) {
      return 'rotateX(' + x.toFixed(2) + 'deg) rotateY(' + y.toFixed(2) + 'deg) translateZ(28px)';
    });
  });
})();
