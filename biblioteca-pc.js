/* Portada de la Biblioteca (móvil y ordenador): la ola, los centros y los tres retos */
(function () {
  const pc = matchMedia('(min-width:1000px)');
  // Cambios hechos desde el inicio (lunes y jueves); cada uno renueva un bloque por turno
  const dias = Math.max(0, Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000 - RETOS_INICIO) / 86400000));
  const cambio = Math.floor(dias / 7) * 2 + (dias % 7 >= 3 ? 1 : 0);
  const nCuerpo = Math.floor(cambio / 3) % CUERPO.length;
  const nMito = Math.floor((cambio + 2) / 3) % MITOS.length;
  const nSenal = Math.floor((cambio + 1) / 3) % SENALES.length;
  const parte = CUERPO[nCuerpo][0], mito = MITOS[nMito], senal = SENALES[nSenal];
  const pic = c => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(PICTOS[c]);
  // ..., posición y tamaño en ordenador, posición y tamaño en móvil
  const CIRCULOS = [['montesano', '🏭', 'Montesano', 'La Esperanza', '#0c2d57', '#2b5d9e', 60, 330, 260, 24, 188, 160],
    ['ortigal', '🥩', 'El Ortigal', 'La Laguna', '#8f1d24', '#d0434c', 400, 265, 240, 212, 174, 154],
    ['grancanaria', '🌴', 'Gran Canaria', 'Las Palmas', '#0b5a52', '#169b8b', 750, 230, 285, 30, 354, 166],
    ['lanzarote', '🌋', 'Lanzarote', 'Arrecife', '#8c3f08', '#d9731f', 1120, 150, 240, 214, 336, 148]];
  // Puntos de la figura: parte, x, y
  const PUNTOS = [['mente', 95, 24], ['oidos', 68, 42], ['espalda', 95, 125], ['manos', 34, 168], ['pies', 78, 272]];
  const figura = (activa, todos) => '<svg viewBox="0 0 190 290" aria-hidden="true"><g fill="#8fb3e3"><circle cx="95" cy="36" r="28"/><path d="M62 72h66c14 0 22 10 24 24l12 74c2 13-16 16-19 3l-14-62v77l-6 90c-1 14-24 14-24 0l-3-78h-6l-3 78c0 14-23 14-24 0l-6-90v-77l-14 62c-3 13-21 10-19-3l12-74c2-14 10-24 24-24z"/></g>' +
    PUNTOS.filter(p => todos || p[0] === activa).map(([id, x, y]) => '<circle data-parte="' + id + '" cx="' + x + '" cy="' + y + '" r="' + (id === activa ? 15 : 11) +
      '" fill="' + (id === activa ? '#b8202a' : '#0c2d57') + '" stroke="#fff" stroke-width="4"/>').join('') + '</svg>';

  const ola = document.createElement('section');
  ola.id = 'ola';
  ola.innerHTML = '<svg class="fondo pc" viewBox="0 0 1440 560" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H1440V250C1200 190 1000 320 720 360S220 300 0 440Z" fill="#0e3565"/><path d="M0 440C220 300 440 396 720 360S1200 190 1440 250" fill="none" stroke="#b8202a" stroke-width="6"/></svg>' +
    '<svg class="fondo movil" viewBox="0 0 390 430" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H390V205C320 185 280 275 190 292S60 275 0 345Z" fill="#0e3565"/><path d="M0 345C60 275 100 309 190 292S320 185 390 205" fill="none" stroke="#b8202a" stroke-width="4"/></svg>' +
    '<img class="marca-agua" src="marca.png" alt="Frimancha Canarias">' +
    '<div class="lienzo">' +
    '<div class="titulo"><div><h1>Biblioteca Digital</h1><p>Prevención siempre a mano</p></div></div>' +
    '<a class="portal" href="index.html">‹ Portal</a>' +
    '<h2>Selecciona tu centro</h2>' +
    CIRCULOS.map(([id, icono, nombre, lugar, c1, c2, x, y, w, mx, my, mw]) => '<a class="circulo" href="#' + id + '" style="--x:' + x + 'px;--y:' + y + 'px;--w:' + w + 'px;--mx:' + mx + 'px;--my:' + my + 'px;--mw:' + mw +
      'px;background:linear-gradient(150deg,' + c1 + ',' + c2 + ')"><span>' + icono + '</span><b>' + nombre + '</b><small>' + lugar + '</small></a>').join('') +
    '<button type="button" class="mancha cuerpo">' + figura(parte) + '<span><b>Tu cuerpo</b>Ahora toca: <strong>' + PARTES[parte][0].split(' ')[1].toLowerCase() + '</strong></span></button>' +
    '<div class="mancha mito"><b>¿Mito o verdad?</b><p>“' + mito[0] + '”</p><div><button type="button" data-voto="1">Verdad</button><button type="button" data-voto="0">Mito</button></div></div>' +
    '<button type="button" class="mancha senal"><img src="' + pic(senal[0]) + '" alt="Señal"><b>¿Qué señal es?</b></button>' +
    '</div><div class="ayuda">Departamento de Bienestar y Prevención Laboral © 2027 Frimancha Canarias</div>';
  const main = document.querySelector('main');
  main.prepend(ola);

  // Ventana central
  const velo = document.createElement('div');
  velo.id = 'velo'; velo.hidden = true;
  velo.innerHTML = '<div role="dialog" aria-modal="true"><button type="button" class="cerrar" aria-label="Cerrar">✕</button><div class="dentro"></div></div>';
  document.body.appendChild(velo);
  const dentro = velo.querySelector('.dentro');
  const abrir = html => { dentro.innerHTML = html; velo.hidden = false; velo.firstChild.scrollTop = 0; velo.querySelector('.cerrar').focus(); };
  const cerrar = () => { velo.hidden = true; };
  velo.onclick = e => { if (e.target === velo || e.target.closest('.cerrar')) cerrar(); };
  addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
  addEventListener('hashchange', cerrar);

  // 1) Tu cuerpo
  const clave = f => f.mini.split('/').pop().replace('-mini.jpg', '');
  let fichas = null;
  const pedir = () => fichas ? Promise.resolve(fichas) : fetch('fichas/fichas.json', { cache: 'no-cache' }).then(r => r.json()).then(d => (fichas = d.fichas));
  // Consejo de una parte: el actual o el último que le tocó
  const consejo = p => { for (let i = 0; i < CUERPO.length; i++) { const c = CUERPO[(nCuerpo - i + CUERPO.length) % CUERPO.length]; if (c[0] === p) return c[1]; } return ''; };
  function cuerpo(p) {
    // Solo la parte que toca ahora: cambia sola cada pocos días
    abrir('<h3>Protege tu cuerpo</h3><div class="dos">' + figura(p) + '<div><div class="chips">' +
      '<button type="button" data-parte="' + p + '" class="activo">' + PARTES[p][0] + '</button>' +
      '</div><p class="consejo-parte">' + consejo(p) + '</p><div class="mini"></div></div></div>');
    pedir().then(lista => {
      const caja = dentro.querySelector('.mini');
      if (!caja) return;
      caja.innerHTML = PARTES[p][1].map(k => { const i = lista.findIndex(f => clave(f) === k); return i < 0 ? '' :
        '<button type="button" data-ficha="' + i + '"><img src="' + lista[i].mini + '" alt="">' + lista[i].titulo.split(' · ').pop() + '</button>'; }).join('');
    }).catch(() => {});
    dentro.dataset.parte = p;
  }
  function ficha(i) {
    const f = fichas[i];
    abrir('<button type="button" class="atras">‹ Volver</button><h3>' + f.titulo.split(' · ').pop() + '</h3>' +
      f.paginas.map((r, n) => '<a href="' + r + '" target="_blank" rel="noopener"><img class="pagina" src="' + r + '" alt="Página ' + (n + 1) + '"></a>').join(''));
  }
  // 2) Mito o verdad
  function resultado(voto) {
    const bien = voto === mito[1];
    abrir('<h3>¿Mito o verdad?</h3><p class="frase">“' + mito[0] + '”</p><p class="nota ' + (bien ? 'bien' : 'mal') + '">' +
      (bien ? '✅ ¡Acertaste!' : '❌ Casi.') + ' Es <b>' + (mito[1] ? 'VERDAD' : 'un MITO') + '</b>.</p><p>' + mito[2] + '</p>');
  }
  // 3) La señal
  function adivina() {
    const opciones = [senal, SENALES[(nSenal + 11) % SENALES.length], SENALES[(nSenal + 23) % SENALES.length]];
    for (let i = 0; i < nSenal % 3; i++) opciones.push(opciones.shift());
    abrir('<h3>¿Qué señal es?</h3><img class="grande" src="' + pic(senal[0]) + '" alt="Señal"><div class="opciones">' +
      opciones.map(o => '<button type="button" data-senal="' + o[0] + '">' + o[1] + '</button>').join('') + '</div><div class="respuesta" aria-live="polite"></div>');
  }

  ola.querySelector('.cuerpo').onclick = () => cuerpo(parte);
  ola.querySelector('.senal').onclick = adivina;
  ola.querySelector('.mito').onclick = e => {
    const b = e.target.closest('[data-voto]');
    if (b) resultado(b.dataset.voto === '1');
    else abrir('<h3>¿Mito o verdad?</h3><p class="frase">“' + mito[0] + '”</p><div class="voto"><button type="button" data-voto="1">Verdad</button><button type="button" data-voto="0">Mito</button></div>');
  };
  dentro.addEventListener('click', e => {
    const t = e.target.closest('[data-parte],[data-ficha],[data-voto],[data-senal],.atras');
    if (!t || t === dentro) return;
    if (t.dataset.parte) cuerpo(t.dataset.parte);
    else if (t.dataset.ficha) ficha(+t.dataset.ficha);
    else if (t.dataset.voto) resultado(t.dataset.voto === '1');
    else if (t.dataset.senal) {
      dentro.querySelectorAll('[data-senal]').forEach(b => { b.disabled = true; if (b.dataset.senal === senal[0]) b.classList.add('buena'); });
      if (t.dataset.senal !== senal[0]) t.classList.add('mala');
      dentro.querySelector('.respuesta').innerHTML = '<p class="nota ' + (t.dataset.senal === senal[0] ? 'bien">✅ ¡Acertaste!' : 'mal">❌ No era esa.') +
        ' <b>' + senal[1] + '</b></p><p>' + senal[2] + '</p>';
    } else cuerpo(dentro.dataset.parte);
  });

  // La portada se dibuja a un tamaño fijo y se ajusta a la pantalla:
  // 1440 × 860 en ordenador y 390 × 822 en móvil
  function ajustar() {
    const lienzo = ola.querySelector('.lienzo');
    const titulo = ola.querySelector('.titulo'), rotulo = ola.querySelector('.lienzo h2');
    if (pc.matches) {
      [titulo, rotulo].forEach(e => e.removeAttribute('style'));
      const w = document.documentElement.clientWidth, s = Math.min(w / 1440, innerHeight / 860);
      ola.style.height = '';
      lienzo.style.transform = 'translateX(' + (w - 1440 * s) / 2 + 'px) scale(' + s + ')';
      ola.querySelector('.fondo.pc').style.height = 500 * s + 'px';
    } else {
      // Cabe entera en la pantalla: se ajusta al ancho y también al alto (contando el pie)
      const w = main.clientWidth;
      const pie = [...main.querySelectorAll(':scope > .lema, :scope > footer')].reduce((t, el) => {
        const e = getComputedStyle(el);
        return t + el.offsetHeight + (el.offsetHeight ? parseFloat(e.marginTop) + parseFloat(e.marginBottom) : 0);
      }, 0);
      const s = Math.max(0.65, Math.min(w / 390, (innerHeight - pie) / 800, 1.3));
      ola.style.height = 800 * s + 'px';
      lienzo.style.transform = 'translateX(' + (w - 390 * s) / 2 + 'px) scale(' + s + ')';
      ola.querySelector('.fondo.movil').style.height = 378 * s + 'px';
      // En móvil, los rótulos van pegados al borde izquierdo, como en el Aula
      const izq = (20 - (w - 390 * s) / 2) / s + 'px';
      titulo.style.left = rotulo.style.left = izq;
      titulo.style.width = 'auto';
      titulo.style.textAlign = 'left';
    }
  }
  addEventListener('resize', ajustar);
  pc.addEventListener('change', () => { ajustar(); cerrar(); });
  ajustar();
})();
