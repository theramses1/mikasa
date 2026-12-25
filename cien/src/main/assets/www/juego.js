"use strict";
const $ = s => document.querySelector(s), app = $("#app"), capa = $("#capa");
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const META = 200, TIEMPO = [30, 35];

// ---------- Datos guardados ----------
const D = { cfg: { eq: ["Los Cañeros", "Los Algodoneros"], rondas: 5, cats: ["sin", "nav", "fam", "mex"], son: true }, usadas: [], propias: [], g: null, f: null };
try { Object.assign(D, JSON.parse(localStorage.getItem("cien") || "{}")); } catch (e) {}
const guardar = () => { try { localStorage.setItem("cien", JSON.stringify(D)); } catch (e) {} };
let vista = "inicio", hist = [], nuevo = -1, reloj = null;

// ---------- Sonido ----------
let ac;
function tono(f, t, d, tipo, v) {
  if (!D.cfg.son) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + t;
    o.type = tipo || "triangle"; o.frequency.value = f;
    g.gain.setValueAtTime(v || .3, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + d);
    o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + d);
  } catch (e) {}
}
const son = {
  bien() { tono(880, 0, .5); tono(1320, .1, .7); },
  mal() { tono(110, 0, .8, "sawtooth", .4); tono(104, 0, .8, "square", .25); },
  boton() { tono(660, 0, .25, "square", .2); tono(990, .08, .3, "square", .2); },
  tic() { tono(1000, 0, .06, "square", .1); },
  gana() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tono(f, i * .14, .4, "sawtooth", .16)); }
};
const vibra = n => { try { navigator.vibrate && navigator.vibrate(n); } catch (e) {} };

// ---------- Utilidades ----------
function aviso(t) { const a = $("#aviso"); a.textContent = t; a.className = "on"; clearTimeout(aviso.t); aviso.t = setTimeout(() => a.className = "", 2200); }
function abre(h) { capa.innerHTML = h; capa.className = "on"; capa.scrollTop = 0; }
function cierra() { capa.className = ""; capa.innerHTML = ""; }
function confeti() {
  for (let i = 0; i < 60; i++) {
    const p = document.createElement("div"); p.className = "papel";
    p.style.cssText = `left:${Math.random() * 100}vw;background:${["#ffc83d", "#c4202f", "#fff2d4", "#17a05d"][i % 4]};animation-delay:${Math.random()}s`;
    document.body.appendChild(p); setTimeout(() => p.remove(), 4200);
  }
}
function equis(n) {
  const x = document.createElement("div"); x.className = "X" + (n > 1 ? " tres" : ""); x.textContent = "X".repeat(n);
  document.body.appendChild(x); setTimeout(() => x.remove(), 950); son.mal(); vibra(400);
}
const mezcla = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Saca n preguntas sin repetir hasta agotar el banco.
function saca(banco, n) {
  let libres = banco.filter(q => !D.usadas.includes(q.t));
  if (libres.length < n) {
    const todas = banco.map(q => q.t), quedan = libres;
    D.usadas = D.usadas.filter(t => !todas.includes(t));
    libres = quedan.concat(mezcla(banco.filter(q => !quedan.includes(q))).slice(0, n - quedan.length));
  }
  const r = mezcla(libres).slice(0, n);
  D.usadas.push(...r.map(q => q.t));
  return r;
}
const bolsa = () => PREGUNTAS.filter(q => D.cfg.cats.includes(q.c)).concat(D.cfg.cats.includes("pro") ? D.propias : []);

