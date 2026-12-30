/// PORTAL DE GESTIÓN PREVENTIVA - Frimancha Canarias

// Quién recibe en cada centro (varios correos: separados por comas)
const DESTINATARIOS = {
  'Frimancha / Montesano La Esperanza': 'javierschwartz@frimanchacanarias.es',
  'Frimancha La Laguna El Ortigal': 'javierschwartz@frimanchacanarias.es',
  'Frimancha Gran Canaria': 'javierschwartz@frimanchacanarias.es',
  'Frimancha / Roper Lanzarote': 'javierschwartz@frimanchacanarias.es'
};
const LOGO_URL = 'https://grupovalls.github.io/portal-gestion-preventiva/logo.png';
const CARPETA = 'Portal Preventivo';
const URL_FIRMAR = 'https://grupovalls.github.io/portal-gestion-preventiva/firmar.html';
const WEB = 'https://grupovalls.github.io/portal-gestion-preventiva/';
// Cada tipo de permiso: título, carpeta, página de cierre y quién es el responsable
const PERMISOS = {
  caliente: { titulo: 'Permiso de trabajo en caliente', corto: 'Permiso en caliente', hoja: 'Permisos en caliente',
    pagina: WEB + 'permiso-caliente.html', responsable: 'Responsable de mantenimiento' },
  altura: { titulo: 'Permiso de trabajo en altura', corto: 'Permiso en altura', hoja: 'Permisos en altura',
    pagina: WEB + 'permiso-altura.html', responsable: 'Responsable de mantenimiento' },
  tension: { titulo: 'Permiso de trabajos en tensión', corto: 'Permiso en tensión', hoja: 'Permisos en tensión',
    pagina: WEB + 'permiso-tension.html', responsable: 'Responsable de mantenimiento' },
  confinado: { titulo: 'Permiso de trabajo en espacios confinados', corto: 'Permiso en espacios confinados', hoja: 'Permisos en espacios confinados',
    pagina: WEB + 'permiso-confinado.html', responsable: 'Responsable de mantenimiento' },
  // La consignación no lleva firma del Técnico BPL: solo recibe copia
  loto: { titulo: 'Permiso de consignación (LOTO)', corto: 'Permiso de consignación', hoja: 'Permisos de consignación',
    pagina: WEB + 'permiso-loto.html', responsable: 'Responsable de intervención', sinBpl: true },
  frigorifico: { titulo: 'Permiso de trabajo en instalaciones frigoríficas', corto: 'Permiso en frigoríficas', hoja: 'Permisos en frigoríficas',
    pagina: WEB + 'permiso-frigorifico.html', responsable: 'Responsable de mantenimiento' }
};
// Correo de mantenimiento de cada centro, para los avisos de permisos sin cerrar
// (varios: separados por comas; vacío: solo se avisa a quien recibe en ese centro)
const MANTENIMIENTO = {
  'Frimancha / Montesano La Esperanza': '',
  'Frimancha La Laguna El Ortigal': '',
  'Frimancha Gran Canaria': '',
  'Frimancha / Roper Lanzarote': ''
};
// Avisos privados en el móvil. Quién los recibe se elige en el servicio de avisos (Cloudflare).
// La clave NO se escribe aquí: va en las propiedades del proyecto como CLAVE_PERMISOS
const SERVICIO_AVISOS = 'https://avisos-prevencion.frimanchaprl.workers.dev';
// Quién firma como Técnico BPL en cada centro
const TECNICOS_BPL = {
  'Frimancha / Montesano La Esperanza': 'Javier Schwartz Maqueda',
  'Frimancha La Laguna El Ortigal': 'Javier Schwartz Maqueda',
  'Frimancha Gran Canaria': 'Javier Schwartz Maqueda',
  'Frimancha / Roper Lanzarote': 'Javier Schwartz Maqueda'
};

// Ejecuta esta función una vez para dar los permisos
function autorizar() {
  carpeta('Accidentes');
  carpeta('Solicitudes EPIs');
  carpeta('Entregas EPIs');
  carpeta('Reuniones');
  carpeta('Acciones formativas');
  carpeta('Aula de prevención');
  carpeta('Permisos en caliente');
  carpeta('Permisos en altura');
  carpeta('Permisos en tensión');
  carpeta('Permisos en espacios confinados');
  carpeta('Permisos de consignación');
  carpeta('Permisos en frigoríficas');
  carpeta('Fichas de consignación');
  carpeta('Retiradas de candado');
  carpeta('Pendientes');
  libroRegistro();
  UrlFetchApp.fetch(LOGO_URL);
  Logger.log('Permisos correctos. Correos disponibles hoy: ' + MailApp.getRemainingDailyQuota());
}

// Abre la URL /exec en el navegador para comprobar qué versión está publicada
function doGet() {
  return ContentService.createTextOutput('Portal activo. Formularios: accidente, solicitud, entrega, reunion, accion formativa, aula de prevencion y permisos en caliente, altura, tensión, espacios confinados, frigoríficas y consignación LOTO, ficha de equipo, retirada de candado (con firma a distancia) y envío a taller externo');
}

// Recibe los formularios de la web
function doPost(e) {
  const bloqueo = LockService.getScriptLock();
  try {
    bloqueo.waitLock(30000);
    const d = JSON.parse(e.postData.contents);
    // Firma a distancia desde el enlace personal
    if (d.tipo === 'ver') return responder(verActa(d.t));
    if (d.tipo === 'firmar') return responder(firmarActa(d));
    if (d.tipo === 'permiso_ver') return responder(verPermiso(d.permiso));
    // Permisos abiertos, dentro de la app de mantenimiento
    if (String(d.tipo).indexOf('gm_permiso') === 0) return responder(permisosApp(d));
    // Enviar un permiso a un taller externo
    if (String(d.tipo).indexOf('gm_') === 0) return responder(gestion(d));
    if (d.tipo === 'invitar') return responder(invitar(d));
    // Evita correos repetidos si se pulsa dos veces
    const cache = CacheService.getScriptCache();
    if (d.id && cache.get(d.id)) return responder({ ok: true });
    if (d.tipo === 'permiso_cerrar') {
      cerrarPermiso(d);
      if (d.id) cache.put(d.id, '1', 21600);
      return responder({ ok: true });
    }
    if (!DESTINATARIOS[d.centro]) throw new Error('Centro no válido');
    let datosRespuesta = {};
    if (d.tipo === 'accidente') accidente(d);
    else if (d.tipo === 'solicitud') solicitud(d);
    else if (d.tipo === 'entrega') entrega(d);
    else if (d.tipo === 'reunion') reunion(d);
    else if (d.tipo === 'charla') charla(d);
    else if (d.tipo === 'aula') aula(d);
    else if (d.tipo === 'permiso_abrir') datosRespuesta = abrirPermiso(d);
    else if (d.tipo === 'ficha') ficha(d);
    else if (d.tipo === 'retirada') retirada(d);
    else if (d.tipo === 'averia') averia(d);
    else if (d.tipo === 'participa') participa(d);
    else throw new Error('Formulario no configurado');
    if (d.id) cache.put(d.id, '1', 21600);
    return responder(Object.assign({ ok: true }, datosRespuesta));
  } catch (error) {
    console.error(error);
    return responder({ ok: false, error: error.message });
  } finally {
    bloqueo.releaseLock();
  }
}

function responder(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(ContentService.MimeType.JSON);
}

// ---------- REPORTE DE ACCIDENTE ----------
function accidente(d) {
  const suceso = fecha(d.suceso);
  enviar({
    hoja: 'Accidentes',
    titulo: 'Reporte de accidente / incidente',
    asunto: 'Accidente/incidente - ' + d.trabajador + ' - ' + d.centro,
    archivo: 'Accidente - ' + d.trabajador + ' - ' + suceso,
    centro: d.centro,
    copia: [d.email],
    resumen: [
      ['Centro', d.centro], ['Trabajador/a', d.trabajador], ['Fecha y hora', suceso],
      ['Área', d.area], ['Lesión / daño', d.accidente], ['Urgencias', d.urgencias], ['Responsable', d.responsable]
    ],
    datos: [
      ['Centro', d.centro],
      ['Día y hora del suceso', suceso],
      ['Hora a la que entró el trabajador', d.entrada],
      ['Nombre y apellidos del trabajador/a', d.trabajador],
      ['Tipo de accidente (parte del cuerpo dañada)', d.accidente],
      ['Planta, zona o área donde se ha producido', d.area],
      ['Qué estaba haciendo cuando ocurrió', d.haciendo],
      ['Urgencias u otro sitio', d.urgencias],
      ['¿Se podría haber evitado? ¿Cómo?', d.evitado],
      ['Medidas de prevención propuestas', d.medidas],
      ['Responsable', d.responsable],
      ['Email del responsable', d.email]
    ],
    firmas: [{ cargo: 'Responsable', nombre: d.responsable, imagen: d.firma }]
  });
}

