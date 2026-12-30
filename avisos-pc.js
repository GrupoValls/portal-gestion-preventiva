// Página de avisos en PC (pantallas anchas): cuatro botones para filtrar y el móvil a la derecha.
// En el móvil no cambia nada. Se carga después de avisos.js.
(function () {
  const main = document.querySelector('main'), lista = document.getElementById('historial'),
    ajustes = document.getElementById('ajustes');
  if (!main || !lista || !ajustes) return;

  const DIBUJO = {
    todos: '<path d="M22 12h-6l-2 3h-4l-2-3H2M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.500-6.900A2 2 0 0 0 16.800 4H7.200a2 2 0 0 0-1.700 1.100z"/>',
    nuevos: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.700 21a2 2 0 0 1-3.400 0"/>',
    centro: '<path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    general: '<path d="M3 11l18-7v16L3 13zM7 14v5a2 2 0 0 0 4 0v-3.500"/>'
  };
  const svg = k => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + DIBUJO[k] + '</svg>';
  const fondoIcono = k => 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    svg(k).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"').replace('currentColor', '#fff')) + '")';
  const FILTROS = [['todos', 'Todos', 'Todo el historial', '#0b4f9c'], ['nuevos', 'Sin leer', 'Lo que no has visto', '#b42318'],
    ['centro', 'De mi centro', 'Solo tu centro', '#10756b'], ['general', 'Para todos', 'Avisos generales', '#b5530b']];

  const estilo = document.createElement('style');
  estilo.textContent = `
.av-fondo, .av-lienzo { display: none; }
@media (min-width: 1000px) {
  html, body { height: 100%; overflow: hidden; }
  body { margin: 0; background: #f6f8fb; font-family: Inter, "Segoe UI", system-ui, Arial, sans-serif; color: #0c2d57; }
  main { position: relative; display: block; max-width: none; min-height: 0; height: 100vh; height: 100dvh; margin: 0; padding: 0; overflow: hidden; background: none; }
  main > header, main > footer { display: none; }
  .av-fondo { display: block; position: absolute; left: 0; top: 0; width: 100%; height: 48%; }
  .av-fondo svg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
  .av-fondo img { position: absolute; left: 0; top: 20px; width: 100%; transform: rotate(-8deg); opacity: .085; pointer-events: none; }
  .av-lienzo { display: block; position: absolute; left: 0; top: 0; width: 1440px; height: 800px; transform-origin: 0 0; }
  .av-lienzo > * { position: absolute; box-sizing: border-box; }
  .av-titulo { left: 80px; top: 60px; color: #fff; }
  .av-titulo h1 { margin: 0; font-size: 42px; font-weight: 600; color: #fff; }
  .av-titulo p { margin: 8px 0 0; font-size: 18px; color: #d6e4f7; }
  .av-volver { left: 80px; top: 24px; }
  .av-botones { left: 80px; top: 320px; width: 740px; display: grid; grid-template-columns: 1fr 1fr; gap: 26px 20px; }
  .av-botones button { display: flex; align-items: center; gap: 18px; width: 100%; margin: 0; padding: 14px 28px 14px 14px; border: 0; border-radius: 60px; background: #fff; color: #0c2d57; font-family: inherit; text-align: left; cursor: pointer; box-shadow: 0 8px 22px rgba(12,45,87,.14); transition: transform .15s; }
  .av-botones button:hover { transform: translateY(-3px); }
  .av-botones button[aria-pressed=true] { outline: 3px solid var(--c); }
  .av-botones i { display: flex; flex: none; align-items: center; justify-content: center; width: 64px; height: 64px; border-radius: 50%; background: var(--c); color: #fff; }
  .av-botones i svg { width: 32px; height: 32px; }
  .av-botones b { display: block; font-size: 20px; font-weight: 600; }
  .av-botones small { display: block; font-size: 14px; color: #667085; }
  .av-botones em { margin-left: auto; font-style: normal; font-size: 24px; font-weight: 600; color: var(--c); }
  .av-estado { left: 80px; top: 610px; width: 740px; }
  .av-estado #ajustes { position: static; display: flex; justify-content: space-between; align-items: center; gap: 14px; max-width: none; margin: 0; padding: 14px 16px 14px 26px; border: 0; border-radius: 44px; background: #fff; box-shadow: 0 8px 22px rgba(12,45,87,.14); font-size: 16px; }
  .av-estado #ajustes:empty { display: none; }
  .av-estado #ajustes p { margin: 0; }
  .av-estado #ajustes small { color: #667085; }
  .av-estado #ajustes button { flex: none; margin: 0; padding: 11px 22px; border: 1px solid #c6d6ec; border-radius: 30px; background: #fff; color: #0c2d57; font: 600 15px inherit; cursor: pointer; }
  .av-pie { left: 0; bottom: 10px; width: 100%; text-align: center; font-size: 12px; color: #98a2b3; }
  .av-tel { left: 960px; top: 80px; width: 350px; height: 690px; display: flex; flex-direction: column; border: 10px solid #101828; border-radius: 50px; background: linear-gradient(180deg, #2f4e78, #0c2d57); box-shadow: 0 26px 60px rgba(12,45,87,.35); overflow: hidden; }
  .av-tel::before { content: ""; position: absolute; left: 50%; top: 10px; width: 96px; height: 24px; margin-left: -48px; border-radius: 20px; background: #101828; }
  .av-hora { flex: none; padding: 46px 0 14px; text-align: center; color: #fff; font-size: 46px; font-weight: 400; line-height: 1.1; }
  .av-hora small { display: block; font-size: 13px; color: #d6e4f7; }
  .av-tel #historial { flex: 1; min-height: 0; overflow-y: auto; padding: 0 12px 16px; border: 0; background: none; box-shadow: none; }
  .av-tel #historial article { position: relative; margin: 0 0 10px; padding: 12px 12px 12px 60px; border: 0; border-radius: 18px; background: #fff; color: #0c2d57; box-shadow: none; }
  .av-tel #historial article::before { content: ""; position: absolute; left: 11px; top: 12px; width: 38px; height: 38px; border-radius: 11px; background: #10756b ${fondoIcono('centro')} center/21px no-repeat; }
  .av-tel #historial article[data-tipo=general]::before { background: #b5530b ${fondoIcono('general')} center/21px no-repeat; }
  .av-tel #historial article.nuevo { background: #fff5f5; box-shadow: 0 0 0 2px #e0201c; }
  .av-tel #historial article.nuevo::before { background: #b42318 ${fondoIcono('nuevos')} center/21px no-repeat; }
  .av-tel #historial article small { font-size: 11px; color: #667085; }
  .av-tel #historial article b { display: block; margin-top: 3px; font-size: 14px; font-weight: 600; }
  .av-tel #historial article p { margin: 3px 0 0; font-size: 12.500px; line-height: 1.4; color: #475467; }
  .av-tel #historial .vacio { color: #d6e4f7; }
}
`;
  document.head.appendChild(estilo);

  const crear = html => { const t = document.createElement('template'); t.innerHTML = html; return t.content.firstElementChild; };
  const fondo = crear('<div class="av-fondo"><svg viewBox="0 0 1440 380" preserveAspectRatio="none" aria-hidden="true">' +
    '<path fill="#0e3565" d="M0 0H1440V190C1150 300 850 170 620 240S180 360 0 300Z"/>' +
    '<path fill="none" stroke="#b8202a" stroke-width="4" vector-effect="non-scaling-stroke" d="M0 300C180 360 390 310 620 240S1150 300 1440 190"/></svg>' +
    '<img src="marca.png" alt="Frimancha Canarias"></div>');
  const lienzo = crear('<div class="av-lienzo">' +
    '<a class="av-volver" href="index.html">‹ Portal</a>' +
    '<div class="av-titulo"><h1>Avisos</h1><p>Las novedades de seguridad de tu centro</p></div>' +
    '<div class="av-botones">' + FILTROS.map(([id, nombre, texto, color]) => '<button type="button" data-ver="' + id + '" style="--c:' + color + '"><i>' + svg(id) +
      '</i><span><b>' + nombre + '</b><small>' + texto + '</small></span><em>0</em></button>').join('') + '</div>' +
    '<div class="av-estado"></div>' +
    '<div class="av-tel"><div class="av-hora"></div></div>' +
    '<div class="av-pie">© 2027 Frimancha Canarias</div></div>');
  main.prepend(fondo, lienzo);
  const tel = lienzo.querySelector('.av-tel'), estado = lienzo.querySelector('.av-estado'),
    botones = [...lienzo.querySelectorAll('[data-ver]')];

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
  const ancho = matchMedia('(min-width: 1000px)');
  let ver = 'todos';

  function pintar() {
    const avisos = [...lista.querySelectorAll('article')];
    botones.forEach(b => {
      b.setAttribute('aria-pressed', b.dataset.ver === ver);
      b.querySelector('em').textContent = avisos.filter(PASA[b.dataset.ver]).length;
    });
    avisos.forEach(a => {
      a.dataset.tipo = general(a) ? 'general' : 'centro';
      a.hidden = ancho.matches && !PASA[ver](a);
    });
    lista.scrollTop = 0;
  }
  botones.forEach(b => b.onclick = () => { ver = b.dataset.ver; pintar(); });

  // Todo se ajusta al tamaño de la pantalla
  function encajar() {
    if (!ancho.matches) return;
    const w = document.documentElement.clientWidth, h = innerHeight, s = Math.min(w / 1440, h / 800);
    lienzo.style.transform = 'translate(' + (w - 1440 * s) / 2 + 'px,' + (h - 800 * s) / 2 + 'px) scale(' + s + ')';
  }
  addEventListener('resize', encajar);

  // En PC la lista va dentro del móvil y el estado (activados / desactivar) bajo los botones
  const sitioLista = document.createComment('lista'), sitioAjustes = document.createComment('ajustes');
  lista.before(sitioLista);
  ajustes.before(sitioAjustes);
  const colocar = () => {
    if (ancho.matches) { tel.appendChild(lista); estado.appendChild(ajustes); }
    else { sitioLista.after(lista); sitioAjustes.after(ajustes); }
    pintar();
    encajar();
  };
  ancho.addEventListener('change', colocar);
  colocar();
  // La lista llega de internet y se repinta sola: se recuenta cada vez
  new MutationObserver(pintar).observe(lista, { childList: true });
})();
