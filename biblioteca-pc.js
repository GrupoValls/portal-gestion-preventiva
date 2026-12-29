/* Portada de la Biblioteca en ordenador: la ola, los centros y los tres retos */
(function () {
  const pc = matchMedia('(min-width:1000px)');
  const quincena = Math.max(0, Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000 - RETOS_INICIO) / (14 * 86400000))) % 26;
  const parte = CUERPO[quincena][0], mito = MITOS[quincena], senal = SENALES[quincena];
  const pic = c => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(PICTOS[c]);
  const CIRCULOS = [['montesano', '🏭', 'Montesano', 'La Esperanza', '#0c2d57', '#2b5d9e', 60, 330, 260],
    ['ortigal', '🥩', 'El Ortigal', 'La Laguna', '#8f1d24', '#d0434c', 400, 265, 240],
    ['grancanaria', '🌴', 'Gran Canaria', 'Las Palmas', '#0b5a52', '#169b8b', 750, 230, 285],
    ['lanzarote', '🌋', 'Lanzarote', 'Arrecife', '#8c3f08', '#d9731f', 1120, 150, 240]];
  // Puntos de la figura: parte, x, y
  const PUNTOS = [['mente', 95, 24], ['oidos', 68, 42], ['espalda', 95, 125], ['manos', 34, 168], ['pies', 78, 272]];
  const figura = (activa, todos) => '<svg viewBox="0 0 190 290" aria-hidden="true"><g fill="#8fb3e3"><circle cx="95" cy="36" r="28"/><path d="M62 72h66c14 0 22 10 24 24l12 74c2 13-16 16-19 3l-14-62v77l-6 90c-1 14-24 14-24 0l-3-78h-6l-3 78c0 14-23 14-24 0l-6-90v-77l-14 62c-3 13-21 10-19-3l12-74c2-14 10-24 24-24z"/></g>' +
    PUNTOS.filter(p => todos || p[0] === activa).map(([id, x, y]) => '<circle data-parte="' + id + '" cx="' + x + '" cy="' + y + '" r="' + (id === activa ? 15 : 11) +
      '" fill="' + (id === activa ? '#b8202a' : '#0c2d57') + '" stroke="#fff" stroke-width="4"/>').join('') + '</svg>';

  const ola = document.createElement('section');
  ola.id = 'ola';
  ola.innerHTML = '<svg class="fondo" viewBox="0 0 1440 560" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H1440V250C1200 190 1000 320 720 360S220 300 0 440Z" fill="#0e3565"/><path d="M0 440C220 300 440 396 720 360S1200 190 1440 250" fill="none" stroke="#b8202a" stroke-width="6"/></svg>' +
    '<div class="lienzo">' +
    '<div class="titulo"><img src="logo.png" alt="Frimancha Canarias"><div><h1>Biblioteca Digital</h1><p>Prevención siempre a mano</p></div></div>' +
    '<a class="portal" href="index.html">‹ Portal</a>' +
    '<div class="buscador"><input id="ola-buscar" type="search" placeholder="🔍 Cuchillos, lejía, incendio…" aria-label="Buscar en toda la biblioteca" autocomplete="off"><div id="ola-res" hidden></div></div>' +
    '<h2>Selecciona tu centro</h2>' +
    CIRCULOS.map(([id, icono, nombre, lugar, c1, c2, x, y, w]) => '<a class="circulo" href="#' + id + '" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + w +
      'px;background:linear-gradient(150deg,' + c1 + ',' + c2 + ')"><span style="font-size:' + Math.floor(w / 3) + 'px">' + icono + '</span><b>' + nombre + '</b><small>' + lugar + '</small></a>').join('') +
    '<button type="button" class="mancha cuerpo">' + figura(parte) + '<span><b>Tu cuerpo</b>Ahora toca: <strong>' + PARTES[parte][0].split(' ')[1].toLowerCase() + '</strong></span></button>' +
    '<div class="mancha mito"><b>¿Mito o verdad?</b><p>“' + mito[0] + '”</p><div><button type="button" data-voto="1">Verdad</button><button type="button" data-voto="0">Mito</button></div></div>' +
    '<button type="button" class="mancha senal"><img src="' + pic(senal[0]) + '" alt="Señal de la quincena"><b>¿Qué señal es?</b></button>' +
    '</div><div class="ayuda"><a href="tel:112">112 Emergencias</a> · <a href="accidente.html">🚨 Comunicar accidente</a> · <a href="aviso-mantenimiento.html">🔧 Avisar de avería</a></div>';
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
  // Consejo de una parte: el de esta quincena o el último que le tocó
  const consejo = p => { for (let i = 0; i < 26; i++) { const c = CUERPO[(quincena - i + 26) % 26]; if (c[0] === p) return c[1]; } return ''; };
  function cuerpo(p) {
    abrir('<h3>Protege tu cuerpo</h3><div class="dos">' + figura(p, true) + '<div><div class="chips">' +
      Object.entries(PARTES).map(([id, [n]]) => '<button type="button" data-parte="' + id + '"' + (id === p ? ' class="activo"' : '') + '>' + n + '</button>').join('') +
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
    const opciones = [senal, SENALES[(quincena + 7) % 26], SENALES[(quincena + 15) % 26]];
    for (let i = 0; i < quincena % 3; i++) opciones.push(opciones.shift());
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

  // Buscador: usa el de la biblioteca y enseña sus resultados debajo
  const caja = document.getElementById('ola-buscar'), res = document.getElementById('ola-res'), original = document.getElementById('buscar-todo');
  caja.oninput = () => {
    original.value = caja.value; original.oninput();
    res.hidden = !caja.value.trim();
    res.innerHTML = document.getElementById('resultados').innerHTML;
  };
  addEventListener('hashchange', () => { caja.value = ''; res.hidden = true; original.value = ''; original.oninput(); });

  // La portada se dibuja a 1440 × 860 y se ajusta a la pantalla
  function ajustar() {
    if (!pc.matches) return;
    const w = document.documentElement.clientWidth, h = innerHeight;
    const s = Math.min(w / 1440, h / 860);
    ola.querySelector('.lienzo').style.transform = 'translateX(' + (w - 1440 * s) / 2 + 'px) scale(' + s + ')';
    ola.querySelector('.fondo').style.height = 560 * s + 'px';
  }
  addEventListener('resize', ajustar);
  pc.addEventListener('change', () => { ajustar(); cerrar(); });
  ajustar();
})();