// ---------- SOLICITUD DE EPIs ----------
function solicitud(d) {
  const epis = listaEpis(d);
  const lista = epis.map(x => x[0] + ': ' + x[1]).join('\n');
  const hoy = Utilities.formatDate(new Date(), 'Atlantic/Canary', 'dd/MM/yyyy');
  const comunes = [['Centro', d.centro], ['Trabajador/a', d.trabajador], ['Motivo', d.motivo]];
  enviar({
    hoja: 'Solicitudes EPIs',
    titulo: 'Solicitud de EPIs',
    asunto: 'Solicitud de EPIs - ' + d.trabajador + ' - ' + d.centro,
    archivo: 'Solicitud EPIs - ' + d.trabajador + ' - ' + hoy,
    centro: d.centro,
    copia: [d.email],
    resumen: comunes.concat([['EPIs solicitados', lista]]),
    datos: [['Fecha de solicitud', hoy]].concat(comunes, [['Email', d.email], ['EPIs solicitados', listadoEpis(d)]]),
    registro: comunes.concat([['Email', d.email], ['EPIs solicitados', lista]]),
    firmas: [{ cargo: 'Trabajador/a', nombre: d.trabajador, imagen: d.firma }]
  });
}

// ---------- ENTREGA DE EPIs ----------
const TEXTO_RECEPCION = '<p>La persona trabajadora arriba identificada recibe de Frimancha Canarias, de forma gratuita y en buen estado de conservación, los equipos de protección individual indicados, necesarios en su puesto de trabajo, conforme a los artículos 14.5 y 17.2 de la Ley 31/1995, de Prevención de Riesgos Laborales, y al Real Decreto 773/1997, modificado por el Real Decreto 1076/2021.</p>' +
  '<p>Conforme al artículo 29 de la Ley 31/1995 y al artículo 10 del Real Decreto 773/1997, manifiesta conocer su deber de:</p>' +
  '<ul><li>Utilizar y cuidar correctamente los equipos.</li>' +
  '<li>Usar los equipos y la ropa exclusivamente para las funciones de su puesto.</li>' +
  '<li>Colocarlos después de su uso en el lugar indicado.</li>' +
  '<li>Informar de inmediato a su superior de cualquier defecto, anomalía o daño que pueda reducir su eficacia protectora.</li></ul>' +
  '<p><b>&#10003; He recibido los equipos indicados y estoy de acuerdo.</b></p>';
const TEXTO_DEVOLUCION = '<p>La persona trabajadora se compromete a devolver los equipos entregados a la finalización de su contrato. El incumplimiento podrá dar lugar a las medidas que correspondan según la normativa y el convenio colectivo aplicables.</p>' +
  '<p><b>&#10003; Acepto el compromiso de devolución.</b></p>';

function entrega(d) {
  if (d.recibido !== true || d.devolucion !== true) throw new Error('Faltan las casillas de aceptación');
  const epis = listaEpis(d);
  const lista = epis.map(x => x[0] + ': ' + x[1]).join('\n');
  const hoy = Utilities.formatDate(new Date(), 'Atlantic/Canary', 'dd/MM/yyyy');
  const comunes = [['Centro', d.centro], ['Trabajador/a', d.trabajador]];
  enviar({
    hoja: 'Entregas EPIs',
    titulo: 'Registro de entrega de EPIs',
    asunto: 'Entrega de EPIs - ' + d.trabajador + ' - ' + d.centro,
    archivo: 'Entrega EPIs - ' + d.trabajador + ' - ' + hoy,
    centro: d.centro,
    copia: [d.email],
    resumen: comunes.concat([['EPIs entregados', lista]]),
    datos: [['Fecha de entrega', hoy]].concat(comunes, [['DNI / NIE', d.dni], ['Email', d.email], ['EPIs entregados', listadoEpis(d)]]),
    registro: comunes.concat([['DNI / NIE', d.dni], ['Email', d.email], ['EPIs entregados', lista]]),
    textos: [['Recepción y obligaciones', TEXTO_RECEPCION], ['Compromiso de devolución', TEXTO_DEVOLUCION]],
    firmas: [{ cargo: 'Trabajador/a', nombre: d.trabajador, imagen: d.firma }]
  });
}

// Lista de EPIs marcados (solicitud y entrega)
function listaEpis(d) {
  const epis = (d.epis || []).map(x => [x.nombre, (x.talla ? 'Talla ' + x.talla + ' · ' : '') + x.unidades + ' ud.']);
  if (d.otros) epis.push(['Otros', d.otros]);
  if (!epis.length) throw new Error('No hay ningún EPI seleccionado');
  return epis;
}

// Los mismos EPIs seguidos y separados por ";" (para el PDF)
function listadoEpis(d) {
  const epis = (d.epis || []).map(x => x.nombre + ' – ' + (x.talla ? 'talla ' + x.talla + ', ' : '') + x.unidades + ' ud.');
  if (d.otros) epis.push('Otros: ' + d.otros);
  return epis.join('; ');
}

// ---------- REGISTRO DE REUNIÓN ----------
function reunion(d) {
  const personas = (d.frimancha || []).map(p => Object.assign({ parte: 'Frimancha' }, p))
    .concat((d.externos || []).map(p => Object.assign({ parte: d.parte }, p)));
  tramitar({ tipo: 'reunion', d: d, personas: personas });
}

// Envía el acta o la charla; si falta alguna firma, la guarda y manda los enlaces
function tramitar(acta) {
  const personas = acta.personas, d = acta.d;
  if (!personas.length) throw new Error('No hay asistentes');
  personas.forEach(p => {
    if (!p.tarde) return;
    if (!esCorreo(p.email)) throw new Error('Falta el email de ' + p.nombre);
    p.firma = '';
    p.token = Utilities.getUuid();
  });
  const pendientes = personas.filter(p => p.tarde);
  if (!pendientes.length) return enviar(preparar(acta));

  // Se guarda el acta para que puedan firmarla después
  const archivo = carpeta('Pendientes').createFile('Acta ' + d.id + '.json', JSON.stringify(acta), 'application/json');
  const propiedades = PropertiesService.getScriptProperties();
  pendientes.forEach(p => propiedades.setProperty('T_' + p.token, archivo.getId()));
  enviar(preparar(acta));
  pendientes.forEach(p => pedirFirma(acta, p));
}

function preparar(acta) {
  if (acta.tipo === 'permiso') return actaPermiso(acta);
  if (acta.tipo === 'ficha') return actaFicha(acta);
  if (acta.tipo === 'retirada') return actaRetirada(acta);
  return acta.tipo === 'charla' ? actaCharla(acta) : actaReunion(acta);
}

// Qué firmas faltan y cómo se llama esta versión del documento
function estadoFirmas(personas) {
  const pendientes = personas.filter(p => p.tarde && !p.firma);
  const aDistancia = personas.filter(p => p.tarde && p.firma).length;
  return {
    version: pendientes.length ? (aDistancia ? 'parcial ' + aDistancia : 'pendiente de firma') : (aDistancia ? 'definitiva' : ''),
    texto: pendientes.length ? 'Pendiente de firma: ' + pendientes.map(p => p.nombre).join(', ') : 'Todas las firmas recogidas'
  };
}

function notaFirma(p) {
  return p.tarde ? (p.firma ? 'Firmado a distancia el ' + p.firmado : 'Pendiente de firma') : '';
}

