'use strict';
{
// BIOS libre de gbajs (no es la de Nintendo), en base64 para que funcione sin servidor.
const BIOS = 'BgAA6v7//+oFAADq/v//6v7//+oAAKDhDAAA6v7//+oC86DjAABd4wHToAMg0E0CAEAt6QIAXuUEAFDjCQAACwUAUOMHAAALAEC96A7wsOEPUC3pAQOg4wDgj+IE8BDlD1C96ATwXuIQQC3pBNBN4rAQzeEBQ6DjAkyE4rAA1OGyAM3hsBDd4QEAgOGwAMThAUOg4x8AoOMA8CnhAACg4wEDxOXTAKDjAPAp4bgAVOGwEN3hABAR4AAQIRC4EEQR8///CgFDoOMCTITisgDd4bAAxOEE0I3iEIC96A==';
const $ = id => document.getElementById(id);
const FRAME = 1000 / 59.7275;
const CLAVE = 'consola.vol';

// Entrada propia (teclado + táctil + mando) en lugar de la de gbajs.
GameBoyAdvanceKeypad.prototype.registerHandlers = () => {};
GameBoyAdvanceKeypad.prototype.pollGamepads = () => {};

const teclas = { ArrowRight: 4, ArrowLeft: 5, ArrowUp: 6, ArrowDown: 7, KeyZ: 0, KeyX: 1, KeyA: 9, KeyS: 8, Enter: 3, Backspace: 2 };
const pulsadas = new Set(), dedos = new Map();
const gba = new GameBoyAdvance();
gba.logLevel = gba.LOG_ERROR;
gba.setCanvasDirect($('pantalla'));
gba.setBios(gba.decodeBase64(BIOS));

let rom = null, nombre = '', corriendo = false, previo = 0, deuda = 0;

function decir(texto, mal) { $('estado').textContent = texto; $('estado').className = mal ? 'mal' : ''; }

function mandos() {
  let v = 0;
  let lista = [];
  try { lista = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) { /* bloqueado en este marco */ }
  for (const g of lista) {
    if (!g) continue;
    const b = i => g.buttons[i] && g.buttons[i].pressed;
    [[0, 0], [1, 1], [2, 1], [8, 2], [9, 3], [15, 4], [14, 5], [12, 6], [13, 7], [5, 8], [4, 9]].forEach(([i, n]) => { if (b(i)) v |= 1 << n; });
    if (g.axes[0] > .5) v |= 16; if (g.axes[0] < -.5) v |= 32;
    if (g.axes[1] < -.5) v |= 64; if (g.axes[1] > .5) v |= 128;
  }
  return v;
}

function entrada() {
  let v = mandos();
  pulsadas.forEach(n => { v |= 1 << n; });
  dedos.forEach(n => { v |= 1 << n; });
  gba.keypad.currentDown = ~v & 0x3FF;
}

function bucle(t) {
  if (!corriendo) return;
  requestAnimationFrame(bucle);
  deuda = Math.min(deuda + t - previo, FRAME * 3);
  previo = t;
  try {
    entrada();
    while (deuda >= FRAME) { gba.advanceFrame(); deuda -= FRAME; }
  } catch (e) {
    console.error(e);
    parar();
    decir('El juego se ha detenido por un fallo de emulación. Pulsa Reiniciar para probar otra vez.', true);
  }
}

function seguir() {
  if (!rom || corriendo) return;
  corriendo = true; previo = performance.now(); deuda = 0;
  if (gba.audio.context) gba.audio.context.resume().catch(() => {});
  gba.audio.pause(false);
  $('pausa').textContent = 'Pausa';
  requestAnimationFrame(bucle);
}

function parar() {
  corriendo = false; gba.audio.pause(true);
  pulsadas.clear(); dedos.clear(); pintar();
  $('pausa').textContent = 'Continuar';
}

function guardar() { if (rom && gba.mmu.save) gba.storeSavedata(); }

function arrancar() {
  parar();
  if (!gba.setRom(rom)) return false;
  $('inicio').hidden = true;
  ['pausa', 'reinicio', 'cargar', 'bajar'].forEach(i => { $(i).disabled = false; });
  decir('Jugando: ' + nombre);
  seguir();
  return true;
}

async function abrir(f) {
  if (!f) return;
  if (/\.(zip|7z|rar)$/i.test(f.name)) return decir('Ese archivo está comprimido. Descomprímelo y abre el .gba que hay dentro.', true);
  if (/\.(nds|iso|wbfs|gb|gbc|cso|chd)$/i.test(f.name)) return decir('Ese archivo es de otra consola. Aquí solo funcionan los .gba.', true);
  try {
    const datos = await f.arrayBuffer();
    if (datos.byteLength < 192 || datos.byteLength > 0x2000000 || new Uint8Array(datos)[0xB2] !== 0x96)
      return decir('Ese archivo no parece un juego de Game Boy Advance.', true);
    guardar();
    // La ROM se rellena a múltiplo de 4 bytes: el emulador lee por palabras.
    const copia = new Uint8Array((datos.byteLength + 3) & ~3);
    copia.set(new Uint8Array(datos));
    rom = copia.buffer; nombre = f.name.replace(/\.\w+$/, '');
    arrancar();
  } catch (e) { console.error(e); decir('No se ha podido abrir el archivo.', true); }
}

function pintar() {
  const activos = new Set([...pulsadas, ...dedos.values()]);
  document.querySelectorAll('[data-b]').forEach(b => b.classList.toggle('on', activos.has(+b.dataset.b)));
}

addEventListener('keydown', e => {
  if (!corriendo || !(e.code in teclas) || e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'INPUT') return;
  e.preventDefault(); pulsadas.add(teclas[e.code]); pintar();
});
addEventListener('keyup', e => { if (e.code in teclas) { pulsadas.delete(teclas[e.code]); pintar(); } });
addEventListener('blur', () => { pulsadas.clear(); dedos.clear(); pintar(); });

// Cada dedo sigue el botón que tiene debajo, para deslizar por la cruceta.
const bajo = e => { const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-b]'); return b ? +b.dataset.b : null; };
$('consola').addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-b]');
  if (!b) return;
  e.preventDefault(); $('consola').setPointerCapture(e.pointerId); dedos.set(e.pointerId, +b.dataset.b); pintar();
});
$('consola').addEventListener('pointermove', e => {
  if (!dedos.has(e.pointerId)) return;
  const n = bajo(e);
  dedos.set(e.pointerId, n === null ? -1 : n);
  pintar();
});
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { dedos.delete(e.pointerId); pintar(); });
$('consola').addEventListener('contextmenu', e => e.preventDefault());

