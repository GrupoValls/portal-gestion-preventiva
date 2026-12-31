// Partidas en directo de ¡Al loro! (Cloudflare Worker + base de datos D1 enlazada como DB)
const ORIGEN = 'https://grupovalls.github.io';
const CAB = { 'Access-Control-Allow-Origin': ORIGEN, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
const ok = d => new Response(JSON.stringify(d), { headers: { ...CAB, 'Content-Type': 'application/json' } });
const mal = (error, status = 400) => new Response(JSON.stringify({ error }), { status, headers: { ...CAB, 'Content-Type': 'application/json' } });
const corto = (s, n) => String(s == null ? '' : s).slice(0, n);
const azar = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
let listo = false;

async function preparar(db) {
  if (listo) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS salas (codigo TEXT PRIMARY KEY, clave TEXT, estado TEXT, indice INTEGER, preguntas TEXT, segundos INTEGER, inicio INTEGER, creada INTEGER)'),
    db.prepare('CREATE TABLE IF NOT EXISTS jugadores (codigo TEXT, id TEXT, nombre TEXT, avatar INTEGER, puntos INTEGER, aciertos INTEGER, respondida INTEGER, ganado INTEGER, eleccion INTEGER, PRIMARY KEY (codigo, id))')
  ]);
  listo = true;
}

// Comprueba que las preguntas tienen la forma correcta
function limpiar(lista) {
  if (!Array.isArray(lista) || lista.length < 1 || lista.length > 30) return null;
  const res = [];
  for (const q of lista) {
    if (!q || !Array.isArray(q.ops) || q.ops.length < 2 || q.ops.length > 4) return null;
    const bien = Number(q.ok);
    if (!Number.isInteger(bien) || bien < 0 || bien >= q.ops.length) return null;
    res.push({ tipo: ['test', 'vf', 'imagen'].includes(q.tipo) ? q.tipo : 'test', tema: corto(q.tema, 40), texto: corto(q.texto, 220), dibujo: corto(q.dibujo, 60), ops: q.ops.map(o => corto(o, 90)), ok: bien });
  }
  return res;
}

async function crear(db, d) {
  const preguntas = limpiar(d.preguntas);
  if (!preguntas) return mal('Preguntas no válidas');
  const segundos = [10, 20, 30].includes(d.segundos) ? d.segundos : 20;
  const ahora = Date.now(), viejo = ahora - 86400000;
  await db.batch([
    db.prepare('DELETE FROM jugadores WHERE codigo IN (SELECT codigo FROM salas WHERE creada < ?)').bind(viejo),
    db.prepare('DELETE FROM salas WHERE creada < ?').bind(viejo)
  ]);
  const clave = crypto.randomUUID();
  for (let i = 0; i < 20; i++) {
    const codigo = String(1000 + azar(9000));
    const r = await db.prepare("INSERT OR IGNORE INTO salas VALUES (?, ?, 'espera', 0, ?, ?, 0, ?)").bind(codigo, clave, JSON.stringify(preguntas), segundos, ahora).run();
    if (r.meta.changes) return ok({ codigo, clave });
  }
  return mal('No quedan códigos libres', 503);
}

async function entrar(db, sala, d) {
  if (sala.estado === 'final') return mal('Esa partida ya ha terminado', 409);
  const nombre = corto(d.nombre, 20).trim();
  if (nombre.length < 3) return mal('El apodo necesita al menos 3 letras');
  const lista = (await db.prepare('SELECT id, nombre FROM jugadores WHERE codigo = ?').bind(sala.codigo).all()).results;
  if (lista.length >= 60) return mal('La partida está completa', 409);
  if (lista.some(j => j.nombre.toLowerCase() === nombre.toLowerCase())) return mal('Ese apodo ya está dentro', 409);
  const id = crypto.randomUUID();
  await db.prepare('INSERT INTO jugadores VALUES (?, ?, ?, ?, 0, 0, -1, 0, -1)').bind(sala.codigo, id, nombre, Math.abs(parseInt(d.avatar, 10) || 0) % 50).run();
  return ok({ id });
}

// Si se acaba el tiempo o ya han contestado todos, se pasa al resultado
async function cerrarSiToca(db, sala) {
  if (sala.estado !== 'pregunta') return;
  let fin = Date.now() - sala.inicio > sala.segundos * 1000 + 800;
  if (!fin) {
    const c = await db.prepare('SELECT COUNT(*) AS total, SUM(respondida = ?) AS listos FROM jugadores WHERE codigo = ?').bind(sala.indice, sala.codigo).first();
    fin = c.total > 0 && c.listos === c.total;
  }
  if (!fin) return;
  await db.prepare("UPDATE salas SET estado = 'resultado' WHERE codigo = ? AND estado = 'pregunta' AND indice = ?").bind(sala.codigo, sala.indice).run();
  sala.estado = 'resultado';
}

