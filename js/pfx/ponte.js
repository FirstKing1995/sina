// FIRST · ponte para a pixelfx (MIT, github.com/patch-gg/pixelfx; ver LICENSE e NOTICE.md nesta pasta).
// Cada efeito desenha no seu próprio quadro de pixels; a ponte compõe esse quadro num canvas pequeno e o põe no mundo.
import { createFrame, clearFrame, createFx, composite } from './core/index.js';
import * as quake from './fx/nature/quake.js';
import * as thorns from './fx/nature/thorns.js';
import * as heal from './fx/holy/heal-aoe.js';
import * as onda from './fx/water/wave-crash.js';
import * as emp from './fx/scifi/emp-blast.js';
import * as terra from './fx/explosions/dirt-explosion.js';
import * as plasma from './fx/explosions/plasma-explosion.js';
import * as critico from './fx/impacts/crit-hit.js';
import * as estrela from './fx/pickups/power-star.js';
import * as implosao from './fx/explosions/implosion.js';
import * as raio from './fx/pickups/loot-beam.js';
import * as puf from './fx/spawn/poof.js';

const FX = { quake, thorns, heal, onda, emp, terra, plasma, critico, estrela, implosao, raio, puf };
// cores do jogo para alguns (paletas de 8 tons, do escuro ao claro)
const FOGO = ['#1a0805', '#4a1208', '#8a2a0c', '#c8501a', '#f08a2a', '#ffc060', '#ffe6a0', '#ffffff'];
const OURO = ['#2a1a06', '#5a3a10', '#8a6020', '#c09038', '#e8c060', '#ffe08a', '#fff2c0', '#ffffff'];
const BARRO = ['#1e0e08', '#3e1e10', '#6a3418', '#9a5228', '#c87a44', '#e8a070', '#f8c8a0', '#fff0e0'];
const CIANO = ['#06181a', '#0c3236', '#145a5c', '#1f8a86', '#3cbcb0', '#70e0d0', '#b8fff0', '#ffffff'];
export const CORES = { FOGO, OURO, BARRO, CIANO };

const vivos = [];
function toca(nome, x, y, o = {}) {
  const mod = FX[nome]; if (!mod) return;
  const m = mod.meta, [w, h] = m.size, [ox, oy] = m.origin;
  const op = { ...o, x: ox, y: oy }; delete op.vel; delete op.esc; delete op.alfa; if (typeof op.palette === 'string') op.palette = CORES[op.palette];
  const fx = createFx(mod, op), frame = createFrame(w, h), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d'), img = ctx.createImageData(w, h);
  vivos.push({ fx, frame, cv, ctx, img, x, y, w, h, ox, oy, vel: o.vel || 1, esc: o.esc || 1, alfa: o.alfa || 1, ate: o.ate || 99 });
  if (vivos.length > 10) vivos.shift();
}
function passo(dt) {
  for (let i = vivos.length - 1; i >= 0; i--) { const v = vivos[i]; v.fx.update(dt * v.vel); v.ate -= dt; if (v.fx.done() || v.ate < 0) vivos.splice(i, 1); }
}
function desenha(g, x0, x1) {
  for (const v of vivos) {
    if (v.x + v.w < x0 || v.x - v.w > x1) continue;
    clearFrame(v.frame); v.fx.draw(v.frame); composite(v.frame, v.img.data, null); v.ctx.putImageData(v.img, 0, 0);
    g.save(); g.globalAlpha = v.alfa; g.imageSmoothingEnabled = false;
    g.drawImage(v.cv, Math.round(v.x - v.ox * v.esc), Math.round(v.y - v.oy * v.esc), Math.round(v.w * v.esc), Math.round(v.h * v.esc)); g.restore();
  }
}
window.PFX = { toca, passo, desenha, vivos };
