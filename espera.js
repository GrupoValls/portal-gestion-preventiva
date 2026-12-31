// Sin saltos: la página se enseña cuando ya está montada con su diseño
(function () {
  const raiz = document.documentElement;
  const oscura = /(registro-reunion|accion-formativa)/.test(location.pathname);
  const estilo = document.createElement('style');
  estilo.textContent = 'html.armando{background:' + (oscura ? '#0c2d57' : '#dfe5ec') + '!important}html.armando body{opacity:0!important}';
  // El "Volver al inicio" antiguo no se ve nunca: queda solo el botón flotante
  estilo.textContent += 'main header a[href="index.html"]:not(.x),main>p>a[href="index.html"]{visibility:hidden!important}';
  document.head.appendChild(estilo);
  raiz.classList.add('armando');
  const listo = () => raiz.classList.remove('armando');
  document.addEventListener('DOMContentLoaded', listo);
  setTimeout(listo, 5000);   // por si algo tarda demasiado en cargar
})();

// Rueda de espera: aparece en todos los formularios mientras se envía o se carga
(function () {
  const pedir = window.fetch.bind(window);
  let activas = 0, capa;

  function crear() {
    const estilo = document.createElement('style');
    estilo.textContent =
      '#espera{position:fixed;top:0;right:0;bottom:0;left:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;' +
      'padding:24px;background:rgba(255,255,255,.93);text-align:center;font-family:Arial,sans-serif;color:#0b4f9c}' +
      '#espera[hidden]{display:none}' +
      '#espera i{width:72px;height:72px;border:8px solid #cfdcee;border-top-color:#0b4f9c;border-radius:50%;animation:girar 1s linear infinite}' +
      '#espera b{margin-top:22px;font-size:1.3rem}' +
      '#espera span{margin-top:8px;color:#444}' +
      '@keyframes girar{to{transform:rotate(360deg)}}';
    document.head.appendChild(estilo);
    capa = document.createElement('div');
    capa.id = 'espera';
    capa.setAttribute('role', 'status');
    capa.innerHTML = '<i></i><b></b><span></span>';
    document.body.appendChild(capa);
  }

  window.fetch = async function (url, opciones) {
    // Las comprobaciones de la sesión ("accion") van por detrás: sin rueda
    if (String(url).indexOf('script.google.com') === -1 || /"accion":/.test((opciones && opciones.body) || '')) return pedir(url, opciones);
    const cargando = /"tipo":"(ver|permiso_ver)"/.test((opciones && opciones.body) || '');
    if (!capa) crear();
    capa.querySelector('b').textContent = cargando ? 'Cargando…' : 'Enviando…';
    capa.querySelector('span').textContent = cargando ? 'Espera unos segundos.' : 'Puede tardar unos segundos. No cierres esta página.';
    capa.hidden = false;
    activas++;
    try {
      // Se espera la respuesta completa antes de quitar la rueda
      const respuesta = await pedir(url, opciones);
      await respuesta.clone().text();
      return respuesta;
    } finally {
      if (--activas === 0) {
        capa.hidden = true;
        if (!cargando) window.scrollTo(0, 0); // para que se vea el mensaje final
      }
    }
  };
})();

// Taller externo y enlace de cierre del correo: sin acceso al resto del portal
(function () {
  const datos = new URLSearchParams(location.search);
  if (!datos.has('id') && !datos.has('externo')) return;
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('a[href="index.html"]').forEach(a => a.remove());
  });
})();

// Email: al escribir "@fri" se completa solo con @frimanchacanarias.es
(function () {
  const DOMINIO = 'frimanchacanarias.es';
  document.addEventListener('input', function (e) {
    const campo = e.target;
    if (!campo || campo.type !== 'email') return;
    if ((e.inputType || '').indexOf('delete') === 0) { delete campo.dataset.escrito; return; }
    const valor = campo.value;
    // Si ya se ha completado y la persona sigue escribiendo "mancha...", no se duplica
    let escrito = Number(campo.dataset.escrito || 0);
    const completo = campo.dataset.completo || '';
    if (escrito && valor.indexOf(completo) === 0) {
      const extra = valor.slice(completo.length).toLowerCase();
      if (extra && DOMINIO.substr(escrito, extra.length) === extra) {
        campo.value = completo;
        campo.dataset.escrito = escrito + extra.length;
        return;
      }
    }
    delete campo.dataset.escrito;
    const partes = valor.match(/^([^@\s]+)@(fri[a-z.]*)$/i);
    if (!partes || DOMINIO.indexOf(partes[2].toLowerCase()) !== 0) return;
    campo.value = partes[1] + '@' + DOMINIO;
    campo.dataset.completo = campo.value;
    campo.dataset.escrito = partes[2].length;
  }, true);
})();

// Android: la pantalla anterior se mantiene hasta que la nueva está montada y se funden (en iPhone no se toca nada)
(function () {
  if (!/Android/i.test(navigator.userAgent)) return;
  const estilo = document.createElement('style');
  estilo.textContent = '@view-transition{navigation:auto}::view-transition-old(root),::view-transition-new(root){animation-duration:.18s}';
  const espera = document.createElement('link');
  espera.rel = 'expect'; espera.href = '#fin-de-pagina'; espera.setAttribute('blocking', 'render');
  document.head.append(estilo, espera);
})();
