// Permisos de trabajo en PC: cabecera fija, el cuestionario con su propio scroll y, a la derecha,
// los consejos y el resumen. En el móvil no cambia nada. Se carga antes de comun.js.
(function () {
  const main = document.querySelector('main'), form = document.getElementById('f'), estado = document.getElementById('estado');
  if (!main || !form) return;
  const q = new URLSearchParams(location.search), cierre = q.has('id');
  const clase = (location.pathname.match(/permiso-(\w+)/) || [])[1];

  const DATOS = {
    caliente: ['🔥', '#d9480f', 'Sin comprobaciones no hay chispa.', [
      ['Revisa la zona', 'Retira o cubre los materiales combustibles.'], ['Ten el extintor a mano', 'Revisado y accesible.'],
      ['Usa tus EPIs', 'Pantalla, guantes y ropa ignífuga.'], ['Firma y empieza', 'Y cierra el permiso al terminar.']]],
    altura: ['🪜', '#0b6e99', 'Antes de subir, asegura cómo vas a bajar.', [
      ['Revisa los medios', 'Anclajes, escaleras y plataformas en buen estado.'], ['Delimita la zona', 'Que nadie pase por debajo.'],
      ['Usa tus EPIs', 'Arnés, casco y sistema anticaídas.'], ['Firma y empieza', 'Con el plan de rescate claro.']]],
    confinado: ['🕳️', '#5b3a9c', 'Si no está medido, no se entra.', [
      ['Mide la atmósfera', 'Antes de entrar y durante el trabajo.'], ['Vigilante fuera', 'Con comunicación permanente.'],
      ['Usa tus EPIs', 'Casco, arnés, detector y protección respiratoria si procede.'], ['Firma y empieza', 'Con el plan de rescate claro.']]],
    tension: ['⚡', '#b7791f', 'Con la electricidad no se improvisa.', [
      ['Solo personal habilitado', 'Formación y autorización vigentes.'], ['Protege y delimita', 'Mantas, barreras y señalización.'],
      ['Usa tus EPIs', 'Guantes dieléctricos, pantalla antiarco, casco, ropa antiarco y calzado aislante.'], ['Firma y empieza', 'Con herramientas aisladas y revisadas.']]],
    frigorifico: ['❄️', '#0e7490', 'El refrigerante no avisa dos veces.', [
      ['Identifica el refrigerante', 'Y conoce sus riesgos.'], ['Detector y ventilación', 'Revisados y funcionando.'],
      ['Usa tus EPIs', 'Frente al frío, ojos, manos, pies y respiración si procede.'], ['Firma y empieza', 'En cámaras y túneles, nunca solo si hay riesgo.']]],
    loto: ['🔒', '#b42318', 'Sin candado no se interviene.', [
      ['Para y separa energías', 'Todas las que tenga el equipo.'], ['Coloca tu candado', 'Cada persona el suyo, y guarda su llave.'],
      ['Comprueba que no arranca', 'Verifica la ausencia de energía.'], ['Usa tus EPIs y firma', 'Los que pida la tarea.']]]
  };
  if (!DATOS[clase]) return;
  const [icono, color, lema, pasos] = DATOS[clase];
  const DE_CIERRE = [['Recoge', 'Herramientas, materiales y residuos retirados.'], ['Revisa la zona', 'Que quede en condiciones seguras.'],
    ['Anota las incidencias', 'Si ha pasado algo, que conste.'], ['Firma el cierre', 'Con la fecha y hora de fin.']];

  const css = document.createElement('style');
  css.textContent = `
.pc-cab, .pc-lado, .pc-pie { display: none; }
@media (min-width: 700px) {
  html { background: #e8ebef; }
  body:not(.en-hoja) { background: #e8ebef; }
  body:not(.en-hoja) main { background: none; }
}
@media (min-width: 1000px) {
  html, body:not(.en-hoja) { height: 100%; overflow: hidden; }
  body:not(.en-hoja) { padding: 0; }
  body:not(.en-hoja) #volver, body:not(.en-hoja) .cab { display: none !important; }
  body:not(.en-hoja) main { display: flex; flex-direction: column; max-width: none; height: 100vh; height: 100dvh; margin: 0; overflow: hidden; border-radius: 0; }
  body:not(.en-hoja) .pc-cab { display: block; flex: none; position: relative; height: 165px; padding: 28px 30px 0; color: #fff; }
  .pc-cab > svg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
  .pc-cab > div { position: relative; }
  .pc-cab h1 { display: flex; align-items: center; gap: 12px; margin: 0; font-size: 28px; font-weight: 500; }
  .pc-cab h1 i { display: flex; align-items: center; justify-content: center; width: 38px; height: 38px; border-radius: 50%; font-size: 20px; font-style: normal; }
  .pc-cab p { margin: 2px 0 0; font-size: 14px; color: #d6e4f7; }
  .pc-cab > a { position: absolute; z-index: 2; right: 30px; top: 18px; padding: 9px 18px; border-radius: 30px; background: #fff; color: #0c2d57; font-size: 15px; text-decoration: none; }
  .pc-cab > a::before { content: '‹ '; }
  body:not(.en-hoja) .cuerpo { flex: 1; min-height: 0; display: grid; justify-content: center; grid-template-columns: minmax(0, 720px) 330px;
    grid-template-rows: minmax(0, 1fr) auto; gap: 8px 26px; padding: 0 30px 8px; }
  body:not(.en-hoja) .cuerpo > #f, body:not(.en-hoja) .cuerpo > #estado { grid-column: 1; grid-row: 1; min-height: 0; overflow-y: auto; margin: 0; border-radius: 16px; }
  body:not(.en-hoja) .cuerpo > #f { padding: 12px 12px 0; background: #fff; box-shadow: 0 6px 18px rgba(12,45,87,.1); }
  body:not(.en-hoja) .cuerpo > #f[hidden] { display: none; }
  body:not(.en-hoja) .cuerpo > #nota { display: none; }
  body:not(.en-hoja) #f .card { border: 1px solid #dbe3ee; box-shadow: none; }
  body:not(.en-hoja) .pie { bottom: 0; margin: 0 -12px; padding: 10px 12px 14px; border-top: 1px solid #dbe3ee; background: #fff; }
  body:not(.en-hoja) .dos { grid-template-columns: 1fr 1fr; }
  body:not(.en-hoja) .pc-lado { display: flex; flex-direction: column; gap: 12px; grid-column: 2; grid-row: 1; min-height: 0; overflow-y: auto; }
  .pc-caja { flex: none; padding: 14px 16px; border-radius: 16px; background: #fff; box-shadow: 0 6px 18px rgba(12,45,87,.1); }
  .pc-caja h3 { margin: 0 0 10px; font-size: 15px; font-weight: 500; }
  .pc-paso { display: flex; gap: 12px; margin-top: 10px; font-size: 13px; line-height: 1.4; color: #475467; }
  .pc-paso i { flex: none; display: flex; align-items: center; justify-content: center; width: 26px; height: 26px; border: 2px solid #0b4f9c; border-radius: 50%; color: #0b4f9c; font-style: normal; }
  .pc-paso b { display: block; font-size: 14px; font-weight: 500; color: #0c2d57; }
  .pc-res { border: 2px solid #0c2d57; }
  .pc-res div { padding: 8px 0; border-top: 1px solid #e3e8ef; font-size: 13px; overflow-wrap: anywhere; }
  .pc-res small { display: block; font-size: 12px; color: #667085; }
  body:not(.en-hoja) .pc-pie { display: block; grid-column: 1 / -1; grid-row: 2; text-align: center; font-size: 12px; color: #555; }
}`;
  document.head.appendChild(css);

  const cuerpo = main.querySelector('.cuerpo');
  const volver = q.has('externo') || cierre ? '' : '<a href="index.html">Volver</a>';
  main.insertAdjacentHTML('afterbegin',
    '<div class="pc-cab"><svg viewBox="0 0 1440 300" preserveAspectRatio="none" aria-hidden="true">' +
    '<defs><linearGradient id="pc-azul" x2="1" y2="1"><stop stop-color="#081f3f"/><stop offset="1" stop-color="#15508f"/></linearGradient></defs>' +
    '<path fill="url(#pc-azul)" d="M0 0H1440V205C1150 285 900 160 620 220S180 300 0 250Z"/>' +
    '<path fill="none" stroke="#b8202a" stroke-width="3" vector-effect="non-scaling-stroke" d="M0 266C180 316 340 296 620 236S1150 301 1440 221"/></svg>' +
    volver + '<div><h1><i style="background:' + color + '">' + icono + '</i>' + (cierre ? 'Cerrar permiso' : document.title) + '</h1><p>' +
    (cierre ? document.title : lema) + '</p></div></div>');

  const lista = (cierre ? DE_CIERRE : pasos).map((p, i) =>
    '<div class="pc-paso"><i>' + (i + 1) + '</i><div><b>' + p[0] + '</b>' + p[1] + '</div></div>').join('');
  cuerpo.insertAdjacentHTML('beforeend',
    '<aside class="pc-lado"><div class="pc-caja"><h3>' + (cierre ? 'Antes de cerrar' : 'Antes de empezar') + '</h3>' + lista + '</div>' +
    (cierre ? '' : '<div class="pc-caja pc-res"><h3>Tu permiso</h3><section aria-live="polite"></section></div>') + '</aside>' +
    '<footer class="pc-pie">Departamento de Bienestar y Prevención Laboral © 2027 Frimancha Canarias</footer>');

  if (cierre) return;
  // Resumen en vivo de lo que se va rellenando
  const caja = main.querySelector('.pc-res section'), $ = id => document.getElementById(id);
  const valor = id => ($(id) ? $(id).value.trim() : '');
  const hora = id => valor(id).slice(11, 16);
  function fila(dato, rotulo) {
    const d = document.createElement('div'), s = document.createElement('small');
    s.textContent = rotulo;
    d.append(dato || '—', s);
    caja.appendChild(d);
  }
  let anterior = '';
  function pintar() {
    const trabajos = clase === 'loto'
      ? [valor('equipo'), [...form.querySelectorAll('.hay:checked')].map(c => c.parentElement.textContent.trim()).join(', ')].filter(Boolean).join(' · ')
      : [...form.querySelectorAll('.tipo:checked')].map(c => c.parentElement.textContent.trim()).join(', ');
    const horario = hora('inicio') || hora('fin') ? (hora('inicio') || '…') + ' – ' + (hora('fin') || '…') : '';
    const datos = [[valor('centro'), valor('zona') || 'Lugar'], [trabajos, clase === 'loto' ? 'Equipo y energías' : 'Trabajo'],
      [horario, 'Horario previsto'], [$('enviar').classList.contains('listo') ? 'Listo para enviar' : 'Faltan datos', 'Estado']];
    const ahora = JSON.stringify(datos);
    if (ahora === anterior) return;
    anterior = ahora;
    caja.textContent = '';
    datos.forEach(d => fila(d[0], d[1]));
  }
  ['input', 'change', 'click', 'pointerup'].forEach(e => form.addEventListener(e, () => setTimeout(pintar, 50)));
  new MutationObserver(pintar).observe($('enviar'), { attributes: true });
  setTimeout(pintar, 300);
  pintar();
})();
