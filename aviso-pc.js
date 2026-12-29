// Aviso de avería en PC (pantallas anchas): cabecera, guía y consejos según lo que falla.
// En el móvil no cambia nada. Se carga después de diseno.js
(function () {
  const main = document.querySelector('main'), form = document.getElementById('f'), grupos = document.getElementById('grupos');
  if (!main || !form || !grupos) return;

  // Consejos mientras llega Mantenimiento, según el grupo elegido
  const CONSEJOS = {
    'Frío y cámaras': ['No entres solo en una cámara si la puerta falla.', 'Señaliza el hielo del suelo.', 'Si no enfría, avisa a tu responsable por el producto.'],
    'Máquinas y equipos': ['Para la máquina y no la uses.', 'No quites protecciones ni metas las manos.', 'Indica que está fuera de servicio.'],
    'Electricidad e iluminación': ['No toques cables ni cuadros eléctricos.', 'Mantén el agua lejos.', 'Si el diferencial vuelve a saltar, no insistas.'],
    'Agua y fontanería': ['Señaliza el suelo mojado.', 'Aleja el agua de enchufes y máquinas.', 'Cierra la llave solo si sabes y es seguro.'],
    'Instalaciones y edificio': ['Señaliza o acota la zona.', 'No pases por debajo ni por encima de lo dañado.', 'Si afecta a extintores o salidas, avisa ya.'],
    'Orden y limpieza': ['Señaliza la zona.', 'Deja libres los pasos y salidas de emergencia.', 'Si hay plagas, no uses productos por tu cuenta.']
  };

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
  .ac-cab h1 i { display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; background: #b45309; font-size: 23px; font-style: normal; }
  .ac-cab p { margin: 0; font-size: 16px; color: #d6e4f7; }
  .ac-rejilla { flex: 1; min-height: 0; display: grid; justify-content: center; column-gap: 28px; row-gap: 8px; padding: 0 30px 8px;
    grid-template-columns: minmax(250px, 330px) minmax(0, 620px) minmax(250px, 330px); grid-template-rows: minmax(0, 1fr) auto; }
  .ac-rejilla > #f, .ac-rejilla > #hecho { grid-column: 2; grid-row: 1; min-height: 0; overflow-y: auto; border-radius: 16px; background: #fff; box-shadow: 0 6px 18px rgba(12,45,87,.08); }
  .ac-rejilla > #hecho { padding: 24px; }
  .ac-rejilla > footer { grid-column: 1 / -1; grid-row: 2; margin: 0; padding: 0; border: 0; font-size: 12px; }
  .ac-rejilla > footer br { display: none; }
  .ac-rejilla .dis-tarjeta { margin: 0; padding: 16px 20px 20px; border: 0; border-bottom: 1px solid #e3e8ef; border-radius: 0; }
  .ac-rejilla .dis-barra { margin: 0; }
  .ac-lado { display: flex; flex-direction: column; gap: 12px; grid-row: 1; min-height: 0; overflow-y: auto; color: #0c2d57; }
  .ac-izq { grid-column: 1; }
  .ac-der { grid-column: 3; }
  .ac-caja { flex: none; box-sizing: border-box; padding: 14px 16px; border-radius: 16px; background: #fff; box-shadow: 0 6px 18px rgba(12,45,87,.08); }
  .ac-lado h3 { margin: 0 0 8px; font-size: 17px; }
  .ac-lado p { margin: 0; font-size: 14px; line-height: 1.55; }
  .ac-112 { display: grid; grid-template-columns: auto 1fr; column-gap: 14px; align-items: center; padding: 12px 16px; background: #b45309; color: #fff; }
  .ac-112 strong { grid-row: 1 / 3; font-size: 32px; }
  .ac-112 span { font-size: 15px; }
  .ac-lado .ac-112 p { font-size: 12.5px; line-height: 1.4; }
  .ac-pasos { flex: 1 0 auto; display: flex; flex-direction: column; justify-content: space-evenly; gap: 8px; }
  .ac-paso { display: flex; gap: 14px; font-size: 13px; line-height: 1.35; color: #475467; }
  .ac-paso i { flex: none; display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border: 2px solid #b45309; border-radius: 50%; color: #b45309; font-style: normal; font-weight: 700; }
  .ac-paso b { display: block; font-size: 14.5px; color: #0c2d57; }
  .ac-rejilla > #f { display: block; }
  .ac-rejilla > #hecho[hidden], .ac-rejilla > #f[hidden] { display: none; }
  .ac-donde { border: 2px solid #0c2d57; }
  .ac-donde ul { margin: 0; padding-left: 18px; font-size: 13px; line-height: 1.5; color: #475467; }
  .ac-donde em { display: block; margin-bottom: 4px; font-style: normal; font-weight: 700; font-size: 13px; color: #b45309; }
  .ac-112 { display: block; }
  .ac-nada { margin-top: 6px; padding-top: 6px; border-top: 1px solid #e3e8ef; font-size: 12.5px; line-height: 1.4; color: #475467; }
  .ac-nada small { display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #b45309; }
  .ac-nada b { display: block; font-size: 14px; color: #0c2d57; }
  .ac-nada a { white-space: nowrap; font-weight: 700; color: #15508f; text-decoration: none; }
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
  .ac-nada { margin-top: 4px; padding-top: 4px; font-size: 12px; line-height: 1.3; }
  .ac-nada small { font-size: 10px; }
  .ac-nada b { font-size: 13px; }
  .ac-foto { display: none; }
}
`;
  document.head.appendChild(estilo);

  // El formulario pasa a la columna central
  const rejilla = document.createElement('div');
  rejilla.className = 'ac-rejilla';
  main.appendChild(rejilla);
  ['hecho', 'f'].forEach(id => rejilla.appendChild(document.getElementById(id)));
  rejilla.appendChild(main.querySelector(':scope > footer'));
  const salto = rejilla.querySelector('footer br');
  if (salto) salto.before(' ');

  main.insertAdjacentHTML('afterbegin',
    '<div class="ac-cab"><svg viewBox="0 0 1440 300" preserveAspectRatio="none" aria-hidden="true">' +
    '<defs><linearGradient id="ac-azul" x2="1" y2="1"><stop stop-color="#081f3f"/><stop offset="1" stop-color="#15508f"/></linearGradient></defs>' +
    '<path fill="url(#ac-azul)" d="M0 0H1440V205C1150 285 900 160 620 220S180 300 0 250Z"/>' +
    '<path fill="none" stroke="#e07d1f" stroke-width="3" vector-effect="non-scaling-stroke" d="M0 266C180 316 340 296 620 236S1150 301 1440 221"/></svg>' +
    '<div class="ac-arriba"><img src="logo.png" alt="Frimancha Canarias"><a href="index.html">‹ Volver al inicio</a></div>' +
    '<div><h1><i><svg viewBox="0 0 48 48" width="70%" height="70%" aria-hidden="true"><g transform="rotate(45 24 24)" stroke="none"><mask id="av-llave1"><rect x="-20" y="-20" width="90" height="90" fill="#fff"/><g fill="#000"><rect x="18.500" y="17" width="11" height="5" rx="1"/><circle cx="24" cy="41.500" r="2.300"/></g><path d="M21.500 17v5M24 17v5M26.500 17v5" stroke="#fff" stroke-width="1"/></mask><g fill="#fff" mask="url(#av-llave1)"><path d="M19.500 4.500C14 6 11 10.500 11 15c0 4.500 3 8 7.500 9.500L20 27l-1.500 15a5.500 5.500 0 0 0 11 0L28 27l2-3c4.500-2 7-5.500 7-10 0-4-2.500-8-6.500-9.500L28.500 14h-7z"/></g></g></svg></i>Avería o desperfecto</h1><p>Lo que avisas hoy evita un accidente mañana.</p></div></div>');

  // La foto es opcional: si se sube foto-averia.jpg sustituye al dibujo
  const dibujo = '<svg viewBox="0 0 330 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="330" height="170" fill="#fdf0e0"/>' +
    '<rect y="145" width="330" height="25" fill="#5d6b7c"/><rect x="55" y="80" width="130" height="68" rx="8" fill="#c96508"/>' +
    '<path d="M95 80V62h50v18" fill="none" stroke="#333" stroke-width="8"/><rect x="55" y="104" width="130" height="7" fill="#8f4600"/><rect x="108" y="96" width="24" height="22" rx="4" fill="#ffd86b"/>' +
    '<g transform="translate(200 30) scale(2.500)"><g transform="rotate(45 24 24)" stroke="none"><mask id="av-llave2"><rect x="-20" y="-20" width="90" height="90" fill="#fff"/><g fill="#000"><rect x="18.500" y="17" width="11" height="5" rx="1"/><circle cx="24" cy="41.500" r="2.300"/></g><path d="M21.500 17v5M24 17v5M26.500 17v5" stroke="#fff" stroke-width="1"/></mask><g fill="#0c2d57" mask="url(#av-llave2)"><path d="M19.500 4.500C14 6 11 10.500 11 15c0 4.500 3 8 7.500 9.500L20 27l-1.500 15a5.500 5.500 0 0 0 11 0L28 27l2-3c4.500-2 7-5.500 7-10 0-4-2.500-8-6.500-9.500L28.500 14h-7z"/></g></g></g></svg>';

  rejilla.insertAdjacentHTML('afterbegin',
    '<aside class="ac-lado ac-izq">' +
    '<div class="ac-caja ac-112"><span><b>¿Hay peligro para alguien?</b></span><p>Avisa ya a tu responsable, sin esperar a enviar el aviso.</p></div>' +
    '<div class="ac-caja ac-pasos"><h3>Qué hacer ahora</h3>' +
    paso(1, 'Protege la zona', 'Señaliza, sin ponerte en riesgo.') +
    paso(2, 'No lo repares tú', 'Déjalo a Mantenimiento.') +
    paso(3, 'Rellena este aviso', 'Di dónde está y si es urgente.') +
    paso(4, 'Añade una foto', 'Ayuda a traer lo necesario.') +
    '</div><div class="ac-caja ac-donde" aria-live="polite"></div></aside>' +
    '<aside class="ac-lado ac-der"><div class="ac-caja ac-foto">' + dibujo + '</div>' +
    '<div class="ac-caja"><h3>¿Qué pasa con tu aviso?</h3><p>Llega a Mantenimiento, que lo marca como <b>visto</b>. Cuando esté <b>resuelto</b> recibirás un correo, si pusiste tu email.</p></div>' +
    '<div class="ac-caja ac-ultima"><h3>¿Cuándo es urgente?</h3><p>Cuando puede hacer daño a alguien, parar el trabajo o estropear producto.</p></div></aside>');

  const foto = new Image();
  foto.onload = () => { foto.alt = ''; document.querySelector('.ac-foto').replaceChildren(foto); };
  foto.src = 'foto-averia.jpg';

  const caja = document.querySelector('.ac-donde');
  const pintar = () => {
    const elegido = grupos.querySelector('.grupo.elegido');
    const nombre = elegido && Object.keys(CONSEJOS).find(n => elegido.textContent.includes(n));
    if (!nombre && caja.querySelector('ul')) return; // al plegar el grupo se mantienen los consejos
    caja.innerHTML = '<h3>⚠️ Mientras llega</h3>' + (nombre
      ? '<em>' + nombre + '</em><ul>' + CONSEJOS[nombre].map(c => '<li>' + c + '</li>').join('') + '</ul>'
      : '<p>Elige <b>qué falla</b> en el cuestionario y aquí verás qué hacer.</p>');
  };
  grupos.addEventListener('click', pintar);
  pintar();
})();