// Prepara el PDF y el correo con las firmas que haya en ese momento
function actaReunion(acta) {
  const d = acta.d, personas = acta.personas;
  const firmas = estadoFirmas(personas), version = firmas.version, estado = firmas.texto;
  const cuando = fecha(d.cuando);
  const dia = cuando.split(' ')[0];
  // Admite también las actas antiguas, con { que, quien }
  const listaAcuerdos = (d.acuerdos || []).map((a, i) => (i + 1) + '. ' + (a.que || a)).join('\n') || 'Sin acuerdos';
  const asistentes = personas.map(p => p.nombre + ' - ' + p.cargo + ' (' + p.parte + ')').join('\n');
  const comunes = [['Centro', d.centro], ['Tipo de reunión', d.reunion], ['Día y hora', cuando], ['Dirige', d.dirige]];
  return {
    hoja: 'Reuniones',
    pestana: 'Actas de reunión',
    titulo: 'Registro de reunión',
    asunto: 'Reunión - ' + d.reunion + ' - ' + dia + ' - ' + d.centro + (version ? ' (' + version + ')' : ''),
    archivo: 'Reunión - ' + d.reunion + ' - ' + dia + (version ? ' (' + version + ')' : ''),
    centro: d.centro,
    copia: personas.map(p => p.email),
    resumen: comunes.concat([['Temas tratados', d.temas], ['Acuerdos y acciones', listaAcuerdos], ['Firmas', estado]]),
    datos: comunes.concat([['Temas tratados', d.temas], ['Acuerdos y acciones', listaAcuerdos],
      ['Observaciones', d.observaciones || '-'], ['Firmas', estado]]),
    registro: comunes.concat([['Temas tratados', d.temas], ['Acuerdos', listaAcuerdos],
      ['Observaciones', d.observaciones], ['Asistentes', asistentes], ['Firmas', estado]]),
    tituloFirmas: 'Asistentes y firmas',
    firmas: personas.map(p => ({
      cargo: p.parte + ' · ' + p.cargo, nombre: p.nombre, imagen: p.firma, nota: notaFirma(p)
    }))
  };
}

// Correo con el enlace personal para firmar
function pedirFirma(acta, p) {
  const d = acta.d, charlaFormativa = acta.tipo === 'charla';
  const enlace = URL_FIRMAR + '?t=' + p.token;
  const nombre = charlaFormativa ? d.actividad : d.reunion;
  MailApp.sendEmail({
    to: p.email,
    subject: 'Firma pendiente - ' + (charlaFormativa ? 'Acción formativa ' : 'Reunión ') + nombre + ' - ' + fecha(d.cuando),
    name: 'Prevención Frimancha Canarias',
    htmlBody: '<div style="font-family:Arial;max-width:600px">' +
      '<p>Hola ' + limpio(p.nombre) + ':</p>' +
      '<p>Tienes pendiente firmar ' + (charlaFormativa ? 'el registro de la acción formativa' : 'el acta de la reunión') +
      ' <b>' + limpio(nombre) + '</b> del ' + fecha(d.cuando) + '.</p>' +
      '<p><a href="' + enlace + '" style="background:#0b4f9c;color:#fff;padding:12px 18px;border-radius:6px;text-decoration:none">Ver y firmar</a></p>' +
      '<p style="color:#777;font-size:12px">El enlace es personal. No lo reenvíes.</p></div>'
  });
}

// Busca el acta y la persona de un enlace
function buscarActa(t) {
  const id = PropertiesService.getScriptProperties().getProperty('T_' + t);
  if (!id) throw new Error('El enlace no es válido');
  const archivo = DriveApp.getFileById(id);
  const acta = JSON.parse(archivo.getBlob().getDataAsString());
  const persona = acta.personas.filter(p => p.token === t)[0];
  if (!persona) throw new Error('El enlace no es válido');
  return { archivo: archivo, acta: acta, persona: persona };
}

function verActa(t) {
  const x = buscarActa(t);
  const f = preparar(x.acta);
  if (x.acta.tipo === 'permiso') return {
    ok: true,
    titulo: 'Firma de ' + datosPermiso(x.acta.d).titulo.toLowerCase(),
    declaracion: 'He revisado el permiso de trabajo.',
    datos: f.datos,
    nombre: x.persona.nombre,
    cargo: x.persona.cargo,
    firmado: x.persona.firmado || ''
  };
  if (x.acta.tipo === 'ficha' || x.acta.tipo === 'retirada') return {
    ok: true,
    titulo: x.acta.tipo === 'ficha' ? 'Revisión de ficha de consignación' : 'Retirada excepcional de candado',
    declaracion: x.persona.cargo === 'Titular del candado' ? 'He sido informado de la retirada de mi candado.'
      : x.acta.tipo === 'ficha' ? 'He revisado la ficha de consignación.' : 'He recibido la comunicación de la retirada.',
    datos: f.datos,
    nombre: x.persona.nombre,
    cargo: x.persona.cargo,
    firmado: x.persona.firmado || ''
  };
  const charlaFormativa = x.acta.tipo === 'charla';
  // En las charlas no se muestran los demás asistentes
  const asistentes = x.acta.personas.map(p => p.nombre + ' - ' + p.cargo + ' (' + p.parte + ')').join('\n');
  return {
    ok: true,
    titulo: charlaFormativa ? 'Firma de registro de acción formativa' : 'Firma de acta de reunión',
    declaracion: charlaFormativa ? 'He asistido a la actividad, he comprendido su contenido y he podido plantear mis dudas.' : 'He leído el contenido del acta.',
    datos: charlaFormativa ? f.datos : f.datos.concat([['Asistentes', asistentes]]),
    nombre: x.persona.nombre,
    cargo: x.persona.cargo || x.persona.puesto,
    firmado: x.persona.firmado || ''
  };
}

function firmarActa(d) {
  const x = buscarActa(d.t);
  if (x.persona.firma) return { ok: true };
  if (!/^data:image\/png;base64,[A-Za-z0-9+\/=]+$/.test(d.firma)) throw new Error('Falta la firma');
  x.persona.firma = d.firma;
  x.persona.firmado = Utilities.formatDate(new Date(), 'Atlantic/Canary', 'dd/MM/yyyy HH:mm');
  const f = preparar(x.acta);
  // En las charlas, las firmas a distancia llegan solo al responsable.
  // En las reuniones, a todos cuando ya han firmado todos.
  // En los permisos, mi firma como Técnico BPL me llega solo a mí.
  // La ficha ya revisada sí vuelve a quien la elaboró.
  if (x.acta.tipo !== 'ficha' && (x.acta.tipo !== 'reunion' || x.acta.personas.some(p => p.tarde && !p.firma))) f.copia = [];
  if (x.acta.tipo !== 'reunion' && x.acta.tipo !== 'charla') f.extra = f.extraPrincipales = '';
  enviar(f);
  x.archivo.setContent(JSON.stringify(x.acta));
  return { ok: true };
}

// ---------- REGISTRO DE ACCIÓN FORMATIVA ----------
const TEXTO_ASISTENCIA = '<p>Cada persona, con su firma, declara haber asistido a la actividad, haber comprendido su contenido y haber podido plantear sus dudas.</p>';

function charla(d) {
  // Las páginas antiguas mandaban fecha y hora por separado
  d.cuando = d.cuando || d.fecha + 'T' + d.hora;
  (d.asistentes || []).forEach(p => {
    if (!String(p.dni || '').trim()) throw new Error('Falta el DNI de ' + p.nombre);
  });
  tramitar({ tipo: 'charla', d: d, personas: (d.asistentes || []).map(p => Object.assign({}, p)) });
}

function actaCharla(acta) {
  const d = acta.d, personas = acta.personas;
  const firmas = estadoFirmas(personas);
  const cuando = fecha(d.cuando);
  const dia = cuando.split(' ')[0];
  const sufijo = firmas.version ? ' (' + firmas.version + ')' : '';
  const temas = (d.temas || []).join('\n');
  const comunes = [['Centro', d.centro], ['Tipo', d.actividad], ['Día y hora', cuando],
    ['Duración', d.duracion + ' minutos'], ['Empresa que la imparte', d.empresa], ['Impartida por', d.formador]];
  const contenido = [['Temas', temas], ['Puntos tratados', d.puntos]];
  // Firmas con o sin DNI: el DNI solo lo recibe el responsable
  const firmantes = conDni => personas.map(p => ({ cargo: p.puesto, nombre: p.nombre + (conDni && p.dni ? ' · DNI ' + p.dni : ''), imagen: p.firma, nota: notaFirma(p) }))
    .concat([{ cargo: 'Imparte', nombre: d.formador, imagen: d.firma }]);
  return {
    hoja: 'Acciones formativas',
    titulo: 'Registro de acción formativa',
    asunto: 'Acción formativa - ' + d.actividad + ' - ' + dia + ' - ' + d.centro + sufijo,
    archivo: 'Acción formativa - ' + d.actividad + ' - ' + dia + sufijo,
    centro: d.centro,
    copia: personas.map(p => p.email),
    resumen: comunes.concat([['Temas', temas], ['Nº de asistentes', personas.length], ['Firmas', firmas.texto]]),
    datos: comunes.concat(contenido, [['Firmas', firmas.texto]]),
    registro: comunes.concat(contenido,
      [['Asistentes', personas.map(p => p.nombre + ' - ' + p.dni + ' - ' + p.puesto).join('\n')], ['Firmas', firmas.texto]]),
    pestana: 'Acciones formativas',
    textos: [['Declaración de asistencia', TEXTO_ASISTENCIA]],
    tituloFirmas: 'Asistentes y firmas',
    firmas: firmantes(true),
    sinDni: firmantes(false)
  };
}

