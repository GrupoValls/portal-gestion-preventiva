/* Para todas las páginas: botón "Volver" flotante y aviso para usar el móvil en vertical */
(function () {
  const datos = new URLSearchParams(location.search);
  // Talleres externos: sin enlace al portal
  const fuera = datos.has('externo') || (datos.has('id') && /permiso-/.test(location.pathname));
  const estilo = document.createElement('style');
  estilo.textContent =
    '.vuelve-original{visibility:hidden!important}' +
    '#volver{position:fixed;z-index:90;left:10px;top:calc(8px + env(safe-area-inset-top));box-sizing:border-box;width:auto;margin:0;padding:9px 18px 9px 14px;border:1px solid #d5dde6;border-radius:30px;background:#fff;color:#0c2d57;font:700 14px/1.2 system-ui,"Segoe UI",Roboto,Arial,sans-serif;text-decoration:none;cursor:pointer;box-shadow:0 4px 14px rgba(8,31,63,.3)}' +
    '#volver[hidden]{display:none}' +
    '@media (min-width:1000px){#volver{left:auto;right:28px;top:20px;font-size:15px}}';
  document.head.appendChild(estilo);

  const boton = document.createElement('a');
  boton.id = 'volver'; boton.href = '#'; boton.textContent = '‹ Volver'; boton.hidden = true;
  document.body.append(boton);

  let destino = null;
  function revisar() {
    destino = null;
    document.querySelectorAll('a, button').forEach(e => {
      if (e === boton || e.closest('#velo, #pc-menu, #chat-caja')) return;
      if (!/^(‹\s*\S|Volver al inicio)/.test(e.textContent.trim())) return;
      if (!e.classList.contains('vuelve-original')) e.classList.add('vuelve-original');
      // Solo cuenta el que está en la parte de la página que se está viendo
      if (!e.closest('[hidden]') && e.parentElement.getClientRects().length) destino = e;
    });
    const ocultar = !destino || fuera;
    if (boton.hidden !== ocultar) boton.hidden = ocultar;
  }
  boton.onclick = e => { e.preventDefault(); if (destino) destino.click(); };
  let pendiente = false;
  const pronto = () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => { pendiente = false; revisar(); });
  };
  new MutationObserver(pronto).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  addEventListener('hashchange', pronto);
  addEventListener('resize', pronto);
  addEventListener('load', pronto);
  revisar();

  // Móvil tumbado: aviso suave. Se mira la orientación del aparato (no la de la ventana, que cambia al salir el teclado)
  const movil = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600;
  if (movil) {
    const css = document.createElement('style');
    css.textContent =
      '#girar{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(255,255,255,.78);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);color:#0c2d57;text-align:center;font:600 18px/1.3 system-ui,"Segoe UI",Roboto,Arial,sans-serif;letter-spacing:.3px;touch-action:none}' +
      '#girar[hidden]{display:none}#girar svg{width:64px;height:64px;fill:none;stroke:#0c2d57;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}' +
      '#girar i{width:36px;height:3px;border-radius:3px;background:#b8202a}';
    document.head.appendChild(css);
    const girar = document.createElement('div');
    girar.id = 'girar'; girar.hidden = true;
    girar.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="21" y="12" width="22" height="40" rx="5"/><path d="M29 46h6M8 26a26 26 0 0 1 8-14M16 12H9M16 12v7M56 38a26 26 0 0 1-8 14M48 52h7M48 52v-7"/></svg>Usa el móvil en vertical<i></i>';
    document.body.append(girar);
    const vertical = () => {
      girar.hidden = !(screen.orientation ? screen.orientation.type.startsWith('landscape') : Math.abs(window.orientation || 0) === 90);
    };
    if (screen.orientation) screen.orientation.addEventListener('change', vertical);
    addEventListener('orientationchange', vertical);
    addEventListener('resize', vertical);
    vertical();
  }
})();