// ---------- Buscar la respuesta escrita ----------
const VACIAS = new Set("el la los las un una unos unas de del al a y o que se en con por para mi su tu lo le ya es".split(" "));
function norm(s) {
  const w = s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
  const u = w.filter(x => !VACIAS.has(x));
  return u.length ? u : w;
}
function lev(a, b) {
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = c;
  }
  return p[b.length];
}
function igual(a, b) {
  if (a === b) return 1;
  const m = Math.max(a.length, b.length), s = 1 - lev(a, b) / m;
  return m >= 4 && s >= .74 ? s : 0;
}
function busca(txt, resp) {
  const g = norm(txt); if (!g.length) return -1;
  let mejor = -1, punt = 0;
  resp.forEach((r, i) => [r.x].concat(r.s || []).forEach(c => {
    const w = norm(c); let suma = 0, n = 0;
    const j = igual(g.join(""), w.join("")); if (j > punt) { punt = j; mejor = i; } // "agua chile" = "aguachile"
    w.forEach(x => { const m = Math.max(...g.map(y => igual(x, y))); if (m) { n++; suma += m; } });
    if (!n) return;
    // Vale si dijo todo lo de la respuesta, o si todo lo que dijo está en ella.
    if (n < w.length && g.some(y => !w.some(x => igual(x, y)))) return;
    const p = suma / Math.max(w.length, g.length);
    if (p > punt) { punt = p; mejor = i; }
  }));
  return mejor;
}

// ---------- Tablero ----------
const mult = r => Math.max(1, r - D.g.qs.length + 4);
const Q = () => D.g.qs[D.g.r];
const nom = i => D.cfg.eq[i];
function foto() { hist.push(JSON.stringify(D.g)); if (hist.length > 40) hist.shift(); }
function nuevaRonda(r) {
  Object.assign(D.g, { r, ab: Q2(r).a.map(() => 0), fase: "boton", rev: 0, t: 0, int: [0, 0], mejor: [-1, -1], x: 0, pozo: 0, gano: -1 });
  hist = [];
}
const Q2 = r => D.g.qs[r];
function empieza() {
  const b = bolsa();
  if (b.length < D.cfg.rondas) return aviso("Escoge más temas: faltan preguntas");
  D.g = { qs: saca(b, D.cfg.rondas), pts: [0, 0] }; D.f = null;
  nuevaRonda(0); vista = "juego"; pinta(); boton();
}
function boton() {
  const g = D.g;
  abre(`<div class="bz"><button class="ta" data-do="bz" data-i="0" ${g.rev ? "" : "disabled"}><span>${esc(nom(0))}</span></button>
  <div class="m"><p class="chico">Ronda ${g.r + 1} de ${g.qs.length}${mult(g.r) > 1 ? " · puntos x" + mult(g.r) : ""}</p>${g.rev ? `<h2 class="${Q().t.length > 75 ? "larga" : ""}">${esc(Q().t)}</h2><p class="chico">¡El primero que toque su lado contesta!</p>` : `<button class="oro gran" data-do="rev"><span>Revelar pregunta</span></button><p class="chico">Pasa uno de cada equipo. Los botones se activan al revelarla.</p>`}<button class="chicob" data-do="menu"><span>Menú</span></button></div>
  <button class="tb" data-do="bz" data-i="1" ${g.rev ? "" : "disabled"}><span>${esc(nom(1))}</span></button></div>`);
}
function ganaDuelo(t) { D.g.t = t; D.g.fase = "elige"; }
function finRonda(t) {
  const g = D.g; g.gano = t; g.t = t; g.pts[t] += g.pozo; g.fase = "fin";
  son.gana(); aviso(`${g.pozo} puntos para ${nom(t)}`);
}
function atina(i) {
  const g = D.g; if (g.ab[i]) return aviso("Esa ya salió");
  if (g.fase === "boton") return boton();
  if (g.fase === "elige") return aviso("Primero escojan: ¿juegan o pasan?");
  foto(); g.ab[i] = 1; nuevo = i; son.bien();
  if (g.fase !== "fin") {
    g.pozo += Q().a[i].n * mult(g.r);
    if (g.fase === "duelo") {
      const o = 1 - g.t; g.int[g.t] = 1; g.mejor[g.t] = i;
      if (i === 0) ganaDuelo(g.t);
      else if (g.int[o]) ganaDuelo(g.mejor[o] < 0 || i < g.mejor[o] ? g.t : o);
      else { g.t = o; aviso(`¿La superan? Turno de ${nom(o)}`); }
    } else if (g.fase === "robo") finRonda(g.t);
    else if (g.ab.every(Boolean)) finRonda(g.t);
  }
  pinta();
}
function falla() {
  const g = D.g; if (!["duelo", "juega", "robo"].includes(g.fase)) return;
  foto();
  if (g.fase === "duelo") {
    const o = 1 - g.t; equis(1); g.int[g.t] = 1;
    if (g.int[o] && g.mejor[o] >= 0) ganaDuelo(o);
    else { if (g.int[o]) { g.int = [0, 0]; aviso("¡Ninguno! Pasa la siguiente pareja"); } g.t = o; }
  } else if (g.fase === "juega") {
    equis(++g.x);
    if (g.x === 3) { g.fase = "robo"; g.t = 1 - g.t; aviso(`¡Oportunidad de robo para ${nom(g.t)}!`); }
  } else { equis(1); finRonda(1 - g.t); }
  pinta();
}
function pintaJuego() {
  const g = D.g, q = Q(), T = esc(nom(g.t));
  const est = { boton: "Falta el botón", duelo: `Duelo: turno de <b>${T}</b>`, elige: `Duelo ganado: <b>${T}</b>`, juega: `Turno de <b>${T}</b>`, robo: `Robo: una sola oportunidad para <b>${T}</b>`, fin: `${g.pozo} puntos para <b>${T}</b>` }[g.fase];
  const eq = i => `<div class="${i ? "tb" : "ta"} ${g.t === i && g.fase !== "boton" ? "act" : ""}"><small>${esc(nom(i))}</small><div class="d">${g.pts[i]}</div></div>`;
  const acc = g.fase === "boton" ? `<button class="oro gran" data-do="boton">Al botón</button>`
    : g.fase === "elige" ? `<div class="fila"><button class="oro gran x" data-do="elige" data-i="1">Jugamos</button><button class="gran x" data-do="elige" data-i="0">Que jueguen ellos</button></div>`
    : g.fase === "fin" ? `<button class="oro gran" data-do="sig">${g.r + 1 < g.qs.length ? "Siguiente ronda" : "Ver quién ganó"}</button>`
    : `<form class="fila" id="fr"><input id="txt" class="x" placeholder="Escribe lo que dijeron" autocomplete="off" enterkeyhint="done" aria-label="Respuesta"><button class="oro">Buscar</button><button type="button" class="rojo" data-do="falla">X Error</button></form>`;
  app.innerHTML = `<div class="marc">${eq(0)}<div class="pozo"><small>${mult(g.r) > 1 ? "Pozo x" + mult(g.r) : "Pozo"}</small><div class="d">${g.pozo}</div></div>${eq(1)}</div>
  <h2 class="preg">${g.fase === "boton" && !g.rev ? "Pregunta tapada" : esc(q.t)}</h2>
  <div class="tab">${q.a.map((a, i) => `<button data-do="tab" data-i="${i}" class="${g.ab[i] ? "ab" : ""} ${nuevo === i ? "nv" : ""}" ${g.ab[i] ? "" : `aria-label="Respuesta ${i + 1}, tapada"`}><i>${i + 1}</i><span>${esc(a.x)}</span><b>${a.n}</b></button>`).join("")}</div>
  <p class="est">${est} <span class="equis">${"X".repeat(g.x)}</span></p>
  <div class="pie">${acc}<div class="fila"><button class="liso x" id="ojo">Mantén para ver</button><button class="liso x" data-do="des" ${hist.length ? "" : "disabled"}>Deshacer</button><button class="liso x" data-do="menu">Menú</button></div></div>`;
  nuevo = -1;
}

