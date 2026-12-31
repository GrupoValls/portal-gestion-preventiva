// Proyecto Participa en PC (pantallas anchas). En el móvil no cambia nada.
(function () {
  const main = document.querySelector('main'), formulario = document.getElementById('f'), portada = main && main.querySelector(':scope > .cuerpo');
  if (!main || !(formulario || portada)) return;

  const paso = (n, titulo, texto) => '<div class="ac-paso"><i>' + n + '</i><div><b>' + titulo + '</b><span>' + texto + '</span></div></div>';
  const estilo = document.createElement('style');
  estilo.textContent = `
.ac-cab, .ac-lado { display: none; }
@media (min-width: 1000px) {
  html, body { height: 100%; overflow: hidden; }
  body { background: #f6f8fb; font-family: Inter, system-ui, "Segoe UI", Arial, sans-serif; }
  main { display: flex; flex-direction: column; max-width: none; min-height: 0; height: 100vh; height: 100dvh; background: none; }
  main > header { display: none; }
  body main { padding: 0; margin: 0; max-width: none; min-height: 0; background: none; }
  html body { background: #f6f8fb; }
  .ac-cab { display: block; flex: none; position: relative; height: 200px; padding: 16px max(30px, calc(50% - 668px)) 0; color: #fff; }
  .ac-cab > svg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
  .ac-cab > div { position: relative; }
  .ac-arriba { display: flex; justify-content: space-between; align-items: center; }
  .ac-arriba img { display: block; width: 110px; padding: 6px 8px; background: #fff; border-radius: 10px; }
  .ac-arriba a { color: #fff; font-weight: 600; text-decoration: none; }
  .ac-cab h1 { display: flex; align-items: center; gap: 14px; margin: 6px 0 2px; font-size: 32px; }
  .ac-cab h1 i { display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; background: #0f766e; font-size: 23px; font-style: normal; }
  .ac-cab p { margin: 0; font-size: 16px; color: #d6e4f7; }
  .ac-rejilla { flex: 1; min-height: 0; display: grid; justify-content: center; column-gap: 28px; row-gap: 8px; padding: 0 30px 8px;
    grid-template-columns: minmax(250px, 330px) minmax(0, 620px) minmax(250px, 330px); grid-template-rows: minmax(0, 1fr) auto; }
  .ac-rejilla > #f, .ac-rejilla > #hecho { grid-column: 2; grid-row: 1; min-height: 0; overflow-y: auto; border-radius: 16px; background: #fff; box-shadow: 0 6px 18px rgba(12,45,87,.08); }
  .ac-rejilla > #hecho { padding: 24px; }
  .ac-rejilla > footer { grid-column: 1 / -1; grid-row: 2; margin: 0; padding: 0; border: 0; font-size: 12px; }
  .ac-rejilla > footer br { display: none; }
  .ac-rejilla .tarjeta { margin: 0; padding: 16px 20px 20px; border: 0; border-bottom: 1px solid #e3e8ef; border-radius: 0; }
  .ac-rejilla .barra { margin: 0; }
  .ac-lado { display: flex; flex-direction: column; gap: 12px; grid-row: 1; min-height: 0; overflow-y: auto; color: #0c2d57; }
  .ac-izq { grid-column: 1; }
  .ac-der { grid-column: 3; }
  .ac-caja { flex: none; box-sizing: border-box; padding: 14px 16px; border-radius: 16px; background: #fff; box-shadow: 0 6px 18px rgba(12,45,87,.08); }
  .ac-lado h3 { margin: 0 0 8px; font-size: 17px; }
  .ac-lado p { margin: 0; font-size: 14px; line-height: 1.55; }
  .ac-112 { display: grid; grid-template-columns: auto 1fr; column-gap: 14px; align-items: center; padding: 12px 16px; background: #0f766e; color: #fff; }
  .ac-112 strong { grid-row: 1 / 3; font-size: 32px; }
  .ac-112 span { font-size: 15px; }
  .ac-lado .ac-112 p { font-size: 12.5px; line-height: 1.4; }
  .ac-pasos { flex: 1 0 auto; display: flex; flex-direction: column; justify-content: space-evenly; gap: 8px; }
  .ac-paso { display: flex; gap: 14px; font-size: 13px; line-height: 1.35; color: #475467; }
  .ac-paso i { flex: none; display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border: 2px solid #0f766e; border-radius: 50%; color: #0f766e; font-style: normal; font-weight: 700; }
  .ac-paso b { display: block; font-size: 14.5px; color: #0c2d57; }
  .ac-rejilla > #f, .ac-rejilla > .cuerpo { grid-column: 2; grid-row: 1; }
  .ac-rejilla > #f[hidden], .ac-rejilla > #hecho[hidden] { display: none; }
  .ac-rejilla > .cuerpo { min-height: 0; overflow-y: auto; display: flex; flex-direction: column; justify-content: center; padding: 18px 30px; border-radius: 16px; background: #fff; box-shadow: 0 6px 18px rgba(12,45,87,.08); }
  .ac-temas { flex: 1 0 auto; display: flex; flex-direction: column; justify-content: space-evenly; gap: 8px; }
  .ac-no { border: 2px solid #0c2d57; }
  .ac-no a { display: block; margin-top: 6px; font-weight: 700; font-size: 14px; color: #15508f; text-decoration: none; }
  .ac-sitio { margin-top: 6px; padding-top: 6px; border-top: 1px solid #e3e8ef; font-size: 12.5px; line-height: 1.4; color: #475467; }
  .ac-sitio small { display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #0f766e; }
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
@media (min-width: 1000px) and (max-height: 820px) {
  .ac-temas { gap: 4px; }
  .ac-rejilla > .cuerpo { justify-content: flex-start; padding: 10px 24px; }
  .ac-rejilla > .cuerpo .paso { padding: 8px 12px; margin-bottom: 8px; }
  .ac-rejilla > .cuerpo .boton { margin-top: 8px !important; padding: 12px; }
}
`;
  document.head.appendChild(estilo);

  // El contenido de la página pasa a la columna central
  const rejilla = document.createElement('div');
  rejilla.className = 'ac-rejilla';
  main.appendChild(rejilla);
  (formulario ? [document.getElementById('hecho'), formulario] : [portada]).forEach(x => rejilla.appendChild(x));
  const pie = main.querySelector(':scope > footer'), salto = pie.querySelector('br');
  if (salto) salto.before(' ');
  rejilla.appendChild(pie);

  main.insertAdjacentHTML('afterbegin',
    '<div class="ac-cab"><svg viewBox="0 0 1440 300" preserveAspectRatio="none" aria-hidden="true">' +
    '<defs><linearGradient id="ac-azul" x2="1" y2="1"><stop stop-color="#081f3f"/><stop offset="1" stop-color="#15508f"/></linearGradient></defs>' +
    '<path fill="url(#ac-azul)" d="M0 0H1440V205C1150 285 900 160 620 220S180 300 0 250Z"/>' +
    '<path fill="none" stroke="#14b8a6" stroke-width="3" vector-effect="non-scaling-stroke" d="M0 266C180 316 340 296 620 236S1150 301 1440 221"/></svg>' +
    '<div class="ac-arriba"><img src="logo.png" alt="Frimancha Canarias"><a href="' + (formulario ? 'participa.html">‹ Volver' : 'index.html">‹ Volver al inicio') + '</a></div>' +
    '<div><h1><i>💡</i>Proyecto Participa' + (formulario ? ' · Frimancha Canarias' : '') + '</h1><p>Nadie conoce tu puesto como tú. Cuéntanos cómo hacerlo mejor.</p></div></div>');

  // La foto es opcional: si se sube foto-participa.jpg sustituye al dibujo
  const dibujo = '<svg viewBox="0 0 330 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="330" height="170" fill="#e1f4f1"/>' +
    '<circle cx="165" cy="72" r="42" fill="#ffd86b" stroke="#e0a800" stroke-width="4"/><rect x="147" y="112" width="36" height="28" rx="6" fill="#0c2d57"/>' +
    '<path d="M165 8V20M103 30l10 9M227 30l-10 9M86 76h15M229 76h15" stroke="#e0a800" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M150 70l15 14l15-14M165 84v26" fill="none" stroke="#c98f00" stroke-width="4"/><rect y="150" width="330" height="20" fill="#0f766e"/></svg>';

  rejilla.insertAdjacentHTML('afterbegin',
    '<aside class="ac-lado ac-izq"><div class="ac-caja ac-temas"><h3>¿Sobre qué puedes proponer?</h3>' +
    paso('🛡️', 'Seguridad', 'Algo que se pueda hacer con menos riesgo.') +
    paso('🧍', 'Comodidad', 'Posturas, alturas, pesos o frío.') +
    paso('🧹', 'Orden y limpieza', 'Espacios, pasillos o almacenaje.') +
    paso('⚙️', 'Equipos', 'Herramientas o máquinas que ayudarían.') +
    paso('🤝', 'Organización', 'Formas de trabajar en equipo.') +
    '</div></aside>' +
    '<aside class="ac-lado ac-der"><div class="ac-caja ac-foto">' + dibujo + '</div>' +
    '<div class="ac-caja"><h3>Una buena propuesta</h3><p>Cuenta <b>qué pasa ahora</b>, <b>qué cambiarías</b> y <b>a quién ayudaría</b>.</p></div>' +
    '<div class="ac-caja ac-no ac-ultima"><h3>¿Es un accidente o una avería?</h3><p>Entonces usa su propio aviso, llegará antes a quien toca.</p>' +
    '<a href="accidente.html">Accidente o incidente ›</a><a href="aviso-mantenimiento.html">Avería o desperfecto ›</a></div></aside>');

  const foto = new Image();
  foto.onload = () => { foto.alt = ''; document.querySelector('.ac-foto').replaceChildren(foto); };
  foto.src = 'foto-participa.jpg';
})();

