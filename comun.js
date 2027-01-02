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

  // Si se ha entrado desde el panel de Prevención, la flecha vuelve al panel
  let delPanel = false;
  try {
    if (/\/(index\.html)?$/.test(location.pathname) && location.hash !== '#panel') sessionStorage.removeItem('desde_panel');
    delPanel = !!sessionStorage.getItem('desde_panel') && /(gestion-mantenimiento|registro-reunion|accion-formativa)/.test(location.pathname);
  } catch (e) {}
  const alPanel = () => { location.href = 'index.html#panel'; };
  if (delPanel) {
    boton.textContent = '‹';
    boton.setAttribute('aria-label', 'Volver al panel');
    boton.className = 'redondo';
    estilo.textContent += '#volver.redondo{left:10px;right:auto;width:42px;height:42px;padding:0 2px 4px 0;border-radius:50%;font-size:28px;line-height:1}' +
      '#volver.redondo:not([hidden]){display:flex;align-items:center;justify-content:center}#salir{display:none}' +
      (/gestion-mantenimiento/.test(location.pathname) ? '.top{padding-left:64px!important}' : '');
    // Cualquier enlace a la portada lleva también al panel
    document.addEventListener('click', e => {
      if (!e.target.closest('a[href="index.html"]')) return;
      e.preventDefault();
      alPanel();
    }, true);
  }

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
    const ocultar = (!destino && !delPanel) || fuera;
    if (boton.hidden !== ocultar) boton.hidden = ocultar;
  }
  boton.onclick = e => {
    e.preventDefault();
    if (destino) destino.click(); else if (delPanel) alPanel();
  };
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

/* Registro, sesión y acceso a la biblioteca y al chat */
(function () {
  const API = 'https://script.google.com/macros/s/AKfycbxLVUIGWLwPJCFMaX8_Xl2skQ96dOtmPVRnGH74DkjUtr-s0Omq1kGG3HH3Z8McSuim/exec';
  const CENTROS = { montesano: 'Montesano', ortigal: 'El Ortigal', grancanaria: 'Gran Canaria', lanzarote: 'Lanzarote' };

  // La sesión se queda guardada hasta que se cierre desde el perfil
  let memoria = {};
  function leer(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return memoria[k] || null; } }
  function guardar(k, v) {
    memoria[k] = v;
    try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }
  const sesion = () => leer('portal_sesion');
  const usuario = () => (sesion() || {}).usuario || null;
  const suyos = u => u.centros || (u.centro ? [u.centro] : []);
  const nombres = u => suyos(u).map(c => CENTROS[c]).join(', ');
  const puede = c => { const u = usuario(); return !!u && (u.todosCentros || suyos(u).includes(c)); };

  async function pedir(datos) {
    let r;
    try { r = await (await fetch(API, { method: 'POST', body: JSON.stringify(datos) })).json(); }
    catch (e) { throw new Error('No hay conexión. Inténtalo de nuevo.'); }
    if (!r.ok) throw new Error(r.error);
    return r;
  }

  const estilo = document.createElement('style');
  estilo.textContent =
    '#acceso{position:fixed;top:0;right:0;bottom:0;left:0;z-index:9600;display:flex;padding:16px;overflow-y:auto;background:rgba(8,31,63,.62);font-family:Inter,system-ui,"Segoe UI",Roboto,Arial,sans-serif}' +
    '#acceso *{box-sizing:border-box}' +
    '#acceso .c{width:100%;max-width:350px;margin:auto;overflow:hidden;border-radius:24px;background:#fff;color:#0c2d57;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.35)}' +
    '#acceso .h{padding:18px 20px;border-bottom:4px solid #b8202a;background:linear-gradient(120deg,#081f3f,#15508f);color:#fff}' +
    '#acceso .h b{display:block;font-size:20px}#acceso .h small{display:block;margin-top:5px;font-size:13px;line-height:1.45;color:#c4d8f3}' +
    '#acceso form{margin:0;padding:18px 22px 20px}' +
    '#acceso label{display:block;margin:0 0 12px;text-align:left;font-size:12.5px;font-weight:700}' +
    '#acceso input,#acceso select{display:block;width:100%;height:46px;margin:5px 0 0;padding:0 13px;border:1px solid #cfdbec;border-radius:12px;background:#fff;color:#0c2d57;font:400 16px system-ui,Arial,sans-serif}' +
    '#acceso .ojo{position:relative;display:block}#acceso .ojo input{padding-right:48px}' +
    '#acceso .ojo button{position:absolute;right:4px;top:4px;width:38px;height:38px;margin:0;padding:0;border:0;background:none;line-height:0;text-align:center;cursor:pointer}' +
    '#acceso .btn{display:block;width:100%;margin:4px 0 0;padding:13px;border:1px solid #0c2d57;border-radius:30px;background:#0c2d57;color:#fff;font:800 15px system-ui,"Segoe UI",Arial,sans-serif;cursor:pointer}' +
    '#acceso .btn.o{margin-top:10px;border-color:#c6d6ec;background:#fff;color:#0c2d57}#acceso .btn:disabled{opacity:.6}' +
    '#acceso .btn.op{display:flex;align-items:center;gap:12px;padding:7px 14px 7px 9px;text-align:left}#acceso .op i{flex:none;display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:#e3ecf9;color:#15508f}' +
    '#acceso .op i.rojo{background:#fbe5e6;color:#b8202a}#acceso .op svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}' +
    '#acceso .l{display:block;width:100%;margin:13px 0 0;padding:0;border:0;background:none;color:#15508f;font:700 13.5px system-ui,"Segoe UI",Arial,sans-serif;text-decoration:underline;cursor:pointer}' +
    '#acceso .l.gris{color:#667085;text-decoration:none}' +
    '#acceso p{margin:0 0 14px;font-size:14.5px;line-height:1.5}#acceso .nota{margin:12px 0 0;font-size:11.5px;color:#7a8699}' +
    '#acceso .err{margin:0 0 12px;padding:10px 12px;border-radius:12px;background:#fdecec;color:#8f1d15;font-size:13.5px;font-weight:700;text-align:left}#acceso .err:empty{display:none}' +
    '#acceso .mi{display:flex;align-items:center;gap:14px;width:100%;margin:2px 0 12px;padding:16px;border:0;border-bottom:4px solid #f2b705;border-radius:18px;background:linear-gradient(135deg,#0c2d57,#15508f);color:#fff;text-align:left;font-family:Inter,system-ui,"Segoe UI",Arial,sans-serif;box-shadow:0 8px 20px rgba(12,45,87,.35);cursor:pointer}' +
    '#acceso .mi svg{flex:none;width:34px;height:34px;fill:none;stroke:#fff;stroke-width:1.700;stroke-linecap:round;stroke-linejoin:round}#acceso .mi span{flex:1}' +
    '#acceso .mi b{display:block;font-size:20px}#acceso .mi small{display:block;margin-top:2px;font-size:12.500px;color:#c4d8f3}#acceso .mi i{font-size:26px;font-style:normal}' +
    '#acceso .candado{width:64px;height:64px;margin:6px auto 12px;border-radius:50%;background:#fbe6e7;font-size:30px;line-height:64px}' +
    '#pc .pc-arriba button.perfil{justify-content:center;width:34px;height:34px;margin-top:-3px;padding:0;border:1.5px solid #fff;border-radius:50%}' +
    '#pc .pc-arriba button.perfil.dentro{border-color:#fff;background:#e34234;color:#fff;box-shadow:0 2px 8px rgba(0,0,0,.35)}' +
    '#acceso .h b.correo{overflow:hidden;white-space:nowrap}[data-oculto]{display:none!important}#panel-mant a.cerrado{opacity:.4}#sin-permiso{margin:4px 12px;color:#b8202a;font-weight:700;font-size:14px}#sin-permiso:empty{display:none}' +
    '@media (max-width:370px){#pc .pc-arriba div{gap:12px}}';
  document.head.appendChild(estilo);

  // ---------- Ventanas ----------
  let ventana = null;
  function cerrar() { if (ventana) ventana.remove(); ventana = null; }
  function abrir(titulo, sub, cuerpo) {
    cerrar();
    ventana = document.createElement('div');
    ventana.id = 'acceso';
    ventana.setAttribute('role', 'dialog');
    ventana.setAttribute('aria-modal', 'true');
    ventana.innerHTML = '<div class="c">' + (titulo ? '<div class="h"><b>' + titulo + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>' : '') +
      '<form novalidate><div class="err" aria-live="polite"></div>' + cuerpo + '</form></div>';
    document.body.appendChild(ventana);
    ventana.querySelectorAll('.ojo button').forEach(b => b.onclick = () => {
      const c = b.previousElementSibling; c.type = c.type === 'password' ? 'text' : 'password';
    });
    return ventana.querySelector('form');
  }
  const campoCorreo = v => '<label>Correo electrónico<input name="email" type="email" autocomplete="username" autocapitalize="none" value="' + escapar(v || '') + '" placeholder="tucorreo@ejemplo.com"></label>';
  const campoClave = (n, t, auto) => '<label>' + t + '<span class="ojo"><input name="' + n + '" type="password" maxlength="15" autocomplete="' + auto + '" placeholder="De 8 a 15 caracteres"><button type="button" aria-label="Ver contraseña"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#667085" stroke-width="1.8" aria-hidden="true"><path d="M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg></button></span></label>';
  const boton = t => '<button class="btn">' + t + '</button>';
  const enlace = (id, t, gris) => '<button type="button" class="l' + (gris ? ' gris' : '') + '" data-ir="' + id + '">' + t + '</button>';
  const escapar = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Envía el formulario y muestra el error si lo hay
  function alEnviar(form, accion) {
    form.onsubmit = async e => {
      e.preventDefault();
      const b = form.querySelector('.btn'), error = form.querySelector('.err'), texto = b.textContent;
      if (b.disabled) return;
      error.textContent = '';
      b.disabled = true; b.textContent = 'Un momento…';
      try { await accion(Object.fromEntries(new FormData(form))); }
      catch (x) { error.textContent = x.message; }
      b.disabled = false; b.textContent = texto;
    };
  }
  function comprobar(clave) { if (clave.length < 8 || clave.length > 15) throw new Error('La contraseña debe tener de 8 a 15 caracteres'); }
  let destino = '';   // centro de la biblioteca al que se quería entrar
  function dentro(r) {
    guardar('portal_sesion', { token: r.token, usuario: r.usuario });
    if (destino && puede(destino)) location.hash = destino;
    location.reload();
  }

  function registro(email) {
    const f = abrir('Regístrate', 'Para acceder a todas las funcionalidades',
      campoCorreo(email) + campoClave('clave', 'Contraseña', 'new-password') +
      '<label>Tu centro<select name="centro"><option value="">Elige tu centro</option>' +
      Object.entries(CENTROS).map(([k, n]) => '<option value="' + k + '">' + n + '</option>').join('') + '</select></label>' +
      boton('Registrarme') + enlace('entrar', 'Ya tengo cuenta') + enlace('luego', 'Registrarme más adelante', true) +
      '<p class="nota">Guardamos tu correo y tu centro solo para darte acceso al portal.</p>');
    alEnviar(f, async d => {
      comprobar(d.clave);
      if (!d.centro) throw new Error('Elige tu centro');
      const r = await pedir({ accion: 'registrar', email: d.email, clave: d.clave, centro: d.centro });
      if (r.registrado) yaRegistrado(d.email); else dentro(r);
    });
  }
  function yaRegistrado(email) {
    const f = abrir('Regístrate', 'Para acceder a todas las funcionalidades',
      campoCorreo(email) + boton('Entrar con mi contraseña') +
      '<button type="button" class="btn o" data-ir="recuperar">Recuperar contraseña</button><p class="nota">Te enviaremos un código al correo para poner una nueva.</p>' +
      enlace('luego', 'Cerrar', true));
    f.querySelector('.err').textContent = 'Usuario ya registrado';
    alEnviar(f, async d => entrar(d.email));
  }
  function entrar(email) {
    const f = abrir('Iniciar sesión', '', campoCorreo(email) + campoClave('clave', 'Contraseña', 'current-password') +
      boton('Entrar') + enlace('recuperar', 'He olvidado mi contraseña') + enlace('registro', 'Registrarme') + enlace('luego', 'Cerrar', true));
    alEnviar(f, async d => dentro(await pedir({ accion: 'entrar', email: d.email, clave: d.clave })));
  }
  function recuperar(email) {
    const f = abrir('Recuperar contraseña', 'Te enviaremos un código a tu correo', campoCorreo(email) + boton('Enviar código') + enlace(usuario() ? 'cambiar' : 'entrar', 'Volver', true));
    alEnviar(f, async d => {
      await pedir({ accion: 'recuperar', email: d.email });
      nueva(d.email);
    });
  }
  function nueva(email) {
    const f = abrir('Nueva contraseña', 'Mira tu correo (también en spam)',
      '<label>Código de 6 números<input name="codigo" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></label>' +
      campoClave('clave', 'Contraseña nueva', 'new-password') + boton('Guardar y entrar') + enlace('recuperar', 'No me ha llegado', true));
    f.dataset.email = email;
    alEnviar(f, async d => {
      comprobar(d.clave);
      dentro(await pedir({ accion: 'nueva', email: email, codigo: d.codigo, clave: d.clave }));
    });
  }
  function cambiar() {
    const f = abrir('Cambiar contraseña', '', campoClave('actual', 'Contraseña actual', 'current-password') +
      campoClave('clave', 'Contraseña nueva', 'new-password') + boton('Guardar') + enlace('recuperar', 'No me acuerdo de la actual') + enlace('luego', 'Cerrar', true));
    f.dataset.email = usuario().email;
    alEnviar(f, async d => {
      comprobar(d.clave);
      await pedir({ accion: 'cambiar', token: sesion().token, actual: d.actual, clave: d.clave });
      abrir('', '', '<div class="candado">✅</div><p>Contraseña cambiada.</p><button type="button" class="btn" data-ir="luego">Aceptar</button>');
    });
  }
  // Prevención abre su panel y Mantenimiento sus averías
  function miPanel(u) {
    const l = u.llaves || {};
    if (!l.prl && !l.gm) return '';
    return '<button type="button" class="mi" data-ir="panel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z"/></svg>' +
      '<span><b>Mi panel</b><small>' + (l.prl ? 'Panel de Prevención' : suyos(u).length > 1 || u.todosCentros ? 'Averías de tus centros' : 'Averías de tu centro') + '</small></span><i>›</i></button>';
  }
  function irPanel() {
    if (!(usuario().llaves || {}).prl) location.href = 'gestion-mantenimiento.html';
    else if (window.abrirPanel) { cerrar(); window.abrirPanel(); }
  }
  function perfil() {
    const u = usuario();
    if (!u) return entrar('');
    abrir(escapar(u.email), u.todosCentros ? 'Acceso a todos los centros' : (suyos(u).length > 1 ? 'Centros: ' : 'Centro: ') + (nombres(u) || 'sin asignar'),
      miPanel(u) +
      '<button type="button" class="btn o op" data-ir="cambiar"><i><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11M12 15v2.5"/></svg></i>Cambiar contraseña</button>' +
      '<button type="button" class="btn o op" data-ir="salir"><i class="rojo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v8M7 6.5a8 8 0 1 0 10 0"/></svg></i>Cerrar sesión</button>' + enlace('luego', 'Cerrar', true));
    // El correo se encoge hasta caber en una línea
    const t = ventana.querySelector('.h b');
    t.className = 'correo';
    let letra = 20;
    while (t.scrollWidth > t.clientWidth && letra > 11) t.style.fontSize = --letra + 'px';
    if (t.scrollWidth > t.clientWidth) { t.style.whiteSpace = 'normal'; t.style.overflowWrap = 'anywhere'; }
  }
  function salir() {
    const s = sesion();
    guardar('portal_sesion', null);
    guardar('portal_mas_tarde', 1);
    // Aunque no haya conexión, en este dispositivo queda cerrada
    pedir({ accion: 'salir', token: s && s.token }).catch(() => {}).then(() => location.reload());
  }

  // Avisos de acceso: sin sesión, o centro que no es el suyo
  function bloqueo(que, c) {
    const u = usuario();
    destino = c || '';
    if (!u) {
      abrir('', '', '<div class="candado">🔒</div><p style="font-size:19px;font-weight:800;margin-bottom:8px">' + que + ' para usuarios registrados</p>' +
        '<p>Regístrate o inicia sesión para ' + (c === undefined ? 'usarlo' : 'ver la documentación de tu centro') + '.</p>' +
        '<button type="button" class="btn" data-ir="registro">Registrarme o entrar</button>' + enlace('luego', 'Ahora no', true));
    } else {
      const mio = nombres(u);
      abrir('', '', '<div class="candado">🔒</div><p style="font-size:19px;font-weight:800;margin-bottom:8px">No tienes acceso a este centro</p>' +
        (mio ? '<p>Tu usuario es de <b>' + mio + '</b>. Solo puedes ver la documentación de tu centro.</p><button type="button" class="btn" data-ir="micentro">Ir a mi centro</button>'
          : '<p>Tu usuario no tiene centro asignado. Avisa a Prevención.</p>') + enlace('luego', 'Cerrar', true));
    }
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('#acceso [data-ir]');
    if (!b) return;
    e.stopPropagation();
    const escrito = ventana.querySelector('[name="email"]');
    const email = escrito ? escrito.value : (ventana.querySelector('form').dataset.email || '');
    const ir = b.dataset.ir;
    if (ir === 'luego') { guardar('portal_mas_tarde', 1); destino = ''; cerrar(); }
    else if (ir === 'panel') irPanel();
    else if (ir === 'micentro') { cerrar(); location.hash = usuario().centro; }
    else ({ registro, entrar, recuperar, cambiar, salir })[ir](email);
  }, true);

  window.Portal = { usuario, bloqueo };

  // ---------- Uso interno: cada uno entra según su tipo, sin escribir claves ----------
  // Las llaves las entrega la hoja de usuarios al iniciar sesión; no están escritas en la página
  const llaves = (usuario() || {}).llaves || {};
  [['gm_codigo', llaves.gm], ['bpl_codigo', llaves.prl], ['avisos_codigo', llaves.avisos]].forEach(([k, v]) => {
    try { if (v) sessionStorage.setItem(k, v); else sessionStorage.removeItem(k); } catch (e) {}
  });
  const ocultar = e => { if (e) e.setAttribute('data-oculto', ''); };
  const mant = document.getElementById('mantenimiento'), prl = document.getElementById('prevencion');
  if (mant && prl) {
    if (!llaves.gm || llaves.prl) ocultar(llaves.prl ? null : mant);
    if (!llaves.prl) ocultar(prl);
    if (!llaves.gm && !llaves.prl) {
      ocultar(prl.closest('section'));
    }
    // En la portada no hay "Uso interno": se entra desde el perfil, en "Mi panel"
    ocultar(document.querySelector('#pc [data-ver="interno"]'));
    // Prevención entra directo (el centro lo elige dentro); Mantenimiento elige centro y solo se le abre el suyo
    if (llaves.prl) mant.querySelector('summary').addEventListener('click', e => { e.preventDefault(); location.href = 'gestion-mantenimiento.html'; });
    else mant.querySelectorAll('a[data-centro]').forEach(a => {
      if (puede(a.dataset.centro)) return;
      a.classList.add('cerrado');
      a.addEventListener('click', e => { e.preventDefault(); document.getElementById('sin-permiso').textContent = '🔒 No tienes acceso a ' + CENTROS[a.dataset.centro] + '.'; });
    });
  }

  // Prevención tiene su panel en la portada
  if (llaves.prl && mant && prl) {
    const panel = document.createElement('script');
    panel.src = 'panel.js';
    document.body.appendChild(panel);
  }

  // ---------- Portada: icono de perfil y aviso de la primera vez ----------
  const zona = document.querySelector('#pc .pc-arriba div');
  if (zona) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'perfil' + (usuario() ? ' dentro' : '');
    b.setAttribute('aria-label', 'Perfil');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.500-6 8-6s8 2 8 6"/></svg>';
    b.onclick = perfil;
    zona.appendChild(b);
    if (!usuario() && !leer('portal_mas_tarde')) registro('');
  }

  // ---------- Biblioteca: solo con sesión, y solo el centro propio ----------
  if (document.getElementById('lateral') && document.getElementById('pagina')) {
    const centroDe = hash => { const c = hash.slice(1).split('/')[0]; return CENTROS[c] ? c : ''; };
    const vigilar = () => {
      const c = centroDe(location.hash);
      if (!c || puede(c)) return;
      history.replaceState(null, '', location.pathname + location.search);
      dispatchEvent(new HashChangeEvent('hashchange'));
      bloqueo('Biblioteca', c);
    };
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      const c = a && centroDe(a.getAttribute('href'));
      if (c && !puede(c)) { e.preventDefault(); e.stopPropagation(); bloqueo('Biblioteca', c); }
    }, true);
    addEventListener('hashchange', vigilar);
    vigilar();
  }

  // Se comprueba la sesión por si ha cambiado algo en la hoja (centro, permisos)
  if (sesion()) {
    pedir({ accion: 'sesion', token: sesion().token }).then(r => {
      const s = sesion();
      if (!s || JSON.stringify(s.usuario) === JSON.stringify(r.usuario)) return;
      guardar('portal_sesion', { token: s.token, usuario: r.usuario });
      location.reload();
    }).catch(x => {
      if (x.message === 'Sesión no válida') { guardar('portal_sesion', null); location.reload(); }
    });
  }
})();

