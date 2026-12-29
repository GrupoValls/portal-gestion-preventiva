// Permisos de trabajo en PC (pantallas anchas): cabecera, avisos propios de cada permiso y estado en vivo.
// En el móvil no cambia nada. Se carga después de diseno.js.
(function () {
  const main = document.querySelector('main'), form = document.getElementById('f'), estado = document.getElementById('estado');
  if (!main || !form) return;
  const tipo = (location.pathname.match(/permiso-(\w+)/) || [])[1];
  const datos = new URLSearchParams(location.search);
  const cierre = datos.has('id'), fuera = cierre || datos.has('externo');

  // LO PROPIO DE CADA PERMISO: cambiar aquí los textos
  const PERMISOS = {
    caliente: { titulo: 'Trabajo en caliente', icono: '🔥', color: '#d9480f', lema: 'Una chispa basta. Prepara la zona antes de encender nada.',
      para: ['Hay materiales que puedan arder sin retirar o proteger', 'No tienes un extintor a mano', 'Hueles a gas o hay vapores inflamables', 'Falta ventilación o extracción'],
      emergencia: 'Avisa y corta el gas o la corriente si puedes hacerlo sin riesgo. Usa el extintor solo ante un conato; si crece, <b>evacua</b>.' },
    altura: { titulo: 'Trabajo en altura', icono: '🪜', color: '#0b6e99', lema: 'Antes de subir: dónde te sujetas y cómo te rescatan.',
      para: ['Hay viento fuerte, lluvia o tormenta', 'No hay un punto de anclaje verificado', 'El arnés, el cabo o la línea de vida están dañados', 'No hay plan de rescate'],
      emergencia: 'Avisa y activa el <b>plan de rescate</b>. Una persona colgada del arnés es una urgencia: hay que bajarla cuanto antes, sin improvisar.' },
    tension: { titulo: 'Trabajos en tensión', icono: '⚡', color: '#b7791f', lema: 'La electricidad no avisa. Solo personal habilitado.',
      para: ['No tienes la habilitación en vigor', 'Los guantes o las herramientas aislantes están dañados o sin revisar', 'Hay humedad, lluvia o tormenta', 'Notas ruido, olor, chispas o vibración'],
      emergencia: '<b>No toques al accidentado</b> mientras siga en contacto: corta antes la corriente. Llama al 112 y, si sabes, inicia la reanimación.' },
    loto: { titulo: 'Consignación (LOTO)', icono: '🔒', color: '#b42318', lema: 'Parar no basta: separa, bloquea y comprueba que no queda energía.',
      para: ['No has comprobado la ausencia de energía', 'Falta tu candado o tu etiqueta', 'Queda presión, calor, tensión o piezas que puedan moverse', 'Alguien podría poner el equipo en marcha'],
      emergencia: 'Pulsa la parada de emergencia, <b>no vuelvas a arrancar</b> el equipo, avisa y llama al 112.' },
    confinado: { titulo: 'Espacios confinados', icono: '🕳️', color: '#5b3a9c', lema: 'Sin medir el aire y sin vigilante fuera, no se entra.',
      para: ['No se ha medido la atmósfera o el detector da alarma', 'No hay un vigilante fuera', 'Se pierde la comunicación', 'Falla la ventilación'],
      emergencia: '<b>No entres a rescatar</b> sin equipo y sin estar preparado para ello. Da la alarma, llama al 112 y rescata desde fuera.' },
    frigorifico: { titulo: 'Instalaciones frigoríficas', icono: '❄️', color: '#0e7490', lema: 'Conoce el refrigerante y asegura la salida antes de entrar.',
      para: ['Hay fuga, olor a amoniaco o salta una alarma', 'No sabes qué refrigerante lleva la instalación', 'La puerta no se puede abrir desde dentro o no funciona la alarma', 'Falta la protección respiratoria cuando es necesaria'],
      emergencia: 'Ante una fuga, <b>sal de la zona</b>, avisa y llama al 112. No vuelvas a entrar sin la protección respiratoria adecuada.' }
  };
  const P = PERMISOS[tipo];
  if (!P) return;

  const fase = (n, titulo, texto, activa) => '<div class="pm-fase' + (activa ? ' activa' : '') + '"><i>' + n + '</i><div><b>' + titulo + '</b><span>' + texto + '</span></div></div>';

  const estilo = document.createElement('style');
  estilo.textContent = `
.pm-cab, .pm-lado { display: none; }
.pm-cuerpo, .pm-centro { display: contents; }
@media (min-width: 1000px) {
  html, body { height: 100%; overflow: hidden; }
  html body { background: #f6f8fb; font-family: Inter, system-ui, "Segoe UI", Arial, sans-serif; }
  body main.pm { display: flex; flex-direction: column; max-width: none; min-height: 0; height: 100vh; height: 100dvh; margin: 0; padding: 0; background: none; }
  main.pm > header { display: none; }
  .pm-cab { display: block; flex: none; position: relative; height: 200px; padding: 16px max(30px, calc(50% - 668px)) 0; color: #fff; }
  .pm-cab > svg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
  .pm-cab > div { position: relative; }
  .pm-arriba { display: flex; justify-content: space-between; align-items: center; }
  .pm-arriba img { display: block; width: 110px; padding: 6px 8px; background: #fff; border-radius: 10px; }
  .pm-arriba a { color: #fff; font-weight: 600; text-decoration: none; }
  .pm-cab h1 { display: flex; align-items: center; gap: 14px; margin: 6px 0 2px; padding: 0; border: 0; text-align: left; font-size: 32px; }
  .pm-cab h1 i { display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; background: ${P.color}; font-size: 23px; font-style: normal; }
  .pm-cab p { margin: 0; font-size: 16px; color: #d6e4f7; }
  .pm-cuerpo { flex: 1; min-height: 0; display: grid; justify-content: center; column-gap: 28px; row-gap: 8px; padding: 0 30px 8px;
    grid-template-columns: minmax(250px, 330px) minmax(0, 620px) minmax(250px, 330px); grid-template-rows: minmax(0, 1fr) auto; }
  .pm-centro { display: block; grid-column: 2; grid-row: 1; min-height: 0; overflow-y: auto; padding: 0 14px; border-radius: 16px; background: #fff; box-shadow: 0 6px 18px rgba(12,45,87,.08); }
  .pm-centro > #f { padding-top: 14px; }
  .pm-centro > #estado { margin: 0; padding: 14px 2px 0; font-weight: 700; color: #0c2d57; }
  .pm-centro > #estado:empty { display: none; }
  .pm-cuerpo > footer { grid-column: 1 / -1; grid-row: 2; margin: 0 !important; padding: 0 !important; border: 0 !important; font-size: 12px !important; }
  .pm-cuerpo > footer br { display: none; }
  .pm-lado { display: flex; flex-direction: column; gap: 12px; grid-row: 1; min-height: 0; overflow-y: auto; color: #0c2d57; }
  .pm-izq { grid-column: 1; }
  .pm-der { grid-column: 3; }
  .pm-caja { flex: none; box-sizing: border-box; padding: 14px 16px; border-radius: 16px; background: #fff; box-shadow: 0 6px 18px rgba(12,45,87,.08); }
  .pm-lado h3 { margin: 0 0 8px; font-size: 17px; }
  .pm-lado p { margin: 0; font-size: 14px; line-height: 1.55; }
  .pm-para { border-top: 6px solid #b42318; }
  .pm-para h3 { color: #b42318; }
  .pm-para ul { margin: 0; padding: 0; list-style: none; }
  .pm-para li { display: flex; gap: 9px; padding: 6px 0; border-top: 1px solid #f0e4e2; font-size: 13.5px; line-height: 1.35; }
  .pm-para li::before { content: "✖"; color: #b42318; font-weight: 700; }
  .pm-fases { flex: 1 0 auto; display: flex; flex-direction: column; justify-content: space-evenly; gap: 6px; }
  .pm-fase { display: flex; gap: 12px; font-size: 13px; line-height: 1.35; color: #475467; }
  .pm-fase > i { flex: none; display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border: 2px solid #98a2b3; border-radius: 50%; color: #667085; font-style: normal; font-weight: 700; }
  .pm-fase.activa > i { border-color: ${P.color}; background: ${P.color}; color: #fff; }
  .pm-fase b { display: block; font-size: 14.5px; color: #0c2d57; }
  .pm-foto { padding: 0; overflow: hidden; }
  .pm-foto svg, .pm-foto img { display: block; width: 100%; height: 140px; object-fit: cover; }
  .pm-estado { flex: 1 0 auto; border: 2px solid #0c2d57; }
  .pm-fila { display: flex; justify-content: space-between; align-items: center; gap: 10px; width: 100%; margin: 0; padding: 8px 0; border: 0; border-top: 1px solid #e3e8ef; border-radius: 0; background: none; font: inherit; font-size: 13.5px; color: #0c2d57; text-align: left; cursor: pointer; }
  .pm-fila b { padding: 2px 9px; border-radius: 12px; background: #f2f4f7; color: #475467; font-size: 12.5px; white-space: nowrap; }
  .pm-fila.ok b { background: #dcf3e3; color: #1b6b36; }
  .pm-fila.mal b { background: #fde3e1; color: #b42318; }
  .pm-112 { display: flex; align-items: baseline; gap: 10px; margin-bottom: 4px; }
  .pm-112 strong { font-size: 26px; color: #b42318; }
  .pm-112 span { font-weight: 700; }
  .pm-urgencia p { font-size: 13px; line-height: 1.45; }
}
/* Portátiles con poca altura: más compacto para que quepa sin desplazarse */
@media (min-width: 1000px) and (max-height: 820px) {
  .pm-cab { height: 150px; padding-top: 10px; }
  .pm-arriba img { width: 80px; padding: 4px 6px; }
  .pm-cab h1 { margin: 2px 0 0; font-size: 26px; }
  .pm-cab h1 i { width: 34px; height: 34px; font-size: 18px; }
  .pm-cab p { font-size: 14px; }
  .pm-lado { gap: 8px; }
  .pm-caja { padding: 9px 14px; }
  .pm-lado h3 { margin-bottom: 4px; font-size: 15px; }
  .pm-para li { padding: 3px 0; font-size: 12.5px; }
  .pm-fases { gap: 3px; }
  .pm-fase span { display: none; }
  .pm-fase > i { width: 21px; height: 21px; font-size: 11px; }
  .pm-fase b { font-size: 13px; line-height: 21px; }
  .pm-fila { padding: 4px 0; font-size: 13px; }
  .pm-urgencia p { font-size: 12px; line-height: 1.35; }
  .pm-112 strong { font-size: 21px; }
  .pm-foto { display: none; }
}
`;
  document.head.appendChild(estilo);

  // Columnas: en el móvil estas cajas no pintan nada (display: contents)
  const cuerpo = document.createElement('div'), medio = document.createElement('div');
  cuerpo.className = 'pm-cuerpo';
  medio.className = 'pm-centro';
  form.before(cuerpo);
  cuerpo.appendChild(medio);
  if (estado) medio.appendChild(estado);
  medio.appendChild(form);
  const pie = main.querySelector('footer');
  if (pie) cuerpo.appendChild(pie);
  main.classList.add('pm');
  // Los mensajes de envío salen arriba: que se vean
  if (estado) new MutationObserver(() => { if (estado.textContent) medio.scrollTop = 0; })
    .observe(estado, { childList: true, characterData: true, subtree: true });

  main.insertAdjacentHTML('afterbegin',
    '<div class="pm-cab"><svg viewBox="0 0 1440 300" preserveAspectRatio="none" aria-hidden="true">' +
    '<defs><linearGradient id="pm-azul" x2="1" y2="1"><stop stop-color="#081f3f"/><stop offset="1" stop-color="#15508f"/></linearGradient></defs>' +
    '<path fill="url(#pm-azul)" d="M0 0H1440V205C1150 285 900 160 620 220S180 300 0 250Z"/>' +
    '<path fill="none" stroke="#b8202a" stroke-width="3" vector-effect="non-scaling-stroke" d="M0 266C180 316 340 296 620 236S1150 301 1440 221"/></svg>' +
    '<div class="pm-arriba"><img src="logo.png" alt="Frimancha Canarias">' +
    (fuera ? '' : '<a href="index.html">‹ Volver al inicio</a>') + '</div>' +
    '<div><h1><i>' + P.icono + '</i>' + (cierre ? 'Cierre · ' : 'Permiso · ') + P.titulo + '</h1><p>' +
    (cierre ? 'Comprueba cómo queda la zona y firma el cierre.' : P.lema) + '</p></div></div>');

  // La foto es opcional: si se sube foto-permiso-caliente.jpg (altura, loto...) sustituye al dibujo
  const trazo = 'fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"';
  const DIBUJOS = {
    caliente: '<path d="M165 22c8 26 36 36 36 66a36 36 0 0 1-72 0c0-16 8-26 16-34 1 12 6 17 12 19-6-22-1-36 8-51z" fill="#fff"/><path d="M95 45l18 12M235 45l-18 12M88 90h20M242 90h-20" ' + trazo + '/>',
    altura: '<path d="M135 130L160 20M205 130L180 20M140 108h60M146 84h48M151 60h38M156 38h28" ' + trazo + '/>',
    tension: '<path d="M180 15L130 78h32l-14 50 55-68h-34z" fill="#fff"/>',
    loto: '<rect x="128" y="62" width="74" height="60" rx="9" fill="#fff"/><path d="M143 62V46a22 22 0 0 1 44 0v16" ' + trazo + '/><circle cx="165" cy="88" r="8" fill="' + P.color + '"/><path d="M165 92v14" stroke="' + P.color + '" stroke-width="6" stroke-linecap="round"/>',
    confinado: '<ellipse cx="165" cy="105" rx="75" ry="24" ' + trazo + '/><path d="M148 105V22M182 105V22M148 44h34M148 66h34M148 88h34" ' + trazo + '/>',
    frigorifico: '<path d="M165 18v104M120 44l90 52M210 44l-90 52M150 26l15 14 15-14M150 114l15-14 15 14M119 62l19-4-5-19M211 78l-19 4 5 19M133 101l5-19-19-4M197 39l-5 19 19 4" ' + trazo + '/>'
  };

  cuerpo.insertAdjacentHTML('afterbegin',
    '<aside class="pm-lado pm-izq">' +
    '<div class="pm-caja pm-para"><h3>No empieces o para si…</h3><ul>' + P.para.map(t => '<li>' + t + '</li>').join('') + '</ul></div>' +
    '<div class="pm-caja pm-fases"><h3>Cómo va el permiso</h3>' +
    fase(1, 'Apertura', 'Se rellena y se firma antes de empezar.', !cierre) +
    fase(2, 'Trabajo', 'Se mantienen las condiciones autorizadas.', false) +
    fase(3, 'Cierre', 'Desde el enlace que llega por email.', cierre) + '</div></aside>' +
    '<aside class="pm-lado pm-der"><div class="pm-caja pm-foto"><svg viewBox="0 0 330 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<rect width="330" height="140" fill="' + P.color + '"/>' + DIBUJOS[tipo] + '</svg></div>' +
    '<div class="pm-caja pm-estado"><h3>Estado del permiso</h3><div class="pm-filas" aria-live="polite"></div></div>' +
    '<div class="pm-caja pm-urgencia"><div class="pm-112"><strong>112</strong><span>Si algo pasa</span></div><p>' + P.emergencia + '</p></div></aside>');

  const foto = new Image();
  foto.onload = () => { foto.alt = ''; document.querySelector('.pm-foto').replaceChildren(foto); };
  foto.src = 'foto-permiso-' + tipo + '.jpg';

  // Estado en vivo: cada línea lleva a su apartado al pulsarla
  const filas = document.querySelector('.pm-filas');
  let anterior = '';
  function lineas() {
    if (form.hidden) return [];
    const lista = [], todas = s => [...form.querySelectorAll(s)];
    const cuenta = (nombre, hechos, total, destino) => lista.push([nombre, hechos + ' de ' + total, hechos === total ? 'ok' : '', destino]);
    if (!cierre) {
      const campos = todas('#apertura [required]');
      cuenta('Datos del trabajo', campos.filter(c => c.value.trim() && c.checkValidity()).length, campos.length, document.getElementById('apertura'));
      if (document.getElementById('tipos')) {
        const n = todas('.tipo:checked').length + (document.getElementById('hay-otro').checked ? 1 : 0);
        lista.push(['Tipo de trabajo', n ? n + ' marcado' + (n > 1 ? 's' : '') : 'Sin marcar', n ? 'ok' : '', document.getElementById('tipos')]);
      }
    }
    if (!cierre && document.getElementById('energias')) {
      const n = todas('#energias .hay:checked').length;
      lista.push(['Energías', n ? n + ' marcada' + (n > 1 ? 's' : '') : 'Sin marcar', n ? 'ok' : '', document.getElementById('energias')]);
    }
    const preguntas = todas('.antes, .durante, .final');
    if (preguntas.length) {
      cuenta('Comprobaciones', preguntas.filter(c => c.value).length, preguntas.length, document.getElementById('listas'));
      const no = preguntas.filter(c => c.value === 'No');
      if (no.length) lista.push(['Marcadas con “No”', String(no.length), 'mal', no[0]]);
    }
    const firmas = todas('#firmas details').filter(d => d.querySelector('summary .ast'));
    if (!cierre && !document.getElementById('ejecuta').value) lista.push(['Firmas', 'Elige quién trabaja', '', document.getElementById('ejecuta')]);
    else cuenta('Firmas obligatorias', firmas.filter(d => d.querySelector('canvas').dataset.firmado).length, firmas.length, document.getElementById('firmas'));
    return lista;
  }
  function pintar() {
    const lista = lineas(), ahora = JSON.stringify(lista.map(l => l.slice(0, 3)));
    if (ahora === anterior) return;
    anterior = ahora;
    filas.textContent = '';
    if (!lista.length) filas.innerHTML = '<p>Sin datos pendientes en pantalla.</p>';
    lista.forEach(([nombre, valor, clase, destino]) => {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'pm-fila ' + clase;
      boton.innerHTML = '<span></span><b></b>';
      boton.querySelector('span').textContent = nombre;
      boton.querySelector('b').textContent = valor;
      boton.onclick = () => { if (destino) destino.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
      filas.appendChild(boton);
    });
  }
  // El cierre carga sus datos con retraso y las firmas se dibujan: se revisa cada medio segundo
  setInterval(pintar, 500);
  pintar();
})();