// ---------- Dinero rápido ----------
function iniciaFinal(t) {
  D.f = { t, qs: saca(FINALES, 5), j: 0, qi: 0, r: [[null, null, null, null, null], [null, null, null, null, null]], et: "intro", seg: TIEMPO[0], ve: 0 };
  vista = "final"; pinta();
}
const ptsF = (j, i) => { const f = D.f, k = f.r[j][i]; return k === null || k < 0 ? 0 : f.qs[i].a[k].n; };
const totF = () => { const f = D.f; let s = 0; for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) if (j < f.j || (j === f.j && i < f.ve && f.et !== "intro")) s += ptsF(j, i); return s; };
function corre() {
  clearInterval(reloj);
  reloj = setInterval(() => {
    const f = D.f; if (vista !== "final" || !f || f.et !== "corre") return clearInterval(reloj);
    if (capa.className) return;
    f.seg--; const e = $(".reloj"); if (e) { e.textContent = f.seg; if (f.seg <= 5) e.className = "reloj ya"; }
    if (f.seg <= 0) { son.mal(); vibra(500); acabaTurno(); } else if (f.seg <= 5) son.tic();
    guardar();
  }, 1000);
}
function acabaTurno() { clearInterval(reloj); D.f.et = "muestra"; D.f.ve = 0; pinta(); }
function respF(k) {
  const f = D.f;
  if (k !== null) { f.r[f.j][f.qi] = k; son.boton(); }
  for (let n = 1; n <= 5; n++) { const i = (f.qi + n) % 5; if (f.r[f.j][i] === null) { f.qi = i; return pinta(); } }
  acabaTurno();
}
function pintaFinal() {
  const f = D.f, T = esc(nom(f.t)), pie = `<div class="fila"><button class="liso x" data-do="menu">Menú</button></div>`;
  if (f.et === "intro") {
    app.innerHTML = `<div class="marq" style="margin-top:14px">${focos()}<h1>Dinero rápido</h1></div><div class="caja" style="max-width:none">
    <h2>${T}: jugador ${f.j + 1}</h2><p>${f.j ? "Tiene 35 segundos. No puede repetir las respuestas del primero." : `Escojan a dos. El segundo se sale para no oír. Entre los dos necesitan ${META} puntos.`}</p>
    <p class="chico">El conductor lee cada pregunta y toca la respuesta que diga el jugador. Que solo el conductor vea la pantalla.</p>
    <button class="oro gran" data-do="fcorre">Empezar ${TIEMPO[f.j]} segundos</button></div>${pie}`;
  } else if (f.et === "corre") {
    const q = f.qs[f.qi];
    app.innerHTML = `<div class="reloj ${f.seg <= 5 ? "ya" : ""}">${f.seg}</div><p class="est">Pregunta ${f.qi + 1} de 5</p><h2 class="preg">${esc(q.t)}</h2>
    <div class="ops">${q.a.map((a, i) => { const rep = f.j && f.r[0][f.qi] === i; return `<button data-do="fr" data-i="${i}" ${rep ? "disabled" : ""}>${esc(a.x)}${rep ? " (repetida)" : ""}</button>`; }).join("")}</div>
    <div class="fila"><button class="rojo x" data-do="fr" data-i="-1">Dijo otra cosa</button><button class="liso x" data-do="fpaso">Paso</button></div>${pie}`;
  } else {
    const c = (j, i) => { const s = j < f.j || (j === f.j && i < f.ve), k = f.r[j][i]; return `<div class="c ${s ? "s" : ""}">${s ? `<span>${k === null ? "Sin respuesta" : k < 0 ? "Otra cosa" : esc(f.qs[i].a[k].x)}</span><span>${ptsF(j, i)}</span>` : ""}</div>`; };
    const t = totF(), fin = f.ve >= 5;
    app.innerHTML = `<h2 class="preg">${T}: <span style="color:var(--oro)">${t}</span> de ${META}</h2><div class="res">${f.qs.map((q, i) => `<div><p>${esc(q.t)}</p>${c(0, i)}${c(1, i)}</div>`).join("")}</div>
    ${!fin ? `<button class="oro gran" data-do="fve">Destapar respuesta</button>`
      : f.j === 0 && t < META ? `<button class="oro gran" data-do="fsig">Que venga el jugador 2</button>`
      : `<h2 class="preg">${t >= META ? "¡Lo lograron!" : `Les faltaron ${META - t} puntos`}</h2><button class="oro gran" data-do="cabo">Volver al inicio</button>`}${pie}`;
  }
}