/* Ajustes de diseño: letra más fina, alineación, esquina de la portada y logo del chat nítido */
(function () {
  const fuente = document.createElement('link');
  fuente.rel = 'stylesheet';
  fuente.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap';
  document.head.appendChild(fuente);

  // El logo del chat dibujado (no es una foto), para que se vea definido a cualquier tamaño
  const logo = '<svg xmlns="http://www.w3.org/2000/svg" width="384" height="376" viewBox="0 0 384 376">' +
    '<g fill="#fff" stroke="#0b4f9c" stroke-width="8"><rect x="4" y="4" width="376" height="96" rx="48"/>' +
    '<circle cx="258" cy="250" r="115" stroke-width="13"/></g><path fill="#0b4f9c" d="M130 100h42v40z"/>' +
    '<text x="192" y="68" text-anchor="middle" font-family="Arial,sans-serif" font-size="46" font-weight="bold" fill="#0b4f9c">¿Te ayudamos?</text>' +
    '<g transform="translate(0 8)"><path fill="#1b2f86" fill-rule="evenodd" d="M167 217h38c24 0 24 30 9 33 20 5 17 33-9 33h-38zM184 231v13h17c9 0 9-13 0-13zM184 257v13h19c10 0 10-13 0-13z' +
    'M235 217h18v66h-18zM302 217h18v49h28v17h-46z"/>' +
    '<path fill="#9db4ff" stroke="#fff" stroke-width="2.5" d="M255 217h13c34 0 34 44 0 44h-13v-15h12c11 0 11-14 0-14h-14zM167 217h16v5c0 6-4 9-9 9h-7zM299 269h7c6 0 9 4 9 9v5h-16z"/></g></svg>';
  const imagen = 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(logo) + '")';

  const estilo = document.createElement('style');
  estilo.textContent =
    // Letra: nada de negrita muy gruesa
    'body,#pc,#ola,#acceso{font-family:Inter,"Segoe UI",system-ui,Arial,sans-serif!important}' +
    'h1,h2,h3,h4,b,strong,th,summary,button,#volver,#pc .pc-cir span,#pc .pc-urg span,#ola .circulo b,#ola .mancha b,.tabs button{font-weight:600!important}' +
    // Logo del chat
    '#chat-boton,#chat-caja header i,.chat-msg::before,.pc-chat em,.barra #ir-chat i{background-image:' + imagen + '!important}' +
    '@media (min-width:1000px){' +
    // Biblioteca: "Selecciona tu centro" a la misma altura que el título
    '#ola h2{left:40px!important}' +
    // Portada: Instalar y usuario, arriba en la esquina
    '#pc .pc-arriba{min-height:34px}#pc .pc-arriba>div{position:fixed;top:12px;right:20px;z-index:20}}';
  document.head.appendChild(estilo);
})();

/* Ajustes según la pantalla: título de la Biblioteca y tamaño de la portada en PC */
(function () {
  const estilo = document.createElement('style');
  // Medidas fijas en PC: después se escala todo junto según la pantalla
  estilo.textContent = '@media (min-width:1000px){#ola h1{font-size:44px!important}#ola h2{font-size:31px!important}' +
    'body.con-pc #pc{zoom:var(--z,1)}#pc .pc-cab{height:390px!important;padding:32px 70px 0!important}#pc .pc-titulo{padding-top:30px!important}' +
    '#pc .pc-titulo h1{font-size:48px!important}#pc .pc-urgentes{width:410px!important;gap:12px!important}#pc .pc-cir i{width:176px!important}}';
  document.head.appendChild(estilo);

  const pc = document.getElementById('pc');
  if (!pc) return;
  // La portada entera crece o encoge para caber justa en cualquier pantalla
  const ajustar = () => {
    if (innerWidth < 1000) return;
    pc.style.setProperty('--z', 1);
    pc.style.minHeight = '0';
    const alto = pc.getBoundingClientRect().height;
    const z = Math.max(0.6, Math.min(2, innerWidth / 1340, innerHeight / alto));
    pc.style.setProperty('--z', z.toFixed(3));
    pc.style.minHeight = (innerHeight / z) + 'px';
  };
  const luego = () => { ajustar(); setTimeout(ajustar, 200); };
  addEventListener('resize', luego);
  addEventListener('load', luego);
  luego();
})();

/* Biblioteca en PC: los apartados de cada centro con los círculos de la portada */
(function () {
  if (!document.getElementById('lateral')) return;
  const colores = { emergencias: '#b42318', puesto: '#0b4f9c', quimicos: '#5b3a9c', equipos: '#10756b', normas: '#1f5f99', estudios: '#b5530b' };
  const estilo = document.createElement('style');
  estilo.textContent = '@media (min-width:1000px){' +
    '#lateral a.menu{--d:clamp(50px,9.5vh,82px);gap:16px!important;margin-bottom:clamp(6px,1.4vh,14px)!important;padding:4px 14px 4px 4px!important;border-radius:60px!important;background:transparent;box-shadow:none!important;font-size:16.5px!important}' +
    '#lateral a.menu span{box-sizing:border-box;width:var(--d)!important;height:var(--d)!important;border:1px solid #dbe3ee;border-radius:50%;background:#fff!important;' +
    'box-shadow:inset 0 0 0 calc(var(--d)*.07) #fff,inset 0 0 0 calc(var(--d)*.13) var(--a),0 6px 16px rgba(12,45,87,.16);font-size:calc(var(--d)*.42)!important;line-height:1;transition:transform .15s}' +
    '#lateral a.menu:hover span{transform:translateY(-3px)}#lateral a.menu:not(.activo):hover{background:#fff}' +
    Object.entries(colores).map(([id, c]) => '#lateral a.menu[href$="/' + id + '"]{--a:' + c + '}').join('') +
    '}';
  document.head.appendChild(estilo);
})();

/* PC: sin logo de Frimancha en cuestionarios y centros, y cambios en accidente, avería y EPIs */
(function () {
  const estilo = document.createElement('style');
  estilo.textContent = '@media (min-width:1000px){' +
    '.ac-arriba img,.ep-arriba img,.pm-arriba img,img.logo,#pc-cab .marca-agua{visibility:hidden!important}' +
    '.ac-izq .ac-ultima{flex:none!important}.ac-der .ac-donde{flex:1 0 auto}' +
    '.ac-lado .ac-umivale{display:block!important;flex:none;width:100%;aspect-ratio:260/80;border-radius:16px;' +
    'background:url(fichas/umivale/accidente-1.jpg) 96.15% 1.24%/350% auto no-repeat}}';
  document.head.appendChild(estilo);

  // Accidente y avería: se intercambian el cuadro de abajo a la izquierda y el de abajo a la derecha
  const abajoIzq = document.querySelector('.ac-izq .ac-donde'), abajoDer = document.querySelector('.ac-der .ac-ultima');
  if (abajoIzq && abajoDer) {
    const izq = abajoIzq.parentNode, der = abajoDer.parentNode;
    der.appendChild(abajoIzq);
    izq.appendChild(abajoDer);
  }
  // Accidente: el logo de Umivale en el sitio del dibujo
  const foto = document.querySelector('.ac-foto');
  if (foto && /accidente/.test(location.pathname)) {
    const umivale = document.createElement('div');
    umivale.className = 'ac-umivale';
    umivale.setAttribute('role', 'img');
    umivale.setAttribute('aria-label', 'Umivale Activa');
    foto.replaceWith(umivale);
  }
  // EPIs: fuera el cuadro "Ir a"
  const irA = document.querySelector('.ep-ir');
  if (irA) irA.parentNode.remove();
})();