// ---------- AULA DE PREVENCIÓN (vídeo + test) ----------
function aula(d) {
  if (d.visto !== true || d.rgpd !== true) throw new Error('Faltan las casillas de aceptación');
  if (!d.titulo || !d.nombre || !d.apellidos || !esCorreo(d.email)) throw new Error('Faltan datos');
  if (!/^data:image\/png;base64,[A-Za-z0-9+\/=]+$/.test(d.firma)) throw new Error('Falta la firma');
  const persona = d.nombre + ' ' + d.apellidos;
  const hoy = Utilities.formatDate(new Date(), 'Atlantic/Canary', 'dd/MM/yyyy');
  const comunes = [['Centro', d.centro], ['Formación', d.titulo], ['Trabajador/a', persona], ['Fecha', hoy], ['Resultado', 'Test superado']];
  const respuestas = (d.test || []).map((x, i) => '<p style="margin:0 0 3px">' + (i + 1) + '. ' + limpio(x[0]) + '<br><b>' + limpio(x[1]) + '</b></p>').join('');
  enviar({
    hoja: 'Aula de prevención',
    titulo: 'Justificante de formación: ' + d.titulo,
    asunto: 'Aula de prevención - ' + d.titulo + ' - ' + persona + ' - ' + d.centro,
    archivo: 'Aula - ' + d.titulo + ' - ' + d.centro + ' - ' + persona,
    centro: d.centro,
    copia: [d.email],
    resumen: comunes,
    datos: comunes.concat([['Email', d.email]]),
    registro: comunes.concat([['Email', d.email]]),
    textos: [['Declaración', '<p>Declaro haber visualizado íntegramente el vídeo y haber superado el test.</p>'], ['Respuestas del test', respuestas]],
    firmas: [{ cargo: 'Trabajador/a', nombre: persona, imagen: d.firma }]
  });
}

// ---------- PERMISOS DE TRABAJO ----------
// Los permisos sin clase son los de caliente
function datosPermiso(d) {
  return PERMISOS[d.clase] || PERMISOS.caliente;
}

function abrirPermiso(d) {
  comprobarFirmas(d.firmas);
  if (d.clase === 'loto') comprobarLoto(d);
  const cargo = datosPermiso(d).responsable;
  const responsable = d.firmas.filter(x => x.cargo === cargo)[0];
  if (!responsable || !esCorreo(responsable.email)) throw new Error('Falta el email del ' + cargo.toLowerCase());
  if (!(d.antes || []).length || d.antes.some(x => !x[1] || x[1] === 'No')) throw new Error('Hay condiciones previas sin cumplir');

  const acta = {
    tipo: 'permiso', estado: 'ABIERTO', d: d,
    cierreToken: Utilities.getUuid(),
    personas: datosPermiso(d).sinBpl ? [] : [firmaBpl(d.centro)]
  };
  const archivo = carpeta('Pendientes').createFile('Permiso ' + d.id + '.json', JSON.stringify(acta), 'application/json');
  const propiedades = PropertiesService.getScriptProperties();
  propiedades.setProperty('P_' + acta.cierreToken, archivo.getId());
  acta.personas.forEach(p => propiedades.setProperty('T_' + p.token, archivo.getId()));
  enviar(actaPermiso(acta));

  avisarApp(d.centro, 'Permiso abierto', resumenAviso(d));

  // El correo ya ha salido: se anota la hora y el permiso queda vigilado
  try {
    acta.avisado = ahoraCanarias();
    archivo.setContent(JSON.stringify(acta));
    propiedades.setProperty('A_' + acta.cierreToken, JSON.stringify({ archivo: archivo.getId(), nivel: 0 }));
  } catch (error) {
    console.error(error);
  }
  return { avisado: acta.avisado ? acta.avisado.slice(11) : '' };
}

// La consignación exige las tres firmas y todas las energías verificadas
function comprobarLoto(d) {
  ['Responsable de consignación', 'Responsable de intervención', 'Responsable del equipo / Producción'].forEach(cargo => {
    if (!d.firmas.some(x => x.cargo === cargo)) throw new Error('Falta la firma del ' + cargo.toLowerCase());
  });
  if (!(d.energias || []).length || d.energias.some(e => !e.punto || !e.dispositivo || e.verificado !== 'Sí')) {
    throw new Error('Hay energías sin aislar o sin verificar');
  }
}

// Firma del Técnico BPL: una sola por permiso
function firmaBpl(centro) {
  return { nombre: TECNICOS_BPL[centro], cargo: 'Técnico BPL', tarde: true, firma: '', token: Utilities.getUuid() };
}

function cerrarPermiso(d) {
  const x = buscarPermiso(d.permiso);
  if (x.acta.estado !== 'ABIERTO') throw new Error('Este permiso ya está cerrado');
  comprobarFirmas(d.firmas);
  if (!d.finReal) throw new Error('Falta la fecha y hora de fin');
  if (!(d.final || []).length || d.final.some(v => !v[1] || v[1] === 'No')) throw new Error('Hay comprobaciones finales sin cumplir');
  x.acta.estado = 'CERRADO';
  x.acta.cierre = { finReal: d.finReal, durante: d.durante, final: d.final, incidencias: d.incidencias, firmas: d.firmas };
  x.archivo.setContent(JSON.stringify(x.acta));
  PropertiesService.getScriptProperties().deleteProperty('A_' + d.permiso);
  enviar(actaPermiso(x.acta));
  avisarApp(x.acta.d.centro, 'Permiso cerrado', resumenAviso(x.acta.d));
}

// ---------- AVISO EN LA APP ----------
function resumenAviso(d) {
  return datosPermiso(d).corto + ' · ' + d.zona + ' · ' + d.centro + ' · fin previsto ' + fecha(d.fin);
}

// Devuelve a cuántos móviles ha llegado. Si algo falla, devuelve 0 y no corta el permiso
function avisarApp(centro, titulo, mensaje) {
  try {
    const clave = PropertiesService.getScriptProperties().getProperty('CLAVE_PERMISOS');
    const r = UrlFetchApp.fetch(SERVICIO_AVISOS + '/privado', {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      payload: JSON.stringify({ clave: clave, centro: centro, titulo: titulo, mensaje: mensaje })
    });
    const respuesta = JSON.parse(r.getContentText());
    if (!respuesta.ok) console.error('Aviso en la app: ' + respuesta.error);
    return respuesta.ok ? respuesta.enviados : 0;
  } catch (error) {
    console.error(error);
    return 0;
  }
}

// Ejecútala para comprobar que el aviso llega al móvil
function probarAvisoApp() {
  const enviados = avisarApp('Frimancha La Laguna El Ortigal', 'Prueba de permisos', 'El código de permisos ya puede avisarte.');
  Logger.log('Aviso enviado a ' + enviados + ' móvil(es)');
}

