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
  // Mismas claves que usa la hoja de usuarios y la Biblioteca
  const CORTOS = { montesano: 'Montesano', ortigal: 'El Ortigal', grancanaria: 'Gran Canaria', lanzarote: 'Lanzarote' };
  const APARTADOS = { emergencias: 'Accidentes y emergencias', puesto: 'Tu puesto de trabajo', quimicos: 'Productos químicos', equipos: 'Equipos y herramientas', normas: 'Normas y procedimientos', estudios: 'Evaluaciones y estudios' };
  const ALMACEN = 'https://videos-portal.frimanchaprl.workers.dev';
  const pestanas = cual => '<div class="modos">' + [['videos', '▶️ Umivale (YouTube)'], ['forma', '🎓 Formación Frimancha']].map(([v, n]) => '<button type="button" data-va="' + v + '" aria-pressed="' + (v === cual) + '">' + n + '</button>').join('') + '</div>';
  const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  const chips = (lista, marcado) => lista.map(([v, n]) => '<button type="button" data-v="' + v + '" aria-pressed="' + (v === marcado) + '">' + n + '</button>').join('');

  const DIBUJOS = {
    llave: '<path d="M15 3a6 6 0 0 0-5.500 8.500L3 18l3 3 6.500-6.500A6 6 0 0 0 21 9l-4 4-4-1-1-4 4-4z"/>',
    campana: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
    video: '<path d="M3 6h13v12H3zM16 10l5-3v10l-5-3"/>',
    libro: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14"/>',
    chat: '<path d="M4 5h16v11h-9l-5 4v-4H4zM8 10.500h.1M12 10.500h.1M16 10.500h.1"/>',
    acta: '<path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7M9 7h4"/>',
    gente: '<path d="M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6M17 14c2.500.5 4 2.500 4 6"/>'
  };
  // dibujo, color, nombre, página (o acción)
  const ACCESOS = [
    ['llave', '#b45309', 'Averías', 'gestion-mantenimiento.html'],
    ['campana', '#d18b00', 'Enviar aviso', 'aviso'],
    ['video', '#0f766e', 'Añadir vídeo', 'videos'],
    ['libro', '#c2483a', 'Biblioteca', 'biblio'],
    ['chat', '#6d8a0d', 'Chat', 'chat'],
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
#panel-prl .m.largo{overflow-y:auto}#panel-prl .m.largo .pub{flex:none;min-height:auto;overflow:visible}
#panel-prl .v[data-tema] .h{position:relative;overflow:hidden;border-bottom-color:var(--borde);background:linear-gradient(135deg,var(--medio),var(--claro));color:#0c2d57}
#panel-prl .v[data-tema] .h small{color:#2b476d}
#panel-prl .v[data-tema] .h .x{position:relative;z-index:1;background:rgba(12,45,87,.1);color:#0c2d57}
#panel-prl .v[data-tema="aviso"]{--claro:#dcf0df;--medio:#a9d3b4;--borde:#5e9f74}
#panel-prl .v[data-tema="usuarios"]{--claro:#eceef1;--medio:#b9c0ca;--borde:#6b7484}
#panel-prl .v[data-tema="videos"]{--claro:#dcebfc;--medio:#a5c6ef;--borde:#4a7fc1}
#panel-prl .v[data-tema="biblio"]{--claro:#efbd97;--medio:#c98352;--borde:#8f4a22}
#panel-prl .v[data-tema="biblio"] .h{background:linear-gradient(135deg,#c98352,#f2c4a0 52%,#cb8453)}#panel-prl .v[data-tema="biblio"] .h small{color:#0c2d57;font-weight:600}
#panel-prl .modos{display:flex;gap:6px;margin-bottom:11px}#panel-prl .modos button{flex:1;padding:10px 6px;border:1px solid #c6d6ec;border-radius:20px;background:#fff;color:#0c2d57;font:800 12.500px system-ui,"Segoe UI",Arial,sans-serif;cursor:pointer}
#panel-prl .modos button[aria-pressed="true"]{border-color:#0c2d57;background:#0c2d57;color:#fff}
#panel-prl .zona{display:block;padding:14px;border:2px dashed #b8703f;border-radius:14px;background:#fbeadd;text-align:center;font-size:13.500px;cursor:pointer;overflow-wrap:anywhere}
#panel-prl .zona input{position:absolute;width:1px;height:1px;opacity:0}
#panel-prl .zona:focus-within{outline:3px solid #8f4a22}
#panel-prl .zona small{display:block;font-weight:400;color:#667085}
#panel-prl select{display:block;width:100%;height:46px;margin-top:5px;padding:0 10px;border:1px solid #cfdbec;border-radius:12px;background:#fff;color:#0c2d57;font:400 16px system-ui,Arial,sans-serif}
#panel-prl .busca{padding:6px 13px 4px}#panel-prl .busca input{height:40px;margin:0}
#panel-prl .r button.editar{color:#15508f}
#panel-prl .r img.doc{width:46px;height:62px;border:1px solid #e1e9f4;object-fit:cover;background:#fff}
#panel-prl .caja{padding:4px 13px 12px}#panel-prl .caja .nota{margin-bottom:8px;font-size:12px;color:#667085}
#panel-prl .preg{margin-bottom:10px;padding:10px;border:1px solid #cfdbec;border-radius:12px;background:#f6f9fd}
#panel-prl .preg header{display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:900}
#panel-prl .preg header button{padding:2px 6px;border:0;background:none;color:#b8202a;font-weight:800;cursor:pointer}
#panel-prl .preg input[type="text"]{height:40px}
#panel-prl .opc{display:flex;align-items:center;gap:8px;margin-top:5px}#panel-prl .opc input[type="text"]{margin:0}
#panel-prl .opc input[type="radio"]{flex:none;width:22px;height:22px;margin:0;padding:0}
#panel-prl .mas{display:block;width:100%;margin-bottom:10px;padding:10px;border:2px dashed #4a7fc1;border-radius:12px;background:none;color:#0c2d57;font:800 13.500px system-ui,Arial,sans-serif;cursor:pointer}
#panel-prl .hecho{margin-top:10px;padding:11px;border-radius:12px;background:#dcebfc;font-size:13px;overflow-wrap:anywhere}
#panel-prl .hecho button{display:block;margin-top:6px;border:0;background:none;color:#15508f;font-weight:900;cursor:pointer}
#panel-prl .v[data-tema="videos"] .zona{border-color:#4a7fc1;background:#eef5fd}
#panel-prl .v[data-tema="videos"] .zona:focus-within{outline-color:#4a7fc1}
#panel-prl .cancelar{display:block;width:100%;margin-top:8px;border:0;background:none;color:#15508f;font:800 13px system-ui,Arial,sans-serif;cursor:pointer}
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
#panel-prl .a>*{position:relative;display:flex;flex-direction:column;align-items:center;gap:5px;min-width:0;padding:8px 2px;border:0;border-radius:14px;background:#fff;box-shadow:0 3px 10px rgba(12,45,87,.09);color:#0c2d57;font:800 10.500px/1.2 system-ui,"Segoe UI",Arial,sans-serif;text-align:center;cursor:pointer}
#panel-prl .a span{display:flex;align-items:center;min-height:26px}
#panel-prl .a i{display:flex;flex:none;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%}
#panel-prl .a svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#panel-prl .globo{position:absolute;top:3px;right:50%;margin-right:-34px;min-width:19px;height:19px;padding:0 5px;border-radius:10px;background:#b8202a;color:#fff;font:900 11px/19px system-ui,Arial,sans-serif;font-style:normal;text-align:center}
#panel-prl .globo:empty{display:none}
#panel-prl .v[data-tema="chat"]{--claro:#eef8c9;--medio:#c3e25c;--borde:#7a9a10}
#panel-prl [data-vista="chat"] form{padding:14px}
#panel-prl .chat-dada{margin-bottom:11px;padding:10px 12px;border-left:4px solid #b8202a;border-radius:10px;background:#fbeeee;font-size:13px;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere}
#panel-prl .chat-dada b{display:block;font-size:12px}
#panel-prl .chat-item{padding:10px 13px;border-bottom:1px solid #e6edf6;font-size:13px;line-height:1.4;overflow-wrap:anywhere}
#panel-prl .chat-item p{font-weight:600}#panel-prl [data-vista="chat"] .t,#panel-prl [data-vista="chat"] .modos button,#panel-prl [data-vista="chat"] .chat-item button{font-weight:600}#panel-prl .chat-item small{display:block;color:#667085;font-size:11.5px}
#panel-prl .chat-item span{display:block;margin-top:4px;color:#33445f;white-space:pre-wrap}
#panel-prl .chat-item span.mala,#panel-prl .chat-item span.buena{margin-top:7px;padding:7px 10px;border-left:4px solid #b8202a;border-radius:9px;background:#fbeeee}#panel-prl .chat-item span.buena{border-color:#2e7d32;background:#eaf5ea}#panel-prl .chat-item span b{display:block;font-size:11.5px;font-weight:600}
#panel-prl .chat-item div{display:flex;gap:8px;margin-top:8px}
#panel-prl .chat-item button{flex:1;padding:9px 6px;border:1px solid #c6d6ec;border-radius:20px;background:#fff;color:#0c2d57;font:800 12.500px system-ui,"Segoe UI",Arial,sans-serif;cursor:pointer}
#panel-prl .chat-item button.si{border-color:#0c2d57;background:#0c2d57;color:#fff}
#panel-prl .chat-item button.no{flex:none;padding:9px 14px;color:#b8202a}
#panel-prl [data-vista="chat"] .t{padding-bottom:6px}
#panel-prl .aviso{position:absolute;left:14px;right:14px;top:72px;pointer-events:none;padding:13px 16px;border-radius:14px;background:#0c2d57;color:#fff;font-size:13.5px;font-weight:700;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.35)}
#panel-prl .aviso:empty{display:none}
@media (max-height:700px){#panel-prl .h{padding:9px 14px}#panel-prl .m{gap:7px;padding:8px}#panel-prl .k a,#panel-prl .k button{padding:5px 10px}#panel-prl .k b{font-size:23px}#panel-prl .l{gap:7px}#panel-prl .t{padding-top:7px}#panel-prl .r{padding:5px 13px}#panel-prl .a>*{gap:3px;padding:5px 2px}#panel-prl .a i{width:32px;height:32px}#panel-prl .a svg{width:17px;height:17px}#panel-prl .a span{min-height:25px}}
@media (max-width:999px){
#panel-prl [data-vista="chat"][data-cara="lista"] form,#panel-prl [data-vista="chat"][data-cara="historico"] form,#panel-prl [data-vista="chat"][data-cara="escribir"] .pub,#panel-prl [data-vista="chat"][data-cara="lista"] .hist,#panel-prl [data-vista="chat"][data-cara="historico"] .pend{display:none}
}
@media (min-width:1000px){
#panel-prl [data-vista="chat"] .modos{display:none}
#panel-prl [data-vista="chat"]>.pub{order:2}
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
#panel-prl .m.largo{overflow:hidden}#panel-prl .m.largo .pub{min-height:0;overflow-y:auto}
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
    '<div class="m dos largo" data-vista="aviso" hidden><form class="c" data-form="aviso" novalidate><label>Enviar a</label><div class="chips" data-grupo="centro">' +
    [['', 'Todos']].concat(Object.entries(CENTROS)).map(([v, n], i) => '<button type="button" data-centro="' + v + '" aria-pressed="' + !i + '">' + n + '</button>').join('') +
    '</div><label>Título</label><div class="chips mini">' + TITULOS.map(t => '<button type="button" data-titulo="' + t + '">' + t + '</button>').join('') +
    '</div><input name="titulo" maxlength="80" placeholder="Elige uno o escríbelo" aria-label="Título"><label>Mensaje<textarea name="mensaje" rows="4" maxlength="300" placeholder="Escribe el aviso…"></textarea></label>' +
    '<p class="error" role="alert"></p><button class="btn">Enviar aviso</button></form>' +
    '<div class="c pub"><div class="t">Enviados</div><div data-lista="enviados"><p class="nada">Cargando…</p></div></div></div>' +
    '<div class="m dos" data-vista="videos" hidden><form class="c" data-form="video" novalidate>' + pestanas('videos') + '<label>Enlace de YouTube<input name="enlace" type="url" placeholder="Pega aquí el enlace"></label>' +
    '<label>Título<input name="titulo" maxlength="80" placeholder="Ej.: Manipulación de cargas"></label><p class="error" role="alert"></p><button class="btn">Publicar vídeo</button></form>' +
    '<div class="c pub"><div class="t">Publicados</div><div data-lista="videos"><p class="nada">Cargando…</p></div></div></div>' +
    '<div class="m dos largo" data-vista="usuarios" hidden><form class="c" data-form="usuario" novalidate><label>Correo<input name="email" type="email" autocomplete="off" placeholder="correo@frimanchacanarias.es"></label>' +
    '<label>Contraseña<input name="clave" maxlength="15" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="De 8 a 15 caracteres"></label>' +
    '<label>Tipo</label><div class="chips" data-uno="tipo">' + chips(['Trabajador', 'Mantenimiento', 'Prevención'].map(t => [t, t]), 'Trabajador') + '</div>' +
    '<label>Centros (puedes marcar varios)</label><div class="chips" data-varios="centros">' + chips([['todos', 'Todos']].concat(Object.entries(CORTOS)), '') + '</div>' +
    '<label>Avisos que recibe</label><div class="chips" data-uno="avisos">' + chips([['centro', 'Los de su centro'], ['todos', 'Todos']], 'centro') + '</div>' +
    '<p class="error" role="alert"></p><button class="btn">Guardar usuario</button><button type="button" class="cancelar" hidden>Cancelar cambios</button></form>' +
    '<div class="c pub"><div class="t"><span data-total>Usuarios</span></div><div class="busca"><input data-buscar type="search" placeholder="🔍 Buscar por correo" aria-label="Buscar por correo"></div><div data-lista="usuarios"><p class="nada">Cargando…</p></div></div></div>' +
    '<div class="m dos largo" data-vista="biblio" hidden><form class="c" data-form="doc" novalidate><div class="modos"><button type="button" data-modo="pdf" aria-pressed="true">📄 Subir PDF</button><button type="button" data-modo="enlace" aria-pressed="false">🔗 Pegar enlace</button></div>' +
    '<label class="zona" data-solo="pdf"><input type="file" name="pdf" accept="application/pdf,.pdf"><b>⬆️ Elegir archivo PDF</b><small>La portada se crea sola</small></label>' +
    '<label data-solo="enlace" hidden>Enlace<input name="enlace" type="url" placeholder="https://…"></label>' +
    '<label>Título<input name="titulo" maxlength="80" placeholder="Ej.: Plan de emergencia"></label>' +
    '<label>Centros</label><div class="chips" data-varios="centros">' + chips([['todos', 'Todos']].concat(Object.entries(CORTOS)), 'todos') + '</div>' +
    '<label>Apartado<select name="apartado"><option value="">Elige apartado</option>' + Object.entries(APARTADOS).map(([v, n]) => '<option value="' + v + '">' + n + '</option>').join('') + '</select></label>' +
    '<p class="error" role="alert"></p><button class="btn">Publicar</button></form>' +
    '<div class="c pub"><div class="t">Publicados por ti</div><div data-lista="docs"><p class="nada">Cargando…</p></div></div></div>' +
    '<div class="m dos largo" data-vista="forma" hidden><form class="c" data-form="forma" novalidate>' + pestanas('forma') +
    '<label class="zona"><input type="file" name="video" accept="video/mp4,video/webm,.mp4,.webm"><b>⬆️ Elegir vídeo</b><small>MP4 · la portada sale del propio vídeo</small></label>' +
    '<label>Título<input name="titulo" maxlength="80" placeholder="Ej.: Pantallas de visualización"></label>' +
    '<label>Centros</label><div class="chips" data-varios="centros">' + chips([['todos', 'Todos']].concat(Object.entries(CORTOS)), 'todos') + '</div>' +
    '<label>Aprobado con</label><div class="chips" data-uno="aprobado">' + chips([['60', '60 %'], ['70', '70 %'], ['80', '80 %'], ['100', '100 %']], '70') + '</div></form>' +
    '<div class="c pub"><div class="t">Preguntas del test</div><div class="caja"><p class="nota">Marca con el círculo la respuesta correcta.</p><div data-preguntas></div>' +
    '<button type="button" class="mas">＋ Añadir pregunta</button><p class="error" role="alert"></p><button type="button" class="btn crear">Crear formación y enlace</button><div class="hecho" hidden></div></div>' +
    '<div class="t">Formaciones creadas</div><div data-lista="formaciones"><p class="nada">Cargando…</p></div></div></div>' +
    '<div class="m dos largo" data-vista="chat" data-cara="lista" hidden><div class="modos"><button type="button" data-cara="historico" aria-pressed="false">Histórico</button><button type="button" data-cara="lista" aria-pressed="true">Por revisar</button><button type="button" data-cara="escribir" aria-pressed="false">Escribir pregunta</button></div>' +
    '<form class="c" data-form="chat" novalidate><div class="chat-dada" hidden></div><label>Pregunta<textarea name="pregunta" rows="2" maxlength="300" placeholder="Como la preguntaría un trabajador"></textarea></label>' +
    '<label>Respuesta correcta<textarea name="respuesta" rows="6" maxlength="1500" placeholder="Lo que debe contestar el chat"></textarea></label>' +
    '<label>Centros</label><div class="chips" data-varios="centros">' + chips([['todos', 'Todos']].concat(Object.entries(CORTOS).map(([v, n]) => [v.toUpperCase(), n])), 'todos') + '</div>' +
    '<p class="error" role="alert"></p><button class="btn">Guardar en el chat</button><button type="button" class="cancelar" hidden>Cancelar</button></form>' +
    '<div class="c pub"><div class="t pend"><span data-total-chat>Por revisar</span></div><div class="pend" data-lista="pendientes"><p class="nada">Cargando…</p></div><div class="t hist">Histórico</div><div class="hist" data-lista="aprendidas"><p class="nada">Cargando…</p></div></div></div>' +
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

  let reloj = 0;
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

  // Chips: en unos se elige uno y en otros varios ("Todos" quita los demás)
  panel.querySelectorAll('[data-uno],[data-varios]').forEach(grupo => grupo.addEventListener('click', e => {
    const b = e.target.closest('[data-v]');
    if (!b) return;
    if (grupo.dataset.uno) return marcar(grupo, [b.dataset.v]);
    let v = marcados(grupo);
    v = v.includes(b.dataset.v) ? v.filter(x => x !== b.dataset.v) : b.dataset.v === 'todos' ? ['todos'] : v.filter(x => x !== 'todos').concat(b.dataset.v);
    marcar(grupo, v);
  }));
  const marcados = grupo => [...grupo.querySelectorAll('[aria-pressed="true"]')].map(b => b.dataset.v);
  const marcar = (grupo, v) => grupo.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', v.includes(b.dataset.v)));
  const fallo = x => x.message === 'Petición no válida' ? 'Falta actualizar el script de usuarios.' : x.message === 'Failed to fetch' ? 'No hay conexión. Inténtalo otra vez.' : x.message;

  // Usuarios
  const fu = q('[data-form="usuario"]'), guardar = fu.querySelector('.btn'), cancelar = fu.querySelector('.cancelar'), buscar = q('[data-buscar]');
  const gTipo = fu.querySelector('[data-uno="tipo"]'), gCentros = fu.querySelector('[data-varios="centros"]'), gAvisos = fu.querySelector('[data-uno="avisos"]');
  let usuarios = [], yo = '', editando = '';
  function formUsuario(u) {
    editando = u ? u.email : '';
    fu.reset();
    fu.elements.email.value = editando;
    fu.elements.email.readOnly = !!u;
    fu.elements.clave.placeholder = u ? 'En blanco: se queda la que tiene' : 'De 8 a 15 caracteres';
    marcar(gTipo, [u ? u.tipo : 'Trabajador']);
    marcar(gCentros, u ? (u.todosCentros ? ['todos'] : u.centros) : []);
    marcar(gAvisos, [u && u.todosAvisos ? 'todos' : 'centro']);
    guardar.textContent = u ? 'Guardar cambios' : 'Guardar usuario';
    cancelar.hidden = !u;
    fu.querySelector('.error').textContent = '';
  }
  function pintarUsuarios() {
    const t = buscar.value.trim().toLowerCase(), ver = usuarios.filter(u => u.email.includes(t));
    q('[data-total]').textContent = 'Usuarios (' + usuarios.length + ')';
    const caja = q('[data-lista="usuarios"]');
    if (!ver.length) return nada('usuarios', usuarios.length ? 'Ningún correo coincide.' : 'Todavía no hay usuarios.');
    caja.textContent = '';
    ver.forEach(u => {
      const linea = document.createElement('div');
      linea.className = 'r';
      linea.innerHTML = '<div><p title="' + esc(u.email) + '"><strong>' + esc(u.email) + '</strong></p><small>' + esc(u.tipo + ' · ' + (u.todosCentros ? 'Todos los centros' : u.centros.map(c => CORTOS[c]).join(', ') || 'Sin centro')) +
        '</small></div><button type="button" class="editar">✎ Editar</button>' + (u.email === yo ? '' : '<button type="button" class="quitar" aria-label="Borrar usuario">✕</button>');
      linea.querySelector('.editar').onclick = () => { formUsuario(u); fu.scrollIntoView({ block: 'start' }); };
      const quitar = linea.querySelector('.quitar');
      if (quitar) quitar.onclick = async () => {
        if (!confirm('¿Borrar a ' + u.email + '? Ya no podrá entrar.')) return;
        quitar.disabled = true;
        try {
          usuarios = (await enviar(USUARIOS, { accion: 'usuarioBorrar', token: token(), email: u.email })).usuarios;
          if (editando === u.email) formUsuario();
          pintarUsuarios();
        } catch (x) { decir(fallo(x)); quitar.disabled = false; }
      };
      caja.appendChild(linea);
    });
  }
  const cargarUsuarios = () => enviar(USUARIOS, { accion: 'usuarios', token: token() }).then(r => { usuarios = r.usuarios; yo = r.yo; pintarUsuarios(); })
    .catch(x => nada('usuarios', esc(fallo(x))));
  buscar.oninput = pintarUsuarios;
  cancelar.onclick = () => formUsuario();
  fu.onsubmit = async e => {
    e.preventDefault();
    if (guardar.disabled) return;
    const error = fu.querySelector('.error'), centros = marcados(gCentros), tipo = marcados(gTipo)[0];
    const datos = { accion: 'usuarioGuardar', token: token(), nuevo: !editando, email: fu.elements.email.value.trim(), clave: fu.elements.clave.value,
      tipo, todosCentros: centros.includes('todos'), centros: centros.filter(c => c !== 'todos'), todosAvisos: marcados(gAvisos)[0] === 'todos' };
    error.textContent = '';
    if (!datos.email) return void (error.textContent = 'Escribe el correo.');
    if ((datos.nuevo || datos.clave) && (datos.clave.length < 8 || datos.clave.length > 15)) return void (error.textContent = 'La contraseña debe tener de 8 a 15 caracteres.');
    if (tipo !== 'Prevención' && !centros.length) return void (error.textContent = 'Marca al menos un centro.');
    const texto = guardar.textContent;
    guardar.disabled = true; guardar.textContent = 'Guardando…';
    try {
      usuarios = (await enviar(USUARIOS, datos)).usuarios;
      formUsuario();
      pintarUsuarios();
      decir('✅ Usuario guardado');
    } catch (x) { error.textContent = fallo(x); guardar.textContent = texto; }
    guardar.disabled = false;
  };

  // Biblioteca: PDF (con portada de su primera página) o enlace
  const fd = q('[data-form="doc"]'), publicarDoc = fd.querySelector('.btn'), zona = fd.querySelector('.zona b'), gDoc = fd.querySelector('[data-varios="centros"]');
  let modo = 'pdf';
  fd.querySelector('.modos').onclick = e => {
    const b = e.target.closest('[data-modo]');
    if (!b) return;
    modo = b.dataset.modo;
    fd.querySelectorAll('[data-modo]').forEach(x => x.setAttribute('aria-pressed', x === b));
    fd.querySelectorAll('[data-solo]').forEach(x => { x.hidden = x.dataset.solo !== modo; });
    fd.querySelector('.error').textContent = '';
  };
  fd.elements.pdf.onchange = () => {
    const a = fd.elements.pdf.files[0];
    zona.textContent = a ? '📄 ' + a.name : '⬆️ Elegir archivo PDF';
    if (a && !fd.elements.titulo.value) fd.elements.titulo.value = a.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').slice(0, 80);
  };
  let lector;
  const pdfjs = () => lector || (lector = new Promise((si, no) => {
    const g = document.createElement('script');
    g.src = PDFJS + 'pdf.min.js';
    g.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js'; si(window.pdfjsLib); };
    g.onerror = () => { lector = null; g.remove(); no(new Error('No se ha podido preparar el lector de PDF. Revisa la conexión.')); };
    document.head.appendChild(g);
  }));
  async function portadaPdf(archivo) {
    const lib = await pdfjs();
    const doc = await lib.getDocument({ data: await archivo.arrayBuffer() }).promise.catch(() => { throw new Error('No se puede leer ese PDF. ¿Tiene contraseña o está dañado?'); });
    const hoja = await doc.getPage(1), medida = hoja.getViewport({ scale: 1 }), vista = hoja.getViewport({ scale: 200 / medida.width });
    const lienzo = document.createElement('canvas');
    lienzo.width = vista.width; lienzo.height = Math.min(vista.height, 400);
    await hoja.render({ canvasContext: lienzo.getContext('2d'), viewport: vista }).promise;
    return { portada: comprimir(lienzo), paginas: doc.numPages };
  }
  // La portada se guarda en una celda de la hoja: no puede pasar de 45.000 letras
  function comprimir(lienzo) {
    for (let q = 0.75; q > 0.1; q -= 0.15) { const d = lienzo.toDataURL('image/jpeg', q); if (d.length < 45000) return d; }
    return '';
  }
  function portadaEnlace(titulo) {
    const c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = 200; c.height = 270;
    x.fillStyle = '#0c2d57'; x.fillRect(0, 0, 200, 270);
    x.fillStyle = '#b8202a'; x.fillRect(0, 196, 200, 6);
    x.fillStyle = '#fff'; x.textAlign = 'center';
    x.font = '48px system-ui'; x.fillText('🔗', 100, 80);
    x.font = 'bold 20px system-ui';
    let linea = '', y = 128;
    titulo.split(' ').forEach(p => { if (x.measureText(linea + p).width > 170 && linea) { if (y < 180) x.fillText(linea.trim(), 100, y); linea = ''; y += 24; } linea += p + ' '; });
    if (y < 190) x.fillText(linea.trim(), 100, y);
    return comprimir(c);
  }
  const enBase64 = archivo => new Promise((si, no) => { const r = new FileReader(); r.onload = () => si(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => no(new Error('No se ha podido leer el archivo.')); r.readAsDataURL(archivo); });
  function pintarDocs(lista) {
    const caja = q('[data-lista="docs"]');
    if (!lista.length) return nada('docs', 'Todavía no has publicado ninguno.');
    caja.textContent = '';
    lista.slice().reverse().forEach(d => {
      const linea = document.createElement('div');
      linea.className = 'r';
      linea.innerHTML = '<img class="doc" alt="" src="' + esc(d.imagen) + '"><div><p><strong>' + esc(d.titulo) + '</strong></p><small>' +
        esc((d.centros ? d.centros.map(c => CORTOS[c]).join(', ') : 'Todos') + ' · ' + (APARTADOS[d.apartado] || '')) + '</small></div><button type="button">✕ Quitar</button>';
      const boton = linea.querySelector('button');
      boton.onclick = async () => {
        if (!confirm('¿Quitar "' + d.titulo + '" de la Biblioteca?')) return;
        boton.disabled = true; boton.textContent = 'Quitando…';
        try { pintarDocs((await enviar(USUARIOS, { accion: 'docBorrar', token: token(), id: d.id })).docs); }
        catch (x) { decir(fallo(x)); boton.disabled = false; boton.textContent = '✕ Quitar'; }
      };
      caja.appendChild(linea);
    });
  }
  const cargarDocs = () => enviar(USUARIOS, { accion: 'docs' }).then(r => pintarDocs(r.docs)).catch(x => nada('docs', esc(fallo(x))));
  fd.onsubmit = async e => {
    e.preventDefault();
    if (publicarDoc.disabled) return;
    const error = fd.querySelector('.error'), centros = marcados(gDoc), archivo = fd.elements.pdf.files[0];
    const datos = { accion: 'docNuevo', token: token(), titulo: fd.elements.titulo.value.trim(), apartado: fd.elements.apartado.value,
      todos: centros.includes('todos'), centros: centros.filter(c => c !== 'todos') };
    const enlace = fd.elements.enlace.value.trim();
    error.textContent = '';
    if (modo === 'pdf' && !archivo) return void (error.textContent = 'Elige el archivo PDF.');
    if (modo === 'pdf' && archivo.size > 20 * 1024 * 1024) return void (error.textContent = 'El PDF pesa más de 20 MB. Comprímelo y vuelve a probar.');
    if (modo === 'enlace' && !/^https:\/\/\S+$/.test(enlace)) return void (error.textContent = 'Pega un enlace que empiece por https://');
    if (!datos.titulo) return void (error.textContent = 'Escribe un título.');
    if (!centros.length) return void (error.textContent = 'Marca al menos un centro.');
    if (!datos.apartado) return void (error.textContent = 'Elige el apartado.');
    publicarDoc.disabled = true; publicarDoc.textContent = 'Publicando… no cierres';
    try {
      if (modo === 'pdf') Object.assign(datos, await portadaPdf(archivo), { pdf: await enBase64(archivo) });
      else Object.assign(datos, { enlace, portada: portadaEnlace(datos.titulo) });
      pintarDocs((await enviar(USUARIOS, datos)).docs);
      fd.reset();
      zona.textContent = '⬆️ Elegir archivo PDF';
      marcar(gDoc, ['todos']);
      decir('✅ Publicado en la Biblioteca');
    } catch (x) { error.textContent = fallo(x); }
    publicarDoc.disabled = false; publicarDoc.textContent = 'Publicar';
  };

  // Formaciones propias: vídeo guardado en nuestro almacén + test
  const ff = q('[data-form="forma"]'), vf = q('[data-vista="forma"]'), crear = vf.querySelector('.crear'), preguntas = vf.querySelector('[data-preguntas]'), hecho = vf.querySelector('.hecho');
  let serie = 0;
  function otraPregunta() {
    if (preguntas.children.length >= 15) return decir('Como mucho 15 preguntas.');
    const n = 'r' + (serie++), d = document.createElement('div');
    d.className = 'preg';
    d.innerHTML = '<header><span></span><button type="button" aria-label="Quitar pregunta">✕</button></header><input type="text" class="texto" maxlength="200" placeholder="Escribe la pregunta" aria-label="Pregunta">' +
      [0, 1, 2].map(i => '<div class="opc"><input type="radio" name="' + n + '" value="' + i + '" aria-label="Correcta"><input type="text" maxlength="150" placeholder="Respuesta ' + (i + 1) + '" aria-label="Respuesta ' + (i + 1) + '"></div>').join('');
    d.querySelector('header button').onclick = () => { d.remove(); numerar(); };
    preguntas.appendChild(d);
    numerar();
  }
  const numerar = () => preguntas.querySelectorAll('header span').forEach((x, i) => { x.textContent = 'Pregunta ' + (i + 1); });
  vf.querySelector('.mas').onclick = otraPregunta;
  otraPregunta();
  const zonaV = ff.querySelector('.zona b');
  ff.elements.video.onchange = () => {
    const a = ff.elements.video.files[0];
    zonaV.textContent = a ? '🎬 ' + a.name + ' (' + Math.ceil(a.size / 1048576) + ' MB)' : '⬆️ Elegir vídeo';
  };

  // La portada es un fotograma del propio vídeo (si no se puede, se queda sin ella)
  const fotograma = archivo => new Promise(si => {
    const v = document.createElement('video'), url = URL.createObjectURL(archivo);
    const fin = d => { clearTimeout(limite); URL.revokeObjectURL(url); si(d); };
    const limite = setTimeout(() => fin(''), 8000);
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    v.onloadeddata = () => { v.currentTime = Math.min(2, v.duration / 2); };
    v.onseeked = () => {
      const c = document.createElement('canvas');
      c.width = 354; c.height = Math.round(354 * v.videoHeight / v.videoWidth) || 200;
      c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
      fin(comprimir(c));
    };
    v.onerror = () => fin('');
    v.src = url;
    v.load();
  });

  async function almacen(ruta, opciones) {
    const r = await (await fetch(ALMACEN + ruta, opciones)).json();
    if (!r.ok) throw new Error(r.error);
    return r;
  }
  const alAlmacen = (ruta, datos) => almacen(ruta, { method: 'POST', body: JSON.stringify(datos) });
  async function subirVideo(archivo, avance) {
    const tipo = archivo.type || (/\.webm$/i.test(archivo.name) ? 'video/webm' : 'video/mp4');
    const s = await alAlmacen('/empezar', { token: token(), tipo, tamano: archivo.size });
    const partes = [];
    for (let n = 1, i = 0; i < archivo.size; n++, i += s.trozo) {
      avance(Math.round(i / archivo.size * 100));
      // Si falla la conexión, ese trozo se intenta hasta tres veces
      for (let vez = 1; ; vez++) {
        try { partes.push((await almacen('/parte?clave=' + s.clave + '&id=' + encodeURIComponent(s.id) + '&n=' + n, { method: 'PUT', body: archivo.slice(i, i + s.trozo) })).parte); break; }
        catch (x) { if (vez === 3) throw x; await new Promise(r => setTimeout(r, 2000)); }
      }
    }
    return (await alAlmacen('/terminar', { clave: s.clave, id: s.id, partes })).url;
  }
  const borrarVideo = url => alAlmacen('/borrar', { token: token(), clave: url.split('/').pop() });

  const enlaceDe = id => new URL('formacion.html?f=' + id, location.href.split('#')[0]).href;
  function copiar(texto) {
    (navigator.clipboard ? navigator.clipboard.writeText(texto) : Promise.reject()).then(() => decir('📋 Enlace copiado')).catch(() => prompt('Copia el enlace:', texto));
  }
  function pintarFormaciones(lista) {
    const caja = q('[data-lista="formaciones"]');
    if (!lista.length) return nada('formaciones', 'Todavía no hay ninguna.');
    caja.textContent = '';
    lista.slice().reverse().forEach(f => {
      const linea = document.createElement('div');
      linea.className = 'r';
      linea.innerHTML = '<div><p><strong>' + esc(f.titulo) + '</strong></p><small>' + esc(f.centros ? f.centros.map(c => CORTOS[c]).join(', ') : 'Todos') +
        '</small></div><button type="button" class="editar">📋 Enlace</button><button type="button" class="quitar">✕ Quitar</button>';
      linea.querySelector('.editar').onclick = () => copiar(enlaceDe(f.id));
      const boton = linea.querySelector('.quitar');
      boton.onclick = async () => {
        if (!confirm('¿Quitar "' + f.titulo + '"? Se borra el vídeo y el enlace deja de funcionar.')) return;
        boton.disabled = true; boton.textContent = 'Quitando…';
        try {
          pintarFormaciones((await enviar(USUARIOS, { accion: 'formacionBorrar', token: token(), id: f.id })).formaciones);
          hecho.hidden = true;
          await borrarVideo(f.video);
        } catch (x) { decir(fallo(x)); boton.disabled = false; boton.textContent = '✕ Quitar'; }
      };
      caja.appendChild(linea);
    });
  }
  const cargarFormaciones = () => enviar(USUARIOS, { accion: 'formaciones' }).then(r => pintarFormaciones(r.formaciones)).catch(x => nada('formaciones', esc(fallo(x))));

  const avisarSalida = e => { e.preventDefault(); e.returnValue = ''; };
  ff.onsubmit = e => e.preventDefault();
  crear.onclick = async () => {
    const error = vf.querySelector('.error'), archivo = ff.elements.video.files[0], titulo = ff.elements.titulo.value.trim();
    const centros = marcados(ff.querySelector('[data-varios="centros"]'));
    const lista = [...preguntas.children].map(d => {
      const marcada = d.querySelector('input[type="radio"]:checked');
      return { texto: d.querySelector('.texto').value.trim(), opciones: [...d.querySelectorAll('.opc input[type="text"]')].map(x => x.value.trim()), correcta: marcada ? +marcada.value : -1 };
    });
    error.textContent = '';
    hecho.hidden = true;
    const mal = lista.findIndex(p => !p.texto || p.opciones.some(o => !o) || p.correcta < 0);
    if (!archivo) return void (error.textContent = 'Elige el vídeo.');
    if (!/\.(mp4|webm)$/i.test(archivo.name)) return void (error.textContent = 'El vídeo tiene que ser MP4 (o WEBM).');
    if (archivo.size > 500 * 1048576) return void (error.textContent = 'El vídeo pesa más de 500 MB. Comprímelo y vuelve a probar.');
    if (!titulo) return void (error.textContent = 'Escribe un título.');
    if (!centros.length) return void (error.textContent = 'Marca al menos un centro.');
    if (!lista.length) return void (error.textContent = 'Añade al menos una pregunta.');
    if (mal >= 0) return void (error.textContent = 'Completa la pregunta ' + (mal + 1) + ': texto, tres respuestas y cuál es la correcta.');
    crear.disabled = true; crear.textContent = 'Preparando…';
    addEventListener('beforeunload', avisarSalida);
    let video = '';
    try {
      const portada = await fotograma(archivo);
      video = await subirVideo(archivo, p => { crear.textContent = 'Subiendo vídeo… ' + p + ' % (no cierres)'; });
      crear.textContent = 'Creando el enlace…';
      const r = await enviar(USUARIOS, { accion: 'formacionNueva', token: token(), titulo, todos: centros.includes('todos'), centros: centros.filter(c => c !== 'todos'),
        aprobado: +marcados(ff.querySelector('[data-uno="aprobado"]'))[0], preguntas: lista, video, portada });
      video = '';
      pintarFormaciones(r.formaciones);
      ff.reset();
      zonaV.textContent = '⬆️ Elegir vídeo';
      marcar(ff.querySelector('[data-varios="centros"]'), ['todos']);
      marcar(ff.querySelector('[data-uno="aprobado"]'), ['70']);
      preguntas.textContent = '';
      otraPregunta();
      const enlace = enlaceDe(r.id);
      hecho.innerHTML = '✅ <b>Formación creada</b><br>' + esc(enlace) + '<button type="button">📋 Copiar enlace</button>';
      hecho.querySelector('button').onclick = () => copiar(enlace);
      hecho.hidden = false;
    } catch (x) {
      error.textContent = fallo(x);
      // Si el vídeo llegó a subirse pero no se creó la formación, no se deja ocupando sitio
      if (video) borrarVideo(video).catch(() => {});
    }
    removeEventListener('beforeunload', avisarSalida);
    crear.disabled = false; crear.textContent = 'Crear formación y enlace';
  };

  const TEXTOS = { chat: ['Chat', 'Revisar y enseñar respuestas'], inicio: ['Hola, Prevención', 'Esto es lo que hay hoy'], videos: ['Vídeos', 'Publicar en el Aula'], forma: ['Nueva formación', 'El enlace se crea solo'], aviso: ['Enviar aviso', 'Notificaciones al móvil'], usuarios: ['Usuarios', 'Dar y quitar accesos'], biblio: ['Biblioteca', 'Publicar documentos'] };
  function ver(cual) {
    panel.querySelectorAll('[data-vista]').forEach(v => { v.hidden = v.dataset.vista !== cual; });
    q('.atras').hidden = cual === 'inicio';
    if (cual === 'inicio') delete q('.v').dataset.tema;
    else q('.v').dataset.tema = cual === 'forma' ? 'videos' : cual;
    if (cual === 'forma') cargarFormaciones();
    if (cual === 'usuarios') cargarUsuarios();
    if (cual === 'biblio') cargarDocs();
    if (cual === 'chat') cargarChat();
    q('.tit b').textContent = TEXTOS[cual][0];
    q('.tit small').textContent = TEXTOS[cual][1];
    panel.querySelectorAll('.error').forEach(x => { x.textContent = ''; });
    if (cual === 'inicio') pintar();
  }

  // ---------- Chat: avisos de "enviar a BPL" y preguntas nuevas ----------
  const URL_CHAT = 'https://chat-prevencion.frimanchaprl.workers.dev/';
  const vc = q('[data-vista="chat"]'), fc = q('[data-form="chat"]'), dada = vc.querySelector('.chat-dada');
  const centrosChat = fc.querySelector('[data-varios="centros"]');
  const globo = document.createElement('em');
  globo.className = 'globo';
  q('.a [data-va="chat"]').appendChild(globo);
  let pendientes = [], aprendidas = [], editandoChat = '', reporte = '';
  const NOMBRE_CHAT = Object.fromEntries(Object.entries(CORTOS).map(([v, n]) => [v.toUpperCase(), n]));
  function cara(cual) {
    vc.dataset.cara = cual;
    vc.querySelectorAll('.modos button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cara === cual));
  }
  vc.querySelectorAll('.modos button').forEach(b => { b.onclick = () => cara(b.dataset.cara); });
  function escribirChat(datos) {
    const d = datos || {};
    editandoChat = d.id || '';
    reporte = d.reporte || '';
    fc.elements.pregunta.value = d.p || '';
    fc.elements.respuesta.value = d.r || '';
    dada.hidden = !d.dada;
    dada.innerHTML = d.dada ? '<b>El chat contestó:</b>' + esc(d.dada) : '';
    const centros = d.centros && d.centros.length ? d.centros : ['todos'];
    centrosChat.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', centros.includes(b.dataset.v)));
    fc.querySelector('.cancelar').hidden = !datos;
    fc.querySelector('.error').textContent = '';
    if (datos) { cara('escribir'); fc.scrollIntoView({ block: 'start' }); }
  }
  fc.querySelector('.cancelar').onclick = () => { escribirChat(); cara('lista'); };
  const pedirChat = (ruta, datos) => enviar(AVISOS + '/chat/' + ruta, Object.assign({ codigo: clave('avisos_codigo') }, datos)).then(r => {
    pendientes = r.pendientes;
    aprendidas = r.aprendidas;
    pintarChat();
  });
  function tarjeta(lista, titulo, detalle, texto, botones) {
    const item = document.createElement('div');
    item.className = 'chat-item';
    item.innerHTML = '<p>' + esc(titulo) + '</p><small>' + esc(detalle) + '</small><span>' + esc(texto) + '</span><div></div>';
    botones.forEach(([nombre, clase, accion]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = clase;
      b.textContent = nombre;
      b.onclick = () => accion(b);
      item.lastChild.appendChild(b);
    });
    lista.appendChild(item);
  }
  const borrarChat = (tipo, id, pregunta) => async b => {
    if (!confirm(pregunta)) return;
    b.disabled = true;
    try { await pedirChat('borrar', { tipo, id }); } catch (x) { decir(fallo(x)); b.disabled = false; }
  };
  function pintarChat() {
    globo.textContent = pendientes.length || '';
    vc.querySelector('.modos [data-cara="lista"]').textContent = 'Por revisar' + (pendientes.length ? ' (' + pendientes.length + ')' : '');
    q('[data-total-chat]').textContent = 'Por revisar (' + pendientes.length + ')';
    const a = q('[data-lista="pendientes"]'), g = q('[data-lista="aprendidas"]');
    a.textContent = g.textContent = '';
    if (!pendientes.length) nada('pendientes', 'No hay respuestas por revisar.');
    pendientes.forEach(x => tarjeta(a, x.p, (NOMBRE_CHAT[x.centro] || 'Sin centro') + ' · ' + hace(x.f), x.r || 'Sin respuesta', [
      ['Escribir la correcta', 'si', () => escribirChat({ reporte: x.id, p: x.p, dada: x.r || 'Sin respuesta', centros: x.centro ? [x.centro] : [] })],
      ['Descartar', 'no', borrarChat('pendiente', x.id, '¿Descartar este aviso?')]
    ]));
    if (!aprendidas.length) nada('aprendidas', 'Todavía no has contestado ninguna.');
    aprendidas.forEach(x => {
      const centros = x.centros.length ? x.centros.map(c => NOMBRE_CHAT[c]).join(', ') : 'Todos los centros';
      tarjeta(g, x.p, centros + ' · ' + hace(x.f), x.r, [
        ['Editar', '', () => escribirChat({ id: x.id, p: x.p, r: x.r, dada: x.dada, centros: x.centros })],
        ['Borrar', 'no', borrarChat('aprendida', x.id, '¿Borrar esta respuesta del chat?')]
      ]);
      const texto = g.lastChild.querySelector('span');
      texto.className = 'buena';
      texto.innerHTML = '<b>Tu respuesta</b>' + esc(x.r);
      if (x.dada) texto.insertAdjacentHTML('beforebegin', '<span class="mala"><b>El chat contestó</b>' + esc(x.dada) + '</span>');
    });
  }
  function cargarChat() {
    return pedirChat('lista', {}).catch(x => { nada('pendientes', esc(fallo(x))); nada('aprendidas', ''); });
  }
  fc.onsubmit = async e => {
    e.preventDefault();
    const boton = fc.querySelector('.btn'), error = fc.querySelector('.error');
    const pregunta = fc.elements.pregunta.value.trim(), respuesta = fc.elements.respuesta.value.trim();
    if (boton.disabled) return;
    if (!pregunta || !respuesta) { error.textContent = 'Escribe la pregunta y la respuesta.'; return; }
    const centros = [...centrosChat.querySelectorAll('[aria-pressed="true"]')].map(b => b.dataset.v).filter(v => v !== 'todos');
    boton.disabled = true;
    error.textContent = '';
    try {
      await pedirChat('guardar', { id: editandoChat, reporte, pregunta, respuesta, centros });
      // El chat prepara por su cuenta otras formas de hacer la misma pregunta
      fetch(URL_CHAT, { method: 'POST', body: JSON.stringify({ preparar: true }) }).catch(() => {});
      escribirChat();
      cara('lista');
      decir('Guardado. El chat la usará en un par de minutos.');
    } catch (x) { error.textContent = fallo(x); }
    boton.disabled = false;
  };

  function cargar() {
    cargarAverias().catch(() => { numero('pend', '–'); numero('urg', '–'); nada('averias', 'No se han podido cargar.'); }).then(pintar);
    cargarAvisos().catch(() => { numero('mes', '–'); nada('avisos', 'No se han podido cargar.'); nada('enviados', 'No se han podido cargar.'); }).then(pintar);
    cargarVideos();
    cargarChat();
  }

  function abrir() {
    const alChat = location.hash === '#panel-chat';
    if (!panel.hidden) { if (alChat) { ver('chat'); history.replaceState(null, '', '#panel'); } return; }
    panel.hidden = false;
    document.body.style.overflow = 'hidden';
    history.replaceState(null, '', '#panel');
    ver(alChat ? 'chat' : 'inicio');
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
  if (location.hash === '#panel' || location.hash === '#panel-chat') abrir();
  addEventListener('hashchange', () => { if (location.hash === '#panel-chat') abrir(); });
})();