/* Biblioteca en PC: apartados de cada centro como botones blancos con los círculos de la portada */
(function () {
  const menu = document.getElementById('lateral');
  if (!menu) return;
  // apartado: color y dibujo (en el dibujo, C se cambia por el color)
  const A = {
    emergencias: ['#b42318', '<path d="M32 66V52a18 18 0 0 1 36 0v14zM25 70h50v9H25z"/><path d="M50 18v8M26 28l6 6M74 28l-6 6" stroke="C" stroke-width="6" stroke-linecap="round"/>'],
    puesto: ['#0b4f9c', '<path d="M20 66c0-17 8-28 21-33v18h5V27h8v24h5V33c13 5 21 16 21 33z"/><path d="M13 70h74v8H13z"/>'],
    quimicos: ['#5b3a9c', '<path d="M37 20h26v7h-4v18l18 27c3 5 0 10-6 10H29c-6 0-9-5-6-10l18-27V27h-4z"/>'],
    equipos: ['#10756b', '<g transform="translate(18 18) scale(2.7)"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z"/></g>'],
    normas: ['#c8503d', '<path d="M22 28c10-5 20-4 26 2v44c-6-5-16-6-26-2zM78 28c-10-5-20-4-26 2v44c6-5 16-6 26-2z"/>'],
    estudios: ['#e08a0b', '<path d="M22 50h14v28H22zM43 34h14v44H43zM64 22h14v56H64z"/>']
  };
  const estilo = document.createElement('style');
  estilo.textContent = '@media (min-width:1000px){' +
    '#lateral a.menu{--d:clamp(46px,8.8vh,68px);gap:14px!important;margin:0 0 clamp(6px,1.3vh,11px)!important;padding:5px 18px 5px 5px!important;border-radius:60px!important;background:#fff;box-shadow:0 6px 16px rgba(12,45,87,.1)!important;font-size:15.5px!important;font-weight:600!important}' +
    '#lateral a.menu:hover{transform:translateY(-2px)}#lateral a.menu.activo{background:var(--a)!important;color:#fff!important}' +
    '#lateral a.menu::after{content:"→";margin-left:auto;font-size:20px;font-weight:400;color:var(--a)}#lateral a.menu.activo::after{color:#fff}' +
    '#lateral a.menu span{box-sizing:border-box;width:var(--d)!important;height:var(--d)!important;border:1px solid #dbe3ee;border-radius:50%;background:#fff!important;box-shadow:0 4px 12px rgba(12,45,87,.14)!important;transform:none!important}' +
    '#lateral a.menu span svg{width:84%;height:84%}' +
    Object.entries(A).map(([id, a]) => '#lateral a.menu[href$="/' + id + '"]{--a:' + a[0] + '}').join('') +
    '.bienvenida{background:#fff!important;border-radius:28px!important;box-shadow:0 8px 22px rgba(12,45,87,.08)}.bienvenida span{display:none}}';
  document.head.appendChild(estilo);

  // Cambia los emojis por los círculos (el menú se vuelve a escribir al cambiar de apartado)
  const dibujar = () => menu.querySelectorAll('a.menu').forEach(enlace => {
    const a = A[enlace.getAttribute('href').split('/').pop()], caja = enlace.querySelector('span');
    if (!a || !caja || caja.querySelector('svg')) return;
    caja.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" fill="#fff" stroke="' + a[0] + '" stroke-width="7"/>' +
      '<g transform="translate(9 9) scale(.82)" fill="' + a[0] + '">' + a[1].split('"C"').join('"' + a[0] + '"') + '</g></svg>';
  });
  new MutationObserver(dibujar).observe(menu, { childList: true });
  dibujar();
})();

/* PC: títulos de cuestionarios más arriba, "Selecciona tu centro" más cerca, centros más grandes y logo de Umivale */
(function () {
  let css = '.ac-arriba,.ep-arriba,.pm-arriba{visibility:hidden;height:0;overflow:hidden}' +
    '.ac-cab,.ep-cab,.pm-cab{height:165px!important;padding-top:30px!important}' +
    '.ac-cab h1,.ep-cab h1,.pm-cab h1{font-size:clamp(30px,2.6vw,46px)!important;margin:0 0 4px!important}';
  if (document.getElementById('lateral')) {
    css += '#ola h2{top:116px!important}' +
      'main{grid-template-columns:clamp(320px,27vw,520px) minmax(0,1400px)!important}' +
      '#pc-cab h1{font-size:clamp(30px,2.8vw,54px)!important}#pc-cab p{font-size:clamp(15px,1.25vw,23px)!important}' +
      '#lateral a.menu{--d:clamp(44px,8.6vh,96px)!important;font-size:clamp(17px,1.4vw,27px)!important}#lateral a.menu::after{font-size:1.3em}' +
      '#pagina h2{font-size:clamp(28px,2.2vw,42px)!important}#pagina .texto{font-size:clamp(16px,1.25vw,23px)}' +
      '.bienvenida b{font-size:clamp(34px,2.8vw,54px)!important}.bienvenida p{font-size:clamp(18px,1.4vw,27px)!important;max-width:30em!important}' +
      '#lista .doc b{font-size:clamp(15px,1.1vw,21px)!important}';
  }
  const estilo = document.createElement('style');
  estilo.textContent = '@media (min-width:1000px){' + css + '}';
  document.head.appendChild(estilo);

  // Logo de Umivale: solo el original. Sale cuando se suba umivale.png al repositorio
  const hueco = document.querySelector('.ac-umivale');
  if (!hueco) return;
  hueco.style.setProperty('display', 'none', 'important');
  const logo = new Image();
  logo.alt = 'Umivale Activa';
  logo.onload = () => {
    const caja = document.createElement('div');
    caja.className = 'ac-caja';
    logo.style.cssText = 'display:block;width:100%;max-height:100px;object-fit:contain';
    caja.appendChild(logo);
    hueco.replaceWith(caja);
  };
  logo.src = 'umivale.png';
})();

/* Biblioteca en PC: cada centro con el mismo encuadre y tamaño de letra que los cuestionarios */
(function () {
  const cabecera = document.getElementById('pc-cab');
  if (!cabecera) return;
  const estilo = document.createElement('style');
  estilo.textContent = '@media (min-width:1000px){' +
    'main{display:grid!important;grid-template-columns:minmax(250px,330px) minmax(0,978px)!important;grid-template-rows:165px minmax(0,1fr) auto!important;justify-content:center!important;gap:8px 28px!important;padding:0 30px 8px!important}' +
    '#pc-cab{grid-column:1/-1!important;grid-row:1!important;margin:0 calc(50% - 50vw)!important;padding:30px max(30px,calc(50vw - 668px)) 0!important}' +
    '#pc-cab h1{font-size:clamp(30px,2.6vw,46px)!important}#pc-cab p{font-size:16px!important}' +
    'main>.lema{display:none!important}main>footer{grid-column:1/-1!important;grid-row:3!important;margin:0!important;padding:0!important;font-size:12px!important}' +
    '#lateral,#pagina{box-sizing:border-box;min-height:0;background:#fff!important;border-radius:16px;box-shadow:0 6px 18px rgba(12,45,87,.08)!important}' +
    '#lateral{grid-column:1!important;grid-row:2!important;justify-content:flex-start;padding:14px!important;overflow:auto}' +
    '#pagina{grid-column:2!important;grid-row:2!important;padding:18px 22px!important}' +
    '#lateral a.menu{--d:clamp(40px,6.6vh,52px)!important;flex:none;gap:12px!important;margin:0 0 clamp(4px,1.2vh,10px)!important;padding:5px 14px 5px 5px!important;font-size:14.5px!important}' +
    '#lateral a.menu.activo{margin-right:0!important}' +
    '#pagina h2{margin:0 0 4px!important;padding:0!important;font-size:20px!important}#pagina .texto{padding:0!important;font-size:14px!important}' +
    '#lista{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))!important;gap:16px!important;padding:12px 0 0!important}' +
    '#lista .doc img,#lista .doc .sin{height:180px!important}#lista .doc b{font-size:13.5px!important;font-weight:600!important}#lista .doc small{font-size:12px}' +
    '.bienvenida{box-shadow:none!important}.bienvenida b{font-size:28px!important}.bienvenida p{font-size:15px!important}}';
  document.head.appendChild(estilo);

  // La cabecera, con la misma onda que los cuestionarios y el color de cada centro
  const onda = () => {
    const svg = cabecera.querySelector(':scope > svg');
    if (!svg || svg.dataset.igual) return;
    svg.dataset.igual = '1';
    svg.setAttribute('viewBox', '0 0 1440 300');
    svg.innerHTML = '<path d="M0 0H1440V205C1150 285 900 160 620 220S180 300 0 250Z" style="fill:var(--c)"/>' +
      '<path d="M0 266C180 316 340 296 620 236S1150 301 1440 221" fill="none" stroke="' + (location.hash.indexOf('#montesano') === 0 ? '#b8202a' : '#0c2d57') +
      '" stroke-width="4" vector-effect="non-scaling-stroke"/>';
  };
  new MutationObserver(onda).observe(cabecera, { childList: true });
  onda();
})();

/* Portada: el menú de "Instalar" se abría fuera de la pantalla si no se veía "Uso interno" */
(function () {
  const menu = document.getElementById('pc-menu'), pc = document.getElementById('pc');
  if (!menu || !pc) return;
  const colocar = () => {
    if (menu.hidden) return;
    const interno = pc.querySelector('[data-ver="interno"]');
    const boton = interno && interno.getClientRects().length ? interno : pc.querySelector('[data-ver="instalar"]');
    const r = boton.getBoundingClientRect();
    menu.style.top = r.bottom + scrollY + 10 + 'px';
    menu.style.right = innerWidth >= 1000 ? Math.max(12, document.documentElement.clientWidth - r.right) + 'px' : '12px';
  };
  new MutationObserver(colocar).observe(menu, { attributes: true, attributeFilter: ['hidden'], childList: true });
})();

/* Registros de reunión y de formación en PC: la ventana del mismo tamaño que las del panel */
(function () {
  if (!/registro-reunion|accion-formativa/.test(location.pathname)) return;
  const estilo = document.createElement('style');
  estilo.textContent = '@media (min-width:1000px){' +
    'html body.panel-forma{box-sizing:border-box;display:flex;align-items:center;justify-content:center;height:100vh;height:100dvh;min-height:0;padding:16px;overflow:hidden}' +
    'html body.panel-forma main{flex:none;width:100%;max-width:1100px;height:100%;min-height:0!important;max-height:680px;margin:0;overflow-x:hidden!important;overflow-y:auto!important}' +
    'html body.panel-forma form>.dis-tarjeta.primera{top:90px}' +
    'html body.panel-forma main{padding-bottom:0!important}html body.panel-forma form>.dis-barra{margin-bottom:0!important}}';
  document.head.appendChild(estilo);
})();

/* Panel de Prevención: iconos como los de la portada y apartado Registros (paso 1) */
(function () {
  const G = {
    'Registros': ['#b8202a', '<path d="M30 18h28l16 16v48H30z"/><path d="M58 18v16h16" fill="none" stroke="#fff" stroke-width="4"/><g fill="#fff"><rect x="38" y="56" width="7" height="16"/><rect x="49" y="46" width="7" height="26"/><rect x="60" y="52" width="7" height="20"/></g>'],
    'Averías': ['#b45309', '<g transform="translate(16 16) scale(2.85)"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z"/></g>'],
    'Enviar aviso': ['#d18b00', '<path d="M28 65c6-7 5-14 6-23 2-22 30-22 32 0 1 9 0 16 6 23zM42 71a8 8 0 0 0 16 0z"/><circle cx="50" cy="22" r="5"/>'],
    'Añadir vídeo': ['#0f766e', '<rect x="18" y="31" width="44" height="38" rx="7"/><path d="M66 45l18-12v34L66 55z"/>'],
    'Biblioteca': ['#c8503d', '<path d="M22 28c10-5 20-4 26 2v44c-6-5-16-6-26-2zM78 28c-10-5-20-4-26 2v44c6-5 16-6 26-2z"/>'],
    'Chat': ['#6d8a0d', '<path d="M22 26h56a8 8 0 0 1 8 8v28a8 8 0 0 1-8 8H48L30 83V70h-8a8 8 0 0 1-8-8V34a8 8 0 0 1 8-8z"/><g fill="#fff"><circle cx="33" cy="48" r="5"/><circle cx="50" cy="48" r="5"/><circle cx="67" cy="48" r="5"/></g>'],
    'Juegos': ['#2e7d32', '<path d="M32 34h36c14 0 20 34 10 36-6 1-9-10-17-10H39c-8 0-11 11-17 10-10-2-4-36 10-36z"/><path d="M36 40v14M29 47h14" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="63" cy="43" r="4" fill="#fff"/><circle cx="70" cy="51" r="4" fill="#fff"/>'],
    'Reunión': ['#15508f', '<circle cx="50" cy="32" r="11"/><path d="M32 62c0-12 8-19 18-19s18 7 18 19z"/><circle cx="25" cy="43" r="8"/><circle cx="75" cy="43" r="8"/><rect x="18" y="66" width="64" height="9" rx="4"/>'],
    'Acción formativa': ['#5b3a99', '<path d="M50 28 14 42l36 14 36-14zM29 54v14c10 10 32 10 42 0V54L50 62z"/><path d="M80 45v24" stroke="#5b3a99" stroke-width="5" stroke-linecap="round"/>'],
    'Usuarios': ['#55657d', '<circle cx="40" cy="36" r="13"/><path d="M18 76c0-15 10-24 22-24s22 9 22 24z"/><circle cx="68" cy="40" r="9"/><path d="M66 55c11 0 18 8 18 19H68c0-7-1-13-6-17z"/>']
  };
  const icono = nombre => {
    const [color, dibujo] = G[nombre];
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" fill="#fff" stroke="' + color + '" stroke-width="7"/><g transform="translate(10 10) scale(.8)" fill="' + color + '">' + dibujo + '</g></svg>';
  };
  const APARTADOS = {
    videos: { nombre: 'Vídeos PRL', unidad: 'visionados', color: '#0f766e', claro: '#2dd4bf' },
    archivos: { nombre: 'Archivos', unidad: 'consultas', color: '#b4432f', claro: '#f59e7b' },
    chat: { nombre: 'Chat', unidad: 'preguntas', color: '#1d4ed8', claro: '#7dafff' }
  };
  const limpio = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function montar(panel) {
    const estilo = document.createElement('style');
    estilo.textContent = `
#panel-prl .a{grid-template-columns:repeat(3,1fr)}
#panel-prl .a>*{font-family:Inter,system-ui,sans-serif;font-weight:600}
#panel-prl .a i{width:50px;height:50px;background:#fff!important;border:1px solid #dbe3ee;box-shadow:0 5px 14px rgba(12,45,87,.16)}
#panel-prl .a i svg{width:84%;height:84%;fill:initial;stroke:none}
#panel-prl .m.rg{font-family:Inter,system-ui,sans-serif;color:#0c2d57;overflow-y:auto}
#panel-prl .rg-fila{display:flex;flex:none;justify-content:flex-end}
#panel-prl .rg-pdf{padding:10px 18px;border:0;border-radius:22px;background:linear-gradient(135deg,#0c2d57,#15508f);color:#fff;font:600 13px Inter,system-ui,sans-serif;cursor:pointer}
#panel-prl .rg-cols{display:grid;gap:10px}
#panel-prl .rg-caja{display:flex;flex-direction:column;gap:14px;padding:16px 18px;border-radius:18px;background:#fff;box-shadow:0 6px 18px rgba(12,45,87,.08)}
#panel-prl .rg-cab{display:flex;align-items:baseline;gap:8px;font-size:15px;font-weight:600}
#panel-prl .rg-cab b{margin-left:auto;font-size:30px;font-weight:600}
#panel-prl .rg-cab small{font-size:12px;font-weight:400;color:#667085}
#panel-prl .rg-linea{display:flex;gap:10px;align-items:center;font-size:13px}
#panel-prl .rg-linea>em{display:flex;flex:none;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:#eef2f8;color:#667085;font-size:12px;font-style:normal}
#panel-prl .rg-linea>div{flex:1;min-width:0}
#panel-prl .rg-texto{display:flex;justify-content:space-between;gap:8px;margin-bottom:5px}
#panel-prl .rg-barra{height:14px;border-radius:14px;background:#eef2f8}
#panel-prl .rg-barra i{display:block;height:14px;border-radius:14px}
#panel-prl .rg-vacio{font-size:13px;color:#667085}
#panel-prl .rg-ver{margin-top:auto;padding:9px;border:0;border-radius:20px;background:#f2f6fc;color:#15508f;font:600 13px Inter,system-ui,sans-serif;cursor:pointer}
#panel-prl .rg-tabla{flex:none;border-radius:18px;background:#fff;box-shadow:0 6px 18px rgba(12,45,87,.08);overflow:hidden}
#panel-prl .rg-tr{display:grid;grid-template-columns:1fr 1.4fr .8fr;gap:8px;padding:10px 14px;border-bottom:1px solid #eef2f8;font-size:12px}
#panel-prl .rg-tr span:nth-child(2),#panel-prl .rg-tr span:nth-child(4){display:none}
@media (min-width:1000px){
#panel-prl .a{grid-template-columns:repeat(9,1fr);gap:10px}
#panel-prl .a i{width:56px;height:56px}
#panel-prl .rg-cols{grid-template-columns:repeat(3,1fr);gap:14px;flex:1}
#panel-prl .rg-tr{grid-template-columns:1fr 1fr 1.6fr .6fr .7fr;font-size:13px}
#panel-prl .rg-tr span:nth-child(2),#panel-prl .rg-tr span:nth-child(4){display:block}
}
@media (max-height:700px){#panel-prl .a i{width:40px;height:40px}}`;
    document.head.appendChild(estilo);

    const accesos = panel.querySelector('.a');
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'reg';
    boton.innerHTML = '<i></i><span>Registros</span>';
    accesos.prepend(boton);
    [...accesos.children].forEach(t => {
      const nombre = t.querySelector('span').textContent.trim();
      if (G[nombre]) t.querySelector('i').innerHTML = icono(nombre);
    });

    const vista = document.createElement('div');
    vista.className = 'm rg';
    vista.dataset.vista = 'registros';
    vista.hidden = true;
    const aviso = panel.querySelector('p.aviso');
    panel.querySelector('.v').insertBefore(vista, aviso);
    const atras = panel.querySelector('.atras');
    let detalle = '';

    // Los datos llegarán en el siguiente paso; de momento todo está a cero
    const datos = () => window.REG_DATOS || { videos: [], archivos: [], chat: [], vistos: [] };
    const total = lista => lista.reduce((suma, x) => suma + x[1], 0);
    const lineas = (lista, a) => lista.length ? lista.map(([nombre, n], i) =>
      '<div class="rg-linea"><em' + (i ? '' : ' style="background:' + a.color + ';color:#fff"') + '>' + (i + 1) + '</em><div><div class="rg-texto"><span>' + limpio(nombre) + '</span><span>' + n + '</span></div>' +
      '<div class="rg-barra"><i style="width:' + (n / lista[0][1] * 100) + '%;background:linear-gradient(90deg,' + a.color + ',' + a.claro + ')"></i></div></div></div>').join('')
      : '<p class="rg-vacio">Todavía no hay datos.</p>';
    const fila = celdas => '<div class="rg-tr">' + celdas.map(c => '<span>' + limpio(c) + '</span>').join('') + '</div>';

    function pintar() {
      const d = datos();
      const boton = texto => '<div class="rg-fila"><button type="button" class="rg-pdf">⬇ ' + texto + '</button></div>';
      if (!detalle) {
        vista.innerHTML = boton('Descargar todo en PDF') + '<div class="rg-cols">' + Object.entries(APARTADOS).map(([clave, a]) =>
          '<div class="rg-caja"><div class="rg-cab">' + a.nombre + '<b style="color:' + a.color + '">' + total(d[clave]) + '</b><small>' + a.unidad + '</small></div>' +
          lineas(d[clave].slice(0, 4), a) + '<button type="button" class="rg-ver" data-rg="' + clave + '">Ver todo →</button></div>').join('') + '</div>';
      } else if (detalle === 'videos') {
        vista.innerHTML = boton('Descargar PDF') + '<div class="rg-tabla">' + fila(['Persona', 'Centro', 'Vídeo', 'Fecha', 'Visto']) +
          (d.vistos.length ? d.vistos.map(fila).join('') : '<p class="rg-vacio" style="padding:14px">Todavía no hay datos.</p>') + '</div>';
      } else {
        vista.innerHTML = boton('Descargar PDF') + '<div class="rg-caja">' + lineas(d[detalle], APARTADOS[detalle]) + '</div>';
      }
      panel.querySelector('.tit b').textContent = detalle ? APARTADOS[detalle].nombre : 'Registros';
      panel.querySelector('.tit small').textContent = detalle ? 'Detalle' : 'Vídeos, archivos y chat';
    }

    function abrir() {
      detalle = '';
      panel.querySelectorAll('[data-vista]').forEach(v => { v.hidden = v !== vista; });
      atras.hidden = false;
      delete panel.querySelector('.v').dataset.tema;
      pintar();
    }

    boton.addEventListener('click', abrir);
    vista.addEventListener('click', e => {
      const ver = e.target.closest('[data-rg]');
      if (ver) { detalle = ver.dataset.rg; pintar(); }
      else if (e.target.closest('.rg-pdf')) {
        aviso.textContent = 'El PDF llegará más adelante.';
        setTimeout(() => { aviso.textContent = ''; }, 2500);
      }
    });
    // Desde el detalle, la flecha vuelve a Registros
    atras.addEventListener('click', e => {
      if (!vista.hidden && detalle) { e.stopPropagation(); detalle = ''; pintar(); }
    });
    dispatchEvent(new Event('resize'));
  }

  let intentos = 0;
  const espera = setInterval(() => {
    const panel = document.getElementById('panel-prl');
    if (panel) montar(panel);
    if (panel || ++intentos > 100) clearInterval(espera);
  }, 100);
})();