// Portada de Participa: en PC, la imagen del móvil encima de los pasos; en móvil, todo ajustado a la pantalla
(function () {
  const portada = document.querySelector('main .cuerpo'), cabecera = document.querySelector('main > header');
  if (!portada || !cabecera || document.getElementById('f')) return;

  const imagen = document.createElement('div');
  imagen.className = 'pa-imagen';
  imagen.innerHTML = '<span>💡</span><strong>Proyecto Participa</strong><p>' + cabecera.querySelector('p').textContent + '</p>';
  portada.prepend(imagen);

  const estilo = document.createElement('style');
  estilo.textContent = `
.pa-imagen { display: none; }
@media (min-width: 1000px) {
  html body .ac-rejilla > .cuerpo { justify-content: flex-start; padding: 14px 24px; }
  .pa-imagen { flex: 1 0 auto; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; min-height: 130px; margin-bottom: 12px; padding: 10px 16px; border-radius: 14px; background: linear-gradient(135deg, #03676b, #0a9298); color: #fff; text-align: center; }
  .pa-imagen span { font-size: 60px; line-height: 1.1; }
  .pa-imagen strong { font-size: 26px; font-weight: 500; }
  .pa-imagen p { margin: 0; font-size: 15px; }
  html body .ac-rejilla > .cuerpo .paso { flex: none; padding: 8px 12px; margin-bottom: 8px; }
  html body .ac-rejilla > .cuerpo .boton { flex: none; margin-top: 8px !important; padding: 11px; }
}
@media (min-width: 1000px) and (max-height: 720px) {
  .pa-imagen { min-height: 0; }
  .pa-imagen span, .pa-imagen p { display: none; }
}
@media (max-width: 999px) {
  .pa-imagen { display: flex; flex: none; flex-direction: column; align-items: center; justify-content: center; gap: 2px; padding: 12px 14px; border-radius: 14px; background: linear-gradient(135deg, #03676b, #0a9298); color: #fff; text-align: center; }
  .pa-imagen span { font-size: 44px; line-height: 1.1; }
  .pa-imagen strong { font-size: 21px; font-weight: 500; }
  .pa-imagen p { margin: 0; font-size: 13.5px; line-height: 1.35; }
}
@media (max-width: 999px) and (min-height: 540px) {
  html, body { height: 100%; overflow: hidden; }
  html body main { display: flex; flex-direction: column; height: 100vh; height: 100dvh; min-height: 0; margin: 0 auto; padding: 0; }
  html body main > header { flex: none; padding: 12px 18px 16px; }
  html body main > header .icono { margin: 22px 0 0; font-size: 2.6rem; }
  html body main > header h1 { font-size: 1.5rem; }
  html body main > header p { margin-top: 4px; font-size: .92rem; }
  html body main .ac-rejilla { flex: 1; min-height: 0; display: flex; flex-direction: column; }
  html body main .cuerpo { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-evenly; padding: 8px 14px; overflow-y: auto; }
  html body main .cuerpo .paso { margin: 0; padding: 8px 12px; font-size: .9rem; }
  html body main .cuerpo .paso span { font-size: 1.5rem; }
  html body main .cuerpo .boton { margin: 0 !important; padding: 13px; font-size: 1.05rem; }
  html body main footer { flex: none; margin: 0 14px; padding: 7px 0 9px; font-size: .72rem; line-height: 1.4; }
}
@media (max-width: 999px) and (max-height: 640px) {
  .pa-imagen { padding: 7px 12px; }
  .pa-imagen span { font-size: 26px; }
  .pa-imagen p { display: none; }
  html body main .cuerpo .boton { padding: 10px; }
  html body main .cuerpo .paso { padding: 5px 12px; font-size: .85rem; }
  .pa-imagen strong { font-size: 17px; }
}
`;
  document.head.appendChild(estilo);
})();
