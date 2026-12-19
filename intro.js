/* Entrada de Breakdown Sessions (aprobada por Vic el 18 dic, la "B2"): un muro de filas de letras
   con profundidad, en crema y malva; la fila del centro se enciende letra por letra y al final se
   estira y desaparece. Sale una vez por visita (no en cada recarga) y no sale si la persona pidió
   menos movimiento en su sistema o si llega con el enlace de un episodio. */
(function () {
  try { if (sessionStorage.getItem('bs-intro')) return; sessionStorage.setItem('bs-intro', '1'); } catch (e) {}
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (/[?&]e=/.test(location.search)) return;
  var CREMA = '#EDE9E1', MAL = ['#734664', '#7C667B', '#7C5C78'];
  var css = document.createElement('style');
  css.textContent =
    '#bsx{position:fixed;inset:0;z-index:9999;background:#000;overflow:hidden;font-family:"EB Garamond",Garamond,serif;color:' + CREMA + '}' +
    '#bsx.fuera{opacity:0;transition:opacity .5s ease}' +
    /* textura comun: grano, lineas de tele y viñeta, para que no quede plano */
    '#bsx .grano{position:absolute;inset:-10%;opacity:.07;mix-blend-mode:screen;pointer-events:none;image-rendering:pixelated}' +
    '#bsx .scan{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(to bottom,rgba(0,0,0,0) 0 2px,rgba(0,0,0,.35) 2px 4px)}' +
    '#bsx .vin{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 45%,rgba(0,0,0,.85) 100%)}' +
    /* B: muro de letras */
    '#bsx .muro{position:absolute;inset:-4vh 0;display:flex;flex-direction:column;justify-content:center}' +
    '#bsx .fila{white-space:nowrap;font-weight:500;font-size:13.2vh;line-height:.98;letter-spacing:.04em;text-transform:uppercase;will-change:transform}' +
    '#bsx .fila span{padding-right:.5em}' +
    '@media (max-width:640px){#bsx .fila{font-size:8.4vh}}';
  document.head.appendChild(css);

  var box = document.createElement('div'); box.id = 'bsx'; box.setAttribute('aria-hidden', 'true');
  document.body.appendChild(box);
  document.documentElement.style.overflow = 'hidden';
  function el(t, c, p) { var e = document.createElement(t); if (c) e.className = c; (p || box).appendChild(e); return e; }
  function rnd(a, b) { var x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease(x) { x = cl(x); return 1 - Math.pow(1 - x, 3); }
  function eio(x) { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }

  var escena = el('div', 'esc');
  var grano = el('canvas', 'grano'); grano.width = 160; grano.height = 100;
  var gx = grano.getContext('2d'), gimg = gx.createImageData(160, 100);
  el('div', 'vin'); // sin las rayas horizontales de tele (Vic, 19 dic)
  function ruido(f) {
    for (var i = 0; i < gimg.data.length; i += 4) { var v = rnd(i, f) * 255; gimg.data[i] = gimg.data[i + 1] = gimg.data[i + 2] = v; gimg.data[i + 3] = 255; }
    gx.putImageData(gimg, 0, 0);
  }
  grano.style.width = '120%'; grano.style.height = '120%';

  var DUR = 3.4, pinta;

    // B · Muro de letras (retocado 17 dic): capas de distinto tamaño que corren a distinta velocidad (profundidad),
    // filas rellenas en malva y filas solo con contorno crema; la del centro se enciende letra por letra en crema;
    // al final las filas salen disparadas arriba y abajo, la central da un golpe y se estira hasta desaparecer.
    var muro = el('div', 'muro', box); box.insertBefore(muro, escena);
    var st = document.createElement('style');
    st.textContent = '#bsx .muro{inset:-8vh 0;gap:0}#bsx .fila{line-height:.9}' +
      '#bsx .fila.borde{color:transparent;-webkit-text-stroke:1px rgba(237,233,225,.55)}' +
      '#bsx .fila.centro{font-size:min(15vh,6.6vw);letter-spacing:.06em;line-height:1}#bsx .fila.centro i{display:inline-block;width:.45em}' +
      '#bsx .fila.centro b{font-weight:500;display:inline-block}' +
      '#bsx .raya{position:absolute;left:0;right:0;height:1px;background:' + CREMA + ';opacity:0}' +
      '@media (max-width:640px){#bsx .fila.centro{font-size:12.8vw;line-height:1.02}#bsx .fila.centro i{display:block;height:0}}';
    document.head.appendChild(st);
    // tamaño (vh) y tipo de cada fila, de arriba a abajo; la 5 es la del centro
    var DEF = [[7,'r',0],[11,'b',1],[15,'r',2],[9,'b',0],[0,'c',0],[9,'b',2],[15,'r',1],[11,'b',0],[7,'r',2]];
    var C = 4, filas = [];
    DEF.forEach(function (d, i) {
      var fl = el('div', 'fila', muro);
      if (d[1] === 'c') {
        fl.className = 'fila centro';
        fl.innerHTML = 'Breakdown Sessions'.split('').map(function (ch) { return ch === ' ' ? '<i></i>' : '<b>' + ch + '</b>'; }).join('');
        fl.style.color = CREMA; fl.style.textAlign = 'center';
      } else {
        var txt = ''; for (var k = 0; k < 8; k++) txt += '<span>Breakdown Sessions</span>';
        fl.innerHTML = txt; fl.style.fontSize = (window.innerWidth < 640 ? d[0] * 1.2 : d[0]) + 'vh';
        if (d[1] === 'b') fl.className = 'fila borde'; else fl.style.color = MAL[d[2]];
      }
      filas.push(fl);
    });
    var letras = filas[C].querySelectorAll('b');
    var orden = []; for (var q = 0; q < letras.length; q++) orden.push([rnd(q, 77), q]);
    orden.sort(function (a, b) { return a[0] - b[0]; });
    var turno = []; orden.forEach(function (o, k) { turno[o[1]] = k / orden.length; });
    var raya1 = el('div', 'raya', box), raya2 = el('div', 'raya', box);
    pinta = function (t, f) {
      filas.forEach(function (fl, i) {
        if (i === C) return;
        var d = DEF[i], dir = i % 2 ? 1 : -1, prof = d[0] / 15;          // filas grandes = cerca = más rápidas
        var lleg = ease((t - Math.abs(i - C) * .07) / .8);
        var vel = 6 + prof * 14;
        var x = dir * (t * vel) - 40 + (1 - lleg) * dir * -80;
        var sale = Math.pow(cl((t - 2.25 - (4 - Math.abs(i - C)) * .05) / .55), 2.2);
        var y = (i < C ? -1 : 1) * sale * 90;
        var sk = (1 - lleg) * dir * -18 + sale * dir * 10;               // se inclinan con la velocidad
        fl.style.transform = 'translate(' + x + 'vw,' + y + 'vh) skewX(' + sk + 'deg)';
        fl.style.opacity = lleg * (.35 + prof * .6) * (1 - sale);
        fl.style.filter = 'blur(' + ((1 - lleg) * 6 + sale * 8 + (1 - prof) * .8) + 'px)';
      });
      // fila central: letras que se encienden con parpadeo, malva antes de quedar en crema
      for (var q = 0; q < letras.length; q++) {
        var tq = .45 + turno[q] * 1.1, on = t > tq + .35 || (t > tq && rnd(f, q) > .45);
        var b = letras[q];
        b.style.opacity = on ? 1 : (t > tq ? .12 : 0);
        b.style.color = t > tq + .35 ? CREMA : MAL[(q + f) % 3];
        b.style.transform = t < tq + .35 && t > tq ? 'translateY(' + ((rnd(f, q + 9) - .5) * 6) + 'px)' : 'none';
      }
      var cz = filas[C];
      var golpe = t > 2.2 && t < 2.32;
      cz.style.textShadow = golpe ? '6px 0 ' + MAL[0] + ',-6px 0 ' + MAL[1] : (t < 1.9 && rnd(f, 5) < .18 ? ((rnd(f, 9) - .5) * 12) + 'px 0 ' + MAL[f % 3] : 'none');
      var z = eio((t - 2.7) / .6);
      cz.style.transform = 'scale(' + (golpe ? 1.04 : 1 + z * .08) + ')';
      cz.style.letterSpacing = (.06 + z * .5) + 'em';
      cz.style.opacity = 1 - z;
      cz.style.filter = 'blur(' + (z * 6) + 'px)';
      // dos rayas crema que se abren desde la fila central en el golpe
      var r = ease((t - 2.2) / .7), rh = filas[C].getBoundingClientRect();
      raya1.style.top = (rh.top - r * 30) + 'px'; raya2.style.top = (rh.bottom + r * 30) + 'px';
      raya1.style.opacity = raya2.style.opacity = t > 2.2 ? (1 - r) * .8 : 0;
      raya1.style.transform = raya2.style.transform = 'scaleX(' + ease((t - 2.2) / .35) + ')';
    };
  var t0 = null;
  function cuadro(now) {
    if (t0 === null) t0 = now;
    var t = (now - t0) / 1000, f = Math.floor(t * 20);
    ruido(f); pinta(t, f);
    if (t < DUR) return requestAnimationFrame(cuadro);
    box.classList.add('fuera'); document.documentElement.style.overflow = '';
    setTimeout(function () { box.remove(); }, 550);
  }
  (document.fonts ? Promise.race([document.fonts.load('500 40px "EB Garamond"'), new Promise(function (r) { setTimeout(r, 1500); })]) : Promise.resolve())
    .then(function () { requestAnimationFrame(cuadro); });
})();