// ---------- Inicio y fin ----------
function focos() {
  let h = ""; const n = 14;
  for (let i = 0; i <= n; i++) { const x = 5 + 90 * i / n; h += `<b class="foco" style="left:${x}%;top:14px"></b><b class="foco" style="left:${x}%;bottom:14px"></b>`; }
  return h;
}
const FLOR = `<svg viewBox="-50 -50 100 100" aria-hidden="true">${[20, 100, 180, 260, 320].map(a => `<path transform="rotate(${a})" d="M0 0C-16-16-12-38 0-49C12-38 16-16 0 0Z" fill="#17803f"/>`).join("")}${[0, 60, 120, 180, 240, 300].map(a => `<path transform="rotate(${a})" d="M0 0C-15-12-13-32 0-43C13-32 15-12 0 0Z" fill="#ef3340" stroke="#8f1220" stroke-width="1.5"/><path transform="rotate(${a})" d="M0-6V-34" stroke="#8f1220" stroke-width="1.2"/>`).join("")}${[30, 90, 150, 210, 270, 330].map(a => `<path transform="rotate(${a})" d="M0 0C-9-8-8-19 0-26C8-19 9-8 0 0Z" fill="#ff5c62" stroke="#8f1220"/>`).join("")}<g fill="#ffc83d"><circle r="4"/><circle cx="6" cy="2" r="3"/><circle cx="-5" cy="4" r="3"/><circle cx="1" cy="-7" r="3"/></g></svg>`;
function pintaInicio() {
  const c = D.cfg, chip = (on, d, t) => `<button class="${on ? "on" : ""}" aria-pressed="${!!on}" ${d}>${t}</button>`;
  const hay = (D.g && D.g.fase) || D.f;
  app.innerHTML = `<div class="inicio"><div class="marq">${focos()}<h1><b>100</b>Sinaloenses<br>dijeron</h1>${FLOR}${FLOR}</div>
  ${hay ? `<button class="gran" data-do="sigue">Continuar la partida</button>` : ""}
  <button class="oro gran" data-do="empieza">${hay ? "Partida nueva" : "¡A jugar!"}</button>
  <div class="eq"><input id="e0" maxlength="18" value="${esc(c.eq[0])}" aria-label="Nombre del equipo 1"><input id="e1" maxlength="18" value="${esc(c.eq[1])}" aria-label="Nombre del equipo 2"></div>
  <div><h3>Rondas</h3><div class="chips" style="margin-top:8px">${[3, 5, 7, 10].map(n => chip(c.rondas === n, `data-do="rondas" data-i="${n}"`, n)).join("")}</div></div>
  <div><h3>Temas</h3><div class="chips" style="margin-top:8px">${Object.keys(CATS).map(k => chip(c.cats.includes(k), `data-do="cat" data-i="${k}"`, CATS[k])).join("")}${D.propias.length ? chip(c.cats.includes("pro"), `data-do="cat" data-i="pro"`, `Las nuestras (${D.propias.length})`) : ""}</div></div>
  <div class="fila"><button class="liso x" data-do="editor">Agregar preguntas</button><button class="liso x" data-do="reglas">Cómo se juega</button><button class="liso x" data-do="son">Sonido: ${c.son ? "sí" : "no"}</button></div></div>`;
}
function pintaFin() {
  const g = D.g, e = g.pts[0] === g.pts[1], w = g.pts[0] >= g.pts[1] ? 0 : 1;
  app.innerHTML = `<div class="marq" style="margin-top:14px">${focos()}<h1>${e ? "¡Empate!" : "¡Victoria para " + esc(nom(w)) + "!"}</h1></div>
  <div class="marc">${[0, 1].map(i => `<div class="${i ? "tb" : "ta"}" style="opacity:1${i ? "" : ";grid-column:1/3"}"><small>${esc(nom(i))}</small><div class="d">${g.pts[i]}</div></div>`).join("")}</div>
  ${e ? `<button class="oro gran" data-do="desempate">Jugar ronda de desempate</button>` : `<div class="caja" style="max-width:none;margin:0"><h2>${esc(nom(1 - w))} ${esc(g.cast)}</h2><p class="chico">El castigo es negociable... o no.</p></div><button class="oro gran" data-do="final" data-i="${w}">Dinero rápido con ${esc(nom(w))}</button>`}
  <button class="gran" data-do="empieza">Revancha</button><button class="liso" data-do="inicio">Volver al inicio</button>`;
}
function pinta() {
  guardar();
  ({ inicio: pintaInicio, juego: pintaJuego, final: pintaFinal, fin: pintaFin })[vista]();
}
function reglas() {
  abre(`<div class="caja izq"><h2>Cómo se juega</h2>
  <p>Uno es el conductor: lee las preguntas y maneja el celular. Los demás se hacen en dos equipos.</p>
  <p><b>Duelo.</b> Pasa uno de cada equipo y el celular se pone en medio. El conductor revela la pregunta y el primero que toque su lado contesta. La respuesta más popular gana y su equipo decide si juega o pasa.</p>
  <p><b>Tablero.</b> El equipo contesta por turnos. El conductor escribe la respuesta y le da Buscar, o toca directo la casilla. Con tres errores, el otro equipo tiene una oportunidad de robarse el pozo.</p>
  <p><b>Puntos.</b> La penúltima ronda vale doble y la última triple.</p>
  <p><b>Dinero rápido.</b> Dos del equipo ganador contestan cinco preguntas cada uno. Si juntan ${META} puntos, ganan.</p>
  <p class="chico">"Mantén para ver" enseña las respuestas al conductor. Si te equivocas, usa Deshacer.</p>
  <button class="oro" data-do="cierra">Listo</button></div>`);
}
function editor() {
  abre(`<div class="caja izq"><h2>Preguntas de la familia</h2><p class="chico">De las que solo ustedes saben. Mínimo 3 respuestas, con sus puntos.</p>
  <form id="fe" class="lista"><input id="pq" maxlength="120" placeholder="¿Qué dice el tío cuando pierde?" aria-label="Pregunta">
  ${[35, 25, 15, 10, 8, 5].map((n, i) => `<div class="par" style="padding:0;background:none;display:grid"><input id="pa${i}" maxlength="40" placeholder="Respuesta ${i + 1}" aria-label="Respuesta ${i + 1}"><input id="pn${i}" type="number" inputmode="numeric" min="1" max="100" value="${n}" aria-label="Puntos ${i + 1}"></div>`).join("")}
  <button class="oro">Guardar pregunta</button></form>
  <div class="lista">${D.propias.map((q, i) => `<div><span>${esc(q.t)}</span><button class="rojo" data-do="borra" data-i="${i}">Borrar</button></div>`).join("")}</div>
  <button data-do="cierra">Cerrar</button></div>`);
}
const inicio = () => { clearInterval(reloj); vista = "inicio"; cierra(); pinta(); };