/* Reunión, Acción formativa y Mantenimiento se abren encima del panel: al cerrarlas no se recarga la portada */
(function () {
  let marco = null, salirDelPanel = false;
  const panel = () => document.getElementById('panel-prl');

  function quitar() {
    if (!marco) return;
    marco.remove();
    marco = null;
    const p = panel();
    p.querySelector('.v').style.visibility = '';
    if (salirDelPanel) p.querySelector('.x:not(.atras)').click();
    salirDelPanel = false;
  }
  addEventListener('popstate', quitar);

  function abrir(pagina) {
    marco = document.createElement('iframe');
    marco.title = 'Registro';
    marco.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;border:0;z-index:2147482000;opacity:0;background:transparent';
    marco.onload = () => {
      const w = marco.contentWindow, d = w.document;
      // Si la página de dentro intenta ir a la portada, solo se cierra la ventana
      if (/(index\.html|\/)$/.test(w.location.pathname)) return history.back();
      const estilo = d.createElement('style');
      estilo.textContent = 'html,html body.panel-forma{background:transparent!important}#volver{display:none!important}';
      // Mantenimiento deja ver la portada alrededor de su ventana
      if (/gestion-mantenimiento/.test(w.location.pathname)) estilo.textContent += 'html,body{background:transparent!important}';
      d.head.appendChild(estilo);
      w.addEventListener('click', e => {
        const enlace = e.target.closest('a[href^="index.html"]');
        if (!enlace) return;
        e.preventDefault();
        e.stopPropagation();
        salirDelPanel = enlace.getAttribute('href') === 'index.html';
        history.back();
      }, true);
      marco.style.opacity = '1';
      panel().querySelector('.v').style.visibility = 'hidden';
    };
    history.pushState(null, '', '#panel');
    marco.src = pagina;
    document.body.appendChild(marco);
  }

  document.addEventListener('click', e => {
    const enlace = e.target.closest('#panel-prl a[href="registro-reunion.html"], #panel-prl a[href="accion-formativa.html"], #panel-prl a[href^="gestion-mantenimiento.html"]');
    if (!enlace || marco) return;
    e.preventDefault();
    e.stopPropagation();
    abrir(enlace.getAttribute('href'));
  }, true);
})();

/* Chat: el logo pequeño de la conversación, entero y centrado */
(function () {
  const sello = '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="138 138 240 240">' +
    '<circle cx="258" cy="258" r="112" fill="#fff" stroke="#0b4f9c" stroke-width="13"/>' +
    '<g transform="translate(0 8)"><path fill="#1b2f86" fill-rule="evenodd" d="M167 217h38c24 0 24 30 9 33 20 5 17 33-9 33h-38zM184 231v13h17c9 0 9-13 0-13zM184 257v13h19c10 0 10-13 0-13z' +
    'M235 217h18v66h-18zM302 217h18v49h28v17h-46z"/>' +
    '<path fill="#9db4ff" stroke="#fff" stroke-width="2.5" d="M255 217h13c34 0 34 44 0 44h-13v-15h12c11 0 11-14 0-14h-14zM167 217h16v5c0 6-4 9-9 9h-7zM299 269h7c6 0 9 4 9 9v5h-16z"/></g></svg>';
  const estilo = document.createElement('style');
  estilo.textContent = '#chat-caja header i,.chat-msg::before{background:url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sello) + '") center/100% 100% no-repeat!important}' +
    '#chat-caja header i{border:0!important;box-shadow:0 0 0 3px #fff;margin:0 3px}';
  document.head.appendChild(estilo);
})();

/* Avisos privados: el móvil de un responsable de Prevención queda apuntado al entrar en el portal */
(async function () {
  const SERVICIO = 'https://avisos-prevencion.frimanchaprl.workers.dev';
  try {
    const usuario = (JSON.parse(localStorage.getItem('portal_sesion')) || {}).usuario;
    const codigo = usuario && (usuario.llaves || {}).avisos;
    if (!codigo || !('serviceWorker' in navigator)) return;
    // En la portada se vuelve a apuntar siempre; en el resto de páginas, una vez por sesión
    if (!/\/(index\.html)?$/.test(location.pathname) && sessionStorage.getItem('privado_ok')) return;
    const registro = await navigator.serviceWorker.getRegistration();
    const suscripcion = registro && await registro.pushManager.getSubscription();
    if (!suscripcion) return;   // primero hay que "Activar avisos" en la portada
    const r = await (await fetch(SERVICIO + '/mio/alta', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codigo: codigo, email: usuario.email, suscripcion: suscripcion.toJSON() }) })).json();
    if (r.ok) sessionStorage.setItem('privado_ok', '1');
  } catch (error) {}
})();

