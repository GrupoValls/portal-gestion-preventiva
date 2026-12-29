// Solicitud y entrega de EPIs en PC (pantallas anchas): cabecera, guía y resumen en vivo de lo marcado.
// En el móvil no cambia nada. Se carga después de diseno.js.
(function () {
  const main = document.querySelector('main'), form = document.getElementById('f'),
    hecho = document.getElementById('hecho'), lista = document.getElementById('epis');
  if (!main || !form || !lista) return;
  const entrega = location.pathname.includes('entrega');

  const paso = (n, titulo, texto) => '<div class="ep-paso"><i>' + n + '</i><div><b>' + titulo + '</b><span>' + texto + '</span></div></div>';

  const TEXTO = entrega ? {
    titulo: 'Registro de entrega de EPIs', lema: 'Tus equipos son gratuitos y son para protegerte.',
    pasos: ['Antes de firmar', paso(1, 'Comprueba la talla', 'Pruébate la ropa y el calzado.') +
      paso(2, 'Revisa el estado', 'Sin roturas ni defectos y con marcado CE.') +
      paso(3, 'Pregunta cómo se usan', 'Ajuste, limpieza y cuándo cambiarlos.') +
      paso(4, 'Firma y envía', 'Recibirás una copia en tu correo.')],
    resumen: 'Lo que recibes',
    final: '<h3>¿Falta algo o está dañado?</h3><p>Pídelo desde la <a href="solicitud-epis.html">solicitud de EPIs ›</a></p>'
  } : {
    titulo: 'Solicitud de EPIs', lema: 'Pide lo que necesitas para trabajar protegido.',
    pasos: ['Cómo pedirlos', paso(1, 'Elige centro y motivo', 'Y escribe tu nombre y tu email.') +
      paso(2, 'Marca los equipos', 'Con su talla y sus unidades.') +
      paso(3, 'Firma y envía', 'El botón se pone azul cuando está todo.') +
      paso(4, 'Guarda tu copia', 'Te llega al correo.')],
    resumen: 'Tu pedido',
    final: '<h3>Recuerda</h3><p>Si un equipo está roto o ya no protege, <b>avisa a tu responsable y pide otro</b>. Los EPIs no te cuestan nada.</p>'
  };

  const estilo = document.createElement('style');
  estilo.textContent = `
.ep-cab, .ep-lado { display: none; }
.ep-cuerpo { display: contents; }
@media (min-width: 1000px) {
  html, body { height: 100%; overflow: hidden; }
  html body { background: #f6f8fb; font-family: Inter, system-ui, "Segoe UI", Arial, sans-serif; }
  body main.ep { display: flex; flex-direction: column; max-width: none; min-height: 0; height: 100vh; height: 100dvh; margin: 0; padding: 0; background: none; }
  main.ep > header { display: none; }
  .ep-cab { display: block; flex: none; position: relative; height: 200px; padding: 16px max(30px, calc(50% - 668px)) 0; color: #fff; }
  .ep-cab > svg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
  .ep-cab > div { position: relative; }
  .ep-arriba { display: flex; justify-content: space-between; align-items: center; }
  .ep-arriba img { display: block; width: 110px; padding: 6px 8px; background: #fff; border-radius: 10px; }
  .ep-arriba a { color: #fff; font-weight: 600; text-decoration: none; }
  .ep-cab h1 { display: flex; align-items: center; gap: 14px; margin: 6px 0 2px; padding: 0; border: 0; text-align: left; font-size: 32px; }
  .ep-cab h1 i { display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; background: #1b7ad0; font-size: 23px; font-style: normal; }
  .ep-cab p { margin: 0; font-size: 16px; color: #d6e4f7; }
  .ep-cuerpo { flex: 1; min-height: 0; display: grid; justify-content: center; column-gap: 28px; row-gap: 8px; padding: 0 30px 8px;
    grid-template-columns: minmax(250px, 330px) minmax(0, 620px) minmax(250px, 330px); grid-template-rows: minmax(0, 1fr) auto; }
  .ep-cuerpo > #f, .ep-cuerpo > #hecho { grid-column: 2; grid-row: 1; min-height: 0; overflow-y: auto; padding: 14px 14px 0; border-radius: 16px; background: #fff; box-shadow: 0 6px 18px rgba(12,45,87,.08); }
  .ep-cuerpo > #hecho { padding: 24px; }
  .ep-cuerpo > #f[hidden], .ep-cuerpo > #hecho[hidden] { display: none; }
  .ep-cuerpo > footer { grid-column: 1 / -1; grid-row: 2; margin: 0 !important; padding: 0 !important; border: 0 !important; font-size: 12px !important; }
  .ep-cuerpo > footer br { display: none; }
  .ep-lado { display: flex; flex-direction: column; gap: 12px; grid-row: 1; min-height: 0; overflow-y: auto; color: #0c2d57; }
  .ep-izq { grid-column: 1; }
  .ep-der { grid-column: 3; }
  .ep-caja { flex: none; box-sizing: border-box; padding: 14px 16px; border-radius: 16px; background: #fff; box-shadow: 0 6px 18px rgba(12,45,87,.08); }
  .ep-lado h3 { margin: 0 0 8px; font-size: 17px; }
  .ep-lado p { margin: 0; font-size: 14px; line-height: 1.55; }
  .ep-lado a { font-weight: 700; color: #15508f; text-decoration: none; }
  .ep-pasos { flex: 1 0 auto; display: flex; flex-direction: column; justify-content: space-evenly; gap: 8px; }
  .ep-paso { display: flex; gap: 14px; font-size: 13px; line-height: 1.35; color: #475467; }
  .ep-paso > i { flex: none; display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border: 2px solid #0b4f9c; border-radius: 50%; color: #0b4f9c; font-style: normal; font-weight: 700; }
  .ep-paso b { display: block; font-size: 14.5px; color: #0c2d57; }
  .ep-ir { display: flex; gap: 6px; }
  .ep-ir button { flex: 1; margin: 0; padding: 9px 4px; font: inherit; font-size: 13px; font-weight: 700; border: 1px solid #c6d6ec; border-radius: 10px; background: #eef5fd; color: #0b4f9c; cursor: pointer; }
  .ep-resumen { flex: 1 1 0; min-height: 150px; display: flex; flex-direction: column; border: 2px solid #0c2d57; }
  .ep-resumen h3 { display: flex; justify-content: space-between; align-items: center; }
  .ep-resumen h3 span { min-width: 26px; padding: 0 6px; border-radius: 13px; background: #0b4f9c; color: #fff; font-size: 14px; line-height: 26px; text-align: center; }
  .ep-items { flex: 1; min-height: 0; overflow-y: auto; }
  .ep-item { display: flex; align-items: center; gap: 8px; padding: 7px 0; border-top: 1px solid #e3e8ef; font-size: 13px; line-height: 1.3; }
  .ep-item div { flex: 1; }
  .ep-item b { display: block; }
  .ep-item small { font-size: 12px; color: #667085; }
  .ep-item small.ep-falta { color: #b42318; font-weight: 700; }
  .ep-item button { flex: none; width: 26px; height: 26px; margin: 0; padding: 0; border: 0; border-radius: 50%; background: #f2f4f7; color: #475467; font-size: 16px; cursor: pointer; }
  .ep-foto { padding: 0; overflow: hidden; }
  .ep-foto svg, .ep-foto img { display: block; width: 100%; height: 150px; object-fit: cover; }
}
/* Portátiles con poca altura: más compacto para que quepa sin desplazarse */
@media (min-width: 1000px) and (max-height: 820px) {
  .ep-cab { height: 150px; padding-top: 10px; }
  .ep-arriba img { width: 80px; padding: 4px 6px; }
  .ep-cab h1 { margin: 2px 0 0; font-size: 26px; }
  .ep-cab h1 i { width: 34px; height: 34px; font-size: 18px; }
  .ep-cab p { font-size: 14px; }
  .ep-lado { gap: 8px; }
  .ep-caja { padding: 9px 14px; }
  .ep-lado h3 { margin-bottom: 4px; font-size: 15px; }
  .ep-lado p { font-size: 13px; line-height: 1.4; }
  .ep-pasos { gap: 4px; }
  .ep-paso span { display: none; }
  .ep-paso > i { width: 22px; height: 22px; font-size: 12px; }
  .ep-paso b { font-size: 13px; line-height: 22px; }
  .ep-ir button { padding: 6px 4px; }
  .ep-foto { display: none; }
}
`;
  document.head.appendChild(estilo);

  // Columnas: en el móvil la caja "ep-cuerpo" no pinta nada (display: contents)
  const cuerpo = document.createElement('div');
  cuerpo.className = 'ep-cuerpo';
  form.before(cuerpo);
  if (hecho) cuerpo.appendChild(hecho);
  cuerpo.appendChild(form);
  const pie = main.querySelector('footer');
  if (pie) cuerpo.appendChild(pie);
  main.classList.add('ep');

  main.insertAdjacentHTML('afterbegin',
    '<div class="ep-cab"><svg viewBox="0 0 1440 300" preserveAspectRatio="none" aria-hidden="true">' +
    '<defs><linearGradient id="ep-azul" x2="1" y2="1"><stop stop-color="#081f3f"/><stop offset="1" stop-color="#15508f"/></linearGradient></defs>' +
    '<path fill="url(#ep-azul)" d="M0 0H1440V205C1150 285 900 160 620 220S180 300 0 250Z"/>' +
    '<path fill="none" stroke="#b8202a" stroke-width="3" vector-effect="non-scaling-stroke" d="M0 266C180 316 340 296 620 236S1150 301 1440 221"/></svg>' +
    '<div class="ep-arriba"><img src="logo.png" alt="Frimancha Canarias"><a href="index.html">‹ Volver al inicio</a></div>' +
    '<div><h1><i>🦺</i>' + TEXTO.titulo + '</h1><p>' + TEXTO.lema + '</p></div></div>');

  // La foto es opcional: si se sube foto-epis.jpg sustituye al dibujo (casco, gafas, guante y bota)
  const dibujo = '<svg viewBox="0 0 330 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="330" height="150" fill="#dcebfa"/>' +
    '<path d="M28 92c0-58 92-58 92 0z" fill="#fff" stroke="#0c2d57" stroke-width="3"/><path d="M66 50h16v42H66z" fill="#9fc0ea"/><rect x="20" y="90" width="108" height="13" rx="6" fill="#0c2d57"/>' +
    '<g fill="#fff" stroke="#0c2d57" stroke-width="3"><rect x="140" y="52" width="34" height="24" rx="10"/><rect x="182" y="52" width="34" height="24" rx="10"/></g><path d="M174 60h8M140 60l-8-6M216 60l8-6" stroke="#0c2d57" stroke-width="3" fill="none"/>' +
    '<path d="M150 135v-30l-9-15c-3-7 6-11 10-5l8 10V90c0-7 10-7 10 0v-2c0-8 11-8 11 0v3c0-7 10-7 10 1v40l-6 4z" fill="#1b7ad0"/>' +
    '<path d="M250 45h32v55l28 12c8 4 8 20-2 20h-58z" fill="#0c2d57"/><path d="M250 132h66v7h-66z" fill="#b8202a"/></svg>';

  cuerpo.insertAdjacentHTML('afterbegin',
    '<aside class="ep-lado ep-izq">' +
    '<div class="ep-caja ep-pasos"><h3>' + TEXTO.pasos[0] + '</h3>' + TEXTO.pasos[1] + '</div>' +
    '<div class="ep-caja"><h3>Ir a</h3><div class="ep-ir"><button type="button">Ropa</button><button type="button">Calzado</button><button type="button">Otros EPIs</button></div></div>' +
    '<div class="ep-caja">' + TEXTO.final + '</div></aside>' +
    '<aside class="ep-lado ep-der"><div class="ep-caja ep-foto">' + dibujo + '</div>' +
    '<div class="ep-caja ep-resumen"><h3>' + TEXTO.resumen + '<span>0</span></h3><div class="ep-items" aria-live="polite"></div></div></aside>');

  const foto = new Image();
  foto.onload = () => { foto.alt = ''; document.querySelector('.ep-foto').replaceChildren(foto); };
  foto.src = 'foto-epis.jpg';

  // Botones "Ir a": llevan a cada apartado de la lista
  document.querySelectorAll('.ep-ir button').forEach((boton, i) => boton.onclick = () => {
    const titulo = lista.querySelectorAll('h2')[i];
    if (titulo) titulo.closest('.dis-tarjeta, div').scrollIntoView({ block: 'start', behavior: 'smooth' });
  });

  // Resumen en vivo de lo marcado, con un botón para quitar cada cosa
  const items = document.querySelector('.ep-items'), cuenta = document.querySelector('.ep-resumen h3 span');
  const otros = document.getElementById('otros');
  function fila(nombre, detalle, falta, quitar) {
    const caja = document.createElement('div');
    caja.className = 'ep-item';
    caja.innerHTML = '<div><b></b><small></small></div><button type="button" title="Quitar">×</button>';
    caja.querySelector('b').textContent = nombre;
    const texto = caja.querySelector('small');
    texto.textContent = detalle;
    if (falta) texto.className = 'ep-falta';
    const boton = caja.querySelector('button');
    boton.setAttribute('aria-label', 'Quitar ' + nombre);
    boton.onclick = quitar;
    items.appendChild(caja);
  }
  const avisar = campo => campo.dispatchEvent(new Event('change', { bubbles: true }));
  // Solo se repinta si algo ha cambiado: repintar al salir de una casilla se comía el clic en "×"
  let anterior = null;
  function pintar() {
    const ahora = [...lista.querySelectorAll('select')].map(s => s.value).join('|') + '|' + otros.value.trim();
    if (ahora === anterior) return;
    anterior = ahora;
    items.textContent = '';
    lista.querySelectorAll('.epi').forEach(epi => {
      const talla = epi.querySelector('.talla'), unidades = epi.querySelector('.pedido');
      if (!unidades.value && !(talla && talla.value)) return;
      const sinTalla = talla && !talla.value, sinUnidades = !unidades.value;
      const detalle = sinTalla ? 'Falta la talla' : sinUnidades ? 'Faltan las unidades'
        : (talla ? 'Talla ' + talla.value + ' · ' : '') + 'Unidades: ' + unidades.value;
      fila(epi.querySelector('span').textContent.replace(/ \(UNE.*\)$/, ''), detalle, sinTalla || sinUnidades, () => {
        if (talla) talla.value = '';
        unidades.value = '';
        avisar(unidades);
      });
    });
    if (otros.value.trim()) fila('Otros', otros.value.trim(), false, () => { otros.value = ''; avisar(otros); });
    cuenta.textContent = items.children.length;
    if (!items.children.length) items.innerHTML = '<p>Aquí irás viendo los equipos que marques en la lista.</p>';
  }
  form.addEventListener('input', pintar);
  form.addEventListener('change', pintar);
  pintar();
})();