// ---------- PERMISOS ABIERTOS EN LA APP ----------
// Usa los mismos códigos de acceso que las averías. Para poder firmar como Prevención,
// añade en las propiedades del proyecto CODIGO_AVISOS con el mismo valor que en el proyecto de usuarios
function permisosApp(d) {
  const acceso = accesoGm(d.codigo);
  const propiedades = PropertiesService.getScriptProperties();
  const leer = id => JSON.parse(DriveApp.getFileById(id).getBlob().getDataAsString());

  if (d.tipo === 'gm_permiso_tiempo') {
    const minutos = [30, 60, 120].indexOf(d.minutos) > -1 ? d.minutos : 0;
    if (!minutos) throw new Error('Petición no válida');
    const x = buscarPermiso(d.permiso);
    if (acceso.centro && x.acta.d.centro !== acceso.centro) throw new Error('No es de tu centro');
    if (x.acta.estado !== 'ABIERTO') throw new Error('Este permiso ya no está abierto');
    // Si ya se había pasado la hora, se cuenta desde ahora
    const fin = String(x.acta.d.fin || '').slice(0, 16), ahora = ahoraCanarias();
    const base = new Date((fin > ahora ? fin : ahora) + ':00Z').getTime();
    x.acta.d.fin = new Date(base + minutos * 60000).toISOString().slice(0, 16);
    x.archivo.setContent(JSON.stringify(x.acta));
    propiedades.setProperty('A_' + d.permiso, JSON.stringify({ archivo: x.archivo.getId(), nivel: 0 }));
    avisarApp(x.acta.d.centro, 'Más tiempo en un permiso', resumenAviso(x.acta.d));
    return { ok: true };
  }

  const clavePrl = String(propiedades.getProperty('CODIGO_AVISOS') || '').trim();
  const firmaPrl = !!clavePrl && String(d.prevencion || '').trim() === clavePrl;
  const todas = propiedades.getProperties();
  const cache = CacheService.getScriptCache();
  // Los cerrados se enseñan durante tres meses (los pendientes de firma, siempre)
  const limite = new Date(Date.now() - 90 * 86400000).toISOString().slice(0, 10);
  const permisos = [];
  Object.keys(todas).filter(k => k.indexOf('P_') === 0).forEach(clave => {
    // Si un permiso no se puede leer, se enseñan los demás
    try {
      const id = clave.slice(2);
      let r = JSON.parse(cache.get('PM_' + id) || 'null'), token = '';
      if (!r) {
        const acta = leer(todas[clave]), p = acta.d, c = acta.cierre;
        const bpl = acta.personas.find(x => x.firma) || acta.personas[0];
        const tipo = datosPermiso(p);
        r = {
          id: id, pagina: tipo.pagina, tipo: tipo.corto, estado: acta.estado, centro: p.centro, zona: p.zona,
          trabajo: p.clase === 'loto' ? p.trabajo : (p.tipos || []).join(', '),
          quien: p.ejecuta === 'externo' ? p.empresa : 'Mantenimiento',
          inicio: String(p.inicio || '').slice(0, 16), fin: String(p.fin || '').slice(0, 16),
          finReal: c ? String(c.finReal || '').slice(0, 16) : '', avisado: acta.avisado || '',
          firmado: !!(bpl && bpl.firma), pendiente: !!(bpl && !bpl.firma)
        };
        if (r.pendiente) token = bpl.token;
        // Un permiso cerrado y sin nada pendiente ya no cambia: se guarda 6 horas para ir más rápido
        else if (r.estado !== 'ABIERTO') cache.put('PM_' + id, JSON.stringify(r), 21600);
      }
      if (acceso.centro && r.centro !== acceso.centro) return;
      if (r.estado !== 'ABIERTO' && !r.pendiente && r.fin.slice(0, 10) < limite) return;
      permisos.push(Object.assign({}, r, { firmar: firmaPrl ? token : '' }));
    } catch (error) {
      console.error(clave + ': ' + error.message);
    }
  });
  return { ok: true, permisos: permisos };
}

// ---------- AVISOS DE PERMISOS SIN CERRAR ----------
// Ejecuta esta función UNA VEZ: revisa los permisos cada 15 minutos
function activarAvisos() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'revisarPermisos')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('revisarPermisos').timeBased().everyMinutes(15).create();
  Logger.log('Avisos activados');
}

function ahoraCanarias() {
  return Utilities.formatDate(new Date(), 'Atlantic/Canary', "yyyy-MM-dd'T'HH:mm");
}

// Aviso que toca según la hora:
// 1 = faltan 30 min · 2 = han pasado 15 min del fin · 3 = sigue abierto al final del día
function nivelAviso(fin, ahora) {
  const hora = t => new Date(t.slice(0, 16) + ':00Z').getTime();
  const limite = hora(fin), ya = hora(ahora), minuto = 60000;
  if (isNaN(limite)) return 0;
  const finalDelDia = Math.max(hora(fin.slice(0, 10) + 'T19:00'), limite + 120 * minuto);
  if (ya >= finalDelDia) return 3;
  if (ya >= limite + 15 * minuto) return 2;
  return ya >= limite - 30 * minuto && ya < limite ? 1 : 0;
}

function revisarPermisos() {
  const bloqueo = LockService.getScriptLock();
  if (!bloqueo.tryLock(30000)) return;
  try {
    const propiedades = PropertiesService.getScriptProperties();
    const todas = propiedades.getProperties(), ahora = ahoraCanarias();
    Object.keys(todas).filter(k => k.indexOf('A_') === 0).forEach(clave => {
      // Si un permiso falla, se sigue con los demás y se reintenta en 15 minutos
      try {
        const vigilado = JSON.parse(todas[clave]);
        const acta = JSON.parse(DriveApp.getFileById(vigilado.archivo).getBlob().getDataAsString());
        if (acta.estado !== 'ABIERTO') return propiedades.deleteProperty(clave);
        const nivel = nivelAviso(String(acta.d.fin || ''), ahora);
        if (nivel <= vigilado.nivel) return;
        avisarSinCerrar(acta, nivel);
        vigilado.nivel = nivel;
        propiedades.setProperty(clave, JSON.stringify(vigilado));
      } catch (error) {
        console.error(clave + ': ' + error.message);
      }
    });
  } finally {
    bloqueo.releaseLock();
  }
}

function avisarSinCerrar(acta, nivel) {
  const d = acta.d, permiso = datosPermiso(d);
  const lista = texto => String(texto || '').split(',').map(c => c.trim().toLowerCase()).filter(esCorreo);
  const responsables = lista(d.firmas.filter(x => x.cargo === permiso.responsable).map(x => x.email).join(','));
  // Prevención recibe el aviso en la app; el correo solo si no llega a ningún móvil
  const titulo = nivel === 1 ? 'Permiso a punto de terminar' : nivel === 2 ? 'Permiso sin cerrar' : 'Permiso abierto al final del día';
  const enApp = nivel === 1 ? 0 : avisarApp(d.centro, titulo, resumenAviso(d));
  const internos = lista([MANTENIMIENTO[d.centro], enApp ? '' : DESTINATARIOS[d.centro]].join(','));
  const unicos = (c, n, todos) => todos.indexOf(c) === n;
  // 1: solo al responsable · 2: al responsable con copia interna · 3: solo interno
  const para = (nivel === 3 ? internos : responsables).filter(unicos);
  const copia = nivel === 2 ? internos.filter(c => para.indexOf(c) === -1).filter(unicos) : [];
  const enlace = permiso.pagina + '?id=' + acta.cierreToken;
  const texto = nivel === 1 ? 'Cuando termine el trabajo, cierra el permiso.'
    : nivel === 2 ? 'Ha pasado la hora prevista. Si el trabajo ha terminado, cierra el permiso ahora. Si continúa, avisa a mantenimiento del centro.'
      : 'El permiso sigue sin cerrar. Hay que comprobar el trabajo en persona.';
  const mensaje = {
    to: (para.length ? para : internos).join(','),
    subject: titulo + ' - ' + permiso.corto + ' - ' + d.zona + ' - ' + d.centro,
    name: 'Prevención Frimancha Canarias',
    htmlBody: '<div style="font-family:Arial;max-width:600px">' +
      '<h2 style="border-bottom:2px solid #b8202a;padding-bottom:6px">' + titulo + '</h2>' +
      tabla([['Permiso', permiso.titulo], ['Centro', d.centro], ['Zona', d.zona], ['Fin previsto', fecha(d.fin)],
        ['Realiza', d.ejecuta === 'externo' ? d.empresa : 'Personal de mantenimiento']]) +
      '<p>' + texto + '</p>' +
      (nivel === 3 ? '' : '<p><a href="' + enlace + '" style="background:#0b4f9c;color:#fff;padding:12px 18px;border-radius:6px;text-decoration:none">Cerrar el permiso</a></p>') +
      '</div>'
  };
  if (!mensaje.to) return;
  if (copia.length) mensaje.cc = copia.join(',');
  MailApp.sendEmail(mensaje);
}

function comprobarFirmas(firmas) {
  if (!(firmas || []).length) throw new Error('Faltan las firmas');
  firmas.forEach(x => {
    if (!x.nombre || !/^data:image\/png;base64,[A-Za-z0-9+\/=]+$/.test(x.firma)) throw new Error('Falta una firma');
  });
}

function buscarPermiso(token) {
  const id = PropertiesService.getScriptProperties().getProperty('P_' + token);
  if (!id) throw new Error('El enlace no es válido');
  const archivo = DriveApp.getFileById(id);
  return { archivo: archivo, acta: JSON.parse(archivo.getBlob().getDataAsString()) };
}