$('abrir').onclick = $('otro').onclick = () => $('rom').click();
$('rom').onchange = e => { abrir(e.target.files[0]); e.target.value = ''; };
$('pausa').onclick = e => { corriendo ? parar() : seguir(); e.target.blur(); };
$('reinicio').onclick = e => { guardar(); arrancar(); e.target.blur(); };
$('full').onclick = e => {
  e.target.blur();
  const c = $('consola');
  if (c.requestFullscreen) c.requestFullscreen().catch(() => decir('Este navegador no permite la pantalla completa aquí.', true));
  else decir('Este navegador no permite la pantalla completa aquí.', true);
};
$('cargar').onclick = () => $('sav').click();
$('sav').onchange = async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  const d = await f.arrayBuffer();
  if (!gba.mmu.save) return decir('Este juego aún no ha preparado su memoria. Espera a ver el título y repite.', true);
  if (![512, 8192, 32768, 65536, 131072].includes(d.byteLength)) return decir('Ese archivo de partida no tiene un tamaño válido.', true);
  gba.setSavedata(d); guardar(); arrancar();
};
// El visor de claude.ai bloquea las descargas: el botón solo aparece fuera de un marco.
$('bajar').hidden = self !== top;
$('bajar').onclick = () => {
  if (!gba.mmu.save) return decir('Todavía no hay partida que descargar.', true);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([gba.mmu.save.buffer])); a.download = nombre + '.sav'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};

function volumen() { gba.audio.masterVolume = Math.pow(2, +$('vol').value) - 1; }
try { const v = localStorage.getItem(CLAVE); if (v !== null) $('vol').value = v; } catch (e) { /* sin almacenamiento */ }
$('vol').oninput = () => { volumen(); try { localStorage.setItem(CLAVE, $('vol').value); } catch (e) { /* idem */ } };
$('vol').onchange = e => e.target.blur();
volumen();

addEventListener('dragover', e => { e.preventDefault(); $('marco').classList.add('sobre'); });
addEventListener('dragleave', () => $('marco').classList.remove('sobre'));
addEventListener('drop', e => { e.preventDefault(); $('marco').classList.remove('sobre'); abrir(e.dataTransfer.files[0]); });
document.addEventListener('visibilitychange', () => { if (document.hidden && corriendo) { guardar(); parar(); } });
}