// ---------- Ventana de permisos de trabajo en la portada (móvil y PC) ----------
(function () {
  if (!/\/(index\.html)?$/.test(location.pathname)) return;
  const WEB = 'https://grupovalls.github.io/portal-gestion-preventiva/';
  const TIPOS = [['caliente', 'En caliente', '🔥', '#d9480f'], ['altura', 'En altura', '🪜', '#0b6e99'], ['confinado', 'Espacios confinados', '🕳️', '#5b3a9c'],
    ['tension', 'En tensión', '⚡', '#b7791f'], ['frigorifico', 'Frigoríficas', '❄️', '#0e7490'], ['loto', 'Consignación (LOTO)', '🔒', '#b42318']];
  // Círculos como los de la portada: aro y dibujo del mismo color
  const circulo = (color, dibujo) => '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" fill="#fff" stroke="' + color + '" stroke-width="7"/>' +
    '<g fill="' + color + '">' + dibujo + '</g></svg>';
  // Mantenimiento: llave inglesa. Taller externo: nave con chimenea
  const LLAVE = circulo('#0b4f9c', '<g transform="translate(50 50) rotate(45) scale(1.22) translate(-24 -24)"><path d="M19.5 4.5C14 6 11 10.5 11 15c0 4.5 3 8 7.5 9.5L20 27l-1.5 15a5.5 5.5 0 0 0 11 0L28 27l2-3c4.500-2 7-5.500 7-10 0-4-2.500-8-6.500-9.500L28.500 14h-7z"/><g fill="#fff"><rect x="18.5" y="17" width="11" height="4" rx="1"/><circle cx="24" cy="41.5" r="2.3"/></g></g>');
  const NAVE = circulo('#b45309', '<path d="M24 72V46l17 11V46l17 11V27h13l4 45z"/><path fill="#fff" d="M32 62h8v6h-8zM46 62h8v6h-8zM60 62h8v6h-8z"/>');
  const estilo = document.createElement('style');
  estilo.textContent =
    '#pmv{position:fixed;top:0;right:0;bottom:0;left:0;z-index:200;display:flex;align-items:center;justify-content:center;background:#f5f7fb;color:#0c2d57;font-family:Inter,system-ui,"Segoe UI",Arial,sans-serif;text-align:left}' +
    '#pmv[hidden]{display:none}#pmv *{box-sizing:border-box;margin:0}' +
    '#pmv .caja{display:flex;flex-direction:column;width:100%;height:100%;overflow:hidden;background:#f5f7fb}' +
    '#pmv .cab{display:flex;flex:none;align-items:center;gap:12px;padding:12px 14px;border-bottom:3px solid #b8202a;background:linear-gradient(120deg,#081f3f,#15508f);color:#fff}' +
    '#pmv .cab h1{padding:0;border:0;color:#fff;font-size:18px;font-weight:600;text-align:left}#pmv .cab small{display:block;color:#c4d8f3;font-size:12px}' +
    '#pmv .x{flex:none;width:38px;height:38px;padding:0 0 3px;border:0;border-radius:50%;background:rgba(255,255,255,.16);color:#fff;font:400 22px/1 system-ui;cursor:pointer}' +
    '#pmv .dentro{display:flex;flex-direction:column;gap:10px;overflow-y:auto;padding:14px}#pmv .dentro>*{flex:none}' +
    '#pmv .tipos{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '#pmv .op{display:flex;flex-direction:column;align-items:center;gap:8px;width:100%;padding:16px 8px;border:1px solid #dbe3ee;border-radius:18px;background:#fff;box-shadow:0 4px 14px rgba(12,45,87,.08);color:#0c2d57;font:400 15px/1.35 inherit;font-family:inherit;text-align:center;text-decoration:none;cursor:pointer}' +
    '#pmv .op i{display:flex;align-items:center;justify-content:center;width:58px;height:58px;border:4px solid var(--c);border-radius:50%;font-size:27px;font-style:normal}' +
    '#pmv .tipos .op{justify-content:center;gap:12px}#pmv .tipos svg{width:84px;height:84px}' +
    '@media (min-width:1000px){body #pmv .caja{height:580px;max-height:92vh}#pmv .dentro{flex:1;min-height:0;padding:18px}#pmv .dentro>.tipos{flex:1;grid-auto-rows:1fr}#pmv .tipos svg{width:112px;height:112px}' +
    '#pmv .dentro>.dos-quien{flex:1;grid-auto-rows:1fr}#pmv .quien{justify-content:center}#pmv .dentro.paso-qr{display:grid;grid-template-columns:1fr 1fr;gap:14px}#pmv .paso-qr>.bloque{justify-content:center;text-align:center}}' +
    '#pmv .quien{gap:6px;padding:24px 12px;font-size:21px}#pmv .quien svg{width:124px;height:124px;margin-bottom:8px}#pmv .quien small{font-size:14.500px}' +
    '#pmv .op,#pmv .op small,#pmv .botones button,#pmv .envia{font-weight:400!important}#pmv .quien{font-weight:500!important}' +
    '#pmv .dos-quien{display:grid;grid-template-columns:1fr;gap:12px}' +
    '#pmv .botones{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}' +
    '#pmv .botones button{padding:12px 6px;border:1px solid #0c2d57;border-radius:30px;background:#fff;color:#0c2d57;font:400 15px system-ui;cursor:pointer}' +
    '#pmv .botones button:first-child{background:#0c2d57;color:#fff}#pmv .botones button:disabled{opacity:.5}' +
    '#pmv-dice{display:block;min-height:1em;text-align:center}' +
    '@media (min-width:1000px){#pmv .dos-quien{grid-template-columns:1fr 1fr}#pmv .quien{padding:34px 12px}#pmv .quien svg{width:150px;height:150px}}' +
    '#pmv small{color:#667085;font-size:12.500px}' +
    '#pmv .bloque{display:flex;flex-direction:column;gap:8px;padding:14px;border-radius:18px;background:#fff;box-shadow:0 4px 14px rgba(12,45,87,.08)}' +
    '#pmv input{width:100%;padding:12px;border:1px solid #dbe3ee;border-radius:12px;background:#fff;color:#0c2d57;font:400 16px system-ui}' +
    '#pmv .envia{width:100%;padding:13px;border:0;border-radius:30px;background:#0c2d57;color:#fff;font:400 15px system-ui;cursor:pointer}' +
    '#pmv img{align-self:center;width:220px;max-width:100%}' +
    '@media (min-width:1000px){#pmv{background:rgba(4,14,30,.6)}#pmv .caja{width:720px;height:auto;max-height:90vh;border-radius:24px;box-shadow:0 24px 60px rgba(0,0,0,.45)}#pmv .tipos{grid-template-columns:repeat(3,1fr)}}';
  document.head.appendChild(estilo);
  const ventana = document.createElement('div');
  ventana.id = 'pmv';
  ventana.hidden = true;
  ventana.innerHTML = '<div class="caja" role="dialog" aria-label="Permisos de trabajo"><div class="cab"><button type="button" class="x" aria-label="Volver">‹</button><div><h1></h1><small></small></div></div><div class="dentro"></div></div>';
  document.body.appendChild(ventana);
  const titulo = ventana.querySelector('h1'), sub = ventana.querySelector('small'), dentro = ventana.querySelector('.dentro');
  let paso = 0, tipo = TIPOS[0];

  function pintar(n) {
    paso = n;
    ventana.hidden = !n;
    if (!n) return;
    titulo.textContent = n === 1 ? 'Permisos de trabajo' : tipo[1];
    sub.textContent = n === 1 ? 'Elige el tipo' : n === 2 ? '¿Quién hace el trabajo?' : 'Taller externo';
    const pagina = 'permiso-' + tipo[0] + '.html';
    dentro.innerHTML = n === 1 ? '<div class="tipos">' + TIPOS.map((t, i) => '<button type="button" class="op" data-t="' + i + '">' + window.ICONO_PERMISO(t[0]) + t[1] + '</button>').join('') + '</div>'
      : n === 2 ? '<div class="dos-quien"><a class="op quien" href="' + pagina + '?quien=propio">' + LLAVE + 'Mantenimiento<small>Lo relleno yo ahora</small></a><button type="button" class="op quien" data-externo>' + NAVE + 'Taller externo<small>Lo rellena él: QR o correo</small></button></div>' +
        (tipo[0] === 'loto' ? '<a class="op" href="loto-ficha.html">Ficha de consignación del equipo</a><a class="op" href="loto-retirada.html">Retirada excepcional de candado</a>' : '')
      : '<form class="bloque" novalidate>Enviar por correo<input type="email" placeholder="Correo del taller externo" aria-label="Correo del taller externo"><button class="envia">Enviar permiso</button><small role="status"></small></form>' +
        '<div class="bloque">O que escanee este código<div id="pmv-qr" style="display:flex;justify-content:center"><small>Creando el código…</small></div><div class="botones"><button type="button" data-qr="copiar" disabled>Copiar código</button><button type="button" data-qr="enviar" disabled>Enviar código</button></div>' +
        '<small id="pmv-dice" role="status"></small><small>Solo abre el permiso, sin acceso al portal.</small></div>';
    dentro.classList.toggle('paso-qr', n === 3);
    dentro.scrollTop = 0;
    if (n === 3) ponerQr(0);
  }
  // La librería del código QR ya la carga la portada; si aún no ha llegado, se espera un poco
  function ponerQr(intento) {
    const hueco = document.getElementById('pmv-qr');
    if (!hueco) return;
    if (!window.qrcode) {
      if (intento < 20) setTimeout(() => ponerQr(intento + 1), 300);
      else hueco.innerHTML = '<small>No se ha podido crear el código. Envíalo por correo.</small>';
      return;
    }
    const qr = qrcode(0, 'M');
    qr.addData(WEB + 'permiso-' + tipo[0] + '.html?externo');
    qr.make();
    // La imagen lleva escrito de qué portal y de qué permiso es, para que se entienda al reenviarla
    const lado = qr.getModuleCount(), punto = 10, ancho = lado * punto + 80, lienzo = document.createElement('canvas');
    lienzo.width = ancho;
    lienzo.height = ancho + 90;
    const g = lienzo.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, ancho, ancho + 90);
    g.fillStyle = '#0c2d57';
    g.textAlign = 'center';
    g.font = '20px system-ui, sans-serif';
    g.fillText('Portal de Gestión Preventiva', ancho / 2, 34, ancho - 20);
    g.fillText('Frimancha Canarias', ancho / 2, 60, ancho - 20);
    for (let f = 0; f < lado; f++) for (let c = 0; c < lado; c++) if (qr.isDark(f, c)) g.fillRect(40 + c * punto, 80 + f * punto, punto, punto);
    g.font = '22px system-ui, sans-serif';
    g.fillText('Permiso: ' + tipo[1], ancho / 2, ancho + 72, ancho - 20);
    const url = lienzo.toDataURL('image/png');
    hueco.innerHTML = '<img alt="Código QR del permiso" src="' + url + '">';
    const bytes = atob(url.split(',')[1]), datos = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) datos[i] = bytes.charCodeAt(i);
    imagenQr = new File([datos], 'QR-permiso-' + tipo[0] + '.png', { type: 'image/png' });
    dentro.querySelectorAll('[data-qr]').forEach(b => b.disabled = false);
  }
  let imagenQr = null;
  function guardarQr(dice) {
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(imagenQr);
    enlace.download = imagenQr.name;
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(enlace.href), 5000);
    dice.textContent = 'Código descargado. Adjúntalo donde quieras enviarlo.';
  }
  async function usarQr(accion) {
    const dice = document.getElementById('pmv-dice'), texto = 'Permiso de trabajo (' + tipo[1] + ') · Portal de Gestión Preventiva · Frimancha Canarias';
    if (accion === 'copiar') {
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': imagenQr })]);
        dice.textContent = '✅ Código copiado. Pégalo en un correo o un mensaje.';
      } catch (e) { guardarQr(dice); }
      return;
    }
    if (navigator.canShare && navigator.canShare({ files: [imagenQr] })) {
      try { await navigator.share({ files: [imagenQr], title: texto, text: texto }); }
      catch (e) { if (e.name !== 'AbortError') guardarQr(dice); }
    } else guardarQr(dice);
  }

  // En el móvil, el botón Atrás del teléfono retrocede un paso
  const avanzar = n => { history.pushState({ pmv: n }, ''); pintar(n); };
  addEventListener('popstate', e => { if (paso || (e.state && e.state.pmv)) pintar((e.state && e.state.pmv) || 0); });
  ventana.querySelector('.x').onclick = () => history.back();
  ventana.addEventListener('click', e => { if (e.target === ventana) history.go(-paso); });
  dentro.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.qr) usarQr(b.dataset.qr);
    else if (b.dataset.t) { tipo = TIPOS[b.dataset.t]; avanzar(2); }
    else if ('externo' in b.dataset) avanzar(3);
  };
  dentro.onsubmit = async e => {
    e.preventDefault();
    const correo = e.target.querySelector('input'), boton = e.target.querySelector('button'), aviso = e.target.querySelector('small');
    const email = correo.value.trim();
    if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(email)) { aviso.textContent = 'Escribe un correo válido.'; return; }
    boton.disabled = true;
    aviso.textContent = 'Enviando…';
    try {
      const r = await (await fetch('https://script.google.com/macros/s/AKfycbwInD3j-JU_v755SwUoyo6F6kzRrph4c9ILJpxl_piyYOeTkrF00i5fh2E65ntUFbak/exec',
        { method: 'POST', body: JSON.stringify({ tipo: 'invitar', clase: tipo[0], email }) })).json();
      if (!r.ok) throw new Error(r.error);
      aviso.textContent = '✅ Enviado a ' + email;
      correo.value = '';
    } catch (error) {
      aviso.textContent = 'No se ha podido enviar. Inténtalo de nuevo.';
    }
    boton.disabled = false;
  };

  // Tocar "Permisos de trabajo" (en el móvil o en el PC) abre la ventana en vez del desplegable
  document.addEventListener('click', e => {
    const enMovil = e.target.closest('summary') && /Permisos de trabajo/.test(e.target.closest('summary').textContent);
    const enPc = e.target.closest('[data-ver="permisos"]');
    if (!enMovil && !enPc) return;
    e.preventDefault();
    e.stopPropagation();
    avanzar(1);
  }, true);
})();

