// Reporte de accidente en PC (pantallas anchas): cabecera, guía y "Dónde acudir" según el centro.
// En el móvil no cambia nada.
(function () {
  const cuerpo = document.querySelector('.cuerpo'), centro = document.getElementById('centro');
  if (!cuerpo || !centro) return;

  // DIRECCIONES Y TELÉFONOS: revisar aquí cuando cambien
  const quiron = ['Atención', 'Hospital Quirónsalud Tenerife', 'C/ Poeta Rodríguez Herrera 1, Santa Cruz', '922 574 226 · 24 h'];
  const oficina = ['Mutua · solo gestiones, no curas', 'Umivale', 'Av. Tres de Mayo 24, Santa Cruz', '922 595 453 · L-V 8 a 15 h'];
  const DONDE = {
    'Frimancha / Montesano La Esperanza': [quiron, oficina],
    'Frimancha La Laguna El Ortigal': [quiron, oficina],
    'Frimancha Gran Canaria': [
      ['Mutua', 'Clínica Umivale Activa', 'C/ Presidente Alvear 31, Las Palmas', '928 233 084 · L-V 8 a 18 h (agosto, 24 y 31 dic: hasta las 15 h)'],
      ['Fuera de horario', 'Clínica Perpetuo Socorro', 'C/ León y Castillo 407, Las Palmas', '928 499 900 · 24 h']],
    'Frimancha / Roper Lanzarote': [
      ['Mutua', 'Mutua Fraternidad', 'C/ Guenia esquina C/ Tofio, Arrecife', '928 814 548 · L-V 8 a 15:30 h'],
      ['Fuera de horario', 'Umivale', '', '900 365 012 · 24 h']]
  };

  const paso = (n, titulo, texto) => '<div class="ac-paso"><i>' + n + '</i><div><b>' + titulo + '</b><span>' + texto + '</span></div></div>';
  const sitio = ([tipo, nombre, direccion, datos]) => '<div class="ac-sitio"><small>' + tipo + '</small><b>' + nombre + '</b>' +
    (direccion ? direccion + '<br>' : '') + datos +
    (direccion ? ' <a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(nombre + ', ' + direccion) + '">Cómo llegar ›</a>' : '') + '</div>';

  const estilo = document.createElement('style');
  estilo.textContent = `
.ac-cab, .ac-lado { display: none; }
@media (min-width: 1000px) {
  html, body { height: 100%; overflow: hidden; }
  body { background: #f6f8fb; font-family: Inter, system-ui, "Segoe UI", Arial, sans-serif; }
  main { display: flex; flex-direction: column; max-width: none; min-height: 0; height: 100vh; height: 100dvh; background: none; }
  main > header { display: none; }
  .ac-cab { display: block; flex: none; position: relative; height: 200px; padding: 16px max(30px, calc(50% - 668px)) 0; color: #fff; }
  .ac-cab > svg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
  .ac-cab > div { position: relative; }
  .ac-arriba { display: flex; justify-content: space-between; align-items: center; }
  .ac-arriba img { display: block; width: 110px; padding: 6px 8px; background: #fff; border-radius: 10px; }
  .ac-arriba a { color: #fff; font-weight: 600; text-decoration: none; }
  .ac-cab h1 { display: flex; align-items: center; gap: 14px; margin: 6px 0 2px; font-size: 32px; }
  .ac-cab h1 i { display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; background: #b42318; font-size: 23px; font-style: normal; }
  .ac-cab p { margin: 0; font-size: 16px; color: #d6e4f7; }
  .cuerpo { flex: 1; min-height: 0; display: grid; justify-content: center; column-gap: 28px; row-gap: 8px; padding: 0 30px 8px;
    grid-template-columns: minmax(250px, 330px) minmax(0, 620px) minmax(250px, 330px); grid-template-rows: minmax(0, 1fr) auto; }
  .cuerpo > #f, .cuerpo > #hecho { grid-column: 2; grid-row: 1; min-height: 0; overflow-y: auto; border-radius: 16px; background: #fff; box-shadow: 0 6px 18px rgba(12,45,87,.08); }
  .cuerpo > #hecho { padding: 24px; }
  .cuerpo > footer { grid-column: 1 / -1; grid-row: 2; margin: 0; padding: 0; border: 0; font-size: 12px; }
  .cuerpo > footer br { display: none; }
  .cuerpo .bloque { margin: 0; padding: 16px 20px 20px; border: 0; border-bottom: 1px solid #e3e8ef; border-radius: 0; }
  .cuerpo .barra { margin: 0; }
  .ac-lado { display: flex; flex-direction: column; gap: 12px; grid-row: 1; min-height: 0; overflow-y: auto; color: #0c2d57; }
  .ac-izq { grid-column: 1; }
  .ac-der { grid-column: 3; }
  .ac-caja { flex: none; box-sizing: border-box; padding: 14px 16px; border-radius: 16px; background: #fff; box-shadow: 0 6px 18px rgba(12,45,87,.08); }
  .ac-lado h3 { margin: 0 0 8px; font-size: 17px; }
  .ac-lado p { margin: 0; font-size: 14px; line-height: 1.55; }
  .ac-112 { display: grid; grid-template-columns: auto 1fr; column-gap: 14px; align-items: center; padding: 12px 16px; background: #b42318; color: #fff; }
  .ac-112 strong { grid-row: 1 / 3; font-size: 32px; }
  .ac-112 span { font-size: 15px; }
  .ac-lado .ac-112 p { font-size: 12.5px; line-height: 1.4; }
  .ac-pasos { flex: 1 0 auto; display: flex; flex-direction: column; justify-content: space-evenly; gap: 8px; }
  .ac-paso { display: flex; gap: 14px; font-size: 13px; line-height: 1.35; color: #475467; }
  .ac-paso i { flex: none; display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border: 2px solid #b42318; border-radius: 50%; color: #b42318; font-style: normal; font-weight: 700; }
  .ac-paso b { display: block; font-size: 14.5px; color: #0c2d57; }
  .ac-donde { border: 2px solid #0c2d57; }
  .ac-sitio { margin-top: 6px; padding-top: 6px; border-top: 1px solid #e3e8ef; font-size: 12.5px; line-height: 1.4; color: #475467; }
  .ac-sitio small { display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #b42318; }
  .ac-sitio b { display: block; font-size: 14px; color: #0c2d57; }
  .ac-sitio a { white-space: nowrap; font-weight: 700; color: #15508f; text-decoration: none; }
  .ac-foto { padding: 0; overflow: hidden; }
  .ac-foto svg, .ac-foto img { display: block; width: 100%; height: 170px; object-fit: cover; }
  .ac-ultima { flex: 1 0 auto; display: flex; flex-direction: column; justify-content: center; }
}
/* Portátiles con poca altura: más compacto para que quepa sin desplazarse */
@media (min-width: 1000px) and (max-height: 820px) {
  .ac-cab { height: 150px; padding-top: 10px; }
  .ac-arriba img { width: 80px; padding: 4px 6px; }
  .ac-cab h1 { margin: 2px 0 0; font-size: 26px; }
  .ac-cab h1 i { width: 34px; height: 34px; font-size: 18px; }
  .ac-cab p { font-size: 14px; }
  .ac-lado { gap: 8px; }
  .ac-caja { padding: 9px 14px; }
  .ac-lado h3 { margin-bottom: 4px; font-size: 15px; }
  .ac-lado p { font-size: 13px; line-height: 1.4; }
  .ac-pasos { gap: 4px; }
  .ac-paso span { display: none; }
  .ac-paso i { width: 22px; height: 22px; font-size: 12px; }
  .ac-paso b { font-size: 13px; line-height: 22px; }
  .ac-112 { padding: 8px 14px; }
  .ac-112 strong { font-size: 26px; }
  .ac-sitio { margin-top: 4px; padding-top: 4px; font-size: 12px; line-height: 1.3; }
  .ac-sitio small { font-size: 10px; }
  .ac-sitio b { font-size: 13px; }
  .ac-foto { display: none; }
}
`;
  document.head.appendChild(estilo);

  document.querySelector('main').insertAdjacentHTML('afterbegin',
    '<div class="ac-cab"><svg viewBox="0 0 1440 300" preserveAspectRatio="none" aria-hidden="true">' +
    '<defs><linearGradient id="ac-azul" x2="1" y2="1"><stop stop-color="#081f3f"/><stop offset="1" stop-color="#15508f"/></linearGradient></defs>' +
    '<path fill="url(#ac-azul)" d="M0 0H1440V205C1150 285 900 160 620 220S180 300 0 250Z"/>' +
    '<path fill="none" stroke="#b8202a" stroke-width="3" vector-effect="non-scaling-stroke" d="M0 266C180 316 340 296 620 236S1150 301 1440 221"/></svg>' +
    '<div class="ac-arriba"><img src="logo.png" alt="Frimancha Canarias"><a href="index.html">‹ Volver al inicio</a></div>' +
    '<div><h1><i>✚</i>Accidente o incidente</h1><p>Comunícalo cuanto antes. Entre todos evitamos que vuelva a ocurrir.</p></div></div>');

  // La foto es opcional: si se sube foto-accidente.jpg sustituye al dibujo
  const dibujo = '<svg viewBox="0 0 330 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="330" height="170" fill="#dcebfa"/>' +
    '<path d="M20 70L75 40L130 70L185 40L240 70L310 42V150H20Z" fill="#fff" stroke="#0c2d57" stroke-width="3"/>' +
    '<rect x="45" y="90" width="40" height="30" fill="#9fc0ea"/><rect x="105" y="90" width="40" height="30" fill="#9fc0ea"/>' +
    '<rect x="190" y="85" width="90" height="65" rx="8" fill="#b42318"/><path d="M225 98h20v12h12v20h-12v12h-20v-12h-12v-20h12z" fill="#fff"/>' +
    '<rect y="150" width="330" height="20" fill="#5d6b7c"/></svg>';

  cuerpo.insertAdjacentHTML('afterbegin',
    '<aside class="ac-lado ac-izq">' +
    '<div class="ac-caja ac-112"><strong>112</strong><span>¿Es una urgencia grave?</span><p>Primero la atención. El reporte se rellena después.</p></div>' +
    '<div class="ac-caja ac-pasos"><h3>Qué hacer ahora</h3>' +
    paso(1, 'Avisa a tu supervisor', 'Si no está, avisa a otro responsable.') +
    paso(2, 'Valorad la atención', 'Mutua o urgencias.') +
    paso(3, 'Rellena este reporte', 'Antes de acudir a la atención sanitaria.') +
    paso(4, 'Espera el aviso a la mutua', 'Lo hace PRL o DyGP.') +
    '</div><div class="ac-caja ac-donde" aria-live="polite"></div></aside>' +
    '<aside class="ac-lado ac-der"><div class="ac-caja ac-foto">' + dibujo + '</div>' +
    '<div class="ac-caja"><h3>Recuerda</h3><p>A la mutua se acude <b>el mismo día</b>, en horario laboral y con autorización, no al médico de cabecera.<br>Si eres de ETT, acude a la mutua que te indique tu ETT.</p></div>' +
    '<div class="ac-caja ac-ultima"><h3>¿Ha sido un susto sin lesión?</h3><p>También se comunica: es un <b>incidente</b> y ayuda a prevenir el próximo accidente.</p></div></aside>');

  const foto = new Image();
  foto.onload = () => { foto.alt = ''; document.querySelector('.ac-foto').replaceChildren(foto); };
  foto.src = 'foto-accidente.jpg';

  const caja = document.querySelector('.ac-donde');
  const pintar = () => {
    const sitios = DONDE[centro.value];
    caja.innerHTML = '<h3>📍 Dónde acudir</h3>' + (sitios ? sitios.map(sitio).join('')
      : '<p>Elige tu <b>centro</b> en el cuestionario y aquí verás dónde acudir.</p>');
  };
  centro.addEventListener('change', pintar);
  pintar();
})();
