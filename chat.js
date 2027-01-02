// Chat flotante de prevención
(function () {
  const URL_CHAT = 'https://chat-prevencion.frimanchaprl.workers.dev/';
  const TOPE_DIARIO = 15; // preguntas por dispositivo y día
  // Para hacer pruebas: añade ?fuentes al final de la dirección y verás los documentos usados
  const VER_FUENTES = /[?&]fuentes/.test(location.search);

  const estilo = document.createElement('style');
  estilo.textContent =
    '#chat-boton,#chat-caja{position:fixed;right:16px;z-index:9000;font-family:Arial,sans-serif}' +
    '#chat-boton{bottom:16px;margin:0;width:96px;height:94px;padding:0;border:0;background:url(boton-chat.png) center/contain no-repeat;cursor:pointer;filter:drop-shadow(0 4px 6px rgba(0,0,0,.25))}' +
    '#chat-caja{bottom:16px;display:flex;flex-direction:column;width:390px;max-width:calc(100vw - 32px);height:600px;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);background:#f6f8fb;border-radius:22px;overflow:hidden;box-shadow:0 18px 50px rgba(8,31,63,.35);font-family:Inter,system-ui,"Segoe UI",Roboto,Arial,sans-serif}' +
    '#chat-caja[hidden],#chat-boton[hidden]{display:none}' +
    '#chat-caja header{display:flex;align-items:center;gap:12px;margin:0;padding:14px 14px 14px 16px;background:linear-gradient(120deg,#081f3f,#15508f);border-bottom:4px solid #b8202a;border-radius:0;color:#fff;text-align:left}' +
    '#chat-caja header i{flex:none;width:48px;height:48px;border:3px solid #fff;border-radius:50%;background:#fff url(boton-chat.png) -26.8px -25.2px/75.5px 74px no-repeat}' +
    '#chat-caja header div{flex:1;min-width:0}' +
    '#chat-caja header b{display:block;font-size:17px;font-weight:800}#chat-caja header small{display:block;font-size:12.5px;color:#c4d8f3}' +
    '#chat-cerrar{flex:none;width:36px;height:36px;margin:0;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.16);color:#fff;font-size:17px;cursor:pointer}' +
    '#chat-lista{flex:1;overflow-y:auto;padding:16px 14px 6px}' +
    '.chat-msg{position:relative;box-sizing:border-box;width:fit-content;max-width:calc(100% - 52px);margin:0 0 12px 38px;padding:11px 14px;border-radius:4px 18px 18px 18px;line-height:1.5;font-size:15px;white-space:pre-wrap;overflow-wrap:break-word;background:#fff;color:#14243b;box-shadow:0 2px 8px rgba(12,45,87,.1)}' +
    '.chat-msg::before{content:"";position:absolute;left:-38px;top:0;width:30px;height:30px;border-radius:50%;background:#fff url(boton-chat.png) -17.9px -16.8px/50.4px 49.3px no-repeat;box-shadow:0 1px 4px rgba(12,45,87,.25)}' +
    '.chat-mio{margin-left:auto;margin-right:0;border-radius:18px 4px 18px 18px;background:#0c2d57;color:#fff}' +
    '.chat-mio::before{display:none}' +
    '.chat-fuente{display:block;margin-top:6px;font-size:.75rem;color:#667}' +
    '.chat-opcion{display:block;width:100%;margin:8px 0 0;padding:10px 14px;border:1px solid #c6d6ec;border-radius:30px;background:#f2f7fd;color:#0c2d57;font:700 14px system-ui,"Segoe UI",Arial,sans-serif;cursor:pointer}' +
    '.chat-opcion:hover{background:#e3eefb}' +
    '#chat-ideas{margin:4px 0 8px 38px}#chat-ideas p{margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:#667085}' +
    '#chat-ideas button{display:block;width:fit-content;max-width:100%;margin:0 0 7px;padding:9px 14px;border:1px solid #c6d6ec;border-radius:18px;background:#fff;color:#0c2d57;font:600 13.5px/1.35 system-ui,"Segoe UI",Arial,sans-serif;text-align:left;cursor:pointer}' +
    '#chat-form{display:flex;align-items:center;gap:8px;margin:0 12px;padding:5px 5px 5px 6px;border:1px solid #cfdbec;border-radius:30px;background:#fff;box-shadow:0 4px 14px rgba(12,45,87,.1)}' +
    '#chat-texto{flex:1;margin:0;width:auto;min-width:0;height:auto;padding:10px 12px;border:0;outline:0;background:none;font:16px system-ui,"Segoe UI",Arial,sans-serif}' +
    '#chat-enviar{flex:none;margin:0;padding:0;border:0;border-radius:50%;width:44px;height:44px;background:#b8202a;color:#fff;font-size:18px;cursor:pointer}' +
    '#chat-enviar:disabled{background:#aaa}' +
    '#chat-caja footer{margin:0;padding:8px 12px calc(10px + env(safe-area-inset-bottom));border:0;font-size:11.5px;line-height:1.4;color:#7a8699;text-align:center}' +
    '.chat-ficha{display:block;width:130px;margin:8px 0 2px;padding:4px;border:1px solid #dce5f1;border-radius:8px;background:#fff;color:#0b4f9c;font:inherit;font-size:.75rem;line-height:1.3;white-space:normal;text-align:center;cursor:zoom-in}' +
    '.chat-ficha img{display:block;width:100%;height:auto;margin-bottom:4px;border-radius:4px}' +
    '#chat-nota{position:fixed;top:0;right:0;bottom:0;left:0;z-index:9050;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto;background:rgba(8,31,63,.62);font-family:system-ui,"Segoe UI",Roboto,Arial,sans-serif}' +
    '#chat-nota[hidden]{display:none}' +
    '#chat-nota>div{box-sizing:border-box;width:100%;max-width:360px;max-height:100%;overflow:auto;border-radius:24px;background:#fff;color:#0c2d57;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.35)}' +
    '#chat-nota h2{margin:0;padding:15px;border-bottom:4px solid #b8202a;background:linear-gradient(120deg,#081f3f,#15508f);color:#fff;font-size:19px;font-weight:800}' +
    '#chat-nota section{padding:16px 22px 18px}#chat-nota svg{display:block;width:62px;height:62px;margin:0 auto 10px}' +
    '#chat-nota p{margin:0 0 10px;font-size:15.5px;line-height:1.45}#chat-nota p b{white-space:nowrap}' +
    '#chat-nota label{display:flex;align-items:center;justify-content:center;gap:8px;margin:4px 0 12px;font-size:14px;color:#55657d;cursor:pointer}' +
    '#chat-nota input{width:20px;height:20px;margin:0}' +
    '#chat-nota button{width:100%;margin:0;padding:13px;border:0;border-radius:30px;background:#0c2d57;color:#fff;font:800 16px system-ui,"Segoe UI",Arial,sans-serif;cursor:pointer}' +
    'a.chat-opcion{box-sizing:border-box;text-align:center;text-decoration:none;overflow-wrap:anywhere;white-space:normal}' +
    '#chat-visor{position:fixed;top:0;right:0;bottom:0;left:0;z-index:9100;display:flex;flex-direction:column;background:#1b2430;font-family:Arial,sans-serif}' +
    '#chat-visor[hidden]{display:none}' +
    '#chat-visor div:first-child{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;background:#0b4f9c;color:#fff}' +
    '#chat-visor-cerrar{width:auto;margin:0;padding:4px 8px;border:0;background:none;color:#fff;font-size:24px;cursor:pointer}' +
    '#chat-visor-paginas{flex:1;overflow:auto;padding:10px;-webkit-overflow-scrolling:touch}' +
    '#chat-visor-paginas img{display:block;width:100%;max-width:800px;height:auto;margin:0 auto 10px;background:#fff;cursor:zoom-in}' +
    '#chat-visor-paginas img.grande{width:220%;max-width:1700px;cursor:zoom-out}' +
    // En el ordenador: ventana apaisada en el centro, con el fondo oscurecido
    '#chat-fondo{display:none}' +
    '@media (min-width:1000px) and (pointer:fine){' +
    '#chat-caja{top:0;right:0;bottom:0;left:0;margin:auto;width:60vw;height:76vh;min-height:460px;max-width:none;max-height:calc(100vh - 32px);border-radius:24px;box-shadow:0 24px 70px rgba(8,31,63,.4)}' +
    '#chat-caja:not([hidden]) ~ #chat-fondo{display:block;position:fixed;top:0;right:0;bottom:0;left:0;z-index:8999;background:rgba(8,31,63,.55)}' +
    '#chat-caja header{padding:16px 22px}' +
    '#chat-caja header b{font-size:20px}' +
    '#chat-lista{padding:22px 26px 6px}' +
    '.chat-msg{max-width:72%;font-size:15.5px}' +
    '.chat-opcion{min-width:280px}' +
    '#chat-ideas{display:flex;flex-wrap:wrap;gap:8px}#chat-ideas p{width:100%}#chat-ideas button{margin:0}' +
    '#chat-form{width:auto;max-width:none;margin:0 26px}' +
    '#chat-texto{max-width:none}' +
    '}';
  document.head.appendChild(estilo);

  document.body.insertAdjacentHTML('beforeend',
    '<button type="button" id="chat-boton" aria-label="Abrir el asistente de prevención"></button>' +
    '<section id="chat-caja" role="dialog" aria-label="Asistente de prevención" hidden>' +
    '<header><i aria-hidden="true"></i><div><b>Asistente de prevención</b><small id="chat-centro"></small><small id="chat-quedan"></small></div>' +
    '<button type="button" id="chat-cerrar" aria-label="Cerrar">✕</button></header>' +
    '<div id="chat-lista" aria-live="polite"></div>' +
    '<form id="chat-form"><input id="chat-texto" maxlength="500" autocomplete="off" placeholder="Escribe tu pregunta" aria-label="Tu pregunta">' +
    '<button id="chat-enviar" aria-label="Enviar">➤</button></form>' +
    '<footer>Puede equivocarse. No escribas datos personales.</footer></section>' +
    '<div id="chat-visor" role="dialog" aria-label="Ficha ampliada" hidden>' +
    '<div><b id="chat-visor-titulo"></b><button type="button" id="chat-visor-cerrar" aria-label="Cerrar ficha">✕</button></div>' +
    '<div id="chat-visor-paginas"></div></div>' +
    '<div id="chat-fondo"></div>' +
    // Ventana al entrar: el chat está aprendiendo
    '<div id="chat-nota" role="dialog" aria-modal="true" aria-labelledby="chat-nota-titulo" hidden><div>' +
    '<h2 id="chat-nota-titulo">Chat en formación</h2><section>' +
    '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#eaf1fb"/><path d="M14 17h36a4 4 0 0 1 4 4v19a4 4 0 0 1-4 4H31l-11 9v-9h-6a4 4 0 0 1-4-4V21a4 4 0 0 1 4-4z" fill="#0c2d57"/><g fill="#fff"><circle cx="22" cy="31" r="3"/><circle cx="32" cy="31" r="3"/><circle cx="42" cy="31" r="3"/></g></svg>' +
    '<p>El asistente se está <b>instruyendo</b> y mejora de forma continua.</p>' +
    '<p>Si una respuesta no es correcta, escribe <b>«enviar a BPL»</b> y nos llegará tu pregunta con la respuesta para corregirla.</p>' +
    '<label><input type="checkbox" id="chat-nota-no">No volver a mostrar</label>' +
    '<button type="button" id="chat-nota-ok">Aceptar</button></section></div></div>');

  const $ = id => document.getElementById(id);
  const historial = [];
  let centro = '', ocupado = false;

  function mensaje(texto, mio) {
    const m = document.createElement('div');
    m.className = 'chat-msg' + (mio ? ' chat-mio' : '');
    m.textContent = texto;
    $('chat-lista').appendChild(m);
    $('chat-lista').scrollTop = $('chat-lista').scrollHeight;
    return m;
  }

  function opcion(caja, texto, accion) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chat-opcion';
    b.textContent = texto;
    b.onclick = accion;
    caja.appendChild(b);
  }

  // Preguntas de ejemplo al abrir
  const IDEAS = ['¿Qué EPIs necesito con la sierra de cinta?', '¿Qué hago si hay una fuga de amoniaco?', '¿Cómo levanto una caja sin hacerme daño?'];
  function proponer() {
    const caja = document.createElement('div');
    caja.id = 'chat-ideas';
    caja.innerHTML = '<p>Por ejemplo</p>';
    IDEAS.forEach(idea => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = idea;
      b.onclick = () => { $('chat-texto').value = idea; $('chat-form').requestSubmit(); };
      caja.appendChild(b);
    });
    $('chat-lista').appendChild(caja);
  }

  const simple = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  // Las urgencias no se bloquean nunca ni gastan pregunta
  const URGENTE = /me (he |acabo de )?(cort|quem|pinch|ca[iy]|golpe|torc|atrap|pillad)|se ha (cortado|quemado|caido|desmayado)|sangr|inconsciente|no respira|desmay|atragant|amputa|descarga|electrocut|corriente|en (el|los) ojos?|hay (un )?(fuego|incendio)|fuga|amoniaco|accidente|urgencia|\b112\b/;

  // Documentos que se ofrecen cuando la pregunta los nombra
  const RELLENO = ['ficha', 'seguridad', 'tecnica', 'prevenir', 'accidentes', 'medidas', 'equipos', 'trabajo', 'manual', 'manuales', 'fijas', 'limpieza', 'montesano', 'lanzarote', 'ortigal', 'canaria', 'ingles', 'portugues'];
  async function documentosDe(pregunta) {
    await cargarFichas();
    const dicho = ' ' + simple(pregunta).replace(/[^a-z0-9]+/g, ' ') + ' ';
    const tiene = palabra => dicho.includes(' ' + palabra + ' ') || dicho.includes(' ' + palabra.replace(/s$/, '') + ' ');
    return todas.filter(f => {
      if (f.centros && !f.centros.includes(centro)) return false;
      if (/^Qué hacer/.test(f.titulo)) return false;
      const nombre = simple(f.titulo.split('· ').pop().replace(/\(.*?\)/g, ''));
      const palabras = nombre.split(/[^a-z0-9]+/).filter(p => p.length > 2 && !['del', 'las', 'los', 'para', 'con', 'ante', 'una'].includes(p) && !RELLENO.includes(p));
      if (!palabras.length) return false;
      return / y /.test(nombre) ? palabras.some(tiene) : palabras.every(tiene);
    }).slice(0, 2);
  }
  function botonFicha(burbuja, ficha) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chat-ficha';
    const imagen = document.createElement('img');
    imagen.alt = '';
    imagen.onload = () => { $('chat-lista').scrollTop = $('chat-lista').scrollHeight; };
    imagen.src = ficha.mini;
    b.append(imagen, 'Ver: ' + ficha.titulo);
    b.onclick = () => verFicha(ficha);
    // Va antes del botón "Cambiar de centro"
    burbuja.insertBefore(b, burbuja.querySelector(':scope > .chat-opcion'));
  }

  // Cuenta las preguntas de hoy en este dispositivo
  let memoria = null; // por si el navegador no deja guardar
  function cuentaDeHoy() {
    const hoy = new Date().toDateString();
    let guardada = memoria;
    try { guardada = JSON.parse(localStorage.getItem('frimancha_chat')) || memoria; } catch (e) {}
    return guardada && guardada.dia === hoy ? guardada : { dia: hoy, n: 0 };
  }
  function guardar(cuenta) {
    memoria = cuenta;
    try { localStorage.setItem('frimancha_chat', JSON.stringify(cuenta)); } catch (e) {}
    pintarQuedan();
  }
  // Prevención pregunta sin límite
  const sinLimite = () => ((window.Portal && window.Portal.usuario()) || {}).tipo === 'Prevención';
  function quedan() {
    return sinLimite() ? Infinity : Math.max(0, TOPE_DIARIO - cuentaDeHoy().n);
  }
  function pintarQuedan() {
    const c = cuentaDeHoy(), n = quedan();
    $('chat-quedan').textContent = sinLimite() ? 'Sin límite de preguntas' : !c.n ? 'Dispones de ' + TOPE_DIARIO + ' preguntas diarias'
      : n === 1 ? 'Te queda 1 pregunta hoy' : 'Te quedan ' + n + ' preguntas hoy';
  }

  // Fichas (imágenes) que acompañan a algunas respuestas. La lista está en fichas/fichas.json
  let fichas = null, todas = [];
  function cargarFichas() {
    if (!fichas) fichas = leerFichas().catch(() => { fichas = null; return new Map(); });
    return fichas;
  }
  async function leerFichas() {
    const leer = async ruta => {
      const r = await fetch(ruta, { cache: 'no-cache' });
      if (!r.ok) throw new Error(ruta);
      return r.json();
    };
    const lista = await leer('fichas/fichas.json');
    todas = lista.fichas;
    const bancos = await Promise.all(lista.archivos.map(a => leer('preguntas/' + a)));
    const procedimiento = bancos.map(b => b.procedimiento || '').join('');
    const respuestas = {};
    bancos.forEach(b => b.preguntas.forEach(q => {
      respuestas[q.n] = [q.respuesta].concat(Object.values(q.porCentro || {}));
    }));
    // Cada respuesta guardada apunta a sus fichas. Si una ficha tiene "centros", solo cuentan los textos de esos centros
    const porNumero = {};
    bancos.forEach(b => b.preguntas.forEach(q => { porNumero[q.n] = q; }));
    const mapa = new Map();
    lista.fichas.forEach(f => f.preguntas.forEach(n => {
      const q = porNumero[n];
      const textos = f.centros && q && q.porCentro ? f.centros.map(c => q.porCentro[c] || q.respuesta) : respuestas[n] || [];
      textos.forEach(texto => {
        const clave = String(texto).split('{PROCEDIMIENTO}').join(procedimiento).trim();
        const suyas = mapa.get(clave) || [];
        if (!suyas.includes(f)) mapa.set(clave, suyas.concat(f));
      });
    }));
    return mapa;
  }
  async function ponerFicha(burbuja, texto, pregunta, botones) {
    let suyas = (await cargarFichas()).get(texto.trim()) || [];
    // Si la respuesta no trae ficha, se ofrece el documento que nombra la pregunta (dos botones como mucho)
    if (!suyas.length && pregunta) suyas = (await documentosDe(pregunta)).slice(0, Math.max(0, 2 - botones));
    suyas.forEach(ficha => botonFicha(burbuja, ficha));
    $('chat-lista').scrollTop = $('chat-lista').scrollHeight;
  }
  function paginaFicha(ruta, alt) {
    const imagen = document.createElement('img');
    imagen.src = ruta;
    imagen.alt = alt;
    imagen.onclick = () => imagen.classList.toggle('grande');
    return imagen;
  }
  // Las fichas en PDF se convierten en imágenes al abrirlas, con la librería pdf.js
  const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  let libreria = null;
  function cargarPdfjs() {
    if (!libreria) libreria = new Promise((bien, mal) => {
      const s = document.createElement('script');
      s.src = PDFJS + 'pdf.min.js';
      s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js'; bien(window.pdfjsLib); };
      s.onerror = () => { libreria = null; s.remove(); mal(new Error('pdf.js')); };
      document.head.append(s);
    });
    return libreria;
  }
  let abierta = 0;
  async function verPdf(ficha, caja, turno) {
    const aviso = document.createElement('p');
    aviso.style.cssText = 'color:#fff;text-align:center';
    aviso.textContent = 'Cargando la ficha…';
    const enlace = document.createElement('a');
    enlace.href = ficha.pdf;
    enlace.target = '_blank';
    enlace.textContent = 'Abrir o descargar el PDF';
    enlace.style.cssText = 'display:block;color:#fff;text-align:center;margin:0 0 10px';
    caja.replaceChildren(enlace, aviso);
    try {
      const pdfjs = await cargarPdfjs();
      const doc = await pdfjs.getDocument({ url: ficha.pdf, isEvalSupported: false }).promise;
      for (let i = 1; i <= doc.numPages; i++) {
        // Si se cierra la ficha o se abre otra, se deja de dibujar
        if (turno !== abierta) return doc.destroy();
        const pagina = await doc.getPage(i);
        const vista = pagina.getViewport({ scale: 1400 / pagina.getViewport({ scale: 1 }).width });
        const lienzo = document.createElement('canvas');
        lienzo.width = vista.width;
        lienzo.height = vista.height;
        await pagina.render({ canvasContext: lienzo.getContext('2d'), viewport: vista }).promise;
        if (turno !== abierta) return doc.destroy();
        caja.insertBefore(paginaFicha(lienzo.toDataURL('image/jpeg', 0.85), ficha.titulo + ', página ' + i), aviso);
        aviso.textContent = 'Cargando página ' + (i + 1) + ' de ' + doc.numPages + '…';
      }
      aviso.remove();
    } catch (e) {
      aviso.textContent = 'No se ha podido mostrar la ficha. Pulsa "Abrir o descargar el PDF".';
    }
  }
  function verFicha(ficha) {
    $('chat-texto').blur();
    $('chat-visor-titulo').textContent = ficha.titulo;
    const caja = $('chat-visor-paginas');
    const turno = ++abierta;
    if (ficha.pdf) verPdf(ficha, caja, turno);
    else caja.replaceChildren(...ficha.paginas.map((ruta, i) => paginaFicha(ruta, ficha.titulo + ', página ' + (i + 1))));
    $('chat-visor').hidden = false;
    caja.scrollTop = 0;
  }
  function cerrarFicha() {
    abierta++;
    $('chat-visor').hidden = true;
  }

  function ocupar(si) {
    ocupado = si;
    $('chat-enviar').disabled = si;
  }

  // Escribe la respuesta según va llegando
  async function escribir(respuesta, burbuja) {
    const lector = respuesta.body.getReader(), traductor = new TextDecoder();
    let pendiente = '', texto = '', fuentes = [];
    for (;;) {
      const { done, value } = await lector.read();
      pendiente += done ? '\n' : traductor.decode(value, { stream: true });
      const lineas = pendiente.split('\n');
      pendiente = lineas.pop();
      lineas.forEach(linea => {
        if (!linea.startsWith('data:')) return;
        let dato;
        try { dato = JSON.parse(linea.slice(5)); } catch (e) { return; }
        if (dato.fuentes) fuentes = dato.fuentes;
        texto += dato.response || dato.choices?.[0]?.delta?.content || '';
      });
      // Algunos modelos escriben su razonamiento: no se muestra
      const visible = texto.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trim();
      if (visible) {
        burbuja.textContent = visible;
        $('chat-lista').scrollTop = $('chat-lista').scrollHeight;
      }
      if (done) {
        if (!visible) throw new Error('No ha llegado la respuesta. Inténtalo de nuevo.');
        return { respuesta: visible, fuentes };
      }
    }
  }

  function terminar(burbuja, r) {
    burbuja.textContent = r.respuesta;
    historial.push({ rol: 'asistente', texto: r.respuesta });
    if (VER_FUENTES && r.fuentes.length) {
      const f = document.createElement('span');
      f.className = 'chat-fuente';
      f.textContent = 'Documentos consultados: ' + r.fuentes.join(', ');
      burbuja.appendChild(f);
    }
    const botones = r.enlaces || [];
    botones.forEach(enlace => ponerEnlace(burbuja, enlace));
    (r.opciones || []).forEach(o => opcion(burbuja, o.texto, () => {
      if (ocupado) return;
      burbuja.querySelectorAll('button.chat-opcion').forEach(b => b.remove());
      preguntar(o.envia);
    }));
    if (centro && !fijo) opcion(burbuja, 'Cambiar de centro', () => {
      centro = '';
      $('chat-centro').textContent = '';
      mensaje('De acuerdo. Haz tu pregunta y te preguntaré el centro si hace falta.');
    });
    const pregunta = (historial.filter(m => m.rol === 'usuario').pop() || {}).texto;
    // Si el chat dice qué documentos son, se ponen esos; si no, se buscan como siempre
    if (r.documentos) ponerDocumentos(burbuja, r.documentos);
    else if (!r.opciones) ponerFicha(burbuja, r.respuesta, r.aclaracion ? '' : pregunta, botones.length);
  }
  // Los PDF y las direcciones de fuera se abren en otra pestaña, así el chat no se pierde
  function ponerEnlace(burbuja, enlace) {
    const a = document.createElement('a');
    a.className = 'chat-opcion';
    a.href = enlace.url;
    a.textContent = enlace.texto + ' →';
    if (/\.pdf$/i.test(enlace.url) || new URL(enlace.url, location.href).origin !== location.origin) {
      a.target = '_blank';
      a.rel = 'noopener';
    }
    burbuja.appendChild(a);
  }
  async function ponerDocumentos(burbuja, minis) {
    await cargarFichas();
    minis.map(m => todas.find(f => f.mini === m)).filter(Boolean).forEach(f => botonFicha(burbuja, f));
    $('chat-lista').scrollTop = $('chat-lista').scrollHeight;
  }

  // "Enviar a BPL" (y formas parecidas): manda la última pregunta y su respuesta para corregirla
  const ENVIAR_BPL = /^\W*(por favor,? )?(quiero )?(envi|envie|mand|avis|report)\w*\W*((esto|esta|la respuesta|la pregunta)\s+)?(a\s*|al\s+|a el\s+)?(la\s+|el\s+)?b\W?p\W?l\b|^\W*(a\s+)?bpl\W+(envi|mand|revis)\w*/;
  const URL_AVISOS = 'https://avisos-prevencion.frimanchaprl.workers.dev/chat/reporte';
  async function enviarABpl() {
    let i = historial.length - 1;
    while (i >= 0 && historial[i].rol !== 'asistente') i--;
    const respuesta = i >= 0 ? historial[i].texto : '';
    const dichas = historial.slice(0, i).filter(m => m.rol === 'usuario').map(m => m.texto);
    let pregunta = dichas[dichas.length - 1];
    if (!pregunta) { mensaje('Primero haz tu pregunta. Si la respuesta no es correcta, escribe «enviar a BPL».'); return; }
    // Una pregunta suelta ("y los guantes", "dame el enlace") no se entiende sin la anterior
    if (dichas.length > 1 && pregunta.length < 30) pregunta = dichas[dichas.length - 2] + ' / ' + pregunta;
    ocupar(true);
    const aviso = mensaje('Enviando…');
    try {
      const r = await (await fetch(URL_AVISOS, { method: 'POST', body: JSON.stringify({ pregunta, respuesta, centro }) })).json();
      aviso.textContent = r.ok ? 'Enviado a BPL. Revisaremos la respuesta para corregirla. Gracias.' : r.error || 'No se ha podido enviar.';
    } catch (e) {
      aviso.textContent = 'No se ha podido enviar. Revisa la conexión e inténtalo de nuevo.';
    }
    ocupar(false);
    $('chat-lista').scrollTop = $('chat-lista').scrollHeight;
  }

  async function consultar() {
    ocupar(true);
    const espera = mensaje('Buscando en los documentos…');
    try {
      const respuesta = await fetch(URL_CHAT, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ historial, centro }) });
      if ((respuesta.headers.get('Content-Type') || '').includes('event-stream')) {
        terminar(espera, await escribir(respuesta, espera));
      } else {
        const r = await respuesta.json();
        if (r.error) throw new Error(r.error);
        if (r.preguntarCentro) {
          espera.textContent = '¿Sobre qué centro quieres consultar?';
          r.preguntarCentro.filter(([clave]) => !mios || mios.includes(clave.toLowerCase())).forEach(([clave, nombre]) => opcion(espera, nombre, () => {
            if (ocupado) return;
            centro = clave;
            $('chat-centro').textContent = 'Centro: ' + nombre;
            espera.querySelectorAll('button').forEach(b => b.remove());
            mensaje(nombre, true);
            consultar();
          }));
        } else {
          // Pedir una aclaración, un enlace o un documento no cuenta como pregunta
          if (r.aclaracion || r.gratis) { const c = cuentaDeHoy(); if (c.n) { c.n--; guardar(c); } }
          terminar(espera, r);
        }
      }
    } catch (error) {
      espera.textContent = error.message === 'Failed to fetch' ? 'No hay conexión. Inténtalo de nuevo.' : error.message;
    }
    ocupar(false);
    $('chat-lista').scrollTop = $('chat-lista').scrollHeight;
  }

  // Solo con sesión; quien no tiene todos los centros consulta únicamente el suyo
  const NOMBRES = { montesano: 'Montesano', ortigal: 'El Ortigal', grancanaria: 'Gran Canaria', lanzarote: 'Lanzarote' };
  let fijo = false, mios = null;   // mios: los centros que puede consultar (null = todos)
  function permitido() {
    if (!window.Portal) return true;
    const u = window.Portal.usuario();
    if (!u) { window.Portal.bloqueo('Chat'); return false; }
    mios = u.todosCentros ? null : u.centros || [u.centro];
    fijo = !!mios && mios.length === 1;
    if (!mios) return true;
    if (!NOMBRES[mios[0]]) { window.Portal.bloqueo('Chat', ''); return false; }
    if (fijo) {
      centro = mios[0].toUpperCase();
      $('chat-centro').textContent = 'Centro: ' + NOMBRES[mios[0]];
    }
    return true;
  }

  function abrir(si) {
    if (si && !permitido()) return;
    $('chat-caja').hidden = !si;
    if (!si) $('chat-nota').hidden = true;
    $('chat-boton').hidden = si;
    sujetar(si);
    if (si) {
      cargarFichas();
      pintarQuedan();
      if (!$('chat-lista').children.length) {
        mensaje('Hola. Te ayudo con las dudas de prevención. Soy un chat de consulta: no sustituyo a tu superior ni a BPL. ¿Qué quieres saber?');
        proponer();
      }
      // Ventana de "chat en formación", salvo que se haya desactivado
      let ver = true;
      try { ver = localStorage.getItem('frimancha_chat_nota') !== 'no'; } catch (e) {}
      $('chat-nota').hidden = !ver;
      // En el móvil no se enfoca: así el teclado no tapa el chat al abrirlo
      if (!tactil && !ver) $('chat-texto').focus();
      ajustar();
    }
  }

  // En el móvil, el chat ocupa la pantalla que deja libre el teclado
  const tactil = window.matchMedia('(pointer: coarse)').matches;
  const vista = window.visualViewport;
  let posicion = null; // dónde estaba la página al abrir el chat

  function ajustar() {
    if (!tactil || !vista || $('chat-caja').hidden) return;
    const caja = $('chat-caja').style;
    if (window.innerWidth <= 600) {
      caja.left = caja.right = '0';
      caja.width = '100%';
      caja.maxWidth = 'none';
      caja.borderRadius = '0';
    }
    caja.top = vista.offsetTop + 'px';
    caja.bottom = 'auto';
    caja.height = vista.height + 'px';
    caja.maxHeight = 'none';
    $('chat-lista').scrollTop = $('chat-lista').scrollHeight;
  }
  // El iPhone tarda en sacar el teclado: se vuelve a medir varias veces
  function ajustarVarias() {
    [50, 300, 600, 1000].forEach(t => setTimeout(ajustar, t));
  }
  // Se sujeta la página de fondo para que el iPhone no la desplace
  function sujetar(si) {
    if (!tactil) return;
    const fondo = document.body.style;
    if (si && posicion === null) {
      posicion = window.scrollY;
      fondo.position = 'fixed';
      fondo.top = -posicion + 'px';
      fondo.left = fondo.right = '0';
    } else if (!si && posicion !== null) {
      fondo.position = fondo.top = fondo.left = fondo.right = '';
      window.scrollTo(0, posicion);
      posicion = null;
    }
  }
  if (vista) {
    vista.addEventListener('resize', ajustar);
    vista.addEventListener('scroll', ajustar);
  }
  $('chat-texto').addEventListener('focus', ajustarVarias);
  $('chat-texto').addEventListener('blur', ajustarVarias);

  $('chat-boton').onclick = () => abrir(true);
  $('chat-cerrar').onclick = () => abrir(false);
  $('chat-fondo').onclick = () => abrir(false);
  $('chat-visor-cerrar').onclick = cerrarFicha;
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!$('chat-visor').hidden) cerrarFicha(); else if (!$('chat-nota').hidden) $('chat-nota').hidden = true; else abrir(false);
  });
  $('chat-form').onsubmit = e => {
    e.preventDefault();
    const texto = $('chat-texto').value.trim();
    if (!texto || ocupado) return;
    $('chat-texto').value = '';
    preguntar(texto);
  };
  function preguntar(texto) {
    const ideas = $('chat-ideas');
    if (ideas) ideas.remove();
    if (ENVIAR_BPL.test(simple(texto))) {
      mensaje(texto, true);
      enviarABpl();
      return;
    }
    const urgente = URGENTE.test(simple(texto));
    if (quedan() <= 0 && !urgente) {
      $('chat-texto').value = texto;
      mensaje('Has llegado al máximo de preguntas de hoy. Si es una urgencia, llama al 112 y avisa a tu superior. Para otra duda, consulta con él o con BPL.');
      return;
    }
    historial.push({ rol: 'usuario', texto });
    mensaje(texto, true);
    if (!urgente) { const cuenta = cuentaDeHoy(); cuenta.n++; guardar(cuenta); }
    consultar();
  }
  $('chat-nota-ok').onclick = () => {
    if ($('chat-nota-no').checked) { try { localStorage.setItem('frimancha_chat_nota', 'no'); } catch (e) {} }
    $('chat-nota').hidden = true;
  };
})();