// Datos que ve la página de cierre
function verPermiso(token) {
  const acta = buscarPermiso(token).acta, d = acta.d;
  return { ok: true, permiso: {
    estado: acta.estado, ejecuta: d.ejecuta, inicio: d.inicio,
    resumen: [['Centro', d.centro], ['Zona', d.zona]]
      .concat(d.clase === 'loto' ? [['Equipo', d.equipo]] : [], [['Inicio', fecha(d.inicio)], ['Fin previsto', fecha(d.fin)],
      ['Realiza', d.ejecuta === 'externo' ? d.empresa : 'Personal de mantenimiento'],
      ['Trabajo', d.clase === 'loto' ? d.trabajo : d.tipos.join(', ')]],
      d.clase === 'loto' ? [['Energías aisladas', d.energias.map(e => e.energia + ': ' + e.punto).join('\n')]] : []),
    firmas: d.firmas.map(x => ({ cargo: x.cargo, nombre: x.nombre, email: x.email }))
  } };
}

// Prepara el PDF y el correo del permiso según cómo esté en ese momento
function actaPermiso(acta) {
  const d = acta.d, c = acta.cierre;
  // Los permisos anteriores podían tener dos firmas BPL: vale la que esté firmada
  const bpl = acta.personas.find(p => p.firma) || acta.personas[0];
  const permiso = datosPermiso(d);
  const loto = d.clase === 'loto';
  const estado = acta.estado === 'ABIERTO' ? 'ABIERTO (pendiente de cierre)' : 'CERRADO';
  const sufijo = acta.estado + (bpl && bpl.firma ? ' - firmado BPL' : '');
  const comunes = [['Centro', d.centro], ['Zona', d.zona]]
    .concat(loto ? [['Equipo / Código', d.equipo], ['OT / Permiso relacionado', d.ot || '-']] : [],
      [['Inicio', fecha(d.inicio)], ['Fin previsto', fecha(d.fin)]],
      c ? [['Fin real', fecha(c.finReal)]] : [],
      [['Realiza', d.ejecuta === 'externo' ? d.empresa : 'Personal de mantenimiento'], ['Trabajo', loto ? d.trabajo : d.tipos.join(', ')]],
      loto ? [['N.º de trabajadores', d.trabajadores], ['Ficha de consignación del equipo', d.ficha]] : [],
      [['Estado', estado]]);
  const incidencias = c && c.incidencias ? [['Incidencias', c.incidencias]] : [];
  const lista = filas => filas.map(x => '<p style="margin:0">' + limpio(x[0]) + ': <b>' + limpio(x[1]) + '</b></p>').join('');
  const energias = () => (d.energias || []).map(e => '<p style="margin:0 0 3px"><b>' + limpio(e.energia) + '</b> · Aislamiento: ' + limpio(e.punto) +
    ' · Bloqueo: ' + limpio(e.dispositivo) + ' · Energía residual: ' + limpio(e.residual) + ' · Verificado: ' + limpio(e.verificado) + '</p>').join('');
  const textos = (loto ? [['Energías y aislamientos', energias()]] : [])
    .concat([['Antes de iniciar', lista(d.antes)]],
      c && !loto ? [['Durante el trabajo', lista(c.durante)]] : [],
      c ? [[loto ? 'Finalización y restitución del servicio' : 'Al finalizar', lista(c.final)]] : []);
  const firma = fase => x => ({ cargo: fase + ' · ' + x.cargo, nombre: x.nombre, imagen: x.firma });

  const firmantes = d.firmas.concat(c ? c.firmas : []);
  const boton = (enlace, texto) => '<p><a href="' + enlace + '" style="background:#0b4f9c;color:#fff;padding:12px 18px;border-radius:6px;text-decoration:none">' +
    texto + '</a></p><p style="font-size:12px">' + enlace + '</p>';

  return {
    hoja: permiso.hoja,
    titulo: permiso.titulo,
    asunto: permiso.corto + ' ' + sufijo + ' - ' + (loto ? d.equipo + ' - ' : '') + d.zona + ' - ' + d.centro,
    archivo: permiso.corto + ' - ' + (loto ? d.equipo + ' - ' : '') + d.zona + ' - ' + fecha(d.inicio) + ' (' + sufijo + ')',
    centro: d.centro,
    copia: firmantes.map(x => x.email),
    extra: c ? '' : '<p><b>Al terminar el trabajo hay que firmar el cierre:</b></p>' + boton(permiso.pagina + '?id=' + acta.cierreToken, 'Cerrar el permiso'),
    extraPrincipales: !bpl || bpl.firma ? '' : '<p><b>Tu firma como Técnico BPL:</b></p>' + boton(URL_FIRMAR + '?t=' + bpl.token, 'Ver y firmar'),
    resumen: comunes.concat(incidencias),
    datos: comunes.concat(incidencias),
    registro: comunes.concat([['Incidencias', c ? c.incidencias : ''],
      ['Firmantes', firmantes.map(x => x.cargo + ': ' + x.nombre).join('\n')], ['Firma BPL', !bpl ? 'No requerida' : bpl.firma ? bpl.firmado : 'Pendiente']]),
    textos: textos,
    tituloFirmas: 'Firmas',
    // La firma BPL sale una vez: en el PDF de cierre, o antes si ya está firmada
    firmas: d.firmas.map(firma('Apertura')).concat(c ? c.firmas.map(firma('Cierre')) : [],
      bpl && (c || bpl.firma) ? [{ cargo: bpl.cargo, nombre: bpl.nombre, imagen: bpl.firma, nota: bpl.firma ? 'Firmado el ' + bpl.firmado : 'Pendiente de firma' }] : [])
  };
}

// ---------- ENVÍO DE UN PERMISO A UN TALLER EXTERNO ----------
const COPIA_INVITACIONES = 'javierschwartz@frimanchacanarias.es'; // recibe copia de cada envío
const TOPE_INVITACIONES = 30; // envíos al día, para evitar abusos

function invitar(d) {
  if (!PERMISOS.hasOwnProperty(d.clase)) throw new Error('Permiso no válido');
  if (!esCorreo(d.email)) throw new Error('El correo no es válido');
  const propiedades = PropertiesService.getScriptProperties();
  const hoy = Utilities.formatDate(new Date(), 'Atlantic/Canary', 'yyyyMMdd');
  const cuenta = String(propiedades.getProperty('INVITACIONES') || '').split(':');
  const enviados = cuenta[0] === hoy ? Number(cuenta[1]) : 0;
  if (enviados >= TOPE_INVITACIONES) throw new Error('Se ha alcanzado el máximo de envíos de hoy');

  const permiso = PERMISOS[d.clase], enlace = permiso.pagina + '?externo';
  MailApp.sendEmail({
    to: d.email.trim(),
    bcc: COPIA_INVITACIONES,
    subject: 'Portal de Gestión Preventiva - ' + permiso.titulo,
    name: 'Prevención Frimancha Canarias',
    htmlBody: '<div style="font-family:Arial;max-width:600px">' +
      '<img src="cid:logo" width="180">' +
      '<h2 style="border-bottom:2px solid #0b4f9c;padding-bottom:6px">' + limpio(permiso.titulo) + '</h2>' +
      '<p>Frimancha Canarias os envía este permiso para que lo rellenéis <b>antes de iniciar el trabajo</b>.</p>' +
      '<p><a href="' + enlace + '" style="background:#0b4f9c;color:#fff;padding:12px 18px;border-radius:6px;text-decoration:none">Rellenar el permiso</a></p>' +
      '<p style="font-size:12px">' + enlace + '</p>' +
      '<p>Al terminar el trabajo hay que firmar el cierre con el enlace que llegará por correo (revisad también el spam).</p></div>',
    inlineImages: { logo: UrlFetchApp.fetch(LOGO_URL).getBlob().setName('logo.png') }
  });
  propiedades.setProperty('INVITACIONES', hoy + ':' + (enviados + 1));
  return { ok: true };
}

// ---------- FICHA DE CONSIGNACIÓN DEL EQUIPO (Anexo II) ----------
function esFirma(f) {
  return /^data:image\/png;base64,[A-Za-z0-9+\/=]+$/.test(f);
}

function exigir(d, campos) {
  if (campos.some(c => !String(d[c] || '').trim())) throw new Error('Faltan datos obligatorios');
}

