// Diseño "por bloques" común a los formularios. Solo cambia el aspecto: no toca datos, firmas ni envíos.
(function () {
  const pagina = location.pathname.split('/').pop().replace('.html', '');
  const naranja = /^(permiso|loto|aviso)/.test(pagina);
  const color = naranja ? ['#c96508', '#e07d1f'] : ['#0b4f9c', '#1b7ad0'];
  const ICONOS = { 'aviso-mantenimiento': '🔧', 'solicitud-epis': '🦺', 'entrega-epis': '🦺', 'registro-reunion': '👥',
    'accion-formativa': '✍️', 'loto-ficha': '🔒', 'loto-retirada': '🔓', firmar: '🖊️' };
  // Títulos de bloque para las partes que no tienen: antes de qué campo va cada uno
  const TITULOS = {
    'aviso-mantenimiento': { centro: '📍 Quién avisa', grupos: '🔧 ¿Qué falla?', donde: '📝 Detalles' },
    'solicitud-epis': { centro: '👷 Datos', firma: '✍️ Firma' },
    'entrega-epis': { centro: '👷 Datos' },
    'registro-reunion': { centro: '📍 Datos de la reunión' },
    'accion-formativa': { centro: '📍 Datos de la acción' },
    'loto-ficha': { centro: '📍 Equipo' },
    'loto-retirada': { centro: '📍 Datos' }
  }[pagina] || (/^permiso/.test(pagina) ? { centro: '📍 Datos del trabajo' } : {});

  const estilo = document.createElement('style');
  estilo.textContent = `
    html body { margin: 0; padding: 0; background: #dfe5ec; }
    body main { box-sizing: border-box; max-width: 620px; min-height: 100vh; margin: 0 auto; padding: 0 14px 14px; background: #fff; }
    body header.dis-cab { margin: 0 -14px 14px; padding: 16px 16px 18px; border: 0; background: linear-gradient(135deg, ${color[0]}, ${color[1]}); color: #fff; }
    body header.dis-cab > p { margin: 0; text-align: left; color: #fff; }
    body header.dis-cab a { display: inline-block; margin: 0; padding: 2px 0; border: 0; background: none; color: #fff; font-weight: bold; text-decoration: none; }
    body header.dis-cab h1 { margin: 10px 0 6px; padding: 0; border: 0; text-align: left; font-size: 1.45rem; color: #fff; }
    body header.dis-cab .nota { font-size: .8rem; text-align: left; color: #fff; }
    body header.dis-cab .ast { color: #fff; }
    body .dis-tarjeta { border: 1px solid #d5dde6; border-radius: 14px; padding: 14px 12px 16px; margin: 0 0 14px; }
    body .dis-tarjeta:not(:has(> :not([hidden]))) { display: none; }
    body h2 { margin: 0; padding: 0; border: 0; font-size: 1.05rem; color: #0b4f9c; }
    body .dis-tarjeta h2 ~ h2, body .dis-tarjeta div h2 { margin-top: 24px; padding-top: 14px; border-top: 1px solid #d5dde6; }
    body .dis-tarjeta > div:first-child > h2:first-child { margin-top: 0; padding-top: 0; border-top: 0; }
    main input:not([type=checkbox]):not([type=radio]), main select, main textarea, main canvas { border-radius: 10px; }
    main input:not([type=checkbox]):not([type=radio]), main select, main textarea { font-size: 16px; }
    main button { border-radius: 12px; }
    body .dis-barra { position: sticky; bottom: 0; z-index: 5; margin: 0 -14px; padding: 8px 14px 12px; background: #fff; border-top: 1px solid #d5dde6; }
    body .dis-barra button { margin: 0; font-weight: bold; }
    body .dis-barra p { margin: 6px 0 0; font-size: .9rem; }
    body .dis-barra p:empty { display: none; }
    body main > footer { margin-top: 28px !important; padding: 18px 0 8px !important; }
  `;
  document.head.appendChild(estilo);

  const main = document.querySelector('main');
  if (!main) return;

  // Cabecera de color con el enlace de volver, el título y la nota
  let cabecera = main.querySelector('header');
  const titulo = main.querySelector('h1');
  if (!cabecera) { cabecera = document.createElement('header'); if (titulo) cabecera.appendChild(titulo); }
  cabecera.className = 'dis-cab';
  const volver = main.querySelector('a[href="index.html"]');
  if (volver) cabecera.prepend(volver.closest('p') || volver);
  const logo = main.querySelector('img.logo, main > img');
  if (logo) logo.remove();
  main.prepend(cabecera);
  const h1 = cabecera.querySelector('h1');
  if (h1 && ICONOS[pagina]) h1.prepend(ICONOS[pagina] + ' ');
  if (naranja && /^permiso/.test(pagina) && h1) h1.prepend('📝 ');
  const tema = document.createElement('meta');
  tema.name = 'theme-color';
  tema.content = color[0];
  document.head.appendChild(tema);

  const form = main.querySelector('form');
  if (!form) return;

  // Añade los títulos que faltan
  Object.entries(TITULOS).forEach(([id, texto]) => {
    let destino = form.querySelector('label[for="' + id + '"]') || form.querySelector('#' + id);
    if (!destino) return;
    const antes = destino.previousElementSibling;
    if (antes && antes.matches('.rotulo, label:not([for])')) destino = antes;
    const h = document.createElement('h2');
    h.textContent = texto;
    // Si el campo ya tenía su propio rótulo con la misma pregunta, se queda solo el título
    if (destino.matches('.rotulo, label') && destino.textContent.replace('*', '').trim() === texto.replace(/^\S+ /, '')) {
      if (destino.querySelector('.ast')) h.append(' ', destino.querySelector('.ast'));
      h.style.marginBottom = '10px';
      destino.replaceWith(h);
    } else destino.before(h);
  });

  // El botón de enviar queda siempre a mano, abajo
  const enviar = form.querySelector('#enviar');
  if (enviar) {
    const barra = document.createElement('div');
    barra.className = 'dis-barra';
    enviar.before(barra);
    const avisos = [...form.querySelectorAll('#aviso, #estado')].filter(x => x.parentElement === barra.parentElement);
    barra.append(enviar, ...avisos);
  }

  // Cada apartado (desde un título hasta el siguiente) va en su tarjeta
  (function repartir(caja) {
    let bloque = null;
    [...caja.children].forEach(hijo => {
      if (hijo.classList.contains('dis-barra') || hijo.id === 'borrador' && !bloque) { bloque = null; return; }
      if (hijo.tagName === 'DIV' && hijo.querySelector(':scope > h2')) { bloque = null; repartir(hijo); return; }
      if (hijo.tagName === 'H2' || !bloque) {
        bloque = document.createElement('section');
        bloque.className = 'dis-tarjeta';
        hijo.before(bloque);
      }
      bloque.appendChild(hijo);
    });
  })(form);

  // La barra de enviar tiene que estar suelta en el formulario para quedarse fija
  const barra = form.querySelector('.dis-barra');
  if (barra && barra.parentElement !== form) form.appendChild(barra);
})();

