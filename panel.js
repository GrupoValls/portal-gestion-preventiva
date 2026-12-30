/* Panel de Prevención: resumen del día en una ventana sobre la portada. Solo lo carga comun.js para Prevención. */
(function () {
  const GM = 'https://script.google.com/macros/s/AKfycbwInD3j-JU_v755SwUoyo6F6kzRrph4c9ILJpxl_piyYOeTkrF00i5fh2E65ntUFbak/exec';
  const USUARIOS = 'https://script.google.com/macros/s/AKfycbxLVUIGWLwPJCFMaX8_Xl2skQ96dOtmPVRnGH74DkjUtr-s0Omq1kGG3HH3Z8McSuim/exec';
  const AVISOS = 'https://avisos-prevencion.frimanchaprl.workers.dev';
  const CENTROS = { 'Frimancha / Montesano La Esperanza': 'Montesano', 'Frimancha La Laguna El Ortigal': 'El Ortigal', 'Frimancha Gran Canaria': 'Gran Canaria', 'Frimancha / Roper Lanzarote': 'Lanzarote' };
  const clave = k => { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const token = () => { try { return JSON.parse(localStorage.getItem('portal_sesion')).token; } catch (e) { return ''; } };
  const enviar = async (url, datos) => {
    const r = await (await fetch(url, { method: 'POST', body: JSON.stringify(datos) })).json();
    if (!r.ok) throw new Error(r.error);
    return r;
  };
  const TITULOS = ['🚨 Simulacro de evacuación', '⚠️ Riesgo detectado', '🦺 Recordatorio de EPIs', '🎓 Formación', '🌧️ Alerta meteorológica'];
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const DIBUJOS = {
    llave: '<path d="M15 3a6 6 0 0 0-5.500 8.500L3 18l3 3 6.500-6.500A6 6 0 0 0 21 9l-4 4-4-1-1-4 4-4z"/>',
    campana: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
    video: '<path d="M3 6h13v12H3zM16 10l5-3v10l-5-3"/>',
    libro: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14"/>',
    juego: '<path d="M7 8h10a5 5 0 0 1 0 10c-2 0-3-2-5-2s-3 2-5 2A5 5 0 0 1 7 8zM8 11v4M6 13h4M15.500 12h.1M17.500 14h.1"/>',
    acta: '<path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7M9 7h4"/>',
    gente: '<path d="M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6M17 14c2.500.5 4 2.500 4 6"/>'
  };
  // dibujo, color, nombre, página (o acción)
  const ACCESOS = [
    ['llave', '#b45309', 'Averías', 'gestion-mantenimiento.html'],
    ['campana', '#d18b00', 'Enviar aviso', 'aviso'],
    ['video', '#0f766e', 'Añadir vídeo', 'videos'],
    ['libro', '#c2483a', 'Biblioteca', '!Subir documentos desde aquí llegará en el siguiente paso.'],
    ['juego', '#2e7d32', 'Juegos', '!La gestión de los juegos llegará más adelante.'],
    ['acta', '#15508f', 'Reunión', 'registro-reunion.html'],
    ['gente', '#5b3a99', 'Acción formativa', 'accion-formativa.html'],
    ['gente', '#55657d', 'Usuarios', 'usuarios']
  ];

  const estilo = document.createElement('style');
  estilo.textContent = `
#panel-prl{position:fixed;top:0;right:0;bottom:0;left:0;z-index:9500;display:flex;align-items:center;justify-content:center;padding:8px;background:rgba(8,31,63,.72);font-family:Inter,system-ui,"Segoe UI",Roboto,Arial,sans-serif;color:#0c2d57;text-align:left}
#panel-prl[hidden]{display:none}
#panel-prl *{box-sizing:border-box;margin:0;padding:0}
#panel-prl a{color:inherit;text-decoration:none}
#panel-prl .v{position:relative;display:flex;flex-direction:column;width:100%;max-width:520px;height:100%;overflow:hidden;border-radius:22px;background:#f6f8fb;box-shadow:0 24px 60px rgba(0,0,0,.45)}
#panel-prl .h{display:flex;flex:none;align-items:center;justify-content:space-between;gap:12px;padding:13px 16px;border-bottom:3px solid #b8202a;background:linear-gradient(135deg,#081f3f,#15508f);color:#fff}
#panel-prl .h b{display:block;font-size:20px;font-weight:900;line-height:1.15}#panel-prl .h small{display:block;font-size:13px;color:#c4d8f3}
#panel-prl .h .tit{flex:1}#panel-prl [hidden]{display:none!important}
#panel-prl .k button{display:flex;align-items:center;gap:10px;padding:8px 12px;border:0;border-left:5px solid;border-radius:14px;background:#fff;box-shadow:0 3px 10px rgba(12,45,87,.09);color:#0c2d57;font:inherit;text-align:left;cursor:pointer}
#panel-prl button{width:auto;margin:0;transition:none}
#panel-prl form{padding:14px}#panel-prl label{display:block;margin-bottom:11px;font-size:12.5px;font-weight:800}
#panel-prl input{display:block;width:100%;height:46px;margin-top:5px;padding:0 13px;border:1px solid #cfdbec;border-radius:12px;background:#fff;color:#0c2d57;font:400 16px system-ui,Arial,sans-serif}
#panel-prl .btn{display:block;width:100%;padding:13px;border:0;border-radius:30px;background:#0c2d57;color:#fff;font:800 15px system-ui,"Segoe UI",Arial,sans-serif;cursor:pointer}#panel-prl .btn:disabled{opacity:.6}
#panel-prl textarea{display:block;width:100%;margin-top:5px;padding:11px 13px;border:1px solid #cfdbec;border-radius:12px;background:#fff;color:#0c2d57;font:400 16px/1.4 system-ui,Arial,sans-serif;resize:vertical}
#panel-prl .chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 11px}
#panel-prl .chips button{padding:8px 13px;border:1px solid #c6d6ec;border-radius:20px;background:#fff;color:#0c2d57;font:800 12.500px system-ui,"Segoe UI",Arial,sans-serif;cursor:pointer}
#panel-prl .chips button[aria-pressed="true"]{border-color:#0c2d57;background:#0c2d57;color:#fff}
#panel-prl .chips.mini button{padding:6px 10px;font-weight:600;font-size:12px}
#panel-prl .t button{border:0;padding:0;background:none;color:#15508f;font:900 12px system-ui,Arial,sans-serif;white-space:nowrap;cursor:pointer}
#panel-prl .m[data-vista="aviso"]{overflow-y:auto}#panel-prl .m[data-vista="aviso"] .pub{flex:none;min-height:auto;overflow:visible}
#panel-prl [data-lista="enviados"] p{overflow:visible;white-space:normal}
#panel-prl .error{margin:0 0 10px;color:#b8202a;font-size:13px;font-weight:700}#panel-prl .error:empty{display:none}
#panel-prl .pub{flex:1;min-height:0;overflow-y:auto}
#panel-prl .r img{flex:none;width:72px;height:45px;border-radius:8px;object-fit:cover;background:#dcebfb}
#panel-prl .r button{flex:none;width:auto;padding:7px 4px;border:0;background:none;color:#b8202a;font:800 12.500px system-ui,Arial,sans-serif;cursor:pointer}
#panel-prl .x{flex:none;width:38px;height:38px;border:0;border-radius:50%;background:rgba(255,255,255,.18);color:#fff;font-size:17px;cursor:pointer}
#panel-prl .m{display:flex;flex:1;flex-direction:column;gap:9px;min-height:0;padding:10px}
#panel-prl .k{display:grid;flex:none;grid-template-columns:1fr 1fr;gap:8px}
#panel-prl .k a{display:flex;align-items:center;gap:10px;padding:8px 12px;border-left:5px solid;border-radius:14px;background:#fff;box-shadow:0 3px 10px rgba(12,45,87,.09)}
#panel-prl .k b{font-size:28px;font-weight:900;line-height:1.15}#panel-prl .k span{font-size:12px;line-height:1.25;color:#667085}
#panel-prl .l{display:flex;flex:1;flex-direction:column;gap:9px;min-height:0;overflow-y:auto}
#panel-prl .c{flex:none;border-radius:16px;background:#fff;box-shadow:0 3px 12px rgba(12,45,87,.09)}
#panel-prl .t{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 13px 3px;font-size:14.5px;font-weight:900}
#panel-prl .t a{font-size:12px;color:#15508f;white-space:nowrap}
#panel-prl .r{display:flex;align-items:center;gap:10px;padding:7px 13px;border-bottom:1px solid #e6edf6;font-size:13px;line-height:1.3}
#panel-prl .r:last-child{border:0}#panel-prl .r div{flex:1;min-width:0}
#panel-prl .r p{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}#panel-prl .r small{display:block;font-size:11.5px;color:#667085}
#panel-prl .r em{flex:none;padding:3px 9px;border-radius:20px;background:#b8202a;color:#fff;font-size:11px;font-style:normal;font-weight:800}
#panel-prl .nada{padding:8px 13px 12px;font-size:13px;color:#667085}
#panel-prl .a{display:grid;flex:none;grid-template-columns:repeat(4,1fr);gap:7px}
#panel-prl .a>*{display:flex;flex-direction:column;align-items:center;gap:5px;min-width:0;padding:8px 2px;border:0;border-radius:14px;background:#fff;box-shadow:0 3px 10px rgba(12,45,87,.09);color:#0c2d57;font:800 10.500px/1.2 system-ui,"Segoe UI",Arial,sans-serif;text-align:center;cursor:pointer}
#panel-prl .a span{display:flex;align-items:center;min-height:26px}
#panel-prl .a i{display:flex;flex:none;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%}
#panel-prl .a svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#panel-prl .aviso{position:absolute;left:14px;right:14px;top:72px;pointer-events:none;padding:13px 16px;border-radius:14px;background:#0c2d57;color:#fff;font-size:13.5px;font-weight:700;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.35)}
#panel-prl .aviso:empty{display:none}
@media (max-height:700px){#panel-prl .h{padding:9px 14px}#panel-prl .m{gap:7px;padding:8px}#panel-prl .k a,#panel-prl .k button{padding:5px 10px}#panel-prl .k b{font-size:23px}#panel-prl .l{gap:7px}#panel-prl .t{padding-top:7px}#panel-prl .r{padding:5px 13px}#panel-prl .a>*{gap:3px;padding:5px 2px}#panel-prl .a i{width:32px;height:32px}#panel-prl .a svg{width:17px;height:17px}#panel-prl .a span{min-height:25px}}
@media (min-width:1000px){
#panel-prl{padding:16px}
#panel-prl .v{max-width:1100px;max-height:680px;border-radius:24px}
#panel-prl .h{padding:16px 28px}#panel-prl .h b{font-size:23px}
#panel-prl .m{gap:16px;padding:20px 26px}
#panel-prl .k{grid-template-columns:repeat(4,1fr);gap:16px}#panel-prl .k a,#panel-prl .k button{gap:14px;padding:10px 18px;border-left-width:6px}#panel-prl .k b{font-size:36px}#panel-prl .k span{font-size:13px}
#panel-prl .l{display:grid;grid-template-columns:1.4fr 1fr;grid-template-rows:100%;gap:16px;overflow:hidden}
#panel-prl .c{min-height:0;overflow-y:auto}
#panel-prl .t{padding:13px 16px 5px;font-size:16px}#panel-prl .r{padding:9px 16px;font-size:14px}#panel-prl .r small{font-size:12.500px}
#panel-prl .a{grid-template-columns:repeat(8,1fr);gap:12px}#panel-prl .a>*{font-size:12px;padding:11px 4px}#panel-prl .a i{width:42px;height:42px}
#panel-prl .a>*:hover,#panel-prl .k>*:hover{background:#eef5fd}
#panel-prl .m.dos{display:grid;grid-template-columns:1fr 1.3fr;grid-template-rows:100%;overflow:hidden}
#panel-prl .dos form{align-self:start;max-height:100%;overflow-y:auto;padding:20px}
#panel-prl .m[data-vista="aviso"] .pub{min-height:0;overflow-y:auto}
}`;
  document.head.appendChild(estilo);

  const panel = document.createElement('div');
  panel.id = 'panel-prl';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-label', 'Panel de Prevención');
  panel.innerHTML = '<div class="v"><div class="h"><button type="button" class="x atras" data-va="inicio" aria-label="Volver al panel" hidden>‹</button><div class="tit"><b>Hola, Prevención</b><small>Esto es lo que hay hoy</small></div><button type="button" class="x" aria-label="Cerrar">✕</button></div>' +
    '<div class="m" data-vista="inicio"><div class="k">' +
    [['pend', '#b45309', 'Averías pendientes', 'gestion-mantenimiento.html'], ['urg', '#b8202a', 'Urgentes', 'gestion-mantenimiento.html'],
      ['mes', '#d18b00', 'Avisos este mes', 'aviso'], ['vid', '#0f766e', 'Vídeos publicados', 'videos']]
      .map(([id, color, texto, va]) => {
      const dentro = '<b data-n="' + id + '" style="color:' + color + '">…</b><span>' + texto + '</span>', estilo = ' style="border-left-color:' + color + '"';
      return /\.html/.test(va) ? '<a href="' + va + '"' + estilo + '>' + dentro + '</a>' : '<button type="button" data-va="' + va + '"' + estilo + '>' + dentro + '</button>';
    }).join('') +
    '</div><div class="l"><div class="c"><div class="t">Averías por atender<a href="gestion-mantenimiento.html">Ver todas ›</a></div><div data-lista="averias"><p class="nada">Cargando…</p></div></div>' +
    '<div class="c"><div class="t">Últimos avisos<button type="button" data-va="aviso">Ver todos ›</button></div><div data-lista="avisos"><p class="nada">Cargando…</p></div></div></div>' +
    '<div class="a">' + ACCESOS.map(([d, color, nombre, va]) => {
      const dentro = '<i style="background:' + color + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + DIBUJOS[d] + '</svg></i><span>' + nombre + '</span>';
      return /\.html/.test(va) ? '<a href="' + va + '">' + dentro + '</a>' : '<button type="button" data-va="' + esc(va) + '">' + dentro + '</button>';
    }).join('') + '</div></div>' +
    '<div class="m dos" data-vista="aviso" hidden><form class="c" data-form="aviso" novalidate><label>Enviar a</label><div class="chips" data-grupo="centro">' +
    [['', 'Todos']].concat(Object.entries(CENTROS)).map(([v, n], i) => '<button type="button" data-centro="' + v + '" aria-pressed="' + !i + '">' + n + '</button>').join('') +
    '</div><label>Título</label><div class="chips mini">' + TITULOS.map(t => '<button type="button" data-titulo="' + t + '">' + t + '</button>').join('') +
    '</div><input name="titulo" maxlength="80" placeholder="Elige uno o escríbelo" aria-label="Título"><label>Mensaje<textarea name="mensaje" rows="4" maxlength="300" placeholder="Escribe el aviso…"></textarea></label>' +
    '<p class="error" role="alert"></p><button class="btn">Enviar aviso</button></form>' +
    '<div class="c pub"><div class="t">Enviados</div><div data-lista="enviados"><p class="nada">Cargando…</p></div></div></div>' +
    '<div class="m dos" data-vista="videos" hidden><form class="c" data-form="video" novalidate><label>Enlace de YouTube<input name="enlace" type="url" placeholder="Pega aquí el enlace"></label>' +
    '<label>Título<input name="titulo" maxlength="80" placeholder="Ej.: Manipulación de cargas"></label><p class="error" role="alert"></p><button class="btn">Publicar vídeo</button></form>' +
    '<div class="c pub"><div class="t">Publicados</div><div data-lista="videos"><p class="nada">Cargando…</p></div></div></div>' +
    '<p class="aviso" aria-live="polite"></p></div>';
  document.body.appendChild(panel);

  const q = s => panel.querySelector(s);
  const numero = (id, n) => { q('[data-n="' + id + '"]').textContent = n; };
  const fila = (titulo, sub, urgente) => '<div class="r"><div><p>' + esc(titulo) + '</p><small>' + esc(sub) + '</small></div>' + (urgente ? '<em>Urgente</em>' : '') + '</div>';
  const nada = (cual, texto) => { q('[data-lista="' + cual + '"]').innerHTML = '<p class="nada">' + texto + '</p>'; };

  // En el móvil se enseñan solo las filas que caben sin desplazar
  let averias = [], avisos = [];
  function hace(t) {
    if (!t) return '';
    const dia = x => new Date(x).setHours(0, 0, 0, 0);
    const n = Math.round((dia(Date.now()) - dia(t)) / 86400000);
    return n <= 0 ? 'hoy' : n === 1 ? 'ayer' : n < 7 ? 'hace ' + n + ' días' : new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  }
  function pintar() {
    const ancho = matchMedia('(min-width: 1000px)').matches;
    let a = Math.min(averias.length, ancho ? 6 : 3), b = Math.min(avisos.length, ancho ? 5 : 2);
    const poner = () => {
      if (averias.length) q('[data-lista="averias"]').innerHTML = averias.slice(0, a).map(x => fila(x.que, x.centro + ' · ' + hace(x.t), x.urgente)).join('');
      if (avisos.length) q('[data-lista="avisos"]').innerHTML = avisos.slice(0, b).map(x => fila(x.titulo, (x.centro ? CENTROS[x.centro] || x.centro : 'Todos') + ' · ' + hace(x.f))).join('');
    };
    poner();
    const lista = q('.l');
    while (!ancho && lista.scrollHeight > lista.clientHeight + 1 && (a > 1 || b > 1)) {
      if (a > b) a--; else if (b > 1) b--; else a--;
      poner();
    }
  }

  function momento(alta, enviado) {
    if (alta) return new Date(alta).getTime();
    const m = String(enviado).match(/(\d+)\/(\d+)\/(\d+)\D+(\d+):(\d+)/);
    return m ? new Date(m[3], m[2] - 1, m[1], m[4], m[5]).getTime() : 0;
  }
  async function cargarAverias() {
    const r = await enviar(GM, { codigo: clave('gm_codigo'), tipo: 'gm_lista' });
    const abiertas = r.avisos.filter(a => a.estado !== 'Resuelta').map(a => {
      const corte = String(a.fallo).indexOf(': ');
      return { que: corte > 0 ? a.fallo.slice(corte + 2) : a.fallo, centro: a.centro, urgente: a.urgencia === 'Urgente', t: momento(a.alta, a.enviado) };
    }).sort((x, y) => (y.urgente - x.urgente) || y.t - x.t);
    averias = abiertas;
    numero('pend', abiertas.length);
    numero('urg', abiertas.filter(a => a.urgente).length);
    if (!abiertas.length) nada('averias', 'No hay averías pendientes 👍');
  }
  async function cargarAvisos() {
    const r = await enviar(AVISOS + '/panel', { codigo: clave('avisos_codigo') });
    avisos = r.avisos.slice().sort((x, y) => new Date(y.f) - new Date(x.f));
    const hoy = new Date();
    numero('mes', avisos.filter(a => { const f = new Date(a.f); return f.getMonth() === hoy.getMonth() && f.getFullYear() === hoy.getFullYear(); }).length);
    if (!avisos.length) nada('avisos', 'Todavía no hay avisos.');
    pintarEnviados();
  }

  // Avisos: se envían, se ven y se borran desde aquí
  function pintarEnviados() {
    if (!avisos.length) return nada('enviados', 'Todavía no hay avisos.');
    const caja = q('[data-lista="enviados"]');
    caja.textContent = '';
    avisos.forEach(a => {
      const linea = document.createElement('div');
      linea.className = 'r';
      linea.innerHTML = '<div><small>' + esc(new Date(a.f).toLocaleString('es-ES', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }) + ' · ' +
        (a.centro ? CENTROS[a.centro] || a.centro : 'Todos') + (a.enviados == null ? '' : ' · ' + a.enviados + ' móviles')) + '</small><p><strong>' + esc(a.titulo) + '</strong></p><p>' + esc(a.mensaje) +
        '</p></div><button type="button">✕ Borrar</button>';
      const boton = linea.querySelector('button');
      boton.onclick = async () => {
        if (!confirm('¿Borrar este aviso del historial? La notificación ya enviada no se puede retirar.')) return;
        boton.disabled = true;
        try { await enviar(AVISOS + '/borrar', { codigo: clave('avisos_codigo'), id: a.id }); await cargarAvisos(); pintar(); }
        catch (x) { decir(x.message); boton.disabled = false; }
      };
      caja.appendChild(linea);
    });
  }

  let hoja = '', fallo = '', reloj = 0;
  function decir(texto) {
    q('.aviso').textContent = texto;
    clearTimeout(reloj);
    reloj = setTimeout(() => { q('.aviso').textContent = ''; }, 3500);
  }
  // Vídeos de Umivale: se publican y se quitan desde aquí
  const formulario = q('[data-form="video"]'), publicar = formulario.querySelector('.btn');
  function pintarVideos(lista) {
    numero('vid', lista.length);
    try { localStorage.setItem('aula_videos', JSON.stringify(lista)); } catch (e) {}
    const caja = q('[data-lista="videos"]');
    if (!lista.length) return nada('videos', 'Todavía no hay vídeos.');
    caja.textContent = '';
    // El último que se sube, el primero
    lista.slice().reverse().forEach(v => {
      if (!/^[\w-]{11}$/.test(v.id)) return;
      const linea = document.createElement('div');
      linea.className = 'r';
      linea.innerHTML = '<img alt="" src="https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg"><div><p>' + esc(v.titulo) + '</p></div><button type="button">✕ Quitar</button>';
      const boton = linea.querySelector('button');
      boton.onclick = async () => {
        if (!confirm('¿Quitar "' + v.titulo + '" del Aula?')) return;
        boton.disabled = true; boton.textContent = 'Quitando…';
        try { pintarVideos((await enviar(USUARIOS, { accion: 'videoBorrar', token: token(), id: v.id })).videos); }
        catch (x) { decir(x.message); boton.disabled = false; boton.textContent = '✕ Quitar'; }
      };
      caja.appendChild(linea);
    });
  }
  const cargarVideos = () => enviar(USUARIOS, { accion: 'videos' }).then(r => pintarVideos(r.videos))
    .catch(() => { numero('vid', '–'); nada('videos', 'No se han podido cargar.'); });
  formulario.onsubmit = async e => {
    e.preventDefault();
    const datos = Object.fromEntries(new FormData(formulario)), error = formulario.querySelector('.error');
    if (publicar.disabled) return;
    error.textContent = '';
    publicar.disabled = true; publicar.textContent = 'Publicando…';
    try {
      pintarVideos((await enviar(USUARIOS, { accion: 'videoNuevo', token: token(), enlace: datos.enlace, titulo: datos.titulo })).videos);
      formulario.reset();
      decir('✅ Vídeo publicado en el Aula');
    } catch (x) { error.textContent = x.message; }
    publicar.disabled = false; publicar.textContent = 'Publicar vídeo';
  };

  const nuevo = q('[data-form="aviso"]'), mandar = nuevo.querySelector('.btn');
  nuevo.addEventListener('click', e => {
    const c = e.target.closest('[data-centro]'), t = e.target.closest('[data-titulo]');
    if (c) nuevo.querySelectorAll('[data-centro]').forEach(b => b.setAttribute('aria-pressed', b === c));
    if (t) nuevo.elements.titulo.value = t.dataset.titulo;
  });
  nuevo.addEventListener('input', () => { nuevo.querySelector('.error').textContent = ''; });
  nuevo.onsubmit = async e => {
    e.preventDefault();
    const error = nuevo.querySelector('.error'), centro = nuevo.querySelector('[data-centro][aria-pressed="true"]').dataset.centro;
    const datos = { codigo: clave('avisos_codigo'), centro, titulo: nuevo.elements.titulo.value.trim(), mensaje: nuevo.elements.mensaje.value.trim() };
    if (mandar.disabled) return;
    error.textContent = '';
    if (!datos.titulo || !datos.mensaje) { error.textContent = 'Rellena el título y el mensaje.'; return; }
    if (!confirm('¿Enviar este aviso a ' + (centro ? CENTROS[centro] : 'TODOS los centros') + '?')) return;
    mandar.disabled = true; mandar.textContent = 'Enviando…';
    let enviados = 0, fallidos = 0;
    try {
      // Se envía por tandas hasta llegar a todos
      do {
        const r = await enviar(AVISOS + '/enviar', datos);
        enviados += r.enviados;
        fallidos += r.fallidos;
        datos.cursor = r.cursor;
        datos.id = r.id;
        datos.previos = enviados;
      } while (datos.cursor);
      decir('✅ Enviado a ' + enviados + (enviados === 1 ? ' móvil' : ' móviles') + (fallidos ? ' (' + fallidos + ' han fallado)' : ''));
      nuevo.elements.titulo.value = nuevo.elements.mensaje.value = '';
      cargarAvisos().then(pintar).catch(() => {});
    } catch (x) { error.textContent = 'No se ha podido enviar: ' + x.message + (enviados ? '. Ya había llegado a ' + enviados + '.' : ''); }
    mandar.disabled = false; mandar.textContent = 'Enviar aviso';
  };

  const TEXTOS = { inicio: ['Hola, Prevención', 'Esto es lo que hay hoy'], videos: ['Vídeos Umivale', 'Publicar en el Aula'], aviso: ['Enviar aviso', 'Notificaciones al móvil'] };
  function ver(cual) {
    panel.querySelectorAll('[data-vista]').forEach(v => { v.hidden = v.dataset.vista !== cual; });
    q('.atras').hidden = cual === 'inicio';
    q('.tit b').textContent = TEXTOS[cual][0];
    q('.tit small').textContent = TEXTOS[cual][1];
    panel.querySelectorAll('.error').forEach(x => { x.textContent = ''; });
    if (cual === 'inicio') pintar();
  }

  function cargar() {
    cargarAverias().catch(() => { numero('pend', '–'); numero('urg', '–'); nada('averias', 'No se han podido cargar.'); }).then(pintar);
    cargarAvisos().catch(() => { numero('mes', '–'); nada('avisos', 'No se han podido cargar.'); nada('enviados', 'No se han podido cargar.'); }).then(pintar);
    cargarVideos();
    // El enlace de la hoja solo se lo da el script a Prevención; no está escrito en la página
    if (!hoja) enviar(USUARIOS, { accion: 'enlaceHoja', token: token() }).then(r => { hoja = r.url; fallo = ''; }).catch(x => {
      fallo = x.message === 'Petición no válida' ? 'Falta actualizar el script de usuarios.' : 'No se ha podido abrir la hoja. Inténtalo otra vez.';
    });
  }

  function abrir() {
    if (!panel.hidden) return;
    panel.hidden = false;
    document.body.style.overflow = 'hidden';
    history.replaceState(null, '', '#panel');
    ver('inicio');
    cargar();
  }
  function cerrar() {
    try { sessionStorage.removeItem('desde_panel'); } catch (e) {}
    panel.hidden = true;
    document.body.style.overflow = '';
    history.replaceState(null, '', location.pathname + location.search);
  }
  q('.x:not(.atras)').onclick = cerrar;
  panel.addEventListener('click', e => {
    e.stopPropagation();
    if (e.target === panel) return cerrar();
    // Para que la flecha de la otra página vuelva al panel
    if (e.target.closest('a[href$=".html"]')) { try { sessionStorage.setItem('desde_panel', '1'); } catch (x) {} }
    const b = e.target.closest('[data-va]');
    if (!b) return;
    const va = b.dataset.va;
    if (TEXTOS[va]) ver(va);
    else if (va[0] === '!') decir(va.slice(1));
    else if (hoja) {
      const w = window.open(hoja, '_blank');
      if (w) w.opener = null; else location.href = hoja;
    }
    else decir(fallo || 'Un momento, se está preparando…');
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) cerrar(); });
  addEventListener('resize', () => { if (!panel.hidden && !q('[data-vista="inicio"]').hidden) pintar(); });
  addEventListener('pageshow', e => { if (e.persisted && !panel.hidden) cargar(); });

  // Se abre desde "Dept. de Prevención" (móvil) y desde "Uso interno" (ordenador)
  document.addEventListener('click', e => {
    if (!e.target.closest('#prevencion > summary, #pc [data-ver="interno"]')) return;
    e.preventDefault();
    e.stopPropagation();
    abrir();
  }, true);
  window.abrirPanel = abrir;
  if (location.hash === '#panel') abrir();
})();