// Guarda el documento para que puedan firmarlo después
function guardarActa(acta) {
  const archivo = carpeta('Pendientes').createFile(acta.tipo + ' ' + acta.d.id + '.json', JSON.stringify(acta), 'application/json');
  const propiedades = PropertiesService.getScriptProperties();
  acta.personas.forEach(p => propiedades.setProperty('T_' + p.token, archivo.getId()));
}

function enlaceBpl(p) {
  if (p.firma) return '';
  const enlace = URL_FIRMAR + '?t=' + p.token;
  return '<p><b>Tu firma como BPL:</b></p><p><a href="' + enlace + '" style="background:#0b4f9c;color:#fff;padding:12px 18px;border-radius:6px;text-decoration:none">Ver y firmar</a></p>' +
    '<p style="font-size:12px">' + enlace + '</p>';
}

function ficha(d) {
  exigir(d, ['cuando', 'equipo', 'modelo', 'zona', 'responsable', 'residual', 'restitucion', 'epi', 'nombre', 'email', 'revision']);
  if (!esFirma(d.firma)) throw new Error('Falta la firma');
  if (!(d.puntos || []).length || d.puntos.some(p => !p.energia || !p.punto || !p.metodo || !p.bloqueo || !p.verificacion)) {
    throw new Error('Hay puntos de aislamiento sin completar');
  }
  const acta = { tipo: 'ficha', d: d, personas: [Object.assign(firmaBpl(d.centro), { cargo: 'Revisión BPL' })] };
  guardarActa(acta);
  enviar(actaFicha(acta));
}

function actaFicha(acta) {
  const d = acta.d, bpl = acta.personas[0];
  const estado = bpl.firma ? 'Revisada por BPL el ' + bpl.firmado : 'Pendiente de revisión BPL';
  const sufijo = bpl.firma ? 'revisada BPL' : 'pendiente de revisión';
  const puntos = d.puntos.map((p, i) => (i + 1) + '. ' + p.energia + ' · ' + p.punto + ' · Separación: ' + p.metodo +
    ' · Bloqueo: ' + p.bloqueo + ' · Verificación: ' + p.verificacion).join('\n');
  const comunes = [['Centro', d.centro], ['Fecha y hora', fecha(d.cuando)], ['Equipo / Código', d.equipo],
    ['Fabricante / Modelo', d.modelo], ['Ubicación', d.zona], ['Revisión n.º', d.revision]];
  const datos = comunes.concat([['OT / Permiso relacionado', d.ot || '-'], ['Responsable', d.responsable],
    ['Empresa interviniente', d.empresa || '-'], ['Puntos de aislamiento', puntos],
    ['Energías residuales y control', d.residual], ['Secuencia de restitución', d.restitucion],
    ['EPI y medios auxiliares', d.epi], ['Estado', estado]]);
  const fotos = (d.fotos || []).filter(x => /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(x))
    .map(x => '<img src="' + x + '" width="220" style="margin:0 6px 6px 0">').join('');
  return {
    hoja: 'Fichas de consignación',
    titulo: 'Ficha de consignación del equipo',
    asunto: 'Ficha de consignación - ' + d.equipo + ' - ' + d.centro + ' (' + sufijo + ')',
    archivo: 'Ficha consignación - ' + d.equipo + ' - rev ' + d.revision + ' (' + sufijo + ')',
    centro: d.centro,
    copia: [d.email],
    extraPrincipales: enlaceBpl(bpl),
    resumen: comunes.concat([['Estado', estado]]),
    datos: datos,
    registro: datos.concat([['Elaborada por', d.nombre]]),
    textos: fotos ? [['Plano / fotografías de los puntos de aislamiento', '<p>' + fotos + '</p>']] : [],
    tituloFirmas: 'Firmas',
    firmas: [{ cargo: 'Elaborada por', nombre: d.nombre, imagen: d.firma },
      { cargo: 'Revisada por BPL', nombre: bpl.nombre, imagen: bpl.firma, nota: bpl.firma ? 'Firmado el ' + bpl.firmado : 'Pendiente de firma' }]
  };
}

// ---------- RETIRADA EXCEPCIONAL DE CANDADO (Anexo III) ----------
function retirada(d) {
  exigir(d, ['cuando', 'equipo', 'titular', 'empresa', 'candado', 'motivo', 'medio', 'autoriza', 'email', 'ejecutor']);
  if (d.ausente !== true || d.inspeccion !== true || d.informado !== true) throw new Error('Faltan comprobaciones');
  if (!esFirma(d.firmaAutoriza) || !esFirma(d.firmaEjecutor)) throw new Error('Falta una firma');
  if (d.emailTitular && !esCorreo(d.emailTitular)) throw new Error('El email del titular no es válido');

  const personas = [Object.assign(firmaBpl(d.centro), { cargo: 'Comunicación a BPL' })];
  if (d.emailTitular) {
    personas.push({ nombre: d.titular, cargo: 'Titular del candado', tarde: true, firma: '', email: d.emailTitular, token: Utilities.getUuid() });
  }
  const acta = { tipo: 'retirada', d: d, personas: personas };
  guardarActa(acta);
  enviar(actaRetirada(acta));
  if (d.emailTitular) avisarTitular(acta, personas[1]);
}

function avisarTitular(acta, p) {
  const d = acta.d, enlace = URL_FIRMAR + '?t=' + p.token;
  MailApp.sendEmail({
    to: p.email,
    subject: 'Se ha retirado tu candado - ' + d.equipo + ' - ' + fecha(d.cuando),
    name: 'Prevención Frimancha Canarias',
    htmlBody: '<div style="font-family:Arial;max-width:600px">' +
      '<p>Hola ' + limpio(p.nombre) + ':</p>' +
      '<p>Se ha retirado de forma excepcional tu candado del equipo <b>' + limpio(d.equipo) + '</b> (' + fecha(d.cuando) + ').</p>' +
      '<p><b>Antes de reincorporarte o hacer cualquier intervención</b>, revisa los datos y firma que has sido informado.</p>' +
      '<p><a href="' + enlace + '" style="background:#0b4f9c;color:#fff;padding:12px 18px;border-radius:6px;text-decoration:none">Ver y firmar</a></p>' +
      '<p style="color:#777;font-size:12px">El enlace es personal. No lo reenvíes.</p></div>'
  });
}

function actaRetirada(acta) {
  const d = acta.d, bpl = acta.personas[0], titular = acta.personas[1];
  const nota = p => p.firma ? 'Firmado el ' + p.firmado : 'Pendiente de firma';
  const informacion = !titular ? 'Pendiente: informar al titular antes de su reincorporación'
    : titular.firma ? 'Titular informado el ' + titular.firmado : 'Enviada al titular, pendiente de firma';
  const comunes = [['Centro', d.centro], ['Fecha y hora', fecha(d.cuando)], ['Equipo / Código', d.equipo],
    ['Titular del candado', d.titular], ['Empresa', d.empresa], ['Identificación del candado', d.candado]];
  const datos = comunes.concat([['Motivo de la retirada', d.motivo],
    ['Titular no expuesto ni presente', 'Sí'], ['Medio de comprobación', d.medio],
    ['Inspección del equipo y zona completada', 'Sí'], ['Personal afectado informado', 'Sí'],
    ['Información posterior al titular', informacion], ['Observaciones', d.observaciones || '-']]);
  const sufijo = (bpl.firma ? 'firmada BPL' : 'pendiente BPL') + (titular && titular.firma ? ', titular informado' : '');
  const firmas = [{ cargo: 'Autoriza · Responsable de Mantenimiento', nombre: d.autoriza, imagen: d.firmaAutoriza },
    { cargo: 'Retirada ejecutada por', nombre: d.ejecutor, imagen: d.firmaEjecutor },
    { cargo: 'Comunicación a BPL', nombre: bpl.nombre, imagen: bpl.firma, nota: nota(bpl) }];
  if (titular) firmas.push({ cargo: 'Titular del candado', nombre: titular.nombre, imagen: titular.firma, nota: nota(titular) });
  return {
    hoja: 'Retiradas de candado',
    titulo: 'Retirada excepcional de bloqueo',
    asunto: 'RETIRADA DE CANDADO - ' + d.equipo + ' - ' + d.centro + ' (' + sufijo + ')',
    archivo: 'Retirada candado - ' + d.equipo + ' - ' + fecha(d.cuando) + ' (' + sufijo + ')',
    centro: d.centro,
    copia: [d.email],
    extraPrincipales: enlaceBpl(bpl),
    resumen: comunes.concat([['Motivo', d.motivo], ['Información al titular', informacion]]),
    datos: datos,
    registro: datos.concat([['Autoriza', d.autoriza], ['Ejecuta', d.ejecutor]]),
    tituloFirmas: 'Firmas',
    firmas: firmas
  };
}

