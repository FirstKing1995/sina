/* FIRST · controle (Xbox e parecidos) no jogo inteiro: anda pelos menus com o direcional ou o analógico, A confirma, B volta,
   LB/RB trocam de aba, LT/RT trocam o filtro, o analógico direito rola a tela. Também traz o teclado de letras para dar nome
   sem largar o controle, a barra de ajuda com os botões e a vibração. A parte de andar e lutar fica em main.js (controle()). */
(function () {
  'use strict';
  const UI = window.UI, J = window.Jogo, el = UI.el, $ = (id) => document.getElementById(id);
  const A = 0, Bt = 1, X = 2, Y = 3, LB = 4, RB = 5, LT = 6, RT = 7, VER = 8, MENU = 9, CIMA = 12, BAIXO = 13, ESQ = 14, DIR = 15;
  const P = UI.pad = { usando: false, bt: {}, novo: {}, lx: 0, ly: 0, rx: 0, ry: 0, ativo: false };
  const antes = {}; let atual = null, api = null;

  // ---------- ler o controle ----------
  const conta = (p) => { let n = 0; for (const b of p.buttons) if (b.pressed || b.value > 0.5) n++; for (const a of p.axes) if (Math.abs(a) > 0.5) n++; return n; };
  P.ler = function () {
    const l = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter((p) => p && p.connected && p.buttons.length > 9);
    P.novo = {}; P.ativo = false;
    if (!l.length) { atual = null; P.bt = {}; P.lx = P.ly = P.rx = P.ry = 0; return false; }
    // com mais de um ligado, vale o último em que alguém mexeu
    const p = l.find((q) => atual && q.index === atual.index && conta(q)) || l.find(conta) || l.find((q) => atual && q.index === atual.index) || l[0]; atual = p;
    for (let i = 0; i < 17; i++) { const b = p.buttons[i], v = !!(b && (b.pressed || b.value > 0.5)); P.novo[i] = v && !antes[i]; antes[i] = v; P.bt[i] = v; }
    P.lx = p.axes[0] || 0; P.ly = p.axes[1] || 0; P.rx = p.axes[2] || 0; P.ry = p.axes[3] || 0;
    P.ativo = conta(p) > 0; if (P.ativo) usa(true);
    return true;
  };
  // só vale como "jogando no controle" enquanto a última coisa mexida foi ele: teclado, mouse e toque voltam ao normal
  function usa(v) { if (P.usando === v) return; P.usando = v; document.body.classList.toggle('com-pad', v); if (!v) { tiraFoco(); ajuda(null); } if (api) api.mudou(v); }
  addEventListener('keydown', (e) => { if (e.isTrusted) usa(false); }, true); addEventListener('pointerdown', (e) => { if (e.isTrusted) usa(false); }, true);
  let mx = 0, my = 0; addEventListener('mousemove', (e) => { if (Math.hypot(e.screenX - mx, e.screenY - my) > 6) { if (mx || my) usa(false); mx = e.screenX; my = e.screenY; } });
  addEventListener('gamepaddisconnected', () => { if (P.usando && api) { usa(false); api.sumiu(); } });

  // ---------- vibrar ----------
  P.vibra = function (forte, ms) { if (!P.usando || !UI.pref.vibra || !atual) return; const m = atual.vibrationActuator; if (m && m.playEffect) try { const r = m.playEffect('dual-rumble', { duration: ms, strongMagnitude: forte, weakMagnitude: Math.min(1, forte * 1.3) }); if (r && r.catch) r.catch(() => {}); } catch (e) { /* sem motor */ } };
  const vibra0 = UI.vibra; UI.vibra = (t) => { if (P.usando) P.vibra(0.25, Array.isArray(t) ? 90 : Math.max(20, t * 3)); else vibra0(t); };

  // ---------- onde o foco pode ir ----------
  const TELAS = ['titulo', 'nasce', 'menu', 'fogo', 'morte', 'batiza'];
  function raiz() {
    if (tec) return tec.caixa;
    const ad = document.querySelector('.rc-veu'); if (ad) return ad;
    if (!$('edita').hidden) return $('edita');
    return TELAS.map($).find((t) => !t.hidden) || null;
  }
  const visivel = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden'; };
  const alvos = (r) => [...r.querySelectorAll('button, a[href], input')].filter((e) => !e.disabled && !e.closest('#m-abas') && e.id !== 'm-fechar' && !e.closest('#titulo-pe') && visivel(e));
  let foco = null, marca = null, raizAnt = null;
  // a tela é redesenhada a cada escolha: a marca acha de novo o mesmo lugar (mesma coluna, mesmo texto ou mesma posição)
  const colDe = (e) => e.closest('.detalhe') ? 'd' : e.closest('.fichas') ? 'f' : e.closest('.lado') ? 'l' : e.closest('.pe') ? 'p' : e.closest('#n-niveis') ? 'n' : 'x';
  const texto = (e) => (e.querySelector('.v-txt b, small, b') || e).textContent.trim();
  function tiraFoco() { if (foco) foco.classList.remove('foco'); foco = null; }
  function poeFoco(e, quieto) {
    if (foco === e) return; tiraFoco(); if (!e) return;
    foco = e; e.classList.add('foco'); const c = colDe(e), irm = alvos(raizAnt || document.body).filter((q) => colDe(q) === c); marca = { c, t: texto(e), i: irm.indexOf(e), aba: $('m-corpo').dataset.aba };
    e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    // no topo da lista, mostra também o título da seção
    const lado = e.closest('.lado'); if (lado && lado.scrollTop < 60) lado.scrollTop = 0;
    if (!quieto && api) api.som('abrir', 0.14, 1.9);
    // na lista, parar em cima já mostra o detalhe ao lado (em tela estreita só abre com A)
    if (e.classList.contains('vaga') && !e.classList.contains('escolhida') && !estreita(e)) e.click();
  }
  const estreita = (e) => { const d = e.closest('.duas'), q = d && d.querySelector('.detalhe'); return !!q && getComputedStyle(q).display === 'none'; };
  function primeiro(r, l) {
    if (tec) return l[0];
    return l.find((e) => e.classList.contains('escolhida')) || l.find((e) => e.id === 'n-nome' || e.id === 'bt-nome') || l.find((e) => e.classList.contains('nivel') && e.classList.contains('ativa'))
      || l.find((e) => e.classList.contains('ir') && r.id !== 'fogo') || l.find((e) => colDe(e) === 'l') || l[0];
  }
  function acerta(r) {
    const l = alvos(r); if (!l.length) { tiraFoco(); return l; }
    if (r !== raizAnt) { raizAnt = r; tiraFoco(); marca = null; }
    if (foco && foco.isConnected && l.includes(foco)) return l;
    let e = null;
    if (marca && marca.aba === $('m-corpo').dataset.aba) { const irm = l.filter((q) => colDe(q) === marca.c); e = irm.find((q) => texto(q) === marca.t) || irm[Math.max(0, Math.min(irm.length - 1, marca.i))]; if (!e && marca.c === 'd') e = l.find((q) => q.classList.contains('escolhida')); }
    poeFoco(e || primeiro(r, l), true); return l;
  }
  // anda para o vizinho mais perto naquela direção; mudar de coluna só quando não há ninguém na mesma
  function anda(l, dx, dy) {
    if (!foco) return; const o = foco.getBoundingClientRect(), ox = (o.left + o.right) / 2, oy = (o.top + o.bottom) / 2, c = colDe(foco); let m = null, mc = 1e9;
    for (const e of l) {
      if (e === foco) continue; const r = e.getBoundingClientRect(), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2;
      const frente = dx ? (dx > 0 ? r.left - o.right : o.left - r.right) : (dy > 0 ? r.top - o.bottom : o.top - r.bottom); if (frente < -Math.min(12, (dx ? o.width : o.height) * 0.4)) continue;
      if ((dx ? (x - ox) * dx : (y - oy) * dy) <= 2) continue;
      const cruza = dx ? Math.min(o.bottom, r.bottom) - Math.max(o.top, r.top) : Math.min(o.right, r.right) - Math.max(o.left, r.left), lado = cruza > 0 ? Math.abs(dx ? y - oy : x - ox) * 0.3 : Math.abs(dx ? y - oy : x - ox) * 2 + 40;
      const custo = Math.max(0, frente) + lado + (dy && (c === 'l' || c === 'd') && 'ld'.includes(colDe(e)) && colDe(e) !== c ? 700 : 0); if (custo < mc) { mc = custo; m = e; }
    }
    // da lista para o detalhe e do detalhe para a lista, mesmo com alturas diferentes
    if (dx < 0 && c === 'd') m = l.find((e) => e.classList.contains('escolhida')) || m;
    if (m) { poeFoco(m); return; }
    // sem vizinho: rola o que estiver na frente (textos compridos), ou dá a volta na lista
    if (dy) { const s = rolavel(); if (s && ((dy > 0 && s.scrollTop + s.clientHeight < s.scrollHeight - 2) || (dy < 0 && s.scrollTop > 2))) s.scrollTop += dy * 90; }
  }
  function rolavel() {
    let e = foco; while (e && e !== document.body) { if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return e; e = e.parentElement; }
    const r = raizAnt; if (!r) return null; return [...r.querySelectorAll('*'), r].find((q) => q.scrollHeight > q.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(q).overflowY)) || null;
  }

  // ---------- confirmar ----------
  function confirma() {
    const e = foco; if (!e) return;
    if (e.tagName === 'INPUT') { if (e.type === 'range') return; abreTeclado(e); return; }
    // em cima de uma coisa da lista, A já faz o principal dela: fazer, empunhar, vestir, usar, levantar
    if (e.classList.contains('vaga')) { if (estreita(e)) { e.click(); if (estreita(e)) e.click(); return; } const b = principal(e); if (b) { b.click(); return; } if (api) api.som('abrir', 0.3, 0.6); return; }
    // sem nome ainda: em vez de reclamar, abre as letras
    { const i = { 'n-ir': 'n-nome', 'bt-ir': 'bt-nome' }[e.id]; if (i && !$(i).value.trim()) { abreTeclado($(i)); return; } }
    e.click();
  }
  const principal = (e) => { const d = e.closest('.duas'); return d && [...d.querySelectorAll('.detalhe > button.ir')].find((b) => !b.disabled); };

  // ---------- teclado de letras ----------
  let tec = null;
  const LINHAS = ['ABCDEFGHIJ', 'KLMNOPQRST', 'UVWXYZÇ-\' ', 'ÁÂÃÉÊÍÓÔÕÚ'];
  function abreTeclado(inp) {
    if (tec) return; const cx = el('div', 'pad-teclado'), v = el('div', 'pt-nome'), g = el('div', 'pt-letras'); let txt = inp.value;
    const mostra = () => { v.textContent = txt || ' '; v.classList.toggle('vazio', !txt); };
    const poe = (c) => { if (txt.length >= (inp.maxLength > 0 ? inp.maxLength : 16)) return; txt += !txt || /[ \-']$/.test(txt) ? c : c.toLowerCase(); mostra(); };
    for (const l of LINHAS) for (const c of l) { const b = el('button', 'pt-l', c === ' ' ? '␣' : c); b.onclick = () => { poe(c); api.som('abrir', 0.2, 1.7); }; g.append(b); }
    const pe = el('div', 'pt-pe'), bt = (t, f, c) => { const b = el('button', c, t); b.onclick = f; pe.append(b); return b; };
    const fim = (ok) => { cx.remove(); tec = null; raizAnt = null; if (ok) { inp.value = txt.trim(); inp.dispatchEvent(new Event('change')); marca = null; const r = raiz(); if (r) { acerta(r); const s = r.querySelector('#n-ir, #bt-ir'); poeFoco(s && visivel(s) ? s : inp, true); } } };
    const apaga = () => { txt = txt.slice(0, -1); mostra(); };
    bt('Apagar', apaga); bt('Pronto', () => fim(true), 'ir');
    cx.append(v, g, pe); document.body.append(cx); mostra(); tec = { caixa: cx, apaga, espaco: () => poe(' '), fim }; raizAnt = null;
  }

  // ---------- a barra de ajuda ----------
  let barra = null, chave = '';
  P.tecla = (n) => el('i', 'xb xb-' + n.toLowerCase().replace(/[^a-z]/g, ''), n);
  function ajuda(l) {
    if (!barra) { barra = el('div', 'pad-ajuda'); barra.hidden = true; document.body.append(barra); }
    const k = l ? JSON.stringify(l) : ''; if (k === chave) return; chave = k; barra.hidden = !l; barra.innerHTML = '';
    for (const [b, t] of l || []) { const s = el('span'); for (const q of b.split('+')) s.append(P.tecla(q)); s.append(document.createTextNode(t)); barra.append(s); }
  }
  function ajudaDe(r) {
    if (tec) return [['A', 'Escolher'], ['X', 'Apagar'], ['Y', 'Espaço'], ['Menu', 'Pronto'], ['B', 'Cancelar']];
    const l = []; if (foco) { const b = foco.classList.contains('vaga') && !estreita(foco) ? principal(foco) : null; if (foco.type === 'range') l.push(['◄ ►', 'Ajustar']); else if (foco.classList.contains('vaga') && !estreita(foco)) { if (b) l.push(['A', b.textContent.trim()]); } else l.push(['A', foco.tagName === 'INPUT' ? 'Escrever' : 'Escolher']); }
    if (r.id === 'menu') { l.push(['LB+RB', 'Aba']); if (r.querySelector('.fichas')) l.push(['LT+RT', 'Filtro']); }
    if (rolavel()) l.push(['R', 'Rolar']);
    if (r.id === 'menu' || r.id === 'fogo') l.push(['B', 'Voltar']);
    return l;
  }

  // ---------- cada quadro, fora do jogo ----------
  let rep = 0, dirA = '';
  P.menus = function (dt) {
    const r = raiz(), n = P.novo;
    if (!r || !P.usando) { ajuda(null); if (!r) { tiraFoco(); raizAnt = null; } return !!r; }
    const l = acerta(r), b = P.bt;
    // direção com repetição ao segurar
    const d = b[CIMA] || P.ly < -0.55 ? 'c' : b[BAIXO] || P.ly > 0.55 ? 'b' : b[ESQ] || P.lx < -0.55 ? 'e' : b[DIR] || P.lx > 0.55 ? 'd' : '';
    let vai = false; if (d !== dirA) { dirA = d; rep = 0.36; vai = !!d; } else if (d) { rep -= dt; if (rep <= 0) { rep = 0.09; vai = true; } }
    if (vai && foco) {
      if (foco.type === 'range' && (d === 'e' || d === 'd')) { foco.value = +foco.value + (d === 'd' ? 1 : -1) * (+foco.step || 1); foco.dispatchEvent(new Event('input')); if (api) api.som('abrir', 0.2, 1.5); }
      else anda(l, d === 'e' ? -1 : d === 'd' ? 1 : 0, d === 'c' ? -1 : d === 'b' ? 1 : 0);
    }
    // tela só de leitura (mapa, perícias, títulos): o direcional rola
    if (vai && !foco) { const s = rolavel(); if (s && (d === 'c' || d === 'b')) s.scrollTop += d === 'b' ? 80 : -80; const m = r.querySelector('.mapa.aqui .mapa-rola'); if (m && (d === 'e' || d === 'd')) m.scrollLeft += d === 'd' ? 80 : -80; }
    if (Math.abs(P.ry) > 0.25) { const s = rolavel(); if (s) s.scrollTop += P.ry * 900 * dt; }
    if (Math.abs(P.rx) > 0.25) { const s = r.querySelector('.mapa.aqui .mapa-rola'); if (s) s.scrollLeft += P.rx * 900 * dt; }
    if (tec) { if (n[X]) tec.apaga(); else if (n[Y]) tec.espaco(); else if (n[Bt]) tec.fim(false); else if (n[MENU]) tec.fim(true); else if (n[A]) confirma(); }
    else if (r.classList.contains('rc-veu')) { if (n[A]) confirma(); }
    else if (n[A]) confirma();
    else if (n[Bt] || n[MENU]) { const v = r.querySelector('.duas.abre .d-volta'); if (n[Bt] && v && visivel(v)) v.click(); else api.volta(r.id, n[MENU]); }
    else if (r.id === 'menu') {
      if (n[LB] || n[RB]) { marca = null; api.aba(n[RB] ? 1 : -1); }
      else if (n[LT] || n[RT]) { const f = [...r.querySelectorAll('.fichas button')], k = f.findIndex((q) => q.classList.contains('ativa')); if (f.length) { marca = null; tiraFoco(); f[(k + (n[RT] ? 1 : f.length - 1)) % f.length].click(); } }
      else if (n[VER]) api.volta('menu');
    }
    const r2 = raiz(); if (r2) { acerta(r2); ajuda(ajudaDe(r2)); } else ajuda(null);
    return true;
  };
  P.limpa = () => { ajuda(null); tiraFoco(); raizAnt = null; dirA = ''; };
  P.criar = (a) => { api = a; };
  void J;
})();
