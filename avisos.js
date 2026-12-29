// Avisos: activación e indicador en la portada, y historial en avisos.html
(function () {
  const SERVICIO = 'https://avisos-prevencion.frimanchaprl.workers.dev';
  const CENTROS = ['Frimancha / Montesano La Esperanza', 'Frimancha La Laguna El Ortigal',
    'Frimancha Gran Canaria', 'Frimancha / Roper Lanzarote'];
  const caja = document.getElementById('avisos'), lista = document.getElementById('historial');
  if (!caja && !lista) return;

  const leer = k => { try { return localStorage.getItem('frimancha_avisos_' + k) || ''; } catch (e) { return ''; } };
  const anotar = (k, v) => { try { localStorage.setItem('frimancha_avisos_' + k, v); } catch (e) {} };

  const estilo = document.createElement('style');
  estilo.textContent = `
    #avisos { margin: 4px 0 0; padding: 14px; border: 2px solid #f0c25c; border-radius: 16px; background: #fff8e8; }
    #avisos p { margin: 0; line-height: 1.4; }
    #avisos .fila-avisos { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    #avisos button, #avisos select, #despedida button { box-sizing: border-box; font: inherit; font-size: 16px; border-radius: 10px; }
    #avisos select[hidden] { display: none; }
    #avisos select { width: 100%; margin: 10px 0 0; padding: 11px; border: 1px solid #aab; background: #fff; }
    #avisos button { margin-top: 10px; width: 100%; padding: 13px; border: 0; background: #0b4f9c; color: #fff; font-weight: bold; cursor: pointer; }
    #avisos button.suave { width: auto; margin: 0; padding: 8px 12px; border: 1px solid #aab; background: #fff; color: #555; font-weight: normal; font-size: 14px; }
    #avisos button:disabled { opacity: .6; }
    #avisos .nota-avisos:empty { display: none; }
    #avisos .nota-avisos { margin-top: 8px; font-size: .85rem; color: #8a5a00; }
    #despedida { max-width: 320px; padding: 24px 20px; border: 0; border-radius: 18px; text-align: center; font-family: Arial, sans-serif; box-shadow: 0 10px 40px rgba(0,0,0,.3); }
    #despedida::backdrop { background: rgba(0,0,0,.45); }
    #despedida .cara { font-size: 3.5rem; }
    #despedida button { display: block; width: 100%; margin-top: 10px; padding: 13px; cursor: pointer; }
    #despedida .quedo { border: 0; background: #0b4f9c; color: #fff; font-weight: bold; }
    #despedida .adios { border: 1px solid #ccc; background: #fff; color: #666; }
  `;
  estilo.textContent += `
    .portal #avisos:has(> .acceso) { padding: 0; border: 0; background: none; }
    .portal #avisos a.acceso { position: relative; display: flex; gap: 14px; align-items: center; margin: 0; padding: 18px; border: 0; border-radius: 16px; background: #27457a; color: #fff; font-size: 1.2rem; font-weight: bold; text-decoration: none; }
    .portal #avisos a.acceso:hover, .portal #avisos a.acceso:focus { background: #27457a; filter: brightness(1.1); }
    #avisos a.acceso > span { font-size: 2.1rem; }
    #avisos a.acceso small { display: block; margin-top: 3px; font-size: .8rem; font-weight: normal; }
    #avisos a.acceso .punto { position: absolute; top: -7px; right: -5px; box-sizing: border-box; min-width: 26px; height: 26px; padding: 0 6px; border: 3px solid #fff; border-radius: 13px; background: #e0201c; color: #fff; font-size: .8rem; line-height: 20px; text-align: center; }
    .portal #avisos a.anteriores { margin: 8px 0 0; padding: 4px; border: 0; background: none; color: #0b4f9c; font-size: .9rem; text-align: center; text-decoration: underline; }
  `;
  document.head.appendChild(estilo);

  const dialogo = document.createElement('dialog');
  dialogo.id = 'despedida';
  dialogo.innerHTML = '<div class="cara">😢</div><h3>¿Seguro?</h3><p>¡Te echaremos de menos!</p>' +
    '<button type="button" class="quedo">Me quedo 😊</button><button type="button" class="adios">Desactivar avisos</button>';
  document.body.appendChild(dialogo);

  // En el ordenador no llegan notificaciones: basta con el punto rojo al entrar en el portal
  const esPc = !/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) &&
    !(/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const compatible = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const llamar = async (ruta, datos) => {
    const r = await (await fetch(SERVICIO + ruta, datos && { method: 'POST',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) })).json();
    if (!r.ok) throw new Error(r.error);
    return r;
  };
  const suscripcionActual = async () => {
    const registro = await navigator.serviceWorker.getRegistration();
    return registro ? registro.pushManager.getSubscription() : null;
  };
  const claveBytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

  function pintarApagado(mensaje) {
    caja.innerHTML = '<p><b>🔔 ' + (esPc ? 'Avisos de tu centro' : 'Avisos en tu móvil') + '</b><br>' +
      (esPc ? 'Al entrar en el portal, un punto rojo te indicará las novedades.' : 'Entérate de las novedades de seguridad de tu centro.') + '</p>' +
      '<select aria-label="Tu centro" hidden><option value="">Elige tu centro</option>' +
      CENTROS.map(c => '<option>' + c + '</option>').join('') + '</select>' +
      '<button type="button">Activar avisos</button><p class="nota-avisos" role="status"></p>' +
      '<a class="anteriores" href="avisos.html">Ver avisos anteriores</a>';
    const centro = caja.querySelector('select'), boton = caja.querySelector('button'),
      nota = caja.querySelector('.nota-avisos');
    centro.value = leer('centro');
    // Primero solo el botón; al pulsarlo se pide el centro y se confirma
    nota.textContent = mensaje || '';
    boton.onclick = async () => {
      if (!compatible && !esPc) {
        nota.textContent = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)
          ? 'En iPhone o iPad: instala primero la app (botón "Instalar la app", justo encima), ábrela desde su icono y actívalos allí.'
          : 'Este navegador no permite avisos. Prueba con Chrome.';
        return;
      }
      if (centro.hidden) {
        centro.hidden = false;
        boton.textContent = 'Confirmar';
        nota.textContent = '';
        centro.focus();
        return;
      }
      if (!centro.value) { nota.textContent = 'Elige tu centro y pulsa Confirmar.'; return; }
      if (esPc) {
        anotar('centro', centro.value);
        anotar('destino', 'pc');
        anotar('visto', String(Date.now()));
        pintarActivo(centro.value);
        return;
      }
      boton.disabled = true;
      nota.textContent = 'Activando…';
      try {
        if (await Notification.requestPermission() !== 'granted') {
          boton.disabled = false;
          nota.textContent = 'Los avisos están bloqueados. Permítelos en los ajustes del navegador para este sitio.';
          return;
        }
        await navigator.serviceWorker.register('sw.js');
        const registro = await navigator.serviceWorker.ready;
        const { clave } = await llamar('/clave');
        const s = await registro.pushManager.getSubscription() ||
          await registro.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: claveBytes(clave) });
        await llamar('/alta', { suscripcion: s.toJSON(), centro: centro.value });
        anotar('centro', centro.value);
        anotar('destino', s.endpoint);
        // Lo anterior a activar no cuenta como pendiente de leer
        anotar('visto', String(Date.now()));
        pintarActivo(centro.value);
      } catch (error) {
        boton.disabled = false;
        nota.textContent = 'No se han podido activar. Inténtalo otra vez.';
      }
    };
  }

  const historial = () => llamar('/historial?centro=' + encodeURIComponent(leer('centro')));
  const sinLeer = a => a.f > Number(leer('visto') || 0);

  // Portada con los avisos activados: un acceso como los demás, con punto rojo si hay sin leer
  function pintarActivo(centro) {
    caja.innerHTML = '<a class="acceso" href="avisos.html"><span>🔔</span><div>Avisos<small></small></div></a>';
    caja.querySelector('small').textContent = 'Novedades de tu centro';
    marcar();
  }

  async function marcar() {
    const acceso = caja && caja.querySelector('.acceso');
    if (!acceso) return;
    try {
      const n = (await historial()).avisos.filter(sinLeer).length;
      let punto = acceso.querySelector('.punto');
      if (!n) { if (punto) punto.remove(); return; }
      if (!punto) { punto = document.createElement('b'); punto.className = 'punto'; acceso.appendChild(punto); }
      punto.textContent = n > 9 ? '9+' : n;
      punto.setAttribute('aria-label', n + ' sin leer');
    } catch (e) {}
  }

  // Pantalla de avisos: la lista, y abajo el estado con la opción de desactivar
  async function pintarHistorial() {
    try {
      const { avisos } = await historial();
      lista.innerHTML = avisos.length ? '' : '<p class="vacio">Todavía no hay avisos.</p>';
      avisos.forEach(a => {
        const tarjeta = document.createElement('article');
        if (sinLeer(a)) tarjeta.className = 'nuevo';
        [['small', new Date(a.f).toLocaleString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) +
          ' · ' + (a.centro || 'Todos los centros')], ['b', a.titulo], ['p', a.mensaje]].forEach(([etiqueta, texto]) =>
          tarjeta.appendChild(Object.assign(document.createElement(etiqueta), { textContent: texto })));
        lista.appendChild(tarjeta);
      });
      // Solo cuenta como leído si la pantalla está a la vista
      if (avisos.length && document.visibilityState === 'visible') anotar('visto', String(avisos[0].f));
      if (navigator.clearAppBadge) navigator.clearAppBadge().catch(() => {});
    } catch (e) {
      lista.innerHTML = '<p class="vacio">No se han podido cargar los avisos. Comprueba la conexión.</p>';
    }
  }

  async function pintarAjustes() {
    const ajustes = document.getElementById('ajustes');
    let activo = false;
    try { activo = esPc ? leer('destino') === 'pc' : compatible && Notification.permission === 'granted' && !!leer('destino') && !!await suscripcionActual(); } catch (e) {}
    if (!activo) {
      ajustes.innerHTML = '<p>No tienes los avisos activados en este dispositivo. <a href="index.html">Activarlos en la portada</a></p>';
      return;
    }
    ajustes.innerHTML = '<p>✅ Avisos activados<br><small></small></p><button type="button">Desactivar</button>';
    ajustes.querySelector('small').textContent = leer('centro');
    ajustes.querySelector('button').onclick = () => dialogo.showModal();
  }

  dialogo.querySelector('.quedo').onclick = () => dialogo.close();
  dialogo.querySelector('.adios').onclick = async () => {
    dialogo.close();
    try {
      const s = esPc ? null : await suscripcionActual();
      if (s) {
        await llamar('/baja', { endpoint: s.endpoint });
        await s.unsubscribe();
      }
      anotar('destino', '');
      pintarAjustes();
    } catch (error) {
      alert('No se han podido desactivar. Inténtalo otra vez.');
    }
  };

  // Al volver a la app, o si llega un aviso con ella abierta, se actualiza
  const actualizar = () => { if (lista) pintarHistorial(); else marcar(); };
  addEventListener('pageshow', e => { if (e.persisted) actualizar(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') actualizar(); });
  if (compatible && navigator.serviceWorker.addEventListener) navigator.serviceWorker.addEventListener('message', actualizar);

  if (lista) {
    pintarHistorial();
    pintarAjustes();
    return;
  }

  // Al abrir la portada: comprueba si ya estaban activados
  (async () => {
    pintarApagado();
    if (esPc) {
      if (leer('destino') === 'pc') pintarActivo(leer('centro'));
      // Con el portal abierto, se comprueba cada dos minutos si hay novedades
      setInterval(marcar, 120000);
      return;
    }
    if (!compatible || Notification.permission !== 'granted' || !leer('destino')) return;
    try {
      const s = await suscripcionActual();
      if (!s) return;
      pintarActivo(leer('centro'));
      // Si el móvil ha cambiado su dirección de avisos, se vuelve a registrar
      if (s.endpoint !== leer('destino')) {
        await llamar('/alta', { suscripcion: s.toJSON(), centro: leer('centro') });
        anotar('destino', s.endpoint);
      }
    } catch (e) {}
  })();
})();
