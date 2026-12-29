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
