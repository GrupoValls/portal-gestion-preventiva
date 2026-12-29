// Portada para PC (pantallas anchas). En el móvil no cambia nada.
// EPIs, permisos, avisos y uso interno son los mismos de la portada móvil: se muestran en una ventana.
(function () {
  const ancha = matchMedia('(min-width: 1000px)');
  const principal = document.querySelector('main.portal');
  if (!principal) return;

  const I = {
    acc: '<path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5z"/>',
    ave: '<path d="M14.700 6.300a1 1 0 0 0 0 1.400l1.600 1.600a1 1 0 0 0 1.400 0l3.770-3.770a6 6 0 0 1-7.940 7.940l-6.910 6.910a2.120 2.120 0 0 1-3-3l6.910-6.910a6 6 0 0 1 7.940-7.940z"/>',
    idea: '<path d="M9 18h6M10 22h4M15 14c.2-1 .7-1.7 1.500-2.500A5 5 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .2 2.200 1.500 3.500.7.7 1.300 1.500 1.500 2.500"/>',
    bib: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    aula: '<path d="M22 10 12 5 2 10l10 5 10-5zM6 12v5c3 3 9 3 12 0v-5M22 10v6"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM8 10h.01M12 10h.01M16 10h.01"/>',
    jue: '<path d="M7 6h10a5 5 0 0 1 4.900 4l1 5.500a2.800 2.800 0 0 1-4.800 2.400L15.500 15h-7l-2.600 2.900a2.800 2.800 0 0 1-4.800-2.400l1-5.500A5 5 0 0 1 7 6zM7 9v4M5 11h4M15.500 10h.01M18 12h.01"/>',
    avi: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.300 21a2 2 0 0 0 3.400 0"/>',
    epi: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4"/>',
    per: '<path d="M8 4H5v18h14V4h-3M9 2h6v4H9zM9 12h6M9 16h6"/>',
    int: '<path d="M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4"/>',
    ins: '<path d="M7 2h10v20H7zM12 7v8m-3-3 3 3 3-3"/>'
  };
  const icono = k => '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[k] + '</svg>';
  const urgente = (href, color, k, titulo, sub) =>
    '<a class="pc-urg" style="--c:' + color + '" href="' + href + '"><i>' + icono(k) + '</i><span>' + titulo + '<small>' + sub + '</small></span><b>→</b></a>';
  const circulo = (etiqueta, atributos, k, titulo, sub) =>
    '<' + etiqueta + ' class="pc-cir" ' + atributos + '><i>' + icono(k) + '</i><span>' + titulo + '</span><small>' + sub + '</small></' + etiqueta + '>';

  const estilo = document.createElement('style');
  estilo.textContent = `
#pc, #pc-ventana:not([open]) { display: none; }
@media (min-width: 1000px) {
  body.con-pc { background: #f6f8fb; }
  body.con-pc > main.portal { display: none; }
  body.con-pc #pc { display: flex; flex-direction: column; min-height: 100vh; }
}
#pc { font-family: Inter, system-ui, "Segoe UI", Roboto, Arial, sans-serif; color: #0c2d57; }
#pc a, #pc button { box-sizing: border-box; width: auto; margin: 0; font: inherit; text-decoration: none; cursor: pointer; }
#pc svg { fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.pc-cab { position: relative; padding: 32px max(40px, calc(50% - 640px)) 0; height: clamp(390px, 50vh, 460px); }
.pc-ola { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
#pc .pc-ola * { stroke: none; }
#pc .pc-ola .l1 { fill: none; stroke: #b8202a; stroke-width: 3; }
#pc .pc-ola .l2 { fill: none; stroke: #0c2d57; stroke-opacity: .25; stroke-width: 1.5; }
.pc-cab > :not(.pc-ola) { position: relative; }
.pc-arriba { display: flex; justify-content: space-between; align-items: center; }
.pc-arriba img { display: block; width: 168px; padding: 8px 11px; background: #fff; border-radius: 10px; }
.pc-arriba div { display: flex; gap: 28px; }
#pc .pc-arriba button { display: flex; gap: 8px; align-items: center; padding: 6px 0; border: 0; background: none; color: #fff; font-size: 15px; font-weight: 600; }
.pc-arriba svg { width: 20px; height: 20px; }
.pc-medio { display: flex; justify-content: space-between; align-items: flex-start; gap: 30px; margin-top: 14px; }
.pc-titulo { padding-top: 34px; }
.pc-titulo em { display: block; font-style: normal; font-size: 13px; font-weight: 600; letter-spacing: 2.5px; text-transform: uppercase; color: #9fc0ea; }
#pc .pc-titulo h1 { margin: 14px 0 10px; font-size: clamp(30px, 3.2vw, 46px); line-height: 1.15; color: #fff; }
.pc-titulo p { margin: 0; font-size: 21px; color: #d6e4f7; }
.pc-urgentes { display: flex; flex-direction: column; gap: 12px; width: min(410px, 40vw); flex: none; }
#pc a.pc-urg { display: flex; align-items: center; gap: 16px; padding: 10px 26px 10px 10px; border-radius: 40px; background: #fff; color: #0c2d57; box-shadow: 0 6px 20px rgba(12,45,87,.16); transition: transform .15s; }
#pc a.pc-urg:hover, #pc a.pc-urg:focus-visible { transform: translateX(-6px); }
.pc-urg i { display: flex; flex: none; align-items: center; justify-content: center; width: 56px; height: 56px; border-radius: 50%; background: var(--c); color: #fff; }
.pc-urg svg { width: 28px; height: 28px; }
.pc-urg span { font-size: 18px; font-weight: 700; }
.pc-urg small { display: block; font-size: 13.5px; font-weight: 400; color: #667085; }
.pc-urg b { margin-left: auto; font-size: 22px; font-weight: 400; color: var(--c); }
.pc-circulos { display: flex; justify-content: space-between; align-items: flex-start; flex: 1; width: 100%; box-sizing: border-box; max-width: 1280px; margin: 0 auto; padding: 40px 30px 10px; }
#pc .pc-cir { display: flex; flex-direction: column; align-items: center; width: 170px; padding: 0; border: 0; background: none; color: #0c2d57; text-align: center; }
.pc-cir:nth-child(even) { position: relative; top: 26px; }
.pc-cir i { position: relative; display: flex; align-items: center; justify-content: center; width: clamp(112px, 10.3vw, 148px); aspect-ratio: 1; border: 1px solid #dbe3ee; border-radius: 50%; background: #fff; box-shadow: 0 8px 22px rgba(12,45,87,.12); transition: transform .15s; }
.pc-cir i::before { content: ""; position: absolute; inset: 11px; border: 1px solid rgba(12,45,87,.18); border-radius: 50%; }
.pc-cir:hover i, .pc-cir:focus-visible i { transform: translateY(-8px); }
#pc .pc-cir svg { width: 50px; height: 50px; stroke-width: 1.4; }
/* El mismo logo del chat que en el móvil */
.pc-chat i::before { display: none; }
.pc-chat em { position: absolute; inset: 8%; border-radius: 50%; background: url(boton-chat.png) 97.2% 97% / 157.4% 154.1% no-repeat; }
.pc-cir span { margin-top: 18px; font-size: 20px; font-weight: 700; }
.pc-cir small { margin-top: 4px; font-size: 14px; color: #667085; }
.pc-cir u { position: absolute; top: 0; right: 0; box-sizing: border-box; min-width: 28px; height: 28px; padding: 0 6px; border: 3px solid #fff; border-radius: 14px; background: #d92d20; color: #fff; font: bold 13px/22px Arial, sans-serif; text-decoration: none; }
.pc-tramites { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 56px; width: calc(100% - 80px); max-width: 1280px; margin: 40px auto 0; padding: 20px 0; border-top: 1px solid #d5deea; }
.pc-tramites em { font-style: normal; font-size: 13px; font-weight: 700; letter-spacing: 2.5px; color: #98a2b3; margin-right: auto; }
#pc .pc-tramites > * { display: flex; gap: 10px; align-items: center; padding: 0; border: 0; background: none; color: #0c2d57; font-size: 16px; font-weight: 600; }
.pc-tramites svg { width: 24px; height: 24px; color: #b8202a; }
.pc-pie { padding: 0 0 14px; text-align: center; font-size: 12px; color: #98a2b3; }
/* Portátiles con poca altura: todo más compacto para que quepa sin desplazarse */
@media (max-height: 780px) {
  .pc-cab { height: 312px; padding-top: 18px; }
  .pc-arriba img { width: 130px; }
  .pc-medio { margin-top: 6px; }
  .pc-titulo { padding-top: 12px; }
  .pc-urgentes { gap: 8px; }
  #pc a.pc-urg { padding-top: 7px; padding-bottom: 7px; }
  .pc-urg i { width: 46px; height: 46px; }
  .pc-circulos { padding-top: 14px; }
  .pc-cir:nth-child(even) { top: 12px; }
  .pc-cir i { width: 100px; }
  #pc .pc-cir svg { width: 38px; height: 38px; }
  .pc-cir span { margin-top: 8px; font-size: 17px; }
  .pc-tramites { margin-top: 18px; padding: 12px 0; }
  .pc-pie { padding-bottom: 6px; }
}
#pc-ventana { box-sizing: border-box; width: min(480px, 92vw); max-height: 86vh; padding: 0; border: 0; border-radius: 18px; box-shadow: 0 20px 60px rgba(8,31,63,.35); }
#pc-ventana::backdrop { background: rgba(8,31,63,.55); }
#pc-ventana header { position: sticky; top: 0; z-index: 2; display: flex; justify-content: space-between; align-items: center; padding: 14px 18px; background: #0c2d57; color: #fff; font: bold 17px Arial, sans-serif; }
#pc-ventana header button { width: auto; margin: 0; padding: 0 4px; border: 0; background: none; color: #fff; font-size: 22px; cursor: pointer; }
#pc-ventana main.portal { min-height: 0; max-width: none; margin: 0; padding: 14px; }
#pc-ventana .portal .caja.gris { margin: 0; }
#pc-ventana .portal .caja.gris h2 { display: none; }
#pc-ventana .portal #avisos, #pc-ventana .portal #pasos { margin-top: 0; }
`;
  document.head.appendChild(estilo);

  document.body.insertAdjacentHTML('beforeend',
    '<div id="pc">' +
    '<header class="pc-cab">' +
    '<svg class="pc-ola" viewBox="0 0 1440 500" preserveAspectRatio="none" aria-hidden="true">' +
    '<defs><linearGradient id="pc-azul" x2="1" y2="1"><stop stop-color="#081f3f"/><stop offset="1" stop-color="#15508f"/></linearGradient></defs>' +
    '<path fill="url(#pc-azul)" d="M0 0H1440V330C1150 440 900 270 620 360S180 490 0 420Z"/>' +
    '<path class="l1" vector-effect="non-scaling-stroke" d="M0 444C180 514 340 474 620 384S1150 464 1440 354"/>' +
    '<path class="l2" vector-effect="non-scaling-stroke" d="M0 462C180 532 340 492 620 402S1150 482 1440 372"/></svg>' +
    '<div class="pc-arriba"><img src="logo.png" alt="Frimancha Canarias"><div>' +
    '<button type="button" data-ver="instalar">' + icono('ins') + 'Instalar</button>' +
    '<button type="button" data-ver="interno">' + icono('int') + 'Uso interno</button></div></div>' +
    '<div class="pc-medio"><div class="pc-titulo"><em>Departamento de Bienestar y Prevención Laboral</em>' +
    '<h1>Portal de Gestión Preventiva</h1><p>La prevención es cosa de todos</p></div>' +
    '<nav class="pc-urgentes" aria-label="Comunicaciones">' +
    urgente('accidente.html', '#b42318', 'acc', 'Accidente o incidente', 'Comunicarlo ahora') +
    urgente('aviso-mantenimiento.html', '#b45309', 'ave', 'Avería o desperfecto', 'Reporte a Mantenimiento') +
    urgente('participa.html', '#0f766e', 'idea', 'Proyecto Participa', 'Propón una mejora') +
    '</nav></div></header>' +
    '<nav class="pc-circulos" aria-label="Secciones">' +
    circulo('a', 'href="biblioteca.html"', 'bib', 'Biblioteca', 'Documentación por centro') +
    circulo('button', 'type="button" data-ver="aula"', 'aula', 'Aula', 'Formación en vídeo') +
    circulo('a', 'href="juegos.html"', 'jue', 'Juegos', 'Aprende jugando') +
    circulo('button', 'type="button" data-ver="avisos"', 'avi', 'Avisos', 'Novedades de tu centro') +
    '<button class="pc-cir pc-chat" type="button" data-ver="chat"><i><em></em></i><span>Chat</span><small>Asistente de prevención</small></button>' +
    '</nav>' +
    '<div class="pc-tramites"><em>TRÁMITES</em>' +
    '<a href="solicitud-epis.html">' + icono('epi') + 'Solicitud de EPIs</a>' +
    '<a href="entrega-epis.html">' + icono('epi') + 'Entrega de EPIs</a>' +
    '<button type="button" data-ver="permisos">' + icono('per') + 'Permisos de trabajo</button></div>' +
    '<div class="pc-pie">© 2027 Frimancha Canarias</div></div>' +
    '<dialog id="pc-ventana"><header><span></span><button type="button" aria-label="Cerrar">✕</button></header><main class="portal"></main></dialog>');

  const pc = document.getElementById('pc'), ventana = document.getElementById('pc-ventana');
  const cuerpo = ventana.querySelector('main');
  let devolver = null;

  // Lleva un bloque de la portada móvil a la ventana y lo devuelve a su sitio al cerrar
  function abrir(titulo, bloque) {
    const hueco = document.createComment('pc');
    bloque.before(hueco);
    cuerpo.appendChild(bloque);
    devolver = () => { hueco.replaceWith(bloque); cuerpo.innerHTML = ''; devolver = null; };
    ventana.querySelector('span').textContent = titulo;
    ventana.showModal();
  }
  const cerrar = () => { if (ventana.open) ventana.close(); if (devolver) devolver(); };
  ventana.addEventListener('close', () => { if (devolver) devolver(); });
  ventana.querySelector('header button').onclick = cerrar;
  ventana.addEventListener('click', e => { if (e.target === ventana) cerrar(); });

  const acciones = {
    chat: () => { const b = document.getElementById('chat-boton'); if (b) b.click(); },
    permisos: () => {
      const fila = principal.querySelector('.caja:not(.gris)').querySelectorAll(':scope > details')[1];
      fila.open = true;
      abrir('Permisos de trabajo', fila);
    },
    interno: () => abrir('Uso interno · personal autorizado', principal.querySelector('.caja.gris')),
    aula: () => {
      const lista = document.createElement('div');
      lista.innerHTML = document.getElementById('menu-aula').innerHTML;
      abrir('Aula de prevención', lista);
    },
    avisos: () => {
      const acceso = document.querySelector('#avisos a.acceso');
      if (acceso) location.href = 'avisos.html';
      else abrir('Avisos', document.getElementById('avisos'));
    },
    instalar: () => {
      document.getElementById('instalar').click();
      // Si el navegador no ofrece instalar, se enseñan los pasos
      setTimeout(() => {
        const pasos = document.getElementById('pasos');
        if (!pasos.hidden) abrir('Instalar la app', pasos);
      }, 50);
    }
  };
  pc.addEventListener('click', e => {
    const b = e.target.closest('[data-ver]');
    if (!b) return;
    e.stopPropagation();
    acciones[b.dataset.ver]();
  });

  // Si ya se usa como app, sobra el botón de instalar
  if (matchMedia('(display-mode: standalone)').matches) pc.querySelector('[data-ver="instalar"]').hidden = true;

  // El número rojo de avisos se copia del que calcula avisos.js
  const circuloAvisos = pc.querySelector('[data-ver="avisos"] i');
  const marcar = () => {
    const punto = document.querySelector('#avisos .punto');
    const n = punto && !punto.hidden ? punto.textContent.trim() : '';
    let marca = circuloAvisos.querySelector('u');
    if (!n) { if (marca) marca.remove(); return; }
    if (!marca) marca = circuloAvisos.appendChild(document.createElement('u'));
    marca.textContent = n;
  };
  const avisos = document.getElementById('avisos');
  if (avisos) { new MutationObserver(marcar).observe(avisos, { childList: true, subtree: true, attributes: true, characterData: true }); marcar(); }

  const ajustar = () => { document.body.classList.toggle('con-pc', ancha.matches); if (!ancha.matches) cerrar(); };
  ancha.addEventListener('change', ajustar);
  ajustar();
})();