async function estado(db, sala, d) {
  const anfitrion = d.clave === sala.clave;
  // Solo quien dirige la partida comprueba el final: así se gastan menos lecturas
  if (anfitrion || Date.now() - sala.inicio > sala.segundos * 1000 + 800) await cerrarSiToca(db, sala);
  const preguntas = JSON.parse(sala.preguntas), q = preguntas[sala.indice];
  const res = { estado: sala.estado, indice: sala.indice, total: preguntas.length, segundos: sala.segundos };
  if (sala.estado === 'pregunta' || sala.estado === 'resultado') {
    res.pregunta = { tipo: q.tipo, tema: q.tema, texto: q.texto, dibujo: q.dibujo, ops: q.ops };
    res.llevado = Date.now() - sala.inicio;
    if (sala.estado === 'resultado') res.pregunta.ok = q.ok;
  }
  if (sala.estado !== 'pregunta' || anfitrion) {
    const lista = (await db.prepare('SELECT id, nombre, avatar, puntos, aciertos, respondida FROM jugadores WHERE codigo = ? ORDER BY puntos DESC, nombre').bind(sala.codigo).all()).results;
    res.jugadores = lista.map(j => ({ nombre: j.nombre, avatar: j.avatar, puntos: j.puntos, aciertos: j.aciertos }));
    res.respondidas = lista.filter(j => j.respondida === sala.indice).length;
    if (d.id) res.puesto = lista.findIndex(j => j.id === d.id) + 1;
  }
  if (d.id) {
    const yo = await db.prepare('SELECT puntos, aciertos, respondida, ganado, eleccion FROM jugadores WHERE codigo = ? AND id = ?').bind(sala.codigo, d.id).first();
    if (!yo) return mal('No estás en esta partida', 403);
    const ya = yo.respondida === sala.indice;
    res.yo = { puntos: yo.puntos, aciertos: yo.aciertos, contestada: ya, eleccion: ya ? yo.eleccion : -1 };
    // Hasta que no se cierra la pregunta no se dice si se ha acertado
    if (sala.estado !== 'pregunta') res.yo.ganado = ya ? yo.ganado : 0;
    else { res.yo.puntos -= ya ? yo.ganado : 0; res.yo.aciertos -= ya && yo.ganado ? 1 : 0; }
  }
  return ok(res);
}

async function responder(db, sala, d) {
  if (sala.estado !== 'pregunta' || d.indice !== sala.indice) return mal('Esa pregunta ya está cerrada', 409);
  const q = JSON.parse(sala.preguntas)[sala.indice], k = Number(d.k);
  if (!Number.isInteger(k) || k < 0 || k >= q.ops.length) return mal('Respuesta no válida');
  const s = (Date.now() - sala.inicio) / 1000;
  if (s > sala.segundos + 0.8) return mal('Se acabó el tiempo', 409);
  // Puntos como en Kahoot: hasta 1000, la mitad si se acierta en el último instante
  const puntos = k !== q.ok ? 0 : s < 0.5 ? 1000 : Math.round((1 - Math.min(s, sala.segundos) / sala.segundos / 2) * 1000);
  const r = await db.prepare('UPDATE jugadores SET respondida = ?, eleccion = ?, ganado = ?, puntos = puntos + ?, aciertos = aciertos + ? WHERE codigo = ? AND id = ? AND respondida <> ?')
    .bind(sala.indice, k, puntos, puntos, puntos ? 1 : 0, sala.codigo, d.id, sala.indice).run();
  return r.meta.changes ? ok({ recibida: true }) : mal('Ya habías contestado', 409);
}

async function avanzar(db, sala, d) {
  if (d.clave !== sala.clave) return mal('Solo puede avanzar quien creó la partida', 403);
  if (d.desde !== sala.estado + ':' + sala.indice) return ok({ repetido: true });
  const total = JSON.parse(sala.preguntas).length;
  let estado = 'pregunta', indice = sala.indice, inicio = Date.now();
  if (sala.estado === 'pregunta') { estado = 'resultado'; inicio = sala.inicio; }
  else if (sala.estado === 'resultado') {
    if (sala.indice + 1 >= total) estado = 'final'; else indice++;
  } else if (sala.estado === 'final') return ok({ repetido: true });
  await db.prepare('UPDATE salas SET estado = ?, indice = ?, inicio = ? WHERE codigo = ? AND estado = ? AND indice = ?').bind(estado, indice, inicio, sala.codigo, sala.estado, sala.indice).run();
  return ok({ estado, indice });
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CAB });
    if (req.method !== 'POST') return new Response('Partidas de ¡Al loro!: funcionando' + (env.DB ? '' : ' (falta enlazar la base de datos DB)'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    try {
      const texto = await req.text();
      if (texto.length > 40000) return mal('Demasiado grande', 413);
      const d = JSON.parse(texto), ruta = new URL(req.url).pathname.replace(/\/+$/, '');
      await preparar(env.DB);
      if (ruta === '/crear') return await crear(env.DB, d);
      const sala = await env.DB.prepare('SELECT * FROM salas WHERE codigo = ?').bind(corto(d.codigo, 4)).first();
      if (!sala) return mal('No existe ninguna partida con ese código', 404);
      const hacer = { '/entrar': entrar, '/estado': estado, '/responder': responder, '/avanzar': avanzar }[ruta];
      return hacer ? await hacer(env.DB, sala, d) : mal('Ruta desconocida', 404);
    } catch (e) {
      return mal('Error del servidor', 500);
    }
  }
};
