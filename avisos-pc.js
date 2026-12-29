// Página de avisos en PC (pantallas anchas): cabecera, estado, filtros con buscador y accesos.
// En el móvil no cambia nada. Se carga después de avisos.js.
(function () {
  const main = document.querySelector('main'), lista = document.getElementById('historial'),
    ajustes = document.getElementById('ajustes');
  if (!main || !lista || !ajustes) return;

  const estilo = document.createElement('style');
  estilo.textContent = `
.av-cab, .av-lado { display: none; }
.av-cuerpo { display: contents; }
.av-nada { text-align: center; color: #667; padding: 24px 0; }
@media (min-width: 1000px) {
  html, body { height: 100%; overflow: hidden; }
  body { background: #f6f8fb; font-family: Inter, system-ui, "Segoe UI", Arial, sans-serif; }
  main { display: flex; flex-direction: column; max-width: none; min-height: 0; height: 100vh; height: 100dvh; padding: 0; background: none; }
  main > header { display: none; }
  .av-cab { display: block; flex: none; position: relative; height: 200px; padding: 16px max(30px, calc(50% - 668px)) 0; color: #fff; }
  .av-cab > svg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
  .av-cab > div { position: relative; }
  .av-arriba { display: flex; justify-content: space-between; align-items: center; }
  .av-arriba img { display: block; width: 110px; padding: 6px 8px; background: #fff; border-radius: 10px; }
  .av-arriba a { color: #fff; font-weight: 600; text-decoration: none; }
  .av-cab h1 { display: flex; align-items: center; gap: 14px; margin: 6px 0 2px; font-size: 32px; }
  .av-cab h1 i { display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; background: #e39b0b; font-size: 23px; font-style: normal; }
  .av-cab p { margin: 0; font-size: 16px; color: #d6e4f7; }
  .av-cuerpo { flex: 1; min-height: 0; display: grid; justify-content: center; column-gap: 28px; row-gap: 8px; padding: 0 30px 8px;
    grid-template-columns: minmax(250px, 330px) minmax(0, 620px) minmax(250px, 330px); grid-template-rows: minmax(0, 1fr) auto; }
  .av-cuerpo > #historial { grid-column: 2; grid-row: 1; min-height: 0; overflow-y: auto; padding: 14px; border-radius: 16px; background: #fff; box-shadow: 0 6px 18px rgba(12,45,87,.08); }
  .av-cuerpo > footer { grid-column: 1 / -1; grid-row: 2; margin: 0; padding: 0; border: 0; font-size: 12px; }
  .av-cuerpo > footer br { display: none; }
  .av-lado { display: flex; flex-direction: column; gap: 12px; grid-row: 1; min-height: 0; overflow-y: auto; color: #0c2d57; }
  .av-izq { grid-column: 1; }
  .av-der { grid-column: 3; }
  .av-caja { flex: none; box-sizing: border-box; padding: 14px 16px; border-radius: 16px; background: #fff; box-shadow: 0 6px 18px rgba(12,45,87,.08); }
  .av-lado h3 { margin: 0 0 8px; font-size: 17px; }
  .av-lado p { margin: 0; font-size: 14px; line-height: 1.55; }
  .av-lado #ajustes { position: static; flex: none; width: 100%; margin: 0; flex-direction: column; align-items: stretch; gap: 10px; max-width: none; padding: 14px 16px; border-radius: 16px; border: 2px solid #0c2d57; background: #fff; box-shadow: 0 6px 18px rgba(12,45,87,.08); font-size: 14px; }
  .av-lado #ajustes a { display: block; margin-top: 6px; font-weight: 700; color: #15508f; }
  .av-filtros { flex: 1 0 auto; }
  .av-filtros input { box-sizing: border-box; width: 100%; margin-bottom: 8px; padding: 9px 12px; border: 1px solid #c6d0de; border-radius: 10px; font: inherit; font-size: 14px; }
  .av-filtros button { display: flex; justify-content: space-between; width: 100%; margin-top: 6px; padding: 9px 12px; border: 1px solid #e3e8ef; border-radius: 10px; background: #fff; font: inherit; font-size: 14px; color: #0c2d57; cursor: pointer; }
  .av-filtros button.activo { border-color: #0b4f9c; background: #eef5fd; font-weight: 700; }
  .av-enlace { display: flex; gap: 12px; align-items: center; padding: 10px 0; border-top: 1px solid #e3e8ef; color: #0c2d57; text-decoration: none; }
  .av-enlace i { flex: none; display: flex; align-items: center; justify-content: center; width: 38px; height: 38px; border-radius: 50%; font-style: normal; font-size: 18px; color: #fff; }
  .av-enlace b { display: block; font-size: 14.5px; }
  .av-enlace span { font-size: 12.5px; color: #667085; }
  .av-foto { padding: 0; overflow: hidden; }
  .av-foto svg, .av-foto img { display: block; width: 100%; height: 160px; object-fit: cover; }
  .av-ultima { flex: 1 0 auto; }
}
@media (min-width: 1000px) and (max-height: 820px) {
  .av-cab { height: 150px; padding-top: 10px; }
  .av-arriba img { width: 80px; padding: 4px 6px; }
  .av-cab h1 { margin: 2px 0 0; font-size: 26px; }
  .av-cab h1 i { width: 34px; height: 34px; font-size: 18px; }
  .av-cab p { font-size: 14px; }
  .av-lado { gap: 8px; }
  .av-caja, .av-lado #ajustes { padding: 9px 14px; }
  .av-lado h3 { margin-bottom: 4px; font-size: 15px; }
  .av-lado p { font-size: 13px; line-height: 1.4; }
  .av-filtros input { margin-bottom: 2px; padding: 6px 10px; }
  .av-filtros button { margin-top: 4px; padding: 6px 10px; }
  .av-enlace { padding: 6px 0; }
  .av-enlace i { width: 30px; height: 30px; font-size: 14px; }
  .av-foto { display: none; }
}
`;
  document.head.appendChild(estilo);

  // Columnas: en el móvil la caja "av-cuerpo" no pinta nada (display: contents)
  const cuerpo = document.createElement('div');
  cuerpo.className = 'av-cuerpo';
  lista.before(cuerpo);
  cuerpo.appendChild(lista);
  const pie = main.querySelector('footer');

  main.insertAdjacentHTML('afterbegin',
    '<div class="av-cab"><svg viewBox="0 0 1440 300" preserveAspectRatio="none" aria-hidden="true">' +
    '<defs><linearGradient id="av-azul" x2="1" y2="1"><stop stop-color="#081f3f"/><stop offset="1" stop-color="#15508f"/></linearGradient></defs>' +
    '<path fill="url(#av-azul)" d="M0 0H1440V205C1150 285 900 160 620 220S180 300 0 250Z"/>' +
    '<path fill="none" stroke="#b8202a" stroke-width="3" vector-effect="non-scaling-stroke" d="M0 266C180 316 340 296 620 236S1150 301 1440 221"/></svg>' +
    '<div class="av-arriba"><img src="logo.png" alt="Frimancha Canarias"><a href="index.html">‹ Volver al inicio</a></div>' +
    '<div><h1><i>🔔</i>Avisos de tu centro</h1><p>Las novedades de seguridad, en un solo sitio.</p></div></div>');

  const enlace = (href, color, icono, titulo, texto) => '<a class="av-enlace" href="' + href + '"><i style="background:' + color + '">' + icono +
    '</i><div><b>' + titulo + '</b><span>' + texto + '</span></div></a>';
  // La foto es opcional: si se sube foto-avisos.jpg sustituye al dibujo
  const dibujo = '<svg viewBox="0 0 330 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="330" height="160" fill="#fdf0d5"/>' +
    '<path d="M118 112c14-14 11-30 14-52 4-42 62-42 66 0 3 22 0 38 14 52z" fill="#e39b0b"/><path d="M150 122a15 15 0 0 0 30 0z" fill="#0c2d57"/><circle cx="165" cy="24" r="9" fill="#0c2d57"/>' +
    '<g fill="none" stroke="#0c2d57" stroke-width="6" stroke-linecap="round"><path d="M95 45c-10 12-14 26-12 42M235 45c10 12 14 26 12 42M74 30c-17 20-23 44-20 68M256 30c17 20 23 44 20 68"/></g></svg>';

  cuerpo.insertAdjacentHTML('afterbegin',
    '<aside class="av-lado av-izq">' +
    '<div class="av-caja av-filtros"><h3>Buscar y filtrar</h3><input type="search" placeholder="Buscar en los avisos…" aria-label="Buscar en los avisos">' +
    '<button type="button" data-ver="todos" class="activo">Todos<b></b></button><button type="button" data-ver="nuevos">Sin leer<b></b></button>' +
    '<button type="button" data-ver="centro">De mi centro<b></b></button><button type="button" data-ver="general">Para todos los centros<b></b></button></div></aside>' +
    '<aside class="av-lado av-der"><div class="av-caja av-foto">' + dibujo + '</div>' +
    '<div class="av-caja av-ultima"><h3>¿Tienes algo que comunicar?</h3>' +
    enlace('accidente.html', '#b42318', '✚', 'Accidente o incidente', 'Comunicarlo ahora') +
    enlace('aviso-mantenimiento.html', '#b5530b', '🔧', 'Avería o desperfecto', 'Reporte a Mantenimiento') +
    enlace('participa.html', '#10756b', '💡', 'Proyecto Participa', 'Propón una mejora') + '</div></aside>');
  if (pie) { cuerpo.appendChild(pie); const salto = pie.querySelector('br'); if (salto) salto.before(' '); }
  const izquierda = document.querySelector('.av-izq');

  // El estado (activados / desactivar) pasa a la columna izquierda en PC y vuelve abajo en el móvil
  const sitio = document.createComment('ajustes');
  ajustes.before(sitio);
  const ancho = matchMedia('(min-width: 1000px)');
  const colocar = () => { if (ancho.matches) izquierda.prepend(ajustes); else sitio.after(ajustes); };
  ancho.addEventListener('change', colocar);
  colocar();

  const foto = new Image();
  foto.onload = () => { foto.alt = ''; document.querySelector('.av-foto').replaceChildren(foto); };
  foto.src = 'foto-avisos.jpg';

  const buscar = izquierda.querySelector('input'), botones = [...izquierda.querySelectorAll('[data-ver]')];
  const sinTildes = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const general = a => a.querySelector('small').textContent.includes('Todos los centros');
  const PASA = { todos: () => true, nuevos: a => a.classList.contains('nuevo'), centro: a => !general(a), general };
  let ver = 'todos';
  const nada = Object.assign(document.createElement('p'), { className: 'av-nada', textContent: 'No hay avisos con ese filtro.' });
  function filtrar() {
    const avisos = [...lista.querySelectorAll('article')], texto = sinTildes(buscar.value.trim());
    botones.forEach(b => {
      b.classList.toggle('activo', b.dataset.ver === ver);
      b.querySelector('b').textContent = avisos.filter(PASA[b.dataset.ver]).length;
    });
    let vistos = 0;
    avisos.forEach(a => {
      const si = !ancho.matches || (PASA[ver](a) && sinTildes(a.textContent).includes(texto));
      a.hidden = !si;
      if (si) vistos++;
    });
    if (avisos.length && !vistos) { if (!nada.parentNode) lista.appendChild(nada); } else nada.remove();
  }
  botones.forEach(b => b.onclick = () => { ver = b.dataset.ver; filtrar(); });
  buscar.oninput = filtrar;
  ancho.addEventListener('change', filtrar);
  // La lista llega de internet y se repinta sola: se vuelve a filtrar cada vez
  new MutationObserver(cambios => { if (cambios.some(c => [...c.addedNodes, ...c.removedNodes].some(n => n !== nada))) filtrar(); })
    .observe(lista, { childList: true });
  filtrar();
})();
