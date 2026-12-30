// Portada nueva: la misma para ordenador (pantallas anchas) y móvil, cada una con su colocación.
// EPIs, permisos, avisos y uso interno son los mismos de la portada móvil: se muestran en una ventana.
(function () {
  const ancha = matchMedia('(min-width: 1000px)');
  const principal = document.querySelector('main.portal');
  if (!principal) return;

  // Ya se usa como app: no hace falta "Instalar en este PC"
  const instalada = matchMedia('(display-mode: standalone)').matches || !!navigator.standalone;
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
    ins: '<path d="M12 3v11M7 10l5 5 5-5M4 16v4h16v-4"/>',
    pan: '<path d="M3 4h18v12H3zM8 21h8M12 16v5M12 7v6M9 10.5l3 3 3-3"/>',
    mov: '<path d="M7 2h10v20H7zM11 18h2"/>'
  };
  // Llave inglesa del botón de avería
  const LLAVE = '<svg viewBox="0 0 48 48" aria-hidden="true"><g transform="rotate(45 24 24)" stroke="none"><mask id="pc-llave"><rect x="-20" y="-20" width="90" height="90" fill="#fff"/><g fill="#000"><rect x="18.500" y="17" width="11" height="5" rx="1"/><circle cx="24" cy="41.500" r="2.300"/></g><path d="M21.500 17v5M24 17v5M26.500 17v5" stroke="#fff" stroke-width="1"/></mask><g fill="#fff" mask="url(#pc-llave)"><path d="M19.500 4.500C14 6 11 10.500 11 15c0 4.500 3 8 7.500 9.500L20 27l-1.500 15a5.500 5.500 0 0 0 11 0L28 27l2-3c4.500-2 7-5.500 7-10 0-4-2.500-8-6.500-9.500L28.500 14h-7z"/></g></g></svg>';
  const icono = k => k === 'ave' ? LLAVE : '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[k] + '</svg>';
  const urgente = (href, color, k, titulo, sub) =>
    '<a class="pc-urg" style="--c:' + color + '" href="' + href + '"><i>' + icono(k) + '</i><span>' + titulo + '<small>' + sub + '</small></span><b>→</b></a>';
  // Iconos en color de los círculos: aro y dibujo del mismo tono, como el logo del chat
  const COLOR = {
    bib: ['#c8503d', '<path d="M22 28c10-5 20-4 26 2v44c-6-5-16-6-26-2zM78 28c-10-5-20-4-26 2v44c6-5 16-6 26-2z"/>'],
    aula: ['#5b3a9c', '<path d="M50 28 14 42l36 14 36-14zM29 54v14c10 10 32 10 42 0V54L50 62z"/><path d="M80 45v24" stroke="#5b3a9c" stroke-width="4" stroke-linecap="round"/>'],
    jue: ['#2e7d32', '<path d="M32 34h36c14 0 20 34 10 36-6 1-9-10-17-10H39c-8 0-11 11-17 10-10-2-4-36 10-36z"/><path d="M36 40v14M29 47h14" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="63" cy="43" r="4" fill="#fff"/><circle cx="70" cy="51" r="4" fill="#fff"/>'],
    avi: ['#e39b0b', '<path d="M28 65c6-7 5-14 6-23 2-22 30-22 32 0 1 9 0 16 6 23zM42 71a8 8 0 0 0 16 0z"/><circle cx="50" cy="22" r="5"/>']
  };
  const dibujo = k => '<svg class="pc-color" viewBox="0 0 100 100" aria-hidden="true">' +
    '<circle cx="50" cy="50" r="45" fill="#fff" stroke="' + COLOR[k][0] + '" stroke-width="7"/>' +
    '<g transform="translate(9 9) scale(.82)" fill="' + COLOR[k][0] + '" stroke="none">' + COLOR[k][1] + '</g></svg>';
  const circulo = (etiqueta, atributos, k, titulo, sub) =>
    '<' + etiqueta + ' class="pc-cir" ' + atributos + '><i>' + dibujo(k) + '</i><span>' + titulo + '</span><small>' + sub + '</small></' + etiqueta + '>';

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
.pc-cab { position: relative; padding: 32px max(40px, calc(50% - 640px)) 0; height: clamp(366px, 46vh, 424px); }
.pc-ola { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
#pc .pc-ola * { stroke: none; }
#pc .pc-ola .l1 { fill: none; stroke: #b8202a; stroke-width: 3; }
#pc .pc-ola .l2 { fill: none; stroke: #0c2d57; stroke-opacity: .25; stroke-width: 1.5; }
.pc-cab > :not(.pc-ola) { position: relative; }
/* El logo, como marca de agua sobre el azul */
#pc .pc-marca { position: absolute; left: 0; top: 20px; width: 100%; transform: rotate(-8deg); opacity: .085; pointer-events: none; }
.pc-cab { overflow: hidden; }
.pc-arriba { display: flex; justify-content: flex-end; align-items: center; }
.pc-arriba img { display: block; width: 168px; padding: 8px 11px; background: #fff; border-radius: 10px; }
.pc-arriba div { display: flex; gap: 28px; }
#pc .pc-arriba button { display: flex; gap: 8px; align-items: center; padding: 6px 0; border: 0; background: none; color: #fff; font-size: 15px; font-weight: 600; }
.pc-arriba svg { width: 20px; height: 20px; }
.pc-medio { display: flex; justify-content: space-between; align-items: flex-start; gap: 30px; margin-top: 6px; }
.pc-titulo { padding-top: 30px; }
.pc-titulo em i { font-style: normal; }
.pc-titulo em { display: block; font-style: normal; font-size: 13px; font-weight: 600; letter-spacing: 2.5px; text-transform: uppercase; color: #9fc0ea; }
#pc .pc-titulo h1 { margin: 14px 0 10px; font-size: clamp(34px, 3.6vw, 54px); line-height: 1.15; color: #fff; }
.pc-titulo p { margin: 0; font-size: 21px; color: #d6e4f7; }
.pc-urgentes { display: flex; flex-direction: column; gap: 12px; width: min(410px, 40vw); flex: none; }
#pc a.pc-urg { display: flex; align-items: center; gap: 16px; padding: 10px 26px 10px 10px; border-radius: 40px; background: #fff; color: #0c2d57; box-shadow: 0 6px 20px rgba(12,45,87,.16); transition: transform .15s; }
#pc a.pc-urg:hover, #pc a.pc-urg:focus-visible { transform: translateX(-6px); }
.pc-urg i { display: flex; flex: none; align-items: center; justify-content: center; width: 56px; height: 56px; border-radius: 50%; background: var(--c); color: #fff; }
.pc-urg svg { width: 28px; height: 28px; }
.pc-urg span { font-size: 18px; font-weight: 700; }
.pc-urg small { display: block; font-size: 13.5px; font-weight: 400; color: #667085; }
.pc-urg b { margin-left: auto; font-size: 22px; font-weight: 400; color: var(--c); }
.pc-circulos { display: flex; justify-content: space-between; align-items: flex-start; flex: 1; width: 100%; box-sizing: border-box; max-width: 1280px; margin: 0 auto; padding: 0 30px; }
#pc .pc-cir { display: flex; flex-direction: column; align-items: center; width: 170px; padding: 0; border: 0; background: none; color: #0c2d57; text-align: center; }
.pc-cir:nth-child(even) { position: relative; top: 26px; }
.pc-cir:first-child { position: relative; top: -70px; }
.pc-cir i { position: relative; display: flex; align-items: center; justify-content: center; width: clamp(140px, 13vw, 188px); aspect-ratio: 1; border: 1px solid #dbe3ee; border-radius: 50%; background: #fff; box-shadow: 0 8px 22px rgba(12,45,87,.12); transition: transform .15s; }
.pc-cir i::before { content: ""; position: absolute; inset: 11px; border: 1px solid rgba(12,45,87,.18); border-radius: 50%; }
.pc-cir:hover i, .pc-cir:focus-visible i { transform: translateY(-8px); }
#pc .pc-cir svg { width: 50px; height: 50px; stroke-width: 1.4; }
#pc .pc-cir svg.pc-color { position: absolute; inset: 8%; width: 84%; height: 84%; }
.pc-cir i::before { display: none; }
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
@media (min-width: 1000px) and (max-height: 780px) {
  .pc-cab { height: 296px; padding-top: 12px; }
  .pc-medio { margin-top: 0; }
  .pc-titulo { padding-top: 12px; }
  .pc-urgentes { gap: 8px; }
  #pc a.pc-urg { padding-top: 7px; padding-bottom: 7px; }
  .pc-urg i { width: 46px; height: 46px; }
  .pc-circulos { padding-top: 14px; }
  .pc-cir:nth-child(even) { top: 12px; }
  .pc-cir i { width: 126px; }
  .pc-cir:first-child { top: -54px; }
  #pc .pc-cir svg { width: 38px; height: 38px; }
  .pc-cir span { margin-top: 8px; font-size: 17px; }
  .pc-tramites { margin-top: 18px; padding: 12px 0; }
  .pc-pie { padding-bottom: 6px; }
}
.pc-ola.movil { display: none; }
/* MÓVIL: la misma ola, los círculos en zigzag y debajo lo urgente */
@media (max-width: 999px) {
  body.con-pc { margin: 0; background: #f6f8fb; }
  body.con-pc > main.portal { display: none; }
  body.con-pc #pc { display: flex; flex-direction: column; min-height: calc(100vh / var(--z, 1)); overflow: hidden; zoom: var(--z, 1); }
  #pc .pc-ola { display: none; }
  #pc .pc-ola.movil { display: block; height: 344px; }
  .pc-cab { height: 344px; padding: 10px 16px 0; }
  #pc .pc-marca { left: -2%; top: 46px; width: 104%; transform: rotate(-12deg); }
  .pc-arriba { align-items: flex-start; }
  .pc-arriba div { gap: 18px; padding-top: 4px; }
  #pc .pc-arriba button { font-size: 13px; gap: 5px; }
  .pc-arriba svg { width: 17px; height: 17px; }
  .pc-medio { display: block; margin-top: 14px; text-align: center; }
  .pc-titulo { padding-top: 0; }
  .pc-titulo em { font-size: 10.5px; letter-spacing: 1.6px; }
  .pc-titulo em i { display: none; }
  #pc .pc-titulo h1 { max-width: 350px; margin: 10px auto 8px; font-size: 29px; }
  .pc-titulo p { font-size: 13px; }
  .pc-circulos { display: block; position: relative; flex: none; height: 308px; max-width: 460px; margin: -170px auto 0; padding: 0; }
  #pc .pc-cir { position: absolute; width: 120px; margin-left: -60px; }
  .pc-cir i { width: var(--t); }
  .pc-cir span { margin-top: 5px; font-size: 14.5px; }
  .pc-cir small { display: none; }
  .pc-cir u { min-width: 23px; height: 23px; border-radius: 12px; font-size: 11px; line-height: 17px; }
  #pc .pc-cir:nth-child(1) { left: 18%; top: 6px; --t: 118px; }
  #pc .pc-cir:nth-child(2) { left: 50%; top: 64px; --t: 100px; }
  #pc .pc-cir:nth-child(3) { left: 82%; top: 8px; --t: 116px; }
  #pc .pc-cir:nth-child(4) { left: 33%; top: 182px; --t: 100px; }
  #pc .pc-cir:nth-child(5) { left: 67%; top: 170px; --t: 110px; }
  .pc-urgentes { box-sizing: border-box; width: 100%; max-width: 460px; margin: 0 auto; padding: 20px 16px 0; gap: 9px; }
  #pc a.pc-urg { gap: 13px; padding: 7px 18px 7px 7px; }
  .pc-urg i { width: 46px; height: 46px; }
  .pc-urg svg { width: 25px; height: 25px; }
  .pc-urg span { font-size: 16px; font-weight: 800; }
  .pc-urg small { font-size: 12px; }
  .pc-tramites { flex-wrap: nowrap; align-items: flex-start; justify-content: space-between; gap: 6px; width: calc(100% - 32px); max-width: 428px; margin-top: 14px; padding: 12px 0 0; }
  #pc .pc-tramites em { display: none; }
  #pc .pc-tramites > * { flex: 1 1 0; flex-direction: column; gap: 4px; font-size: 12.5px; text-align: center; line-height: 1.3; }
  .pc-pie { margin-top: auto; padding: 8px 0 8px; }
  #pc-ventana { width: 94vw; }
}
/* Desplegable de "Instalar" y "Uso interno" */
#pc-menu { position: absolute; z-index: 40; font-family: Inter, system-ui, "Segoe UI", Roboto, Arial, sans-serif; box-sizing: border-box; width: 360px; max-width: calc(100vw - 24px); max-height: 76vh; overflow-y: auto; padding: 10px; background: #fff; color: #0c2d57; border-radius: 16px; box-shadow: 0 16px 36px rgba(0,0,0,.35); text-align: left; }
#pc-menu[hidden] { display: none; }
#pc-menu .pc-op { box-sizing: border-box; margin: 0; font-family: inherit; line-height: 1.3; cursor: pointer; display: flex; gap: 13px; align-items: center; width: 100%; padding: 12px; border: 0; border-radius: 12px; background: none; color: #0c2d57; text-align: left; font-size: 16px; font-weight: 800; }
#pc-menu .pc-op:hover, #pc-menu .pc-op:focus-visible { background: #eef5fd; }
.pc-op i { display: flex; flex: none; align-items: center; justify-content: center; width: 42px; height: 42px; border-radius: 50%; background: #eef3f9; }
#pc-menu .pc-op svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.pc-op small { display: block; font-size: 13px; font-weight: 400; color: #667085; }
.pc-qr { padding: 8px; text-align: center; }
.pc-qr b.t { display: block; font-size: 17px; }
#pc-menu .pc-qr svg { width: 210px; height: 210px; fill: #0c2d57; stroke: none; }
.pc-qr p { margin: 6px 0 0; text-align: left; font-size: 13.5px; line-height: 1.5; }
#pc-menu .portal { min-height: 0; max-width: none; margin: 0; padding: 0; background: none; box-shadow: none; }
#pc-menu .portal .caja.gris { margin: 0; border: 0; box-shadow: none; }
#pc-menu .portal .caja.gris h2 { display: none; }
/* Uso interno: las mismas filas, iconos y desplegables que "Instalar" */
#pc-menu .portal .caja.gris { padding: 0; background: none; }
#pc-menu .portal details { margin: 0; }
#pc-menu .portal .fila > summary, #pc-menu #panel-bpl a, #pc-menu #panel-mant a { display: flex; gap: 13px; align-items: center; justify-content: flex-start; box-sizing: border-box; margin: 0; padding: 12px; border: 0; border-radius: 12px; background: none; color: #0c2d57; font: 800 16px/1.3 Inter, system-ui, "Segoe UI", Roboto, Arial, sans-serif; }
#pc-menu .portal .fila > summary:hover, #pc-menu .portal .fila[open] > summary, #pc-menu #panel-bpl a:hover, #pc-menu #panel-mant a:hover { background: #eef5fd; }
#pc-menu .portal .fila > summary::after { content: none; }
#pc-menu .portal .fila > summary > i, #pc-menu #panel-bpl a > i, #pc-menu #panel-mant a > i { display: flex; flex: none; align-items: center; justify-content: center; width: 42px; height: 42px; border-radius: 50%; background: #eef3f9; }
#pc-menu .portal .fila > summary small, #pc-menu #panel-bpl a small, #pc-menu #panel-mant a small { display: block; font-size: 13px; font-weight: 400; color: #667085; }
#pc-menu .portal .envio { margin: 8px 0 6px; padding: 0 12px; }
#pc-menu .portal .envio input { border: 1px solid #c6d6ec; border-radius: 12px; }
#pc-menu .portal .envio button { border-radius: 30px; background: #0c2d57; }
#pc-menu .portal .fila > summary > span, #pc-menu #panel-bpl a > span, #pc-menu #panel-mant a > span { font-size: inherit; }
#pc-menu .portal .fila > summary svg, #pc-menu #panel-bpl a svg, #pc-menu #panel-mant a svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
#pc-menu #panel-bpl, #pc-menu #panel-mant { margin: 4px 0 0 16px; }
#pc-menu #panel-bpl a, #pc-menu #panel-mant a { font-size: 15px; padding: 8px 12px; }
#pc-menu #panel-bpl a > i, #pc-menu #panel-mant a > i { width: 36px; height: 36px; }
#pc-menu #panel-bpl a svg, #pc-menu #panel-mant a svg { width: 19px; height: 19px; }
#pc-menu .portal #pasos { margin: 0; }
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
    '<svg class="pc-ola movil" viewBox="0 0 390 420" preserveAspectRatio="none" aria-hidden="true">' +
    '<defs><linearGradient id="pc-azul-m" x2="1" y2="1"><stop stop-color="#081f3f"/><stop offset="1" stop-color="#15508f"/></linearGradient></defs>' +
    '<path fill="url(#pc-azul-m)" d="M0 0H390V215C330 200 280 280 190 300S60 285 0 352Z"/>' +
    '<path class="l1" vector-effect="non-scaling-stroke" d="M0 352C60 285 100 319 190 300S330 200 390 215"/></svg>' +
    '<img class="pc-marca" src="marca.png" alt="Frimancha Canarias">' +
    '<div class="pc-arriba"><div>' +
    '<button type="button" data-ver="instalar">' + icono('ins') + 'Instalar</button>' +
    '<button type="button" data-ver="interno">' + icono('int') + 'Uso interno</button></div></div>' +
    '<div class="pc-medio"><div class="pc-titulo"><em><i>Departamento de </i>Bienestar y Prevención Laboral</em>' +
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
    '<dialog id="pc-ventana"><header><span></span><button type="button" aria-label="Cerrar">✕</button></header><main class="portal"></main></dialog>' +
    '<div id="pc-menu" hidden></div>');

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
    interno: () => desplegar('interno', () => llevar(principal.querySelector('.caja.gris'))),
    aula: () => {
      if (!ancha.matches) { location.href = 'aula.html'; return; }   // móvil: su propia página
      const lista = document.createElement('div');
      lista.innerHTML = document.getElementById('menu-aula').innerHTML;
      abrir('Aula de prevención', lista);
    },
    avisos: () => {
      const acceso = document.querySelector('#avisos a.acceso');
      if (acceso) location.href = 'avisos.html';
      else abrir('Avisos', document.getElementById('avisos'));
    },
    instalar: () => !ancha.matches ? instalarAqui() : desplegar('instalar', () => {
      menu.innerHTML = (instalada ? '' : opcion('pc', 'pan', 'Instalar en este PC', 'Se abre como un programa más')) +
        opcion('movil', 'mov', 'Instalar en el móvil', 'Escanea el código QR');
    })
  };

  // Uso interno con las mismas filas que "Instalar": icono de línea, título y explicación
  const ICONOS = {
    llave: '<path d="M14.700 6.300a1 1 0 0 0 0 1.400l1.600 1.600a1 1 0 0 0 1.400 0l3.770-3.770a6 6 0 0 1-7.940 7.940l-6.910 6.910a2.120 2.120 0 0 1-3-3l6.910-6.910a6 6 0 0 1 7.940-7.940z"/>',
    escudo: I.epi,
    megafono: '<path d="M3 10v4h3l9 5V5l-9 5zM18 9a4 4 0 0 1 0 6M7 14l1 6h3l-1-5"/>',
    grupo: '<path d="M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2 20c0-4 3-6 7-6s7 2 7 6M16 5a3 3 0 0 1 0 6M18 14c3 .7 4 3 4 6"/>',
    firma: '<path d="M4 20h16M5 16l1-4 10-10 3 3-10 10zM14 4l3 3"/>',
    vista: '<path d="M3 4h18v12H3zM8 21h8M12 16v5"/>'
  };
  const fila = (k, titulo, sub) => '<i><svg viewBox="0 0 24 24" aria-hidden="true">' + ICONOS[k] + '</svg></i><span>' + titulo + (sub ? '<small>' + sub + '</small>' : '') + '</span>';
  const interno = principal.querySelector('.caja.gris');
  const resumenes = interno.querySelectorAll('.fila > summary');
  if (resumenes[0]) resumenes[0].innerHTML = fila('llave', 'Dept. de Mantenimiento', 'Partes de avería de tu centro');
  if (resumenes[1]) resumenes[1].innerHTML = fila('escudo', 'Dept. de Prevención', 'Avisos y registros');
  [['enviar-avisos', 'megafono', 'Enviar avisos'], ['registro-reunion', 'grupo', 'Registro de reunión'],
    ['accion-formativa', 'firma', 'Registro de acción formativa'], ['gestion-mantenimiento', 'vista', 'Mantenimiento · vista global']].forEach(([pagina, k, titulo]) => {
    const enlace = interno.querySelector('a[href="' + pagina + '.html"]');
    if (enlace) enlace.innerHTML = fila(k, titulo);
  });
  interno.querySelectorAll('#panel-mant a').forEach(a => {
    const nombre = a.textContent.replace('📍', '').trim();
    a.innerHTML = '<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z"/></svg></i><span>' + nombre + '</span>';
  });
  // Como en "Instalar", solo hay un apartado abierto a la vez
  interno.querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => {
    if (d.open) interno.querySelectorAll('details').forEach(o => { if (o !== d) o.open = false; });
  }));

  // Desplegable bajo los botones de arriba
  const menu = document.getElementById('pc-menu');
  let abierto = '', regresar = null;
  const opcion = (id, k, titulo, sub) =>
    '<button type="button" class="pc-op" data-op="' + id + '"><i>' + icono(k) + '</i><span>' + titulo + '<small>' + sub + '</small></span></button>';
  function plegar() {
    if (regresar) regresar();
    regresar = null; abierto = '';
    menu.innerHTML = ''; menu.hidden = true;
  }
  function desplegar(cual, rellenar) {
    const era = abierto;
    plegar();
    if (era === cual) return;   // segundo toque: se cierra
    abierto = cual; rellenar(); menu.hidden = false;
    // Se coloca bajo los botones, alineado a la derecha
    const r = pc.querySelector('[data-ver="interno"]').getBoundingClientRect();
    menu.style.top = r.bottom + scrollY + 10 + 'px';
    menu.style.right = ancha.matches ? document.documentElement.clientWidth - r.right + 'px' : '12px';
  }
  // Trae un bloque de la portada móvil al desplegable y lo devuelve al cerrar
  function llevar(bloque) {
    const hueco = document.createComment('pc'), caja = document.createElement('div');
    caja.className = 'portal';
    bloque.before(hueco);
    caja.appendChild(bloque); menu.appendChild(caja);
    regresar = () => hueco.replaceWith(bloque);
  }
  // Código QR con la dirección del portal
  const QR = '<svg viewBox="0 0 37 37" shape-rendering="crispEdges" role="img" aria-label="Código QR del portal"><path d="M2 2h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM5 2h1v1h-1zM6 2h1v1h-1zM7 2h1v1h-1zM8 2h1v1h-1zM11 2h1v1h-1zM12 2h1v1h-1zM16 2h1v1h-1zM18 2h1v1h-1zM21 2h1v1h-1zM22 2h1v1h-1zM23 2h1v1h-1zM24 2h1v1h-1zM25 2h1v1h-1zM28 2h1v1h-1zM29 2h1v1h-1zM30 2h1v1h-1zM31 2h1v1h-1zM32 2h1v1h-1zM33 2h1v1h-1zM34 2h1v1h-1zM2 3h1v1h-1zM8 3h1v1h-1zM14 3h1v1h-1zM17 3h1v1h-1zM18 3h1v1h-1zM19 3h1v1h-1zM22 3h1v1h-1zM23 3h1v1h-1zM28 3h1v1h-1zM34 3h1v1h-1zM2 4h1v1h-1zM4 4h1v1h-1zM5 4h1v1h-1zM6 4h1v1h-1zM8 4h1v1h-1zM10 4h1v1h-1zM11 4h1v1h-1zM12 4h1v1h-1zM13 4h1v1h-1zM16 4h1v1h-1zM18 4h1v1h-1zM20 4h1v1h-1zM23 4h1v1h-1zM25 4h1v1h-1zM28 4h1v1h-1zM30 4h1v1h-1zM31 4h1v1h-1zM32 4h1v1h-1zM34 4h1v1h-1zM2 5h1v1h-1zM4 5h1v1h-1zM5 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM10 5h1v1h-1zM12 5h1v1h-1zM19 5h1v1h-1zM21 5h1v1h-1zM22 5h1v1h-1zM24 5h1v1h-1zM25 5h1v1h-1zM28 5h1v1h-1zM30 5h1v1h-1zM31 5h1v1h-1zM32 5h1v1h-1zM34 5h1v1h-1zM2 6h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM6 6h1v1h-1zM8 6h1v1h-1zM10 6h1v1h-1zM11 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM17 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM21 6h1v1h-1zM22 6h1v1h-1zM23 6h1v1h-1zM24 6h1v1h-1zM25 6h1v1h-1zM28 6h1v1h-1zM30 6h1v1h-1zM31 6h1v1h-1zM32 6h1v1h-1zM34 6h1v1h-1zM2 7h1v1h-1zM8 7h1v1h-1zM10 7h1v1h-1zM13 7h1v1h-1zM14 7h1v1h-1zM22 7h1v1h-1zM24 7h1v1h-1zM28 7h1v1h-1zM34 7h1v1h-1zM2 8h1v1h-1zM3 8h1v1h-1zM4 8h1v1h-1zM5 8h1v1h-1zM6 8h1v1h-1zM7 8h1v1h-1zM8 8h1v1h-1zM10 8h1v1h-1zM12 8h1v1h-1zM14 8h1v1h-1zM16 8h1v1h-1zM18 8h1v1h-1zM20 8h1v1h-1zM22 8h1v1h-1zM24 8h1v1h-1zM26 8h1v1h-1zM28 8h1v1h-1zM29 8h1v1h-1zM30 8h1v1h-1zM31 8h1v1h-1zM32 8h1v1h-1zM33 8h1v1h-1zM34 8h1v1h-1zM10 9h1v1h-1zM12 9h1v1h-1zM14 9h1v1h-1zM18 9h1v1h-1zM20 9h1v1h-1zM23 9h1v1h-1zM2 10h1v1h-1zM4 10h1v1h-1zM5 10h1v1h-1zM6 10h1v1h-1zM7 10h1v1h-1zM8 10h1v1h-1zM11 10h1v1h-1zM12 10h1v1h-1zM13 10h1v1h-1zM15 10h1v1h-1zM16 10h1v1h-1zM19 10h1v1h-1zM21 10h1v1h-1zM24 10h1v1h-1zM25 10h1v1h-1zM26 10h1v1h-1zM28 10h1v1h-1zM29 10h1v1h-1zM30 10h1v1h-1zM31 10h1v1h-1zM32 10h1v1h-1zM3 11h1v1h-1zM6 11h1v1h-1zM9 11h1v1h-1zM10 11h1v1h-1zM12 11h1v1h-1zM14 11h1v1h-1zM15 11h1v1h-1zM20 11h1v1h-1zM21 11h1v1h-1zM22 11h1v1h-1zM23 11h1v1h-1zM25 11h1v1h-1zM28 11h1v1h-1zM29 11h1v1h-1zM31 11h1v1h-1zM32 11h1v1h-1zM34 11h1v1h-1zM2 12h1v1h-1zM3 12h1v1h-1zM8 12h1v1h-1zM9 12h1v1h-1zM10 12h1v1h-1zM12 12h1v1h-1zM13 12h1v1h-1zM14 12h1v1h-1zM15 12h1v1h-1zM16 12h1v1h-1zM17 12h1v1h-1zM18 12h1v1h-1zM20 12h1v1h-1zM22 12h1v1h-1zM26 12h1v1h-1zM30 12h1v1h-1zM32 12h1v1h-1zM33 12h1v1h-1zM2 13h1v1h-1zM3 13h1v1h-1zM4 13h1v1h-1zM6 13h1v1h-1zM10 13h1v1h-1zM13 13h1v1h-1zM14 13h1v1h-1zM15 13h1v1h-1zM18 13h1v1h-1zM21 13h1v1h-1zM22 13h1v1h-1zM23 13h1v1h-1zM26 13h1v1h-1zM27 13h1v1h-1zM28 13h1v1h-1zM30 13h1v1h-1zM31 13h1v1h-1zM32 13h1v1h-1zM2 14h1v1h-1zM7 14h1v1h-1zM8 14h1v1h-1zM9 14h1v1h-1zM11 14h1v1h-1zM16 14h1v1h-1zM18 14h1v1h-1zM19 14h1v1h-1zM20 14h1v1h-1zM24 14h1v1h-1zM26 14h1v1h-1zM27 14h1v1h-1zM30 14h1v1h-1zM31 14h1v1h-1zM33 14h1v1h-1zM4 15h1v1h-1zM5 15h1v1h-1zM7 15h1v1h-1zM9 15h1v1h-1zM12 15h1v1h-1zM13 15h1v1h-1zM17 15h1v1h-1zM19 15h1v1h-1zM20 15h1v1h-1zM21 15h1v1h-1zM22 15h1v1h-1zM23 15h1v1h-1zM25 15h1v1h-1zM26 15h1v1h-1zM27 15h1v1h-1zM28 15h1v1h-1zM32 15h1v1h-1zM33 15h1v1h-1zM34 15h1v1h-1zM4 16h1v1h-1zM5 16h1v1h-1zM8 16h1v1h-1zM9 16h1v1h-1zM10 16h1v1h-1zM11 16h1v1h-1zM14 16h1v1h-1zM15 16h1v1h-1zM17 16h1v1h-1zM18 16h1v1h-1zM20 16h1v1h-1zM23 16h1v1h-1zM26 16h1v1h-1zM27 16h1v1h-1zM28 16h1v1h-1zM31 16h1v1h-1zM32 16h1v1h-1zM33 16h1v1h-1zM4 17h1v1h-1zM6 17h1v1h-1zM7 17h1v1h-1zM10 17h1v1h-1zM12 17h1v1h-1zM13 17h1v1h-1zM17 17h1v1h-1zM20 17h1v1h-1zM22 17h1v1h-1zM23 17h1v1h-1zM24 17h1v1h-1zM25 17h1v1h-1zM27 17h1v1h-1zM28 17h1v1h-1zM31 17h1v1h-1zM32 17h1v1h-1zM2 18h1v1h-1zM3 18h1v1h-1zM6 18h1v1h-1zM8 18h1v1h-1zM9 18h1v1h-1zM10 18h1v1h-1zM14 18h1v1h-1zM15 18h1v1h-1zM16 18h1v1h-1zM17 18h1v1h-1zM19 18h1v1h-1zM24 18h1v1h-1zM25 18h1v1h-1zM27 18h1v1h-1zM29 18h1v1h-1zM30 18h1v1h-1zM34 18h1v1h-1zM2 19h1v1h-1zM4 19h1v1h-1zM10 19h1v1h-1zM16 19h1v1h-1zM18 19h1v1h-1zM19 19h1v1h-1zM21 19h1v1h-1zM22 19h1v1h-1zM23 19h1v1h-1zM25 19h1v1h-1zM28 19h1v1h-1zM29 19h1v1h-1zM31 19h1v1h-1zM32 19h1v1h-1zM33 19h1v1h-1zM34 19h1v1h-1zM2 20h1v1h-1zM4 20h1v1h-1zM5 20h1v1h-1zM8 20h1v1h-1zM11 20h1v1h-1zM14 20h1v1h-1zM17 20h1v1h-1zM18 20h1v1h-1zM19 20h1v1h-1zM23 20h1v1h-1zM24 20h1v1h-1zM27 20h1v1h-1zM29 20h1v1h-1zM30 20h1v1h-1zM32 20h1v1h-1zM33 20h1v1h-1zM2 21h1v1h-1zM3 21h1v1h-1zM4 21h1v1h-1zM5 21h1v1h-1zM9 21h1v1h-1zM10 21h1v1h-1zM11 21h1v1h-1zM12 21h1v1h-1zM16 21h1v1h-1zM17 21h1v1h-1zM21 21h1v1h-1zM22 21h1v1h-1zM23 21h1v1h-1zM24 21h1v1h-1zM29 21h1v1h-1zM30 21h1v1h-1zM31 21h1v1h-1zM32 21h1v1h-1zM34 21h1v1h-1zM2 22h1v1h-1zM3 22h1v1h-1zM6 22h1v1h-1zM7 22h1v1h-1zM8 22h1v1h-1zM9 22h1v1h-1zM15 22h1v1h-1zM20 22h1v1h-1zM21 22h1v1h-1zM22 22h1v1h-1zM24 22h1v1h-1zM26 22h1v1h-1zM27 22h1v1h-1zM29 22h1v1h-1zM30 22h1v1h-1zM31 22h1v1h-1zM2 23h1v1h-1zM3 23h1v1h-1zM4 23h1v1h-1zM7 23h1v1h-1zM12 23h1v1h-1zM13 23h1v1h-1zM17 23h1v1h-1zM18 23h1v1h-1zM20 23h1v1h-1zM21 23h1v1h-1zM22 23h1v1h-1zM24 23h1v1h-1zM25 23h1v1h-1zM28 23h1v1h-1zM31 23h1v1h-1zM34 23h1v1h-1zM2 24h1v1h-1zM4 24h1v1h-1zM6 24h1v1h-1zM8 24h1v1h-1zM12 24h1v1h-1zM13 24h1v1h-1zM14 24h1v1h-1zM15 24h1v1h-1zM23 24h1v1h-1zM24 24h1v1h-1zM27 24h1v1h-1zM30 24h1v1h-1zM32 24h1v1h-1zM33 24h1v1h-1zM2 25h1v1h-1zM5 25h1v1h-1zM9 25h1v1h-1zM12 25h1v1h-1zM18 25h1v1h-1zM21 25h1v1h-1zM22 25h1v1h-1zM23 25h1v1h-1zM25 25h1v1h-1zM27 25h1v1h-1zM28 25h1v1h-1zM32 25h1v1h-1zM33 25h1v1h-1zM34 25h1v1h-1zM2 26h1v1h-1zM5 26h1v1h-1zM6 26h1v1h-1zM7 26h1v1h-1zM8 26h1v1h-1zM9 26h1v1h-1zM10 26h1v1h-1zM11 26h1v1h-1zM13 26h1v1h-1zM15 26h1v1h-1zM19 26h1v1h-1zM21 26h1v1h-1zM24 26h1v1h-1zM25 26h1v1h-1zM26 26h1v1h-1zM27 26h1v1h-1zM28 26h1v1h-1zM29 26h1v1h-1zM30 26h1v1h-1zM33 26h1v1h-1zM10 27h1v1h-1zM12 27h1v1h-1zM13 27h1v1h-1zM14 27h1v1h-1zM16 27h1v1h-1zM18 27h1v1h-1zM19 27h1v1h-1zM20 27h1v1h-1zM21 27h1v1h-1zM23 27h1v1h-1zM25 27h1v1h-1zM26 27h1v1h-1zM30 27h1v1h-1zM32 27h1v1h-1zM33 27h1v1h-1zM34 27h1v1h-1zM2 28h1v1h-1zM3 28h1v1h-1zM4 28h1v1h-1zM5 28h1v1h-1zM6 28h1v1h-1zM7 28h1v1h-1zM8 28h1v1h-1zM13 28h1v1h-1zM14 28h1v1h-1zM15 28h1v1h-1zM16 28h1v1h-1zM17 28h1v1h-1zM19 28h1v1h-1zM22 28h1v1h-1zM24 28h1v1h-1zM25 28h1v1h-1zM26 28h1v1h-1zM28 28h1v1h-1zM30 28h1v1h-1zM32 28h1v1h-1zM33 28h1v1h-1zM2 29h1v1h-1zM8 29h1v1h-1zM10 29h1v1h-1zM11 29h1v1h-1zM12 29h1v1h-1zM13 29h1v1h-1zM14 29h1v1h-1zM18 29h1v1h-1zM19 29h1v1h-1zM20 29h1v1h-1zM21 29h1v1h-1zM23 29h1v1h-1zM25 29h1v1h-1zM26 29h1v1h-1zM30 29h1v1h-1zM31 29h1v1h-1zM32 29h1v1h-1zM33 29h1v1h-1zM34 29h1v1h-1zM2 30h1v1h-1zM4 30h1v1h-1zM5 30h1v1h-1zM6 30h1v1h-1zM8 30h1v1h-1zM10 30h1v1h-1zM11 30h1v1h-1zM13 30h1v1h-1zM14 30h1v1h-1zM15 30h1v1h-1zM16 30h1v1h-1zM18 30h1v1h-1zM24 30h1v1h-1zM26 30h1v1h-1zM27 30h1v1h-1zM28 30h1v1h-1zM29 30h1v1h-1zM30 30h1v1h-1zM31 30h1v1h-1zM33 30h1v1h-1zM34 30h1v1h-1zM2 31h1v1h-1zM4 31h1v1h-1zM5 31h1v1h-1zM6 31h1v1h-1zM8 31h1v1h-1zM10 31h1v1h-1zM12 31h1v1h-1zM15 31h1v1h-1zM17 31h1v1h-1zM20 31h1v1h-1zM21 31h1v1h-1zM22 31h1v1h-1zM27 31h1v1h-1zM30 31h1v1h-1zM31 31h1v1h-1zM33 31h1v1h-1zM34 31h1v1h-1zM2 32h1v1h-1zM4 32h1v1h-1zM5 32h1v1h-1zM6 32h1v1h-1zM8 32h1v1h-1zM10 32h1v1h-1zM11 32h1v1h-1zM12 32h1v1h-1zM13 32h1v1h-1zM17 32h1v1h-1zM18 32h1v1h-1zM19 32h1v1h-1zM20 32h1v1h-1zM22 32h1v1h-1zM23 32h1v1h-1zM24 32h1v1h-1zM26 32h1v1h-1zM27 32h1v1h-1zM28 32h1v1h-1zM29 32h1v1h-1zM31 32h1v1h-1zM32 32h1v1h-1zM2 33h1v1h-1zM8 33h1v1h-1zM11 33h1v1h-1zM14 33h1v1h-1zM15 33h1v1h-1zM16 33h1v1h-1zM17 33h1v1h-1zM20 33h1v1h-1zM22 33h1v1h-1zM23 33h1v1h-1zM28 33h1v1h-1zM30 33h1v1h-1zM31 33h1v1h-1zM32 33h1v1h-1zM2 34h1v1h-1zM3 34h1v1h-1zM4 34h1v1h-1zM5 34h1v1h-1zM6 34h1v1h-1zM7 34h1v1h-1zM8 34h1v1h-1zM10 34h1v1h-1zM11 34h1v1h-1zM13 34h1v1h-1zM16 34h1v1h-1zM17 34h1v1h-1zM19 34h1v1h-1zM20 34h1v1h-1zM22 34h1v1h-1zM24 34h1v1h-1zM25 34h1v1h-1zM26 34h1v1h-1zM27 34h1v1h-1zM29 34h1v1h-1zM33 34h1v1h-1z"/></svg>';
  // En el móvil: se instala directamente; si el navegador no lo ofrece, se enseñan los pasos
  function instalarAqui() {
    if (abierto === 'instalar') return plegar();
    plegar();
    document.getElementById('instalar').click();
    setTimeout(() => {
      const pasos = document.getElementById('pasos');
      if (!pasos.hidden) desplegar('instalar', () => llevar(pasos));
    }, 80);
  }
  menu.addEventListener('click', e => {
    const b = e.target.closest('[data-op]');
    if (!b) return;
    if (b.dataset.op === 'movil') {
      menu.innerHTML = '<div class="pc-qr"><b class="t">Escanéalo con la cámara</b>' + QR +
        '<p><b>Android:</b> pulsa “Instalar”, arriba.<br><b>iPhone:</b> en Safari, Compartir → Añadir a pantalla de inicio.</p></div>';
      return;
    }
    document.getElementById('instalar').click();
    // Si el navegador no ofrece instalar, se enseñan los pasos
    setTimeout(() => {
      const pasos = document.getElementById('pasos');
      if (abierto !== 'instalar') return;
      if (!pasos.hidden) { menu.innerHTML = ''; llevar(pasos); } else plegar();
    }, 50);
  });
  document.addEventListener('click', e => {
    // isTrusted: no cerrar con el click que este mismo menú lanza sobre el botón de instalar
    if (e.isTrusted && abierto && !e.composedPath().some(n => n === menu || (n.dataset && n.dataset.ver))) plegar();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') plegar(); });

  pc.addEventListener('click', e => {
    const b = e.target.closest('[data-ver]');
    if (!b) return;
    e.stopPropagation();
    acciones[b.dataset.ver]();
  });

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

  // En el móvil, todo tiene que caber en la pantalla: si es baja, se reduce en proporción
  function encajar() {
    pc.style.setProperty('--z', 1);
    if (ancha.matches) return;
    pc.style.minHeight = '0';
    const alto = pc.getBoundingClientRect().height;
    pc.style.minHeight = '';
    pc.style.setProperty('--z', Math.max(0.7, Math.min(1, innerHeight / alto)).toFixed(3));
  }
  // En el móvil, lo urgente va debajo de los círculos
  const urgentes = pc.querySelector('.pc-urgentes');
  const ajustar = () => {
    cerrar(); plegar();
    if (ancha.matches) pc.querySelector('.pc-medio').appendChild(urgentes);
    else pc.querySelector('.pc-circulos').after(urgentes);
    encajar();
  };
  ancha.addEventListener('change', ajustar);
  // Solo si cambia el ancho: en el móvil el teclado cambia el alto y no debe cerrar el desplegable
  let ancho = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== ancho) { ancho = innerWidth; plegar(); encajar(); } });
  const quitarInstalar = () => { pc.querySelector('[data-ver="instalar"]').style.visibility = 'hidden'; };
  addEventListener('appinstalled', () => { if (!ancha.matches) { quitarInstalar(); plegar(); } });
  if (instalada && !ancha.matches) quitarInstalar();
  document.body.classList.add('con-pc');
  ajustar();
  addEventListener('load', encajar);
})();