// Reunión y acción formativa: el mismo formato que las ventanas del panel de Prevención.
// Solo cambia el aspecto: los campos, las firmas y el envío son los de siempre.
(function () {
  const pagina = location.pathname.split('/').pop().replace('.html', '');
  if (pagina !== 'registro-reunion' && pagina !== 'accion-formativa') return;
  const main = document.querySelector('main'), cab = main && main.querySelector('header.dis-cab'), form = main && main.querySelector('form');
  if (!cab || !form) return;
  const S = 'html body.panel-forma ';

  const estilo = document.createElement('style');
  estilo.textContent = `
    ${S}{background:linear-gradient(160deg,#081f3f,#0c2d57) fixed;color:#0c2d57;font-family:Inter,system-ui,"Segoe UI",Roboto,Arial,sans-serif;padding:8px}
    body.panel-forma #volver{display:none!important}
    ${S}main{max-width:520px;min-height:calc(100vh - 16px);min-height:calc(100dvh - 16px);margin:0 auto;padding:0 10px 10px;overflow:clip;border-radius:22px;background:#f6f8fb;box-shadow:0 24px 60px rgba(0,0,0,.45)}
    ${S}header.dis-cab{position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:12px;margin:0 -10px 10px;padding:13px 16px;border-bottom:3px solid #d9ae3c;background:linear-gradient(135deg,#f3d77a,#faeab0);color:#0c2d57}
    ${S}header.dis-cab .tit{flex:1;min-width:0}
    ${S}header.dis-cab h1{color:#0c2d57;margin:0;font-size:19px;font-weight:900;line-height:1.15}
    ${S}header.dis-cab small{display:block;margin-top:2px;font-size:12.500px;color:#2b476d}
    ${S}header.dis-cab .x{display:flex;flex:none;align-items:center;justify-content:center;width:38px;height:38px;margin:0;padding:0;border-radius:50%;background:rgba(12,45,87,.1);color:#0c2d57;font-size:17px;font-weight:400;text-decoration:none}
    ${S}header.dis-cab > p,${S}header.dis-cab .nota{display:none}
    ${S}.dis-tarjeta{margin:0 0 9px;padding:14px;border:0;border-radius:16px;background:#fff;box-shadow:0 3px 12px rgba(12,45,87,.09)}
    ${S}.dis-tarjeta h2{margin:0;font-size:14.500px;font-weight:900;color:#0c2d57}
    ${S}h3{margin:16px 0 6px;font-size:13px;color:#15508f}
    ${S}label{margin:12px 0 5px;font-size:12.500px;font-weight:800}
    ${S}main input:not([type=checkbox]):not([type=radio]),${S}main select,${S}main textarea{width:100%;max-width:none;margin:0;padding:11px 13px;border:1px solid #cfdbec;border-radius:12px;background-color:#fff;color:#0c2d57;font:400 16px/1.35 system-ui,Arial,sans-serif}
    ${S}main input[type=datetime-local],${S}main input[type=date],${S}main input[type=time]{height:46px}
    ${S}main canvas{border:1px dashed #9fb4d6;border-radius:12px}
    ${S}main button{margin:10px 0 0;padding:12px;border:1px solid #c6d6ec;border-radius:30px;background:#fff;color:#0c2d57;font:800 14px system-ui,"Segoe UI",Arial,sans-serif;cursor:pointer}
    ${S}details,${S}.acuerdo{border:1px solid #e1e9f4;border-radius:14px;background:#f8fafd}
    ${S}main .chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 0}
    ${S}main .chips button{width:auto;margin:0;padding:8px 13px;border-radius:20px;font-size:12.500px;text-align:left}
    ${S}main .chips button[aria-pressed="true"]{border-color:#0c2d57;background:#0c2d57;color:#fff}
    ${S}select.con-chips{display:none}
    ${S}select.falta + .chips{padding:8px;border:2px solid #c00;border-radius:12px;background:#fff0f0}
    ${S}main select{-webkit-appearance:none;appearance:none;padding-right:40px;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230c2d57' stroke-width='2.500' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") right 14px center / 16px no-repeat}
    ${S}main .abre{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;margin:0;padding:11px 13px;border:1px solid #cfdbec;border-radius:12px;font:400 16px/1.35 system-ui,Arial,sans-serif;text-align:left}
    ${S}main .abre::after{content:"";flex:none;width:7px;height:7px;margin:-4px 3px 0 0;border:solid #0c2d57;border-width:0 2.500px 2.500px 0;transform:rotate(45deg)}
    ${S}main .abre[aria-expanded="true"]::after{margin-top:4px;transform:rotate(225deg)}
    ${S}div#temas{display:none;margin-top:6px;border:1px solid #cfdbec;border-radius:12px;background:#fff;overflow:hidden}
    ${S}div#temas.abierto{display:block}
    ${S}div#temas label.check{display:flex;align-items:center;gap:10px;margin:0;padding:11px 13px;border-bottom:1px solid #eef2f8;font-size:14px;font-weight:400;cursor:pointer}
    ${S}div#temas label.check:last-child{border:0}
    ${S}div#temas label.check:has(:checked){background:#fdf3cf;font-weight:700}
    ${S}div#temas input{flex:none;width:18px;height:18px;margin:0;accent-color:#0c2d57}
    ${S}main .abre:has(+ #temas.falta){border:2px solid #c00;background:#fff0f0}
    ${S}.legal{border-radius:12px;font-size:12.500px}
    ${S}.dis-barra{margin:0 -10px -10px;padding:10px 14px 14px;border-top:1px solid #e1e9f4;background:#fff}
    ${S}.dis-barra button{margin:0!important;border-color:#c9d2de;background:#c9d2de;color:#44536c}
    ${S}.dis-barra button.listo{border-color:#0c2d57;background:#0c2d57;color:#fff}
    ${S}main > footer{display:none}
    ${S}#hecho{padding:20px;border-radius:16px;background:#fff;text-align:center}
    @media (min-width:1000px){
      ${S}{padding:24px 16px}
      ${S}main{max-width:1100px;min-height:calc(100vh - 48px);padding:0 26px 20px;border-radius:24px}
      ${S}header.dis-cab{margin:0 -26px 20px;padding:16px 28px}
      ${S}header.dis-cab h1{font-size:23px}
      ${S}form{display:grid;grid-template-columns:1fr 1.3fr;column-gap:16px;align-items:start}
      ${S}form > *{grid-column:2}
      ${S}form > #borrador{grid-column:1 / -1}
      ${S}form > .dis-tarjeta{margin-bottom:16px}
      ${S}form > .dis-tarjeta.primera{grid-column:1;grid-row:span 6;position:sticky;top:96px}
      ${S}form > .dis-barra{grid-column:1 / -1;margin:0 -26px -20px;padding:14px 26px 18px}
    }
  `;
  document.head.appendChild(estilo);
  document.body.classList.add('panel-forma');

  // Cabecera como la del panel: flecha, título y cerrar
  const h1 = cab.querySelector('h1'), titulo = pagina === 'registro-reunion' ? 'Registro de reunión' : 'Acción formativa';
  h1.textContent = titulo;
  const caja = document.createElement('div');
  caja.className = 'tit';
  caja.innerHTML = '<small>Los campos con * son obligatorios</small>';
  caja.prepend(h1);
  const boton = (texto, destino, nombre) => {
    const a = document.createElement('a');
    a.className = 'x'; a.href = destino; a.textContent = texto; a.setAttribute('aria-label', nombre);
    return a;
  };
  cab.querySelectorAll(':scope > a, :scope > p').forEach(e => e.remove());
  cab.prepend(boton('‹', 'index.html#panel', 'Volver al panel'), caja, boton('✕', 'index.html', 'Cerrar'));

  const primera = form.querySelector('.dis-tarjeta');
  if (primera) primera.classList.add('primera');

  // Temas: un desplegable en el que se pueden marcar varios
  const temas = form.querySelector('div#temas');
  if (temas) {
    const abre = document.createElement('button');
    abre.type = 'button';
    abre.className = 'abre';
    abre.setAttribute('aria-expanded', 'false');
    const texto = document.createElement('span');
    abre.appendChild(texto);
    temas.before(abre);
    const resumen = () => {
      const marcados = [...temas.querySelectorAll('input:checked')].map(i => i.value);
      texto.textContent = !marcados.length ? 'Selecciona los temas' : marcados.length < 3 ? marcados.join(', ') : marcados.length + ' temas marcados';
    };
    const desplegar = si => { temas.classList.toggle('abierto', si); abre.setAttribute('aria-expanded', si); };
    abre.onclick = () => desplegar(!temas.classList.contains('abierto'));
    temas.addEventListener('change', resumen);
    addEventListener('click', e => { if (!temas.contains(e.target) && !abre.contains(e.target)) desplegar(false); });
    resumen();
  }

  // El centro se elige con botones, como en el resto del panel
  const CORTOS = { 'Frimancha / Montesano La Esperanza': 'Montesano', 'Frimancha La Laguna El Ortigal': 'El Ortigal',
    'Frimancha Gran Canaria': 'Gran Canaria', 'Frimancha / Roper Lanzarote': 'Lanzarote' };
  form.querySelectorAll('select#centro').forEach(lista => {
    const chips = document.createElement('div');
    chips.className = 'chips';
    [...lista.options].filter(o => o.value).forEach(o => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = CORTOS[o.value] || o.text; b.dataset.valor = o.value;
      b.onclick = () => {
        lista.value = o.value;
        lista.dispatchEvent(new Event('input', { bubbles: true }));
        lista.dispatchEvent(new Event('change', { bubbles: true }));
      };
      chips.appendChild(b);
    });
    const marcar = () => chips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.valor === lista.value));
    lista.addEventListener('change', marcar);
    lista.classList.add('con-chips');
    lista.after(chips);
    marcar();
  });
})();