// ---------- Eventos ----------
const HAZ = {
  empieza, boton, falla, reglas, editor, inicio,
  cierra() { cierra(); if (vista === "inicio") pinta(); },
  sigue() { cierra(); vista = D.f ? "final" : D.g.acabo ? "fin" : "juego"; pinta(); if (D.f && D.f.et === "corre") corre(); if (vista === "juego" && D.g.fase === "boton") boton(); },
  rondas(i) { D.cfg.rondas = +i; pinta(); },
  cat(i) { const c = D.cfg.cats, k = c.indexOf(i); if (k < 0) c.push(i); else if (c.length > 1) c.splice(k, 1); else aviso("Deja al menos un tema"); pinta(); },
  son() { D.cfg.son = !D.cfg.son; pinta(); son.bien(); },
  bz(i) { const g = D.g; if (g.fase !== "boton") return; foto(); g.t = +i; g.fase = "duelo"; son.boton(); vibra(150); cierra(); pinta(); aviso(`¡Turno de ${nom(g.t)}!`); },
  rev() { D.g.rev = 1; son.boton(); pinta(); boton(); },
  tab(i) { atina(+i); },
  elige(i) { const g = D.g; foto(); if (!+i) g.t = 1 - g.t; g.fase = "juega"; if (g.ab.every(Boolean)) finRonda(g.t); pinta(); },
  des() { if (!hist.length) return; D.g = JSON.parse(hist.pop()); pinta(); if (D.g.fase === "boton") boton(); },
  sig() {
    const g = D.g;
    if (g.r + 1 < g.qs.length) { nuevaRonda(g.r + 1); pinta(); boton(); }
    else { g.acabo = 1; g.cast = CASTIGOS[Math.random() * CASTIGOS.length | 0]; vista = "fin"; pinta(); son.gana(); confeti(); }
  },
  desempate() { const g = D.g; g.qs = g.qs.concat(saca(bolsa(), 1)); g.acabo = 0; nuevaRonda(g.qs.length - 1); vista = "juego"; pinta(); boton(); },
  menu() {
    abre(`<div class="caja"><h2>Pausa</h2><button class="oro" data-do="cierra">Seguir jugando</button>
    ${vista === "juego" && D.g.fase !== "fin" ? `<button data-do="cambia">Cambiar esta pregunta</button>` : ""}<button data-do="inicio">Salir al inicio (se guarda)</button></div>`);
  },
  cambia() { const g = D.g; g.qs[g.r] = saca(bolsa(), 1)[0]; nuevaRonda(g.r); cierra(); pinta(); boton(); },
  final(i) { iniciaFinal(+i); },
  fcorre() { const f = D.f; f.et = "corre"; f.seg = TIEMPO[f.j]; f.qi = 0; son.boton(); pinta(); corre(); },
  fr(i) { respF(+i); },
  fpaso() { respF(null); },
  fve() { const f = D.f, p = ptsF(f.j, f.ve); f.ve++; p ? son.bien() : son.mal(); if (f.ve === 5 && totF() >= META) { son.gana(); confeti(); } pinta(); },
  fsig() { const f = D.f; f.j = 1; f.et = "intro"; f.ve = 0; pinta(); },
  cabo() { D.f = D.g = null; inicio(); },
  borra(i) { D.propias.splice(+i, 1); if (!D.propias.length) { D.cfg.cats = D.cfg.cats.filter(c => c !== "pro"); if (!D.cfg.cats.length) D.cfg.cats = Object.keys(CATS); } guardar(); editor(); }
};
document.addEventListener("click", e => { const b = e.target.closest("[data-do]"); if (b && !b.disabled) HAZ[b.dataset.do](b.dataset.i); });
document.addEventListener("input", e => { const m = /^e([01])$/.exec(e.target.id); if (m) { D.cfg.eq[m[1]] = e.target.value.trim() || "Equipo " + (+m[1] + 1); guardar(); } });
document.addEventListener("submit", e => {
  e.preventDefault();
  if (e.target.id === "fr") {
    const t = $("#txt").value.trim(); if (!t) return;
    const i = busca(t, Q().a);
    if (i >= 0) { $("#txt").value = ""; $("#txt").blur(); atina(i); }
    else abre(`<div class="caja"><h2>"${esc(t)}" no está en el tablero</h2><button class="rojo gran" data-do="nohay">Marcar error</button><button data-do="cierra">Regresar</button><p class="chico">¿Se parece a otra respuesta? Regresa, mantén "Mantén para ver" y toca la casilla.</p></div>`);
  } else {
    const a = [];
    for (let i = 0; i < 6; i++) { const x = $("#pa" + i).value.trim(), n = Math.round(+$("#pn" + i).value); if (x && n > 0) a.push({ x, n: Math.min(n, 100), s: [] }); }
    const t = $("#pq").value.trim();
    if (!t || a.length < 3) return aviso("Falta la pregunta o al menos 3 respuestas");
    if (bolsa().concat(D.propias, PREGUNTAS).some(q => q.t === t)) return aviso("Esa pregunta ya existe");
    a.sort((p, q) => q.n - p.n); D.propias.push({ c: "pro", t, a });
    if (!D.cfg.cats.includes("pro")) D.cfg.cats.push("pro");
    guardar(); editor(); aviso("Pregunta guardada");
  }
});
HAZ.nohay = () => { cierra(); falla(); };
const ver = on => { const t = $(".tab"); if (t) t.classList.toggle("ver", on); };
document.addEventListener("pointerdown", e => { if (e.target.id === "ojo") ver(true); });
["pointerup", "pointercancel", "blur"].forEach(n => window.addEventListener(n, () => ver(false)));
document.addEventListener("contextmenu", e => { if (!/INPUT|TEXTAREA/.test(e.target.tagName)) e.preventDefault(); });
// Botón Atrás de Android: regresa true si el juego lo atendió.
window.atras = () => {
  if (vista === "inicio") { if (!capa.className) return false; cierra(); pinta(); return true; }
  if (capa.className && !$(".bz")) cierra(); else HAZ.menu();
  return true;
};
// Al cerrar la pausa durante el botón, se vuelve a mostrar el botón.
const _c = HAZ.cierra; HAZ.cierra = () => { _c(); if (vista === "juego" && D.g.fase === "boton") boton(); };
pinta();