// ---------- Cuestionarios en PC: cabecera azul igual en todos, fondo gris y dos columnas ----------
(function () {
  if (!/(accidente|aviso-mantenimiento|participa|participa-frimancha|entrega-epis|solicitud-epis)(\.html)?$/.test(location.pathname)) return;
  const lados = [...document.querySelectorAll('aside[class*="-lado"]')];
  if (!lados.length) return;
  const cuerpo = lados[0].parentElement, accidente = /accidente(\.html)?$/.test(location.pathname);
  const cajas = lados.flatMap(a => [...a.children]);
  const tiene = texto => cajas.find(c => c.textContent.includes(texto));
  const columna = document.createElement('aside');
  columna.className = 'dc-lado';

  const estilo = document.createElement('style');
  estilo.textContent = '.dc-lado{display:none}@media (min-width:1000px){' +
    'html body{background:#e8ebef!important}' +
    'html body .ac-cab,html body .ep-cab{box-sizing:border-box!important;height:165px!important;padding-top:28px!important}' +
    'html body .ac-cab h1,html body .ep-cab h1{margin:0!important;font-size:28px!important}' +
    'html body .ac-cab h1 i,html body .ep-cab h1 i{width:38px!important;height:38px!important;font-size:20px!important}' +
    'html body .ac-cab p,html body .ep-cab p{margin:2px 0 0!important;font-size:14px!important}' +
    'html body .dc-cuerpo{justify-content:center!important;grid-template-columns:minmax(0,' + (accidente ? '660px) 420px' : '720px) 340px') + '!important}' +
    'html body .dc-cuerpo>*:not(.dc-lado):not(footer){grid-column:1!important;grid-row:1!important}' +
    'html body .dc-cuerpo>#f,html body .dc-cuerpo>#hecho{box-shadow:0 6px 18px rgba(12,45,87,.1)}' +
    'html body .dc-lado p{margin:0;font-size:13px;line-height:1.45}' +
    'html body .dc-lado{display:flex;flex-direction:column;gap:12px;grid-column:2;grid-row:1;min-height:0;overflow-y:auto;color:#0c2d57}' +
    'html body .dc-lado>div{box-sizing:border-box;flex:none!important;min-height:0!important;margin:0!important;padding:14px 16px!important;border-radius:16px;box-shadow:0 6px 18px rgba(12,45,87,.1);justify-content:flex-start!important;gap:9px!important}' +
    'html body .dc-lado>div:not([class*="-112"]){background:#fff}' +
    'html body .dc-lado h3{margin:0 0 4px!important;font-size:15px!important}' +
    'html body .dc-lado [class$="-paso"]{display:flex;align-items:center;gap:12px;font-size:13px}' +
    'html body .dc-lado [class$="-paso"] span{display:none!important}' +
    'html body .dc-lado [class$="-paso"] b{font-size:14px;font-weight:500!important}' +
    // Accidente: la llamada al 112, los pasos en dos columnas y la caja de Umivale
    'html body .dc-lado>[class$="-112"]{padding:10px 16px!important}' +
    'html body .dc-pasos2{display:grid!important;grid-template-columns:1fr 1fr;gap:7px 10px!important}' +
    'html body .dc-pasos2 h3,html body .dc-pasos2 p{grid-column:1/-1}' +
    'html body .dc-pasos2 p{margin:0;font-size:12px;line-height:1.4;color:#475467}' +
    'html body .dc-lado>.dc-umi{padding:0!important;gap:0!important;overflow:hidden}' +
    '.dc-umi>img{display:block;width:130px;height:auto;margin:8px auto 5px}' +
    'html body .dc-umi .ac-donde{margin:0;padding:0 16px;border:0;border-radius:0;box-shadow:none}' +
    '.dc-umi .ac-donde>h3{display:none}.dc-umi .ac-donde>p{margin:0;padding:8px 0;border-top:1px solid #e3e8ef}' +
    'html body .dc-umi .ac-sitio,.dc-mas .ac-sitio{margin:0;padding:4px 0;border-top:1px solid #e3e8ef;font-size:12px;line-height:1.3}' +
    '.dc-umi .ac-sitio small,.dc-mas .ac-sitio small{font-size:10.500px}.dc-umi .ac-sitio b,.dc-mas .ac-sitio b{font-size:13px}' +
    'html body .dc-pasos2,html body .dc-lado>[class$="-112"]{padding:8px 16px!important;gap:5px 10px!important}' +
    '.dc-mas{padding:0 16px 4px}' +
    '}';
  document.head.appendChild(estilo);

  if (accidente) {
    const pasos = tiene('Qué hacer ahora'), donde = document.querySelector('.ac-donde');
    pasos.classList.add('dc-pasos2');
    pasos.insertAdjacentHTML('beforeend', '<p>A la mutua se acude el mismo día, en horario laboral y con autorización.</p>');
    const umi = document.createElement('div');
    umi.className = 'dc-umi';
    const logo = new Image();
    logo.alt = 'Umivale Activa';
    logo.onerror = () => logo.remove();
    logo.src = 'umivale.png';
    const mas = document.createElement('div');
    mas.className = 'dc-mas';
    umi.append(logo, donde, mas);
    // Las direcciones de Umivale salen siempre, sin repetir las que ya están por el centro elegido
    const sitio = (tipo, nombre, direccion, datos) => '<div class="ac-sitio"><small>' + tipo + '</small><b>' + nombre + '</b>' + direccion + (direccion ? '<br>' : '') + datos +
      (direccion ? ' <a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(nombre + ', ' + direccion) + '">Cómo llegar ›</a>' : '') + '</div>';
    const completar = () => {
      const ya = donde.textContent;
      mas.innerHTML = (ya.includes('Tres de Mayo') ? '' : sitio('Umivale Tenerife · solo gestiones, no curas', 'Umivale', 'Av. Tres de Mayo 24, Santa Cruz', '922 595 453 · L-V 8 a 15 h')) +
        (ya.includes('Presidente Alvear') ? '' : sitio('Umivale Gran Canaria', 'Clínica Umivale Activa', 'C/ Presidente Alvear 31, Las Palmas', '928 233 084')) +
        (ya.includes('900 365 012') ? '' : sitio('Umivale 24 horas', '900 365 012', '', ''));
    };
    new MutationObserver(completar).observe(donde, { childList: true, subtree: true });
    completar();
    columna.append(cajas[0], pasos, umi);
  } else {
    // En este orden en la columna de la derecha; lo que no exista en la página se salta
    ['¿Hay peligro', 'Qué hacer ahora', 'Mientras llega', 'Qué pasa con tu aviso',
      'Sobre qué puedes', 'Una buena propuesta', 'accidente o una aver',
      'Antes de firmar', 'Cómo pedirlos', 'Lo que recibes', 'Tu pedido', 'Falta algo', 'Recuerda']
      .forEach(texto => { const c = tiene(texto); if (c && !columna.contains(c)) columna.appendChild(c); });
  }
  lados.forEach(a => a.remove());
  cuerpo.classList.add('dc-cuerpo');
  cuerpo.appendChild(columna);
})();

// ---------- Accidente enviado: dónde acudir, para pasárselo al trabajador por WhatsApp o con un QR ----------
(function () {
  if (!/accidente(\.html)?$/.test(location.pathname)) return;
  const hecho = document.getElementById('hecho'), centro = document.getElementById('centro');
  if (!hecho || !centro) return;
  const AVISO = 'A la mutua se acude el mismo día, en horario laboral y con autorización.';
  const mapa = s => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.nombre + ', ' + s.direccion);

  const estilo = document.createElement('style');
  estilo.textContent =
    '#um{box-sizing:border-box;max-width:440px;margin:14px auto;padding:14px 16px;border:1px solid #dbe3ee;border-radius:16px;background:#fff;color:#0c2d57;text-align:center}' +
    '#um *{box-sizing:border-box}#um .um-logo{display:block;width:140px;height:auto;margin:0 auto 6px}' +
    '#um .um-sitio{padding:10px 0;border-top:1px solid #e3e8ef}#um .um-sitio small{display:block;font-size:11px;color:#b42318;text-transform:uppercase}' +
    '#um .um-sitio b{display:block;font-size:16px;font-weight:500!important}#um p{margin:2px 0 0;font-size:13.500px;line-height:1.45;color:#475467}' +
    '#um .um-dos{display:flex;gap:8px;margin-top:8px}#um .um-dos a{flex:1;padding:9px 4px;border:1px solid #c6d6ec;border-radius:30px;color:#0c2d57;font-size:14px;text-decoration:none}' +
    '#um .um-titulo{padding-top:12px;border-top:1px solid #e3e8ef;font-size:15px;color:#0c2d57}' +
    '#um .um-wa{display:block;margin:8px 0 0;padding:12px;border-radius:30px;background:#128c4a;color:#fff;font-size:15px;text-decoration:none}' +
    '#um .um-elige{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:6px}' +
    '#um .um-elige button{width:auto;margin:0;padding:7px 12px;border:1px solid #c6d6ec;border-radius:30px;background:#fff;color:#0c2d57;font:400 13px system-ui;cursor:pointer}' +
    '#um .um-elige button[aria-pressed="true"]{border-color:#0c2d57;background:#0c2d57;color:#fff}' +
    '#um .um-qr img{display:block;width:170px;height:170px;margin:4px auto 10px}' +
    '#um summary{padding:10px 0 2px;border-top:1px solid #e3e8ef;font-size:14px;color:#0b4f9c;cursor:pointer}';
  document.head.appendChild(estilo);

  // Los sitios del centro salen de "Dónde acudir" (accidente-pc.js): las direcciones se cambian solo allí
  function leer() {
    return [...document.querySelectorAll('.ac-donde .ac-sitio')].map(caja => {
      const texto = [...caja.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).filter(Boolean);
      const hayDireccion = !!caja.querySelector('a');
      const datos = texto[hayDireccion ? 1 : 0] || '';
      const tel = (datos.match(/\d[\d ]{7,}\d/) || [''])[0];
      return { tipo: caja.querySelector('small').textContent, nombre: caja.querySelector('b').textContent,
        direccion: hayDireccion ? texto[0] : '', tel, horario: datos.replace(tel, '').replace(/^\s*·\s*/, '').trim() };
    });
  }
  const tarjeta = s => '<div class="um-sitio"><small>' + s.tipo + '</small><b>' + s.nombre + '</b>' +
    (s.direccion ? '<p>' + s.direccion + '</p>' : '') + (s.horario ? '<p>' + s.horario + '</p>' : '') +
    '<div class="um-dos">' + (s.direccion ? '<a target="_blank" rel="noopener" href="' + mapa(s) + '">📍 Cómo llegar</a>' : '') +
    (s.tel ? '<a href="tel:' + s.tel.replace(/ /g, '') + '">📞 ' + s.tel + '</a>' : '') + '</div></div>';

  function conLibreria(hacer) {
    if (window.qrcode) return hacer();
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';
    s.onload = hacer;
    document.head.appendChild(s);
  }

  function montar() {
    const todos = leer();
    // La oficina de Umivale que solo hace gestiones no es "dónde acudir": va con los otros centros
    const aqui = todos.filter(s => !/solo gestiones/i.test(s.tipo));
    if (!aqui.length) return;
    const otros = [
      { tipo: 'Umivale Tenerife · solo gestiones, no curas', nombre: 'Umivale', direccion: 'Av. Tres de Mayo 24, Santa Cruz', tel: '922 595 453', horario: 'L-V 8 a 15 h' },
      { tipo: 'Umivale Gran Canaria', nombre: 'Clínica Umivale Activa', direccion: 'C/ Presidente Alvear 31, Las Palmas', tel: '928 233 084', horario: '' },
      { tipo: 'Umivale 24 horas', nombre: 'Atención telefónica', direccion: '', tel: '900 365 012', horario: '' }
    ].filter(o => !aqui.some(s => s.tel === o.tel));
    const mensaje = 'Dónde acudir tras un accidente (' + centro.value + ')\n\n' + aqui.map(s =>
      s.tipo + ': ' + s.nombre + (s.direccion ? '\n' + s.direccion : '') + (s.tel ? '\nTel. ' + s.tel : '') +
      (s.horario ? ' · ' + s.horario : '') + (s.direccion ? '\n' + mapa(s) : '')).join('\n\n') + '\n\n' + AVISO;
    const conMapa = aqui.filter(s => s.direccion);

    let caja = document.getElementById('um');
    if (caja) caja.remove();
    caja = document.createElement('div');
    caja.id = 'um';
    caja.innerHTML = '<img class="um-logo" src="umivale.png" alt="Umivale Activa">' + aqui.map(tarjeta).join('') +
      '<p>' + AVISO + '</p>' +
      '<p class="um-titulo">Pásaselo al trabajador</p>' +
      '<a class="um-wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(mensaje) + '">Enviar por WhatsApp</a>' +
      (conMapa.length ? '<p>o que escanee este código para llegar</p>' +
        (conMapa.length > 1 ? '<div class="um-elige">' + conMapa.map((s, i) => '<button type="button" data-i="' + i + '" aria-pressed="' + !i + '">' + s.nombre + '</button>').join('') + '</div>' : '') +
        '<div class="um-qr"></div>' : '') +
      '<details><summary>Otros centros de Umivale</summary>' + otros.map(tarjeta).join('') + '</details>';
    caja.querySelector('.um-logo').onerror = e => e.target.remove();
    const primero = hecho.querySelector('p');
    if (primero) primero.after(caja); else hecho.prepend(caja);

    const hueco = caja.querySelector('.um-qr');
    if (!hueco) return;
    const pintar = i => conLibreria(() => {
      const qr = qrcode(0, 'M');
      qr.addData(mapa(conMapa[i]));
      qr.make();
      hueco.innerHTML = '<img alt="Código QR para llegar a ' + conMapa[i].nombre + '" src="' + qr.createDataURL(6, 8) + '">';
    });
    caja.querySelectorAll('.um-elige button').forEach(b => b.onclick = () => {
      caja.querySelectorAll('.um-elige button').forEach(x => x.setAttribute('aria-pressed', x === b));
      pintar(b.dataset.i);
    });
    pintar(0);
  }
  new MutationObserver(() => { if (!hecho.hidden) montar(); }).observe(hecho, { attributes: true, attributeFilter: ['hidden'] });
})();

// ---------- Permisos: dibujos como los círculos de la portada (aro y dibujo del mismo color) ----------
window.ICONO_PERMISO = (function () {
  const trazo = (color, ancho) => 'fill="none" stroke="' + color + '" stroke-width="' + ancho + '" stroke-linecap="round" stroke-linejoin="round"';
  const DIBUJOS = {
    // Llama
    caliente: ['#d9480f', c => '<path d="M52 17c3 13 22 22 22 43a24 24 0 0 1-48 0c0-10 5-17 10-22 0 7 3 11 8 12-4-13 0-24 8-33z"/><path fill="#fff" d="M50 55c2 7 11 10 11 19a11 11 0 0 1-22 0c0-7 7-11 11-19z"/>'],
    // Persona subida a una escalera
    altura: ['#0b6e99', c => '<path ' + trazo(c, 5.5) + ' d="M40 24 27 80M64 24l13 56M38 36h28M34 51h36M30 66h44"/><circle cx="52" cy="24" r="8" stroke="#fff" stroke-width="3"/><path ' + trazo(c, 7) + ' d="M52 36v17l-8 13M52 53l9 13M52 40l-12-6M52 40l12-6"/>'],
    // Persona bajando por una boca de hombre
    confinado: ['#5b3a9c', c => '<circle cx="50" cy="31" r="10"/><path d="M33 63c0-28 34-28 34 0z"/><path d="M18 63c0-7 14-11 22-12v5c-8 1-13 4-13 7s10 7 23 7 23-4 23-7-5-6-13-7v-5c8 1 22 5 22 12 0 9-14 15-32 15S18 72 18 63z"/>'],
    // Rayo
    tension: ['#b7791f', c => '<path d="M57 14 27 56h19l-5 30 32-44H53z"/>'],
    // Copo de nieve
    frigorifico: ['#0e7490', c => '<g ' + trazo(c, 5.5) + '><path d="M50 18v64M22 34l56 32M78 34 22 66M40 22l10 9 10-9M40 78l10-9 10 9M21 47l13-4-3-13M79 53l-13 4 3 13M31 70l3-13-13-4M69 30l-3 13 13 4"/></g>'],
    // Candado
    loto: ['#b42318', c => '<path ' + trazo(c, 8) + ' d="M36 46V34a14 14 0 0 1 28 0v12"/><rect x="25" y="43" width="50" height="39" rx="7"/><circle fill="#fff" cx="50" cy="59" r="6"/><path fill="#fff" d="M47 61h6l2 12h-10z"/>']
  };
  return function (clase) {
    const [color, pintar] = DIBUJOS[clase];
    return '<svg class="ico-permiso" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" fill="#fff" stroke="' + color + '" stroke-width="7"/>' +
      '<g transform="translate(9 9) scale(.82)" fill="' + color + '">' + pintar(color) + '</g></svg>';
  };
})();

// Dentro de cada permiso: el mismo dibujo en la cabecera y en "Trabajo a realizar"
(function () {
  const clase = (location.pathname.match(/permiso-(\w+)/) || [])[1];
  if (!clase) return;
  const dibujo = window.ICONO_PERMISO(clase);
  const estilo = document.createElement('style');
  estilo.textContent = '.pc-cab h1 i.con-dibujo{width:52px;height:52px;background:none!important}i.con-dibujo{background:none!important;padding:0!important}i.con-dibujo .ico-permiso{display:block;width:100%;height:100%}' +
    '.cab .ico-cab{flex:none;width:42px;height:42px}#f h2 i.con-dibujo{display:inline-flex;box-sizing:border-box;width:36px;height:36px;border:0!important;box-shadow:none}';
  document.head.appendChild(estilo);
  const poner = i => { i.innerHTML = dibujo; i.classList.add('con-dibujo'); };
  document.querySelectorAll('.pc-cab h1 i').forEach(poner);
  const emojis = /^(🔥|🪜|🕳️?|⚡|❄️?|🔒)$/;
  document.querySelectorAll('#f h2 > i').forEach(i => { if (emojis.test(i.textContent.trim())) poner(i); });
  const texto = document.querySelector('.cab > div');
  if (texto) texto.insertAdjacentHTML('beforebegin', dibujo.replace('class="ico-permiso"', 'class="ico-permiso ico-cab"'));
})();

// ---------- Biblioteca: el reporte de accidente lleva el mismo icono que en la portada ----------
(function () {
  if (!/biblioteca(\.html)?$/.test(location.pathname)) return;
  const icono = '<i class="ico-accidente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5z"/></svg></i>';
  const estilo = document.createElement('style');
  estilo.textContent =
    '.ico-accidente{display:flex;flex:none;align-items:center;justify-content:center;width:64px;height:64px;border-radius:50%;background:#b42318}' +
    '.ico-accidente svg{width:34px;height:34px;fill:none;stroke:#fff;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}' +
    '.doc .sin.con-icono{background:none}' +
    '@media (min-width:1000px){.doc .ico-accidente{width:104px;height:104px}.doc .ico-accidente svg{width:56px;height:56px}}' +
    '.urgente a.con-icono{display:flex;align-items:center;justify-content:center;gap:10px}' +
    '.urgente a.con-icono .ico-accidente{width:34px;height:34px}.urgente a.con-icono .ico-accidente svg{width:19px;height:19px}';
  document.head.appendChild(estilo);
  function poner() {
    document.querySelectorAll('a[href="accidente.html"]:not(.puesto)').forEach(a => {
      a.classList.add('puesto');
      const hueco = a.querySelector('.sin');
      if (hueco) { hueco.innerHTML = icono; hueco.classList.add('con-icono'); return; }
      if (!a.closest('.urgente')) return;
      a.innerHTML = icono + '<span>' + a.textContent.replace('🚨', '').trim() + '</span>';
      a.classList.add('con-icono');
    });
  }
  new MutationObserver(poner).observe(document.body, { childList: true, subtree: true });
  poner();
})();

