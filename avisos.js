// Botón "Activar avisos" de la portada
(function () {
  const SERVICIO = 'https://avisos-prevencion.frimanchaprl.workers.dev';
  const CENTROS = ['Frimancha / Montesano La Esperanza', 'Frimancha La Laguna El Ortigal',
    'Frimancha Gran Canaria', 'Frimancha / Roper Lanzarote'];
  const caja = document.getElementById('avisos');
  if (!caja) return;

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
  document.head.appendChild(estilo);

  const dialogo = document.createElement('dialog');
  dialogo.id = 'despedida';
  dialogo.innerHTML = '<div class="cara">😢</div><h3>¿Seguro?</h3><p>¡Te echaremos de menos!</p>' +
    '<button type="button" class="quedo">Me quedo 😊</button><button type="button" class="adios">Desactivar avisos</button>';
  document.body.appendChild(dialogo);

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
    caja.innerHTML = '<p><b>🔔 Avisos en tu móvil</b><br>Entérate de las novedades de seguridad de tu centro.</p>' +
      '<select aria-label="Tu centro" hidden><option value="">Elige tu centro</option>' +
      CENTROS.map(c => '<option>' + c + '</option>').join('') + '</select>' +
      '<button type="button">Activar avisos</button><p class="nota-avisos" role="status"></p>';
    const centro = caja.querySelector('select'), boton = caja.querySelector('button'),
      nota = caja.querySelector('.nota-avisos');
    centro.value = leer('centro');
    // Primero solo el botón; al pulsarlo se pide el centro y se confirma
    nota.textContent = mensaje || '';
    boton.onclick = async () => {
      if (!compatible) {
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
        pintarActivo(centro.value);
      } catch (error) {
        boton.disabled = false;
        nota.textContent = 'No se han podido activar. Inténtalo otra vez.';
      }
    };
  }

  function pintarActivo(centro) {
    caja.innerHTML = '<div class="fila-avisos"><p><b>✅ Avisos activados</b><br><small></small></p>' +
      '<button type="button" class="suave">Desactivar</button></div>';
    caja.querySelector('small').textContent = centro;
    caja.querySelector('button').onclick = () => dialogo.showModal();
  }

  dialogo.querySelector('.quedo').onclick = () => dialogo.close();
  dialogo.querySelector('.adios').onclick = async () => {
    dialogo.close();
    try {
      const s = await suscripcionActual();
      if (s) {
        await llamar('/baja', { endpoint: s.endpoint });
        await s.unsubscribe();
      }
      anotar('destino', '');
      pintarApagado('Avisos desactivados. Puedes volver cuando quieras.');
    } catch (error) {
      pintarActivo(leer('centro'));
      alert('No se han podido desactivar. Inténtalo otra vez.');
    }
  };

  // Al abrir la portada: comprueba si ya estaban activados
  (async () => {
    pintarApagado();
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
