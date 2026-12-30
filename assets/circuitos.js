/* =====================================================
   CIRCUITOS QUE SIGUEN EL MOUSE. Código Awicha
   Lo usan: index, quien, herramientas, voz-propia y dice-mi-awicha.
   Lo que cambies aquí cambia en todas.
   ===================================================== */
(function(){
  // Lo que puedes cambiar:
  var CANTIDAD = 80;      // cuántos nodos en pantalla grande
  var ALCANCE = 230;      // hasta dónde llegan los hilos del mouse
  var UNION = 135;        // distancia para unir nodos entre sí
  var VELOCIDAD = 0.3;
  var COLORES = ['192,132,252', '45,212,191', '157,91,224'];
  var HILO_MOUSE = '45,212,191', FONDO = '#1b1626';

  var hero = document.querySelector('.hero, .escena, .head, .cabecera');
  if (!hero) return;
  var c = document.createElement('canvas'), x = c.getContext('2d');
  c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none';
  hero.appendChild(c);

  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, P = [], raf = 0, visible = true, antes = 0, alcance = ALCANCE;
  var m = {x: 0, y: 0, tx: 0, ty: 0, dentro: false};

  function medir(){
    var d = Math.min(window.devicePixelRatio || 1, 2), w0 = W, h0 = H;
    W = hero.clientWidth; H = hero.clientHeight;
    c.width = W * d; c.height = H * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    var n = Math.round(Math.min(CANTIDAD, Math.max(14, W * H / 11000)));
    // En el celular van más suaves, para que el texto se lea bien
    var chico = W < 700;
    c.style.opacity = chico ? .5 : 1; alcance = chico ? 150 : ALCANCE;
    P.forEach(function(p){ p.x *= W / w0; p.y *= H / h0; });
    while (P.length < n) {
      var a = Math.random() * 6.28;
      P.push({x: Math.random() * W, y: Math.random() * H, vx: Math.cos(a) * VELOCIDAD, vy: Math.sin(a) * VELOCIDAD,
        r: 2 + Math.random() * 4, aro: P.length % 4 === 1, col: COLORES[P.length % COLORES.length]});
    }
    P.length = n;
    if (!w0) { m.x = m.tx = W * .62; m.y = m.ty = H * .4; }
    dibujar(0, 0);
  }

  // Trazo de circuito: un tramo en diagonal y luego uno recto
  function trazo(a, b, col, alfa, ancho){
    var dx = b.x - a.x, dy = b.y - a.y, k = Math.min(Math.abs(dx), Math.abs(dy));
    var q = {x: a.x + Math.sign(dx) * k, y: a.y + Math.sign(dy) * k};
    x.strokeStyle = 'rgba(' + col + ',' + alfa + ')'; x.lineWidth = ancho;
    x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(q.x, q.y); x.lineTo(b.x, b.y); x.stroke();
    return q;
  }
  function rombo(px, py, r, col, alfa){
    x.fillStyle = 'rgba(' + col + ',' + alfa + ')';
    x.beginPath(); x.moveTo(px, py - r); x.lineTo(px + r, py); x.lineTo(px, py + r); x.lineTo(px - r, py); x.fill();
  }
  function aro(px, py, r, col, alfa){
    x.beginPath(); x.arc(px, py, r, 0, 6.3); x.fillStyle = FONDO; x.fill();
    x.lineWidth = Math.max(1.5, r * .5); x.strokeStyle = 'rgba(' + col + ',' + alfa + ')'; x.stroke();
  }

  function dibujar(t, dt){
    var i, j, p, d, f = dt / 16.7;
    x.clearRect(0, 0, W, H);
    // Sin mouse (celular), los hilos pasean solos
    if (!m.dentro && !quieto) {
      m.tx = W * (.5 + .36 * Math.sin(t / 5200 + .35));
      m.ty = H * (.5 + .32 * Math.sin(t / 3700));
    }
    var suave = 1 - Math.pow(m.dentro ? .82 : .97, f);
    m.x += (m.tx - m.x) * suave; m.y += (m.ty - m.y) * suave;

    for (i = 0; i < P.length; i++) {
      p = P[i];
      p.x += p.vx * f; p.y += p.vy * f;
      if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10;
      if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10;
      for (j = 0; j < i; j++) {
        d = Math.hypot(p.x - P[j].x, p.y - P[j].y);
        if (d < UNION) trazo(p, P[j], p.col, (1 - d / UNION) * .45, 1);
      }
    }
    for (i = 0; i < P.length; i++) {
      p = P[i];
      var cerca = Math.max(0, 1 - Math.hypot(p.x - m.x, p.y - m.y) / alcance);
      if (cerca) {
        var q = trazo(m, p, HILO_MOUSE, Math.min(.85, cerca * 1.3), 1.3);
        // Pulso de luz que corre por el hilo
        var l1 = Math.hypot(q.x - m.x, q.y - m.y), l2 = Math.hypot(p.x - q.x, p.y - q.y);
        var s = ((t / 1100 + i * .37) % 1) * (l1 + l2), a = s < l1 ? m : q, b = s < l1 ? q : p;
        var g = s < l1 ? s / (l1 || 1) : (s - l1) / (l2 || 1);
        rombo(a.x + (b.x - a.x) * g, a.y + (b.y - a.y) * g, 2.4, '242,237,251', cerca);
      }
      (p.aro ? aro : rombo)(p.x, p.y, p.r + cerca * 4, p.col, .7 + cerca * .3);
    }
    aro(m.x, m.y, 8, HILO_MOUSE, 1);
  }

  function ciclo(t){ dibujar(t, Math.min(50, t - (antes || t))); antes = t; raf = requestAnimationFrame(ciclo); }
  function prender(){
    cancelAnimationFrame(raf); antes = 0;
    if (!quieto && visible && !document.hidden) raf = requestAnimationFrame(ciclo);
  }
  function mover(e){
    var r = hero.getBoundingClientRect();
    m.tx = e.clientX - r.left; m.ty = e.clientY - r.top; m.dentro = true;
    if (quieto) { m.x = m.tx; m.y = m.ty; dibujar(0, 0); }
  }
  function salir(e){ if (e.type !== 'pointerup' || e.pointerType !== 'mouse') m.dentro = false; }

  hero.addEventListener('pointermove', mover);
  hero.addEventListener('pointerdown', mover);
  ['pointerleave', 'pointercancel', 'pointerup'].forEach(function(ev){ hero.addEventListener(ev, salir); });
  document.addEventListener('visibilitychange', prender);
  // Se apaga cuando la portada no se ve, para no gastar batería
  new IntersectionObserver(function(es){ visible = es[0].isIntersecting; prender(); }).observe(hero);
  new ResizeObserver(medir).observe(hero);
})();