// ---------- Móvil: la misma cabecera azul que en los permisos (EPIs, avería, accidente y Participa) ----------
(function () {
  const pagina = location.pathname.split('/').pop().replace('.html', '');
  const DATOS = {
    'solicitud-epis': ['Solicitud de EPIs', 'Datos obligatorios marcados con *', '#15508f', 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4'],
    'entrega-epis': ['Entrega de EPIs', 'Datos obligatorios marcados con *', '#15508f', 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4'],
    'aviso-mantenimiento': ['Avisar de una avería', 'Datos obligatorios marcados con *', '#b45309', 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z'],
    accidente: ['Accidente o incidente', 'Datos obligatorios marcados con *', '#b42318', 'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z'],
    participa: ['Proyecto Participa', 'Cuéntanos cómo hacerlo mejor', '#0f766e', 'M9 18h6M10 22h4M15 14c.2-1 .7-1.7 1.5-2.5A5 5 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5'],
    'participa-frimancha': ['Participa · Frimancha', 'Solo son obligatorios los campos con *', '#0f766e', 'M9 18h6M10 22h4M15 14c.2-1 .7-1.7 1.5-2.5A5 5 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5']
  };
  const main = document.querySelector('main');
  if (!DATOS[pagina] || !main) return;
  const [titulo, lema, color, dibujo] = DATOS[pagina];

  const estilo = document.createElement('style');
  estilo.textContent =
    '.mv-cab{display:none}@media (max-width:999px){' +
    'html body #volver{display:none!important}html body main>header{display:none!important}html body main>p:first-of-type,html body main>img.logo{display:none}' +
    'html body main{padding-top:0!important}' +
    'html body main>.mv-cab{display:flex;flex:none;position:sticky;top:0;z-index:30;align-items:center;gap:12px;box-sizing:border-box;margin-bottom:12px;padding:12px 14px;padding-top:calc(12px + env(safe-area-inset-top));border-bottom:3px solid #b8202a;background:linear-gradient(120deg,#081f3f,#15508f);color:#fff;font-family:Inter,system-ui,"Segoe UI",Arial,sans-serif;text-align:left}' +
    '.mv-cab>a{display:flex;flex:none;align-items:center;justify-content:center;width:38px;height:38px;padding-bottom:3px;box-sizing:border-box;border-radius:50%;background:rgba(255,255,255,.16);color:#fff;font:400 22px/1 system-ui;text-decoration:none}' +
    '.mv-cab>i{display:flex;flex:none;align-items:center;justify-content:center;box-sizing:border-box;width:44px;height:44px;border:4px solid ' + color + ';border-radius:50%;background:#fff}' +
    '.mv-cab svg{width:23px;height:23px;fill:none;stroke:' + color + ';stroke-width:2.200;stroke-linecap:round;stroke-linejoin:round}' +
    'html body .mv-cab h1{margin:0;padding:0;border:0;color:#fff;font-size:18px;font-weight:600!important;line-height:1.2;text-align:left}' +
    '.mv-cab small{display:block;margin-top:2px;color:#c4d8f3;font-size:12px}}';
  document.head.appendChild(estilo);

  const cab = document.createElement('div');
  cab.className = 'mv-cab';
  cab.innerHTML = '<a href="' + (pagina === 'participa-frimancha' ? 'participa.html' : 'index.html') + '" aria-label="Volver">‹</a>' +
    '<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + dibujo + '"/></svg></i><div><h1>' + titulo + '</h1><small>' + lema + '</small></div>';
  main.prepend(cab);
  // De lado a lado, sea cual sea el margen de la página
  const ajustar = () => {
    const c = getComputedStyle(main);
    cab.style.marginLeft = '-' + c.paddingLeft;
    cab.style.marginRight = '-' + c.paddingRight;
  };
  ajustar();
  addEventListener('resize', ajustar);
  const tema = document.querySelector('meta[name="theme-color"]');
  if (tema) tema.content = '#081f3f';
})();

// ---------- Firmas: el mismo cuadro (300 x 180) en toda la app, en móvil y en PC ----------
(function () {
  const estilo = document.createElement('style');
  estilo.textContent = 'html body canvas[data-grande][data-grande][data-grande]{display:block;box-sizing:border-box;width:300px;max-width:100%;height:auto;margin-left:auto;margin-right:auto;border:1.500px dashed #9fb4d6;border-radius:12px;background:#fff;touch-action:none}' +
    'html body canvas[data-grande].falta{border:2px solid #c00!important}';
  document.head.appendChild(estilo);
  // La firma se entrega con la misma forma de siempre, recortada a lo escrito, para que no salga deformada en el PDF
  function exportar(canvas, anchoPdf, altoPdf) {
    const original = HTMLCanvasElement.prototype.toDataURL;
    return function () {
      const ancho = canvas.width, alto = canvas.height, puntos = canvas.getContext('2d').getImageData(0, 0, ancho, alto).data;
      let x1 = ancho, y1 = alto, x2 = -1, y2 = -1;
      for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
        if (!puntos[(y * ancho + x) * 4 + 3]) continue;
        if (x < x1) x1 = x;
        if (x > x2) x2 = x;
        if (y < y1) y1 = y;
        if (y > y2) y2 = y;
      }
      const hoja = document.createElement('canvas');
      hoja.width = anchoPdf;
      hoja.height = altoPdf;
      if (x2 >= 0) {
        const w = x2 - x1 + 1, h = y2 - y1 + 1, escala = Math.min((anchoPdf - 20) / w, (altoPdf - 16) / h, 1.5);
        hoja.getContext('2d').drawImage(canvas, x1, y1, w, h, (anchoPdf - w * escala) / 2, (altoPdf - h * escala) / 2, w * escala, h * escala);
      }
      return original.call(hoja, 'image/png');
    };
  }
  function agrandar() {
    document.querySelectorAll('canvas:not([data-grande])').forEach(c => {
      if (c.width !== 600) return;
      c.dataset.grande = '1';
      const altoPdf = c.height, ctx = c.getContext('2d'), grosor = ctx.lineWidth, punta = ctx.lineCap, color = ctx.strokeStyle;
      c.height = 360;
      // Cambiar el tamaño borra los ajustes del lápiz: se vuelven a poner
      ctx.lineWidth = grosor;
      ctx.lineCap = punta;
      ctx.strokeStyle = color;
      c.toDataURL = exportar(c, c.width, altoPdf);
    });
  }
  new MutationObserver(agrandar).observe(document.body, { childList: true, subtree: true });
  agrandar();
})();

// ---------- Fotos: "Sacar foto" (en el móvil) y "Subir archivo" ----------
(function () {
  if (!/(aviso-mantenimiento|participa-frimancha|loto-ficha|gestion-mantenimiento)(\.html)?$/.test(location.pathname)) return;
  const tactil = matchMedia('(pointer: coarse)').matches;
  const DIBUJOS = {
    camara: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
    subir: '<path d="M12 15V4M7 9l5-5 5 5M4 16v4h16v-4"/>'
  };
  const icono = k => '<i><svg viewBox="0 0 24 24" aria-hidden="true">' + DIBUJOS[k] + '</svg></i>';
  const estilo = document.createElement('style');
  estilo.textContent =
    '.fo-oculto{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;border:0!important;opacity:0;pointer-events:none}' +
    '.fo-dos{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:10px;margin:6px 0 4px}' +
    'html body .fo-dos button,html body .sube label{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:8px;box-sizing:border-box;width:auto;margin:0;padding:14px 8px;border:1px solid #dbe3ee!important;border-radius:16px;background:#fff!important;box-shadow:0 4px 14px rgba(12,45,87,.08);color:#0c2d57!important;font:400 15px/1.3 Inter,system-ui,sans-serif!important;text-align:center;cursor:pointer}' +
    '.fo-dos i,.sube label i{display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:50px;height:50px;border:4px solid #15508f;border-radius:50%;background:#fff}' +
    '.fo-dos svg,.sube label svg{width:26px;height:26px;fill:none;stroke:#15508f;stroke-width:1.900;stroke-linecap:round;stroke-linejoin:round}' +
    '.fo-hay{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:2px 0 8px;font-size:13.500px;color:#0c7a3d;overflow-wrap:anywhere}' +
    '.fo-hay[hidden]{display:none}html body .fo-hay button{flex:none;width:auto;margin:0;padding:6px 14px;border:1px solid #cdd8e8;border-radius:30px;background:#fff;color:#0c2d57;font:400 13px system-ui,sans-serif;cursor:pointer}' +
    // En el PC, donde no hay cámara, solo "Subir archivo"
    '@media (min-width:1000px){html body .sube label.solo-pc{display:flex!important}html body .sube label.solo-movil{display:none!important}}' +
    '@media (max-width:999px){html body .sube label.solo-pc{display:none!important}}';
  document.head.appendChild(estilo);

  function dosBotones(entrada) {
    entrada.dataset.fotos = '1';
    entrada.classList.add('fo-oculto');
    entrada.tabIndex = -1;
    const fila = document.createElement('div'), hay = document.createElement('div');
    fila.className = 'fo-dos';
    hay.className = 'fo-hay';
    hay.hidden = true;
    const boton = (dibujo, texto, camara) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = icono(dibujo) + texto;
      b.onclick = () => {
        if (camara) entrada.setAttribute('capture', 'environment');
        else entrada.removeAttribute('capture');
        entrada.value = '';
        entrada.click();
      };
      fila.appendChild(b);
    };
    if (tactil) boton('camara', 'Sacar foto', true);
    boton('subir', 'Subir archivo', false);
    entrada.after(fila, hay);
    // La ficha de consignación ya enseña sus fotos y tiene su propio "Quitar fotos"
    if (entrada.multiple) return;
    const texto = document.createElement('span'), quitar = document.createElement('button');
    quitar.type = 'button';
    quitar.textContent = 'Quitar';
    quitar.onclick = () => { entrada.value = ''; entrada.dispatchEvent(new Event('change', { bubbles: true })); };
    hay.append(texto, quitar);
    const pintar = () => {
      const archivo = entrada.files[0];
      hay.hidden = !archivo;
      texto.textContent = archivo ? '✓ Foto añadida' : '';
    };
    entrada.addEventListener('change', pintar);
    if (entrada.form) entrada.form.addEventListener('reset', () => setTimeout(pintar));
  }

  function preparar() {
    // Mantenimiento ya tenía las dos opciones: se ponen con los mismos nombres y dibujos
    document.querySelectorAll('.sube label:not([data-fotos])').forEach(l => {
      l.dataset.fotos = '1';
      const entrada = l.querySelector('input'), camara = entrada.hasAttribute('capture');
      l.textContent = '';
      l.insertAdjacentHTML('afterbegin', icono(camara ? 'camara' : 'subir') + (camara ? 'Sacar foto' : 'Subir archivo'));
      l.appendChild(entrada);
      if (l.classList.contains('solo-pc')) l.style.gridColumn = '1/-1';
    });
    document.querySelectorAll('input[type=file][accept^="image"]:not([data-fotos])').forEach(entrada => {
      if (!entrada.closest('.sube')) dosBotones(entrada);
    });
  }
  new MutationObserver(preparar).observe(document.body, { childList: true, subtree: true });
  preparar();
})();

// ---------- Avería en el móvil: recuadro grande para explicar qué pasa ----------
(function () {
  if (!/aviso-mantenimiento(\.html)?$/.test(location.pathname)) return;
  const estilo = document.createElement('style');
  estilo.textContent = '@media (max-width:999px){html body #f textarea{box-sizing:border-box;width:100%;min-height:180px;font-size:16px;line-height:1.45}}';
  document.head.appendChild(estilo);
})();

// ---- Avisos en una ventana pequeña, cuadrada, centrada y semitransparente (móvil y PC) ----
(function () {
  if (window.__ventanaAviso) return;
  window.__ventanaAviso = true;

  var estilo = document.createElement('style');
  estilo.textContent =
    '#panel-prl .aviso,#toast{display:none!important}' +
    '#va-caja{position:fixed;left:50%;top:50%;z-index:2147483647;transform:translate(-50%,-50%) scale(.94);width:190px;min-height:178px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px 16px;border-radius:24px;background:rgba(255,255,255,.86);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border:1px solid rgba(12,45,87,.15);box-shadow:0 14px 40px rgba(0,0,0,.28);color:#0c2d57;font-family:inherit;font-size:14px;font-weight:500;line-height:1.35;text-align:center;overflow-wrap:anywhere;opacity:0;visibility:hidden;transition:opacity .18s,transform .18s,visibility .18s;cursor:pointer}' +
    '#va-caja.ver{opacity:1;visibility:visible;transform:translate(-50%,-50%) scale(1)}' +
    '#va-caja i{flex:none;width:56px;height:56px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:30px;background:rgba(27,138,69,.14);color:#1b8a45}' +
    '#va-caja.mal i{background:rgba(209,139,0,.16);color:#a86f00}';
  document.head.appendChild(estilo);

  var caja, reloj = 0;
  function mostrar(texto, mal) {
    if (!caja) {
      caja = document.createElement('div');
      caja.id = 'va-caja';
      caja.setAttribute('role', 'status');
      caja.innerHTML = '<i></i><span></span>';
      caja.onclick = function (e) { e.stopPropagation(); caja.classList.remove('ver'); };
      document.body.appendChild(caja);
    }
    caja.querySelector('i').textContent = mal ? '!' : '✓';
    caja.querySelector('span').textContent = texto;
    caja.classList.toggle('mal', !!mal);
    caja.classList.add('ver');
    clearTimeout(reloj);
    reloj = setTimeout(function () { caja.classList.remove('ver'); }, mal ? 4200 : 2800);
  }

  var MARCA = /^\s*(✅|📋)\s*/;
  function revisar(el) {
    if (!el || !el.closest || el.closest('#va-caja, script, style, textarea')) return;
    // Avisos del panel y de mantenimiento: todos (también los errores)
    var fijo = el.closest('#panel-prl .aviso, #toast');
    if (fijo) {
      var t = fijo.textContent.trim();
      if (!t) return;
      var bien = MARCA.test(t) || (/guardad|publicad|enviad|copiad|quitad|cread|borrad|anotad/i.test(t) && !/(^no |no se |error)/i.test(t));
      mostrar(t.replace(MARCA, ''), !bien);
      return;
    }
    // Formación propia creada: el enlace se queda en la pantalla y sale además la ventana
    var hecho = el.closest('#panel-prl .hecho');
    if (hecho) {
      if (MARCA.test(hecho.textContent) && !hecho.hidden) mostrar('Formación creada', false);
      return;
    }
    // Resto de la web: textos que empiezan por ✅ o 📋
    var texto = el.textContent || '';
    if (texto.length > 160 || !MARCA.test(texto) || !texto.replace(MARCA, '').trim()) return;
    mostrar(texto.replace(MARCA, '').trim(), false);
  }

  function empezar() {
    new MutationObserver(function (cambios) {
      var vistos = [];
      cambios.forEach(function (c) {
        if (!c.addedNodes.length && c.type !== 'attributes') return;
        var el = c.target.nodeType === 1 ? c.target : c.target.parentElement;
        // Solo cuando se escribe texto, no cuando se monta una pantalla entera
        var texto = c.type === 'attributes' || [].some.call(c.addedNodes, function (n) { return n.nodeType === 3; });
        if (texto && vistos.indexOf(el) < 0) { vistos.push(el); revisar(el); }
      });
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  }
  if (document.body) empezar();
  else addEventListener('DOMContentLoaded', empezar);
})();

/* Biblioteca en el móvil: dentro de cada centro, el banner del ordenador y todo ajustado a la pantalla */
(function () {
  if (window.__bannerCentro || !/biblioteca(\.html)?$/i.test(location.pathname)) return;
  window.__bannerCentro = true;
  const e = document.createElement('style');
  const b = 'html body.bib-centro ';
  e.textContent = '@media (max-width:999px){' +
    b + 'main{display:flex;flex-direction:column;box-sizing:border-box;height:100vh;height:100dvh;min-height:540px;padding-top:0;padding-bottom:0}' +
    b + '#pc-cab{display:block;flex:none;position:relative;box-sizing:content-box;min-height:56px;margin:0;padding:calc(14px + env(safe-area-inset-top)) 18px 50px;border:0;background:none;color:#fff}' +
    b + '#pc-cab>svg{position:absolute;left:0;top:0;width:100%;height:100%}' +
    b + '#pc-cab>img.marca-agua{position:absolute;left:50%;top:6px;width:auto;height:calc(100% - 40px);padding:0;background:none;transform:translateX(-50%);opacity:.12;pointer-events:none}' +
    b + '#pc-cab>div{position:relative;display:block}' +
    b + '#pc-cab section{padding:2px 120px 0 0}' +
    b + '#pc-cab h1{margin:0;padding:0;font-size:30px;line-height:1.15;color:#fff}' +
    b + '#pc-cab p{margin:3px 0 0;font-size:14px;color:#e8edf5}' +
    b + '#pc-cab a{display:none}' +
    b + '#volver{left:auto;right:14px}' +
    b + '#pagina{flex:1 1 auto;display:flex;flex-direction:column;min-height:0}' +
    b + '#pagina>.bienvenida,' + b + '#pagina>.volver,' + b + '#pagina>h2,' + b + '#pagina>.foto{display:none}' +
    b + '#pagina>.texto{flex:none;margin:0;padding:12px 18px 12px;line-height:1.45}' +
    b + '#pagina>.rejilla{flex:1 1 auto;display:flex;flex-direction:column;gap:10px;min-height:0}' +
    b + '#pagina .apartado{flex:1 1 0;min-height:48px;max-height:120px;box-sizing:border-box;margin:0 14px;padding-top:2px;padding-bottom:2px;line-height:1.2}' +
    b + '.lema{flex:none;margin:10px 14px 2px}' +
    b + 'footer{flex:none;padding:0 14px calc(8px + env(safe-area-inset-bottom));line-height:1.45;font-size:11.5px}' +
    '}' +
    /* pantallas bajas */
    '@media (max-width:999px) and (max-height:740px){' +
    b + '#pc-cab{min-height:48px;padding-bottom:36px}' +
    b + '#pc-cab h1{font-size:25px}' +
    b + '#pagina>.texto{font-size:14px;padding-top:10px;padding-bottom:8px}' +
    b + '#pagina>.rejilla{gap:6px}' +
    b + '#pagina .apartado{font-size:15px}' +
    b + '#pagina .apartado>span{font-size:1.5rem}' +
    b + '#pagina .apartado small{font-size:12px;margin-top:1px}' +
    b + '.lema{margin-top:6px;font-size:14px}' +
    b + 'footer{font-size:10.5px}' +
    '}' +
    '@media (max-width:999px) and (max-height:620px){' + b + '#pagina .apartado small,' + b + 'footer br+*,' + b + '.lema{display:none}}';
  document.head.appendChild(e);
  function mirar() {
    document.body.classList.toggle('bib-centro', /^#(montesano|ortigal|grancanaria|lanzarote)$/.test(location.hash));
  }
  window.addEventListener('hashchange', mirar);
  mirar();
})();

/* Cuestionarios: iconos de línea en lugar de los emojis */
(function () {
  const pagina = location.pathname.split('/').pop().replace('.html', '');
  if (!/^(accidente|aviso-mantenimiento|participa|participa-frimancha|solicitud-epis|entrega-epis|registro-reunion|accion-formativa|firmar|permiso-\w+|loto-\w+)$/.test(pagina)) return;
  const DIBUJOS = {"map-pin": "<path d=\"M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\" /><path d=\"M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0\" />", "user": "<path d=\"M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0\" /><path d=\"M5 19a4 4 0 0 1 4 -4h6a4 4 0 0 1 4 4a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2\" />", "shield-check": "<path d=\"M11.46 20.846a12 12 0 0 1 -7.96 -14.846a12 12 0 0 0 8.5 -3a12 12 0 0 0 8.5 3a12 12 0 0 1 -.09 7.06\" /><path d=\"M15 19l2 2l4 -4\" />", "writing-sign": "<path d=\"M3 19c3.333 -2 5 -4 5 -6c0 -3 -1 -3 -2 -3s-2.032 1.085 -2 3c.034 2.048 1.658 2.877 2.5 4c1.5 2 2.5 2.5 3.5 1c.667 -1 1.167 -1.833 1.5 -2.5c1 2.333 2.333 3.5 4 3.5h2.5\" /><path d=\"M20 17v-12c0 -1.121 -.879 -2 -2 -2s-2 .879 -2 2v12l2 2l2 -2\" /><path d=\"M16 7h4\" />", "ambulance": "<path d=\"M5 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /><path d=\"M15 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /><path d=\"M5 17h-2v-11a1 1 0 0 1 1 -1h9v12m-4 0h6m4 0h2v-6h-8m0 -5h5l3 5\" /><path d=\"M6 10h4m-2 -2v4\" />", "tool": "<path d=\"M7 10h3v-3l-3.5 -3.5a6 6 0 0 1 8 8l6 6a2 2 0 0 1 -3 3l-6 -6a6 6 0 0 1 -8 -8l3.5 3.5\" />", "helmet": "<path d=\"M12 4a9 9 0 0 1 5.656 16h-11.312a9 9 0 0 1 5.656 -16\" /><path d=\"M20 9h-8.8a1 1 0 0 0 -.968 1.246c.507 2 1.596 3.418 3.268 4.254c2 1 4.333 1.5 7 1.5\" />", "users": "<path d=\"M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0\" /><path d=\"M3 19a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2\" /><path d=\"M16 3.13a4 4 0 0 1 0 7.75\" /><path d=\"M18 15.15a4 4 0 0 1 3 3.85a2 2 0 0 1 -2 2h-1\" />", "lock": "<path d=\"M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6\" /><path d=\"M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0\" /><path d=\"M8 11v-4a4 4 0 1 1 8 0v4\" />", "lock-open": "<path d=\"M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2l0 -6\" /><path d=\"M11 16a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" /><path d=\"M8 11v-5a4 4 0 0 1 8 0\" />", "pencil": "<path d=\"M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4\" /><path d=\"M13.5 6.5l4 4\" />", "file-text": "<path d=\"M14 3v4a1 1 0 0 0 1 1h4\" /><path d=\"M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2\" /><path d=\"M9 9l1 0\" /><path d=\"M9 13l6 0\" /><path d=\"M9 17l6 0\" />", "clock": "<path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0\" /><path d=\"M12 7v5l3 3\" />", "circle-check": "<path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0\" /><path d=\"M9 12l2 2l4 -4\" />", "flame": "<path d=\"M12 10.941c2.333 -3.308 .167 -7.823 -1 -8.941c0 3.395 -2.235 5.299 -3.667 6.706c-1.43 1.408 -2.333 3.294 -2.333 5.588c0 3.704 3.134 6.706 7 6.706c3.866 0 7 -3.002 7 -6.706c0 -1.712 -1.232 -4.403 -2.333 -5.588c-2.084 3.353 -3.257 3.353 -4.667 2.235\" />", "ladder": "<path d=\"M8 3v18\" /><path d=\"M16 3v18\" /><path d=\"M8 14h8\" /><path d=\"M8 10h8\" /><path d=\"M8 6h8\" /><path d=\"M8 18h8\" />", "barrier-block": "<path d=\"M4 8a1 1 0 0 1 1 -1h14a1 1 0 0 1 1 1v7a1 1 0 0 1 -1 1h-14a1 1 0 0 1 -1 -1l0 -7\" /><path d=\"M7 16v4\" /><path d=\"M7.5 16l9 -9\" /><path d=\"M13.5 16l6.5 -6.5\" /><path d=\"M4 13.5l6.5 -6.5\" /><path d=\"M17 16v4\" /><path d=\"M5 20h4\" /><path d=\"M15 20h4\" /><path d=\"M17 7v-2\" /><path d=\"M7 7v-2\" />", "bolt": "<path d=\"M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11\" />", "snowflake": "<path d=\"M10 4l2 1l2 -1\" /><path d=\"M12 2v6.5l3 1.72\" /><path d=\"M17.928 6.268l.134 2.232l1.866 1.232\" /><path d=\"M20.66 7l-5.629 3.25l.01 3.458\" /><path d=\"M19.928 14.268l-1.866 1.232l-.134 2.232\" /><path d=\"M20.66 17l-5.629 -3.25l-2.99 1.738\" /><path d=\"M14 20l-2 -1l-2 1\" /><path d=\"M12 22v-6.5l-3 -1.72\" /><path d=\"M6.072 17.732l-.134 -2.232l-1.866 -1.232\" /><path d=\"M3.34 17l5.629 -3.25l-.01 -3.458\" /><path d=\"M4.072 9.732l1.866 -1.232l.134 -2.232\" /><path d=\"M3.34 7l5.629 3.25l2.99 -1.738\" />", "temperature-snow": "<path d=\"M4 13.5a4 4 0 1 0 4 0v-8.5a2 2 0 1 0 -4 0v8.5\" /><path d=\"M4 9h4\" /><path d=\"M14.75 4l1 2h2.25\" /><path d=\"M17 4l-3 5l2 3\" /><path d=\"M20.25 10l-1.25 2l1.25 2\" /><path d=\"M22 12h-6l-2 3\" /><path d=\"M18 18h-2.25l-1 2\" /><path d=\"M17 20l-3 -5h-1\" /><path d=\"M12 9l2.088 .008\" />", "settings": "<path d=\"M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065\" /><path d=\"M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\" />", "droplet": "<path d=\"M7.502 19.423c2.602 2.105 6.395 2.105 8.996 0c2.602 -2.105 3.262 -5.708 1.566 -8.546l-4.89 -7.26c-.42 -.625 -1.287 -.803 -1.936 -.397a1.376 1.376 0 0 0 -.41 .397l-4.893 7.26c-1.695 2.838 -1.035 6.441 1.567 8.546\" />", "building-factory-2": "<path d=\"M3 21h18\" /><path d=\"M5 21v-12l5 4v-4l5 4h4\" /><path d=\"M19 21v-8l-1.436 -9.574a.5 .5 0 0 0 -.495 -.426h-1.145a.5 .5 0 0 0 -.494 .418l-1.43 8.582\" /><path d=\"M9 17h1\" /><path d=\"M14 17h1\" />", "spray": "<path d=\"M4 12a2 2 0 0 1 2 -2h4a2 2 0 0 1 2 2v7a2 2 0 0 1 -2 2h-4a2 2 0 0 1 -2 -2l0 -7\" /><path d=\"M6 10v-4a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v4\" /><path d=\"M15 7h.01\" /><path d=\"M18 9h.01\" /><path d=\"M18 5h.01\" /><path d=\"M21 3h.01\" /><path d=\"M21 7h.01\" /><path d=\"M21 11h.01\" /><path d=\"M10 7h1\" />", "alert-triangle": "<path d=\"M12 9v4\" /><path d=\"M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0\" /><path d=\"M12 16h.01\" />", "bulb": "<path d=\"M3 12h1m8 -9v1m8 8h1m-15.4 -6.4l.7 .7m12.1 -.7l-.7 .7\" /><path d=\"M9 16a5 5 0 1 1 6 0a3.5 3.5 0 0 0 -1 3a2 2 0 0 1 -4 0a3.5 3.5 0 0 0 -1 -3\" /><path d=\"M9.7 17l4.6 0\" />", "eye": "<path d=\"M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0\" /><path d=\"M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6\" />", "heart-handshake": "<path d=\"M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572\" /><path d=\"M12 6l-3.293 3.293a1 1 0 0 0 0 1.414l.543 .543c.69 .69 1.81 .69 2.5 0l1 -1a3.182 3.182 0 0 1 4.5 0l2.25 2.25\" /><path d=\"M12.5 15.5l2 2\" /><path d=\"M15 13l2 2\" />", "man": "<path d=\"M10 16v5\" /><path d=\"M14 16v5\" /><path d=\"M9 9h6l-1 7h-4l-1 -7\" /><path d=\"M5 11c1.333 -1.333 2.667 -2 4 -2\" /><path d=\"M19 11c-1.333 -1.333 -2.667 -2 -4 -2\" /><path d=\"M10 4a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" />", "camera": "<path d=\"M5 7h1a2 2 0 0 0 2 -2a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1a2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2\" /><path d=\"M9 13a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\" />", "upload": "<path d=\"M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2\" /><path d=\"M7 9l5 -5l5 5\" /><path d=\"M12 4l0 12\" />", "phone": "<path d=\"M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2\" />"};
  const EMOJI = {"📍": "map-pin", "👷": "user", "🛡": "shield-check", "✍": "writing-sign", "🚑": "ambulance", "✚": "ambulance", "🔧": "tool", "🦺": "shield-check", "👥": "users", "🔒": "lock", "🔓": "lock-open", "🖊": "pencil", "📝": "file-text", "🕘": "clock", "✔": "circle-check", "🔥": "flame", "🪜": "ladder", "🕳": "barrier-block", "⚡": "bolt", "❄": "snowflake", "⚙": "settings", "💧": "droplet", "🏭": "building-factory-2", "🧹": "spray", "🔴": "alert-triangle", "⚠": "alert-triangle", "💡": "bulb", "👀": "eye", "🤝": "heart-handshake", "🧍": "man", "📷": "camera", "📸": "camera", "📎": "upload", "📁": "upload", "📞": "phone"};
  const permiso = (pagina.match(/^permiso-(\w+)/) || [])[1];
  const DE_PERMISO = { caliente: 'flame', altura: 'ladder', confinado: 'barrier-block', tension: 'bolt', frigorifico: 'temperature-snow', loto: 'lock' };
  const busca = new RegExp('(' + Object.keys(EMOJI).join('|') + ')\\uFE0F?', 'u');
  const svg = nombre => {
    const caja = document.createElement('span');
    caja.innerHTML = '<svg class="ico-l" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + DIBUJOS[nombre] + '</svg>';
    return caja.firstChild;
  };
  const estilo = document.createElement('style');
  estilo.textContent = '.ico-l{display:inline-block;flex:none;width:1.35em;height:1.35em;vertical-align:-.3em}' +
    'i.con-linea{display:inline-flex!important;align-items:center;justify-content:center;background:none!important;border:0!important;box-shadow:none!important;color:inherit!important;font-style:normal}' +
    'i.con-linea .ico-l{width:1.5em;height:1.5em;min-width:22px;min-height:22px}' +
    '.cab .ico-l.ico-cab{width:34px;height:34px;color:#fff}' +
    'header i.con-linea .ico-l,.cab i.con-linea .ico-l,.ac-cab h1 .ico-l,.ep-cab h1 .ico-l,.pm-cab h1 .ico-l,.pc-cab h1 .ico-l{width:34px;height:34px}';
  // Cabeceras: fuera los círculos de color, dibujo blanco de línea
  estilo.textContent += 'html body main>.mv-cab>i{border:0!important;background:none!important;width:34px!important;height:34px!important}' +
    'html body main>.mv-cab>i svg{width:32px!important;height:32px!important;stroke:#fff!important;stroke-width:1.6!important}' +
    'html body .ac-cab h1 i,html body .ep-cab h1 i,html body .pm-cab h1 i{background:none!important;border:0!important;box-shadow:none!important;color:#fff!important}' +
    'html body .ac-cab h1 i svg,html body .ep-cab h1 i svg,html body .pm-cab h1 i svg{width:36px!important;height:36px!important;fill:none!important;stroke:#fff!important;stroke-width:1.6!important}';
  document.head.appendChild(estilo);

  function cambiar() {
    // Los dibujos redondos de los permisos pasan a ser de línea
    if (permiso) document.querySelectorAll('svg.ico-permiso').forEach(viejo => {
      const nuevo = svg(DE_PERMISO[permiso]);
      if (viejo.classList.contains('ico-cab')) nuevo.classList.add('ico-cab');
      const caja = viejo.parentElement;
      viejo.replaceWith(nuevo);
      if (caja.tagName === 'I') caja.classList.add('con-linea');
    });
    const textos = [], recorrido = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let nodo; (nodo = recorrido.nextNode());) {
      if (busca.test(nodo.data) && !nodo.parentElement.closest('script,style,option,select,textarea,#chat-caja')) textos.push(nodo);
    }
    textos.forEach(nodo => {
      const caja = nodo.parentElement, trozos = nodo.data.split(new RegExp(busca.source, 'gu'));
      const solo = caja.tagName === 'I' && !trozos[0].trim() && !(trozos[2] || '').trim();
      nodo.replaceWith(...trozos.map((t, i) => i % 2 ? svg(EMOJI[t]) : document.createTextNode(t)));
      if (solo) caja.classList.add('con-linea');
    });
  }
  function empezar() {
    let pendiente = false;
    new MutationObserver(() => {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(() => { pendiente = false; cambiar(); });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
    cambiar();
  }
  if (document.body) empezar();
  else addEventListener('DOMContentLoaded', empezar);
})();
