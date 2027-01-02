/* Envía las partidas al ranking. Si no hay conexión, las guarda y las manda la próxima vez. */
(function () {
  'use strict';
  const API = 'https://ranking-juegos.frimanchaprl.workers.dev';
  const leer = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const sesion = () => leer('portal_sesion') || {};
  const correo = () => ((sesion().usuario || {}).email || '').toLowerCase();
  const clave = () => 'portal_ranking_cola_' + correo();
  const perfil = () => leer('portal_juego_' + correo()) || {};

  async function pedir(ruta, datos) {
    const p = perfil();
    const r = await fetch(API + ruta, { method: 'POST', keepalive: true,
      body: JSON.stringify(Object.assign({ token: sesion().token, apodo: p.apodo, avatar: p.avatar }, datos)) });
    const j = await r.json();
    if (!j.ok) throw Object.assign(new Error(j.error), { estado: r.status });
    return j;
  }

  let turno = Promise.resolve();
  async function vaciar() {
    if (!correo()) return;
    for (let cola = leer(clave()) || []; cola.length; cola = leer(clave()) || []) {
      const una = cola[0];
      try { await pedir('/partida', una); }
      catch (e) { if (e.estado !== 400) return; }   // sin conexión o sin sesión: se intenta más tarde
      guardar(clave(), (leer(clave()) || []).filter(x => x.id !== una.id));
    }
  }
  const enviar = () => (turno = turno.then(vaciar, vaciar));

  window.Ranking = {
    partida(datos) {
      if (!correo()) return;
      const id = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
      guardar(clave(), (leer(clave()) || []).concat(Object.assign({ id: id }, datos)).slice(-50));
      enviar();
    },
    // Guarda el nivel de Mahjong en la cuenta y devuelve el más alto
    nivel: n => pedir('/nivel', { nivel: n }),
    duelo: (op, datos) => pedir('/duelo', Object.assign({ op: op }, datos)),
    async ver() {
      await enviar();
      const j = await pedir('/ranking', {});
      // Los BPL que se ven en los juegos pasan a ser el total guardado en el servidor
      if (typeof j.bplTotal === 'number' && !(leer(clave()) || []).length && leer('portal_juego_' + correo())) {
        guardar('portal_juego_' + correo(), Object.assign(perfil(), { puntos: j.bplTotal }));
      }
      return j;
    }
  };
  enviar();
})();