// ---------- COMÚN A TODOS LOS FORMULARIOS ----------
function esCorreo(c) {
  return /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(String(c || '').trim());
}

function enviar(f) {
  const logo = UrlFetchApp.fetch(LOGO_URL).getBlob().setName('logo.png');
  const ahora = Utilities.formatDate(new Date(), 'Atlantic/Canary', 'dd/MM/yyyy HH:mm');
  const nombre = f.archivo.replace(/[\\\/:*?"<>|]/g, '-') + '.pdf';

  const crearPdf = version => Utilities.newBlob(documento(version, logo, ahora), 'text/html', 'doc.html')
    .getAs('application/pdf').setName(nombre);
  const pdf = crearPdf(f);
  const archivo = carpeta(f.hoja).createFile(pdf);

  const separar = texto => String(texto || '').split(',').map(c => c.trim().toLowerCase())
    .filter((c, n, todos) => esCorreo(c) && todos.indexOf(c) === n);
  const principales = separar(DESTINATARIOS[f.centro]);
  const copias = separar((f.copia || []).join(',')).filter(c => principales.indexOf(c) === -1);

  const mandar = (para, adjunto, extra) => MailApp.sendEmail({
    to: para,
    subject: f.asunto,
    name: 'Prevención Frimancha Canarias',
    htmlBody: '<div style="font-family:Arial;max-width:600px">' +
      '<img src="cid:logo" width="180">' +
      '<h2 style="border-bottom:2px solid #0b4f9c;padding-bottom:6px">' + limpio(f.titulo) + '</h2>' +
      tabla(f.resumen) +
      (extra || '') +
      '<p>El documento completo va adjunto en PDF.</p>' +
      '<p style="color:#777;font-size:12px">Enviado el ' + ahora + '</p></div>',
    inlineImages: { logo: logo },
    attachments: [adjunto]
  });

  // En las charlas, los asistentes reciben aparte un PDF sin DNI
  // En los permisos, el enlace de la firma BPL solo va en mi correo
  if (f.extraPrincipales) {
    mandar(principales.join(','), pdf, (f.extra || '') + f.extraPrincipales);
    if (copias.length) mandar(copias.join(','), pdf, f.extra);
  } else {
    mandar(principales.concat(f.sinDni ? [] : copias).join(','), pdf, f.extra);
  }
  if (f.sinDni && copias.length) {
    const reducido = crearPdf(Object.assign({}, f, { firmas: f.sinDni }));
    copias.forEach(c => {
      try { mandar(c, reducido); } catch (error) { console.error(error); }
    });
  }

  anotar(f, ahora, principales.concat(copias).join(', '), archivo.getUrl());
}

// Diseño del PDF: compacto, para que quepa en una página
function documento(f, logo, ahora) {
  const logo64 = 'data:' + logo.getContentType() + ';base64,' + Utilities.base64Encode(logo.getBytes());
  const letra = tamanoLetra(f);
  const titulo = t => '<div style="font-size:' + (letra + 1) + 'pt;font-weight:bold;border-bottom:2px solid #0b4f9c;padding-bottom:2px;margin:8px 0 4px">' + t + '</div>';

  // Firmas en tres columnas
  const celdas = f.firmas.map(s =>
    '<td style="width:33%;vertical-align:top;padding:4px 6px 4px 0"><b>' + limpio(s.cargo) + '</b><br>' + limpio(s.nombre) + '<br>' +
    (/^data:image\/png;base64,[A-Za-z0-9+\/=]+$/.test(s.imagen) ? '<img src="' + s.imagen + '" width="150" height="55">' : '') +
    (s.nota ? '<div style="color:#777;font-style:italic">' + limpio(s.nota) + '</div>' : '') +
    '</td>');
  while (celdas.length % 3) celdas.push('<td></td>');
  let firmas = '';
  for (let i = 0; i < celdas.length; i += 3) firmas += '<tr style="page-break-inside:avoid">' + celdas.slice(i, i + 3).join('') + '</tr>';

  return '<html><head><style>p,ul{margin:3px 0}</style></head>' +
    '<body style="font-family:Arial;font-size:' + letra + 'pt;line-height:1.25;color:#222;margin:0">' +
    '<div style="text-align:center"><img src="' + logo64 + '" width="130"></div>' +
    '<div style="text-align:center;font-size:' + (letra + 4) + 'pt;font-weight:bold;border-bottom:3px solid #0b4f9c;padding-bottom:4px;margin:4px 0 8px">' + limpio(f.titulo) + '</div>' +
    tabla(f.datos, '2px 5px') +
    (f.textos || []).map(t => titulo(t[0]) + t[1]).join('') +
    titulo(f.tituloFirmas || 'Firma') +
    '<table style="width:100%;border-collapse:collapse">' + firmas + '</table>' +
    '<div style="margin-top:8px;color:#777;font-size:8pt">Departamento de Bienestar y Prevención Laboral · Registrado el ' + ahora + '</div>' +
    '</body></html>';
}

// 11, 10 o 9 puntos según lo largo que sea el documento (nunca menos de 9)
function tamanoLetra(f) {
  const renglones = (texto, ancho) => String(texto == null ? '' : texto).split('\n')
    .reduce((n, parte) => n + Math.max(1, Math.ceil(parte.length / ancho)), 0);
  const total = f.datos.reduce((n, fila) => n + Math.max(renglones(fila[1], 65), renglones(fila[0], 28)), 0) +
    (f.textos || []).reduce((n, t) => n + 2 + renglones(t[1].replace(/<\/(p|li)>/g, '\n').replace(/<[^>]+>/g, ''), 105), 0) +
    Math.ceil(f.firmas.length / 3) * 7;
  return total <= 30 ? 11 : total <= 40 ? 10 : 9;
}

function tabla(filas, relleno) {
  const celda = 'border:1px solid #ccd9ea;vertical-align:top;padding:' + (relleno || '6px');
  return '<table style="width:100%;border-collapse:collapse">' + filas.map(fila =>
    '<tr><td style="' + celda + ';background:#eef5fd;width:30%;font-weight:bold">' + limpio(fila[0]) +
    '</td><td style="' + celda + '">' + limpio(fila[1]) + '</td></tr>').join('') + '</table>';
}

function limpio(valor) {
  return String(valor == null ? '' : valor).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/\n/g, '<br>');
}

function fecha(valor) {
  const p = String(valor || '').split(/[-T]/);
  return p.length < 3 ? String(valor || '') : p[2] + '/' + p[1] + '/' + p[0] + (p[3] ? ' ' + p[3] : '');
}

// Carpeta de Drive donde se guardan los PDF
function carpeta(nombre) {
  const buscar = (padre, n) => {
    const encontradas = padre.getFoldersByName(n);
    return encontradas.hasNext() ? encontradas.next() : padre.createFolder(n);
  };
  return buscar(buscar(DriveApp.getRootFolder(), CARPETA), nombre);
}

// Hoja de cálculo con un registro de todo lo enviado
function libroRegistro() {
  const propiedades = PropertiesService.getScriptProperties();
  const id = propiedades.getProperty('REGISTRO');
  if (id) return SpreadsheetApp.openById(id);
  const libro = SpreadsheetApp.create('Registro Portal Preventivo');
  DriveApp.getFileById(libro.getId()).moveTo(carpeta('Registro'));
  propiedades.setProperty('REGISTRO', libro.getId());
  return libro;
}

function anotar(f, ahora, correos, url) {
  // El correo ya ha salido: si falla el registro, no se repite el envío
  try {
    const columnas = f.registro || f.datos;
    const libro = libroRegistro();
    const pestana = f.pestana || f.hoja;
    let hoja = libro.getSheetByName(pestana);
    if (!hoja) {
      hoja = libro.insertSheet(pestana);
      hoja.appendRow(['Enviado'].concat(columnas.map(x => x[0]), ['Destinatarios', 'PDF']));
      hoja.setFrozenRows(1);
    }
    const seguro = v => /^[=+\-@]/.test(String(v)) ? "'" + v : v;
    hoja.appendRow([ahora].concat(columnas.map(x => seguro(x[1])), [correos, url]));
  } catch (error) {
    console.error(error);
  }
}