/* Entrada de Breakdown Sessions (aprobada por Vic el 20 dic): 66 fotos de rock (Unsplash) a pantalla
   completa que pasan cada vez mas rapido con un golpe en cada corte; encima, una grilla de signos que
   cambian de tipografia y donde se forman las palabras (las 6 secciones, Harper y Breakdown Sessions);
   el borde crema de la pagina crece desde las orillas y se cierra con Breakdown Sessions; destello,
   logo y se desvanece hacia la pagina. Sale una vez por visita, no sale con menos movimiento pedido
   ni con el enlace de un episodio. Creditos de las fotos: assets/intro/creditos-unsplash.txt */
(function () {
  try { if (sessionStorage.getItem('bs-intro')) return; sessionStorage.setItem('bs-intro', '1'); } catch (e) {}
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (/[?&]e=/.test(location.search)) return;
  var CREMA = '#EDE9E1', DIR = 'assets/intro/', NFOTOS = 66;

  var box = document.createElement('div'); box.id = 'bsx'; box.setAttribute('aria-hidden', 'true');
  box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#000';
  var cv = document.createElement('canvas'); cv.style.cssText = 'display:block;width:100%;height:100%';
  box.appendChild(cv); document.body.appendChild(box);
  document.documentElement.style.overflow = 'hidden';
  var ctx = cv.getContext('2d'), W, H;
  function tam() { var d = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * d); cv.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0); }
  tam(); addEventListener('resize', tam);

  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function eo(x) { x = cl(x); return 1 - Math.pow(1 - x, 3); }
  function eo5(x) { x = cl(x); return 1 - Math.pow(1 - x, 5); }
  function eio(x) { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function rnd(a, b) { var x = Math.sin(a * 127.1 + (b || 0) * 311.7) * 43758.5453; return x - Math.floor(x); }

  // fotos y logo
  var FOTOS = [], IMG = {};
  for (var i = 0; i < NFOTOS; i++) { var nm = 'f' + (i < 10 ? '0' : '') + i; FOTOS.push(nm); var im = new Image(); im.src = DIR + nm + '.jpg'; IMG[nm] = im; }
  IMG.logo = new Image(); IMG.logo.src = 'assets/logo.jpg';
  function lista(im) { return im && im.complete && im.naturalWidth > 0; }
  function cubrir(img, x, y, w, h, zoom, fx, fy) {
    var r = Math.max(w / img.width, h / img.height) * zoom, iw = img.width * r, ih = img.height * r;
    ctx.drawImage(img, x + (w - iw) * fx, y + (h - ih) * fy, iw, ih);
  }
  // letras del fondo (recortadas a los signos que se usan)
  var cargas = [['Mono', 'PlexMono'], ['Anton', 'Anton'], ['Frak', 'Fraktur'], ['Marker', 'PermanentMarker']].map(function (f) {
    if (!window.FontFace) return Promise.resolve();
    return new FontFace('bsx' + f[0], 'url(' + DIR + f[1] + '.woff)').load().then(function (x) { document.fonts.add(x); }, function () {}); });
  if (document.fonts) cargas.push(document.fonts.load('500 40px "EB Garamond"').catch(function () {}));
  var SIGNOS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=?!/';
  var FUENTES = ['Anton', 'Frak', 'Marker', 'EBG', 'Mono'];
  function fnt(f, px) { return f === 'EBG' ? '500 ' + px + 'px "EB Garamond"' : px + 'px bsx' + f; }
  var MONO = 'Mono';

  // tiempos: cortes que se aceleran
  var T0 = 0.15, CORTES = (function () { var c = [], t = T0, d = 0.2; FOTOS.forEach(function (f) { c.push([f, t, d]); t += d; d = Math.max(0.045, d * 0.9); }); c.fin = t; return c; })();
  var T_LOGO = CORTES.fin, DUR = T_LOGO + 1.75;
  function corteEn(t) { var n = 0; for (var i = 0; i < CORTES.length; i++) if (t >= CORTES[i][1]) n = i; return n; }
  function golpeEn(t) { var c = CORTES[corteEn(t)]; return Math.max(0, 1 - (t - c[1]) / 0.09); }

  var PAL6 = ['TOP 5', 'LEYENDAS', 'B-SIDES', 'ESPECIALES', 'ESCENAS', 'COVERS', 'HARPER', 'BREAKDOWN|SESSIONS'];
var S_INI = .3, S_PASO = (T_LOGO - S_INI) / (PAL6.length - 1 + 1.4);
var COLS6 = innerWidth > 700 ? Math.round(innerWidth / 58) : 13;
var POS6 = PAL6.map(function (p, i) {   // fila y columna donde aparece cada palabra (al azar, sin salirse)
  var l = p.split('|'), largo = Math.max.apply(null, l.map(function (x) { return x.length; }));
  var ult = i === PAL6.length - 1, filas = Math.ceil(innerHeight / ((innerWidth / COLS6) / .62 * 1.02));
  // nunca pegadas a la orilla (el borde las tapaba): una columna y dos filas de margen
  return { lin: l, c: ult ? Math.floor((COLS6 - largo) / 2) : 1 + Math.floor(rnd(i, 61) * (COLS6 - largo - 1)),
           r: ult ? Math.floor(filas / 2) - 1 : 2 + Math.floor(rnd(i, 62) * (filas - 6)) };
});

  function letras6(t, alfa) {
  if (t >= T_LOGO) return;
  var cols = COLS6, cw = W / cols, fs = cw / .62, rh = fs * 1.02, rows = Math.ceil(H / rh), n = corteEn(t), g = golpeEn(t);
  var idx = Math.floor((t - S_INI) / S_PASO), prog = Math.min(1, Math.max(0, (t - S_INI) / (T_LOGO - S_INI)));
  ctx.save(); ctx.globalAlpha = alfa;
  ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.translate((rnd(n, 51) - .5) * W * .015 * g, (rnd(n, 52) - .5) * W * .015 * g);
  // que celdas son de una palabra (la actual y la anterior, que se va apagando)
  var marca = {};
  for (var w = Math.max(0, idx - 1); w <= Math.min(idx, PAL6.length - 1); w++) {
    if (w < 0) continue; var P = POS6[w], q = t - (S_INI + w * S_PASO), k = 0, total = P.lin.join('').length;
    P.lin.forEach(function (l, li) { for (var i = 0; i < l.length; i++, k++) {
      if (l[i] === ' ') continue;
      marca[(P.r + li) + ',' + (P.c + i)] = { ch: l[i], q: q, k: k, total: total, w: w, viejo: w < idx }; } });
  }
  var cuadro = Math.floor(t * 24);
  for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
    var id = r * 131 + c, m = marca[r + ',' + c], x = c * cw + cw / 2, y = r * rh + rh / 2;
    var vel = 5 + rnd(id, 8) * 16, k2 = Math.floor(t * vel + rnd(id, 9) * 10);
    var f = FUENTES[Math.floor(rnd(id * 7, k2) * FUENTES.length)];        // cada signo cambia de tipografia
    var ch = SIGNOS[Math.floor(rnd(id * 3, k2) * SIGNOS.length)], col = 'rgba(255,255,255,' + (.12 + .16 * rnd(id, 10)) + ')';
    // onda: cuando aparece una palabra, un anillo malva sale desde ella
    if (idx >= 0 && idx < PAL6.length) {
      var P2 = POS6[idx], qq = t - (S_INI + idx * S_PASO), cx0 = (P2.c + P2.lin[0].length / 2) * cw, cy0 = (P2.r + P2.lin.length / 2) * rh;
      var dist = Math.hypot(x - cx0, y - cy0), frente = qq * W * 2.2;
      if (Math.abs(dist - frente) < cw * 1.1 && qq < .5) col = 'rgba(255,255,255,' + (.9 * (1 - qq / .5)) + ')';
    }
    if (m) {
      var listoW = m.q > .06 + m.k * Math.min(.05, .4 / m.total);
      if (m.viejo) { var se = Math.min(1, m.q - S_PASO) / .25; if (se < 1) { ch = m.ch; f = 'Mono'; col = 'rgba(255,255,255,' + (.9 * (1 - se)) + ')'; } }
      else if (!listoW) { col = rnd(id, cuadro) < .5 ? '#fff' : 'rgba(255,255,255,.55)'; f = FUENTES[Math.floor(rnd(id, cuadro + 5) * FUENTES.length)]; ch = SIGNOS[Math.floor(rnd(id, cuadro + 9) * SIGNOS.length)];
        ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(c * cw + 1, r * rh + 1, cw - 2, rh - 2); }
      else { ch = m.ch; f = 'Mono'; col = '#fff';
        var pq = m.q - (.06 + m.k * Math.min(.05, .4 / m.total)), pop = 1 + .5 * (1 - eo(pq / .15));
        ctx.save(); ctx.shadowColor = 'rgba(255,255,255,.55)'; ctx.shadowBlur = cw * .5; ctx.fillStyle = col;
        ctx.font = fnt(f, fs * pop); ctx.fillText(ch, x, y); ctx.restore(); continue; }
    }
    ctx.fillStyle = col; ctx.font = fnt(f, fs * .82); ctx.fillText(ch, x, y);
  }
  ctx.restore();
}

  // el borde crema de la pagina (14 px) crece parejo desde las orillas y queda completo con BREAKDOWN SESSIONS
  var T_BS = S_INI + (PAL6.length - 1) * S_PASO;
  function borde(t) {   // crece parejo y suave desde las cuatro orillas hasta los 14 px de la pagina, sin temblor
  var b = 14, p = cl((t - S_INI) / (T_BS - S_INI)); if (p <= 0) return;
  var g = b * eio(p);
  ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = CREMA;
  ctx.fillRect(0, 0, W, g); ctx.fillRect(0, H - g, W, g); ctx.fillRect(0, 0, g, H); ctx.fillRect(W - g, 0, g, H);
  ctx.restore();
}

  // grano de pelicula
  var grano = document.createElement('canvas'); grano.width = grano.height = 200;
  (function () { var g = grano.getContext('2d'), im = g.createImageData(200, 200);
    for (var i = 0; i < im.data.length; i += 4) { var v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); })();
  var patron = null;
  function ruido(t, a) {
    if (!patron) patron = ctx.createPattern(grano, 'repeat');
    ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'screen';
    var ox = Math.floor(rnd(Math.floor(t * 24)) * 200), oy = Math.floor(rnd(Math.floor(t * 24), 3) * 200);
    ctx.translate(-ox, -oy); ctx.fillStyle = patron; ctx.fillRect(ox, oy, W, H); ctx.restore();
  }

  var ultima = null;   // si una foto no alcanzo a cargar, se queda la anterior
  function draw(t) {
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    var sale = eio((t - (T_LOGO + 1.15)) / 0.55);
    box.style.opacity = String(1 - sale);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    var cy = H / 2, abre = eo5((t - 0.15) / 0.4), hh = (H / 2) * abre;
    if (abre > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, cy - hh, W, hh * 2); ctx.clip();
      if (t < T_LOGO) {
        var cur = CORTES[corteEn(t)], q = t - cur[1], n = corteEn(t);
        var golpe = 1 - eo(q / 0.14), tiembla = Math.max(0, 1 - q / 0.09), zoom = 1.04 + 0.02 * golpe;
        var sx = (rnd(n, 1) - .5) * W * 0.003 * tiembla, sy = (rnd(n, 2) - .5) * W * 0.003 * tiembla;
        var im = lista(IMG[cur[0]]) ? IMG[cur[0]] : ultima;
        if (im) { ultima = im; ctx.save(); ctx.translate(sx, sy); cubrir(im, -W * .03, -H * .03, W * 1.06, H * 1.06, zoom, .5, .45); ctx.restore(); }
        var fl = Math.max(0, 1 - q / 0.05); if (fl > 0) { ctx.fillStyle = 'rgba(237,233,225,' + fl * .3 + ')'; ctx.fillRect(0, 0, W, H); }
      } else {
        var ql = t - T_LOGO, sac = Math.max(0, 1 - ql / 0.4), amp = W * 0.01 * sac * sac;
        var lx = (rnd(Math.floor(ql * 60), 4) - .5) * 2 * amp, ly = (rnd(Math.floor(ql * 60), 5) - .5) * 2 * amp;
        var lw = Math.min(W * 0.82, H * 0.5), esc = 1 + 0.35 * (1 - eo5(ql / 0.16)) - 0.04 * eo((ql - 0.16) / 1.0);
        if (lista(IMG.logo)) { ctx.save(); ctx.globalCompositeOperation = 'lighten';
          ctx.translate(W / 2 + lx, cy + ly); ctx.scale(esc, esc); ctx.drawImage(IMG.logo, -lw / 2, -lw / 2, lw, lw); ctx.restore(); }
        var dest = Math.max(0, 1 - ql / 0.3); if (dest > 0) { ctx.fillStyle = 'rgba(237,233,225,' + dest * dest + ')'; ctx.fillRect(0, 0, W, H); }
      }
      ctx.restore();
      letras6(t, 1);
    }
    ruido(t, .07);
    borde(t);
  }

  var t0 = null, fin = false;
  function cuadro(now) {
    if (t0 === null) t0 = now;
    var t = (now - t0) / 1000;
    draw(Math.min(t, DUR));
    if (t < DUR) return requestAnimationFrame(cuadro);
    terminar();
  }
  function terminar() { if (fin) return; fin = true; document.documentElement.style.overflow = ''; box.remove(); }
  // arranca cuando estan las letras y las primeras fotos (como mucho 2,5 s de espera en negro)
  var primeras = FOTOS.slice(0, 12).map(function (f) { return new Promise(function (r) { var im = IMG[f]; if (lista(im)) r(); else { im.onload = im.onerror = r; } }); });
  var espera = new Promise(function (r) { setTimeout(r, 2500); });
  Promise.race([Promise.all(cargas.concat(primeras)), espera]).then(function () { requestAnimationFrame(cuadro); });
  // tocar o hacer clic salta la intro
  box.addEventListener('click', function () { box.style.transition = 'opacity .3s'; box.style.opacity = '0'; setTimeout(terminar, 300); });
})();
