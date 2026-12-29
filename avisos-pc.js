// Página de avisos en PC (pantallas anchas): el tablón de corcho, los círculos para filtrar y el móvil.
// En el móvil no cambia nada. Se carga después de avisos.js.
(function () {
  const main = document.querySelector('main'), lista = document.getElementById('historial'),
    ajustes = document.getElementById('ajustes');
  if (!main || !lista || !ajustes) return;

  const estilo = document.createElement('style');
  estilo.textContent = `
.av-cab, .av-pc { display: none; }
@media (min-width: 1000px) {
  html, body { height: 100%; overflow: hidden; }
  body { margin: 0; background: #f6f8fb; font-family: Inter, system-ui, "Segoe UI", Arial, sans-serif; color: #0c2d57; }
  main { display: flex; flex-direction: column; max-width: none; min-height: 0; height: 100vh; height: 100dvh; margin: 0; padding: 0; background: none; }
  main > header, main > footer { display: none; }
  .av-cab { display: block; flex: none; position: relative; height: 150px; padding: 18px max(30px, calc(50% - 550px)) 0; color: #fff; }
  .av-cab > svg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
  .av-cab > div { position: relative; display: flex; align-items: flex-start; gap: 22px; }
  .av-cab img { width: 118px; padding: 6px 8px; background: #fff; border-radius: 10px; }
  .av-cab h1 { margin: 4px 0; font-size: 30px; font-weight: 900; color: #fff; }
  .av-cab p { margin: 0; font-size: 14px; color: #d6e4f7; }
  .av-cab a { margin: 6px 0 0 auto; padding: 10px 20px; border-radius: 30px; background: #fff; color: #0c2d57; font-size: 14px; font-weight: 800; text-decoration: none; }
  .av-pc.av-cuerpo { display: grid; flex: 1; min-height: 0; justify-content: center; grid-template-columns: minmax(0, 700px) 320px; grid-template-rows: minmax(0, 1fr); column-gap: 44px; padding: 0 30px 14px; }
  .av-izq { display: flex; flex-direction: column; gap: 12px; min-height: 0; }
  .av-circulos { display: flex; justify-content: space-around; flex: none; padding-bottom: 12px; }
  .av-circulos button { display: flex; flex-direction: column; align-items: center; width: 130px; padding: 0; border: 0; background: none; color: #0c2d57; font: 800 14px Inter, system-ui, "Segoe UI", Arial, sans-serif; cursor: pointer; }
  .av-circulos button:nth-child(even) { position: relative; top: 12px; }
  .av-circulos i { display: flex; align-items: center; justify-content: center; width: 72px; height: 72px; margin-bottom: 5px; border: 5px solid var(--c); border-radius: 50%; background: #fff; box-shadow: 0 6px 16px rgba(12,45,87,.16); font-size: 30px; font-style: normal; transition: transform .15s; }
  .av-circulos button:hover i { transform: translateY(-4px); }
  .av-circulos button[aria-pressed=true] i { background: var(--c); box-shadow: 0 0 0 4px #fff, 0 0 0 7px var(--c); }
  .av-circulos small { font-size: 12px; font-weight: 400; color: #667085; }
  .av-tablon { display: flex; flex-wrap: wrap; flex: 1; min-height: 0; max-height: 390px; overflow-y: auto; align-content: flex-start; justify-content: center; gap: 22px 20px; padding: 22px 18px; border: 10px solid #8a6440; border-radius: 16px; background: #c99a6b; box-shadow: inset 0 0 34px rgba(0,0,0,.25); }
  .av-nota { position: relative; box-sizing: border-box; width: 190px; height: 148px; overflow: hidden; padding: 20px 13px 8px; border: 0; background: var(--papel); color: #0c2d57; font-family: inherit; text-align: left; box-shadow: 0 8px 14px rgba(0,0,0,.28); transform: rotate(var(--giro)); cursor: pointer; transition: transform .15s; }
  .av-nota:hover, .av-nota:focus-visible, .av-nota.sel { transform: rotate(0) scale(1.05); }
  .av-nota.sel { outline: 3px solid #0c2d57; }
  .av-nota::before { content: ""; position: absolute; left: 50%; top: 5px; width: 15px; height: 15px; margin-left: -8px; border-radius: 50%; background: #2b5d9e; box-shadow: 0 3px 4px rgba(0,0,0,.4); }
  .av-nota.nuevo::before { background: #d92d20; }
  .av-nota b { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 14px; line-height: 1.25; }
  .av-nota span { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; margin-top: 6px; font-size: 12px; line-height: 1.35; color: #344054; }
  .av-nota small { position: absolute; left: 13px; right: 13px; bottom: 7px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-size: 10.5px; color: #667085; }
  .av-tablon > p { align-self: center; margin: 0; padding: 14px 18px; background: #fff; font-size: 14px; }
  .av-pc #ajustes { position: static; flex: none; display: flex; justify-content: space-between; align-items: center; max-width: none; margin: 0; padding: 9px 16px; border-radius: 14px; border: 2px solid #0c2d57; background: #fff; box-shadow: none; font-size: 13.5px; }
  .av-pc #ajustes:empty { display: none; }
  .av-pc #ajustes small { display: inline; margin-left: 8px; color: #667085; }
  .av-pc #ajustes br { display: none; }
  .av-pie { flex: none; margin-top: auto; text-align: center; font-size: 11px; color: #98a2b3; }
  .av-tel { display: flex; flex-direction: column; min-height: 0; max-height: 600px; margin-top: -42px; position: relative; border: 9px solid #101828; border-radius: 42px; background: linear-gradient(180deg, #2f4e78, #0c2d57); overflow: hidden; box-shadow: 0 18px 40px rgba(8,31,63,.35); }
  .av-hora { flex: none; padding: 14px 0 10px; text-align: center; color: #fff; font-size: 40px; font-weight: 300; line-height: 1.1; }
  .av-hora small { display: block; font-size: 12px; font-weight: 400; color: #d6e4f7; }
  .av-tel #historial { flex: 1; min-height: 0; overflow-y: auto; padding: 4px 10px 16px; border: 0; background: none; box-shadow: none; }
  .av-tel #historial article { position: relative; margin: 0 0 8px; padding: 10px 12px 10px 54px; border: 0; border-radius: 16px; background: #fff; color: #0c2d57; }
  .av-tel #historial article::before { content: "🔔"; position: absolute; left: 10px; top: 11px; display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 9px; background: #0c2d57; font-size: 16px; }
  .av-tel #historial article.nuevo { background: #fff5f5; box-shadow: 0 0 0 2px #e0201c; }
  .av-tel #historial article.nuevo::before { background: #b42318; }
  .av-tel #historial article.sel { background: #e3ecf9; box-shadow: 0 0 0 3px #ffd34d; }
  .av-tel #historial article small { font-size: 10.5px; }
  .av-tel #historial article b { margin-top: 2px; font-size: 13px; }
  .av-tel #historial article p { margin-top: 2px; font-size: 12px; color: #475467; }
  .av-tel #historial .vacio { color: #d6e4f7; }
}
@media (min-width: 1000px) and (max-height: 760px) {
  .av-cab { height: 118px; padding-top: 12px; }
  .av-cab img { width: 92px; }
  .av-cab h1 { margin: 0; font-size: 25px; }
  .av-circulos i { width: 54px; height: 54px; font-size: 23px; }
  .av-circulos button { font-size: 13px; }
  .av-nota { width: 176px; height: 128px; }
  .av-nota span { -webkit-line-clamp: 2; }
  .av-tablon { gap: 18px 16px; padding: 16px 12px; }
  .av-tel { margin-top: -26px; }
  .av-hora { padding: 8px 0 6px; font-size: 30px; }
}
`;
  document.head.appendChild(estilo);

  const crear = html => { const t = document.createElement('template'); t.innerHTML = html; return t.content.firstElementChild; };
  const cab = crear('<div class="av-cab"><svg viewBox="0 0 1440 170" preserveAspectRatio="none" aria-hidden="true">' +
    '<defs><linearGradient id="av-azul" x2="1" y2="1"><stop stop-color="#081f3f"/><stop offset="1" stop-color="#15508f"/></linearGradient></defs>' +
    '<path fill="url(#av-azul)" d="M0 0H1440V108C1140 166 900 92 612 126S180 178 0 148Z"/>' +
    '<path fill="none" stroke="#b8202a" stroke-width="3" vector-effect="non-scaling-stroke" d="M0 160C180 192 324 150 612 136S1140 178 1440 120"/></svg>' +
    '<div><img src="logo.png" alt="Frimancha Canarias"><section><h1>El tablón de tu centro</h1><p>Toca una nota y léela en el móvil.</p></section><a href="index.html">‹ Portal</a></div></div>');
  main.prepend(cab);

  const FILTROS = [['todos', '📬', 'Todos', '#0c2d57'], ['nuevos', '🔔', 'Sin leer', '#b42318'],
    ['centro', '📍', 'De mi centro', '#10756b'], ['general', '📡', 'Para todos', '#b5530b']];
  const cuerpo = crear('<div class="av-pc av-cuerpo"><div class="av-izq"><div class="av-circulos">' +
    FILTROS.map(([id, icono, nombre, color]) => '<button type="button" data-ver="' + id + '" aria-pressed="' + (id === 'todos') + '" style="--c:' + color + '"><i>' + icono + '</i>' + nombre + '<small></small></button>').join('') +
    '</div><div class="av-tablon"></div><div class="av-pie">Departamento de Bienestar y Prevención Laboral · © 2027 Frimancha Canarias</div></div>' +
    '<div class="av-tel"><div class="av-hora"></div></div></div>');
  cab.after(cuerpo);
  const izquierda = cuerpo.querySelector('.av-izq'), tablon = cuerpo.querySelector('.av-tablon'), tel = cuerpo.querySelector('.av-tel'),
    botones = [...cuerpo.querySelectorAll('[data-ver]')];

  // Reloj del móvil
  const reloj = () => {
    const ahora = new Date(), caja = tel.querySelector('.av-hora');
    caja.textContent = ahora.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    caja.appendChild(document.createElement('small')).textContent =
      ahora.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  };
  reloj();
  setInterval(reloj, 20000);

  const general = a => a.querySelector('small').textContent.includes('Todos los centros');
  const PASA = { todos: () => true, nuevos: a => a.classList.contains('nuevo'), centro: a => !general(a), general };
  const PAPEL = ['#ffe27a', '#ffc9c2', '#cfe8ff', '#d8f3d0', '#ffffff'], GIRO = [-3, 2.5, -1.5, 3, -2.5];
  let ver = 'todos';
  const ancho = matchMedia('(min-width: 1000px)');

  function marcar(aviso, nota) {
    cuerpo.querySelectorAll('.sel').forEach(e => e.classList.remove('sel'));
    aviso.classList.add('sel');
    nota.classList.add('sel');
    lista.scrollTo({ top: lista.scrollTop + aviso.getBoundingClientRect().top - lista.getBoundingClientRect().top - 4, behavior: 'smooth' });
  }

  function pintar() {
    const avisos = [...lista.querySelectorAll('article')];
    botones.forEach(b => {
      b.setAttribute('aria-pressed', b.dataset.ver === ver);
      const n = avisos.filter(PASA[b.dataset.ver]).length;
      b.querySelector('small').textContent = n + (n === 1 ? ' aviso' : ' avisos');
    });
    tablon.innerHTML = '';
    let vistos = 0;
    avisos.forEach((a, i) => {
      const si = !ancho.matches || PASA[ver](a);
      a.hidden = !si;
      if (!si) return;
      vistos++;
      const nota = crear('<button type="button" class="av-nota"><b></b><span></span><small></small></button>');
      nota.style.setProperty('--papel', PAPEL[i % 5]);
      nota.style.setProperty('--giro', GIRO[i % 5] + 'deg');
      if (a.classList.contains('nuevo')) nota.classList.add('nuevo');
      nota.querySelector('b').textContent = a.querySelector('b').textContent;
      nota.querySelector('span').textContent = a.querySelector('p').textContent;
      nota.querySelector('small').textContent = a.querySelector('small').textContent;
      nota.onclick = () => marcar(a, nota);
      tablon.appendChild(nota);
    });
    if (!vistos) {
      const vacio = tablon.appendChild(document.createElement('p'));
      const aviso = lista.querySelector('.vacio');
      vacio.textContent = avisos.length ? 'No hay avisos con ese filtro.' : aviso ? aviso.textContent : 'Cargando…';
    }
  }
  botones.forEach(b => b.onclick = () => { ver = b.dataset.ver; pintar(); });

  // En PC la lista va dentro del móvil y el estado (activados / desactivar) bajo el tablón
  const sitioLista = document.createComment('lista'), sitioAjustes = document.createComment('ajustes');
  lista.before(sitioLista);
  ajustes.before(sitioAjustes);
  const colocar = () => {
    if (ancho.matches) { tel.appendChild(lista); tablon.after(ajustes); }
    else { sitioLista.after(lista); sitioAjustes.after(ajustes); }
    pintar();
  };
  ancho.addEventListener('change', colocar);
  colocar();
  // La lista llega de internet y se repinta sola: se rehace el tablón cada vez
  new MutationObserver(pintar).observe(lista, { childList: true });
})();
