/* FIRST · caça e sobrevivência (ideias de mods de Skyrim: Hunterborn, Frostfall, Campfire, iNeed).
   - Carcaça: lobo, cobra e bicho da maré caem e ficam no chão; com lâmina dá para esfolar e tirar mais do que eles derrubam.
   - Rastros: os bichos deixam pegadas; frescas brilham mais. */
(function () {
  'use strict';
  const J = window.Jogo, F = window.Fase, C = window.Dados, K = J.k;
  const { som, texto, rnd, fx } = K;

  // ---------- carcaças ----------
  const CACA = { lobo: { couro: [1, 2], carne: [1, 2], osso: [0, 1], presa: [0, 1] }, cobra: { pele: [1, 2], presa: [0, 1], carne: [0, 1] }, mare: { casca: [1, 2], carne: [1, 2] } };
  J.carcacas = [];
  const temLamina = () => J.save.armas.some((a) => ['lamina', 'espada'].includes(C.ARMAS[a].per));
  const morre0 = J.aoMorrerInimigo;
  J.aoMorrerInimigo = function (e) {
    if (morre0) morre0(e);
    if (e.T.chefe || e.chamado || !CACA[e.T.esp]) return;
    J.carcacas.push({ x: e.x, y: e.y, tipo: e.tipo, esp: e.T.esp, dir: e.dir, t: 0, esc: e.esc || 1, vet: !!e.veterano });
    if (J.carcacas.length > 12) J.carcacas.shift();
  };
  const entrar0 = J.entrarArea; J.entrarArea = function (id, porta) { J.carcacas = []; J.pegadas = []; return entrar0(id, porta); };

  // ---------- rastros ----------
  J.pegadas = [];
  J.passoCaca = function (dt) {
    for (const c of J.carcacas) c.t += dt;
    J.carcacas = J.carcacas.filter((c) => c.t < 90);
    for (const p of J.pegadas) p.t += dt;
    if (J.pegadas.length && J.pegadas[0].t > 40) J.pegadas = J.pegadas.filter((p) => p.t < 40);
    for (const e of J.inimigos) {
      if (!e.vivo || !e.noChao || !CACA[e.T.esp] || e.T.chefe) continue;
      const k = Math.floor((e.andou || 0) / 26); if (k === e.pegada) continue; e.pegada = k;
      if (J.pegadas.length < 160) J.pegadas.push({ x: e.x - e.dir * 4, y: e.y, esp: e.T.esp, lado: k % 2, t: 0 });
    }
  };

  // ---------- perto e usar ----------
  const perto0 = J.pertoMundo;
  J.pertoMundo = function (h) {
    for (const c of J.carcacas) if (!c.feita && Math.abs(c.x - h.x) < 26 && Math.abs(c.y - h.y) < 30) return { tipo: 'esfolar', o: c };
    return perto0 ? perto0(h) : null;
  };
  const rot0 = J.rotuloMundo;
  J.rotuloMundo = (p) => (p.tipo === 'esfolar' ? (temLamina() ? 'Esfolar ' + C.TIPOS[p.o.tipo].nome.toLowerCase() : 'Esfolar: precisa de faca, adaga ou espada') : rot0 ? rot0(p) : null);
  const usa0 = J.usaMundo;
  J.usaMundo = function (p) {
    const h = J.heroi;
    if (p.tipo === 'esfolar') {
      if (!temLamina()) { texto(h.x, h.y - 66, 'precisa de uma lâmina', '#e0b070'); return; }
      h.estado = 'esfola'; h.t = 0; h.vx = 0; h.alvoC = p.o; h.dir = Math.sign(p.o.x - h.x) || h.dir; som('pano', 0.4, 0.8); return;
    }
    return usa0 ? usa0(p) : undefined;
  };
  const passo0 = J.passoMundo;
  J.passoMundo = function (h, dt, e) {
    if (h.estado === 'esfola') {
      h.vx = 0; const c = h.alvoC, dur = 1.3;
      if (Math.floor(h.t / 0.32) !== Math.floor((h.t - dt) / 0.32)) { som('corte', 0.25, 0.9 + Math.random() * 0.2); fx({ tipo: 'sangue', x: c.x + rnd(-6, 6), y: c.y - 6, vx: rnd(-60, 60), vy: rnd(-160, -60), grav: 700, vida: 0.5, max: 0.5, cor: '#7a2418', tam: 2 }); }
      if (h.t > dur && !c.feita) {
        c.feita = true; const tab = CACA[c.esp], bonus = J.nivel('coleta') >= 5 ? 1 : 0;
        for (const m in tab) { let q = tab[m][0] + Math.floor(Math.random() * (tab[m][1] - tab[m][0] + 1)) + (c.vet ? 1 : 0) + (m !== 'osso' && Math.random() < 0.3 * bonus ? 1 : 0); for (let i = 0; i < q; i++) J.restos.push({ m, x: c.x + rnd(-4, 4), y: c.y - 10, vx: rnd(-80, 80), vy: rnd(-240, -140), w: 6, h: 8, t: 0 }); }
        J.treina('coleta', 5); som('pegar', 0.5, 0.9); h.estado = 'livre'; h.t = 0;
      }
      if (J.ja.rola > 0 || J.ja.pula > 0 || h.ferido) { h.estado = 'livre'; h.t = 0; }
      return true;
    }
    return passo0 ? passo0(h, dt, e) : false;
  };
})();

/* ---------- o corpo: frio, molhado e sede; acampamento portátil ---------- */
(function () {
  'use strict';
  const J = window.Jogo, F = window.Fase, C = window.Dados, K = J.k;
  const { som, texto } = K;
  // quanto cada roupa esquenta (Frostfall: calor e cobertura)
  const CALOR = { barro: 0, folhas: 0.1, couro: 0.45, peles: 0.8, pele: 0.2, osso: 0.3, prata: 0.25, casca: 0.2, ferro: 0.3, caco: 0.35, placas: 0.4 };
  const FRIA = { lobos: 38, vale: 6, floresta: 4, cobras: 6, minas: 12, mangue: 8 }, QUENTE = { forno: 1, ruinas: 0.7, goblins: 0.25 };
  C.MAT.cantil = 'Cantil de pele'; C.MAT.acampa = 'Trouxa de acampar';
  C.RECEITAS.push(
    { id: 'cantil', tipo: 'item', nome: 'Cantil de pele', qtd: 1, custo: { pele: 2, fibra: 2 }, oficio: 1, desc: 'Leva três goles. Enche sozinho na Clareira, no Vale e no Mangue. Bebe sozinho quando a sede aperta.' },
    { id: 'acampa', tipo: 'item', nome: 'Trouxa de acampar', qtd: 1, custo: { galho: 4, couro: 2, pedra: 2, fibra: 2 }, oficio: 2, desc: 'Monta uma fogueira onde você estiver (pela mochila). Dormir nela faz dela o seu ponto de volta.' },
  );
  const jaTem0 = J.jaTem; J.jaTem = (r) => jaTem0(r) || (r.id === 'cantil' && (J.save.inv.cantil || 0) >= 1);
  const corpo = () => { const s = J.save; s.corpo = s.corpo || { frio: 0, molhado: 0, sede: 100, goles: 0 }; return s.corpo; };
  const pertoFogo = (h) => J.save.tochaAcesa || F.atual.fogos.some((f) => J.save.fogos[f.id] && Math.abs(f.x - h.x) < 110) || (F.atual.id === 'lar' && J.save.lar && J.save.lar.lenha > 0);
  let dor = 0;
  J.passoCorpo = function (dt) {
    const s = J.save, h = J.heroi; if (!h || h.estado === 'morto' || h.estado === 'dorme') return;
    const c = corpo(), A = F.atual, reg = A.regiao, fogo = pertoFogo(h), dentro = J.abrigado && J.abrigado();
    // molhado: chuva lá fora e água da maré; seca perto do fogo
    const chuva = dentro ? 0 : J.cl('chuva', 'tempestade'), agua = J.aguaY && J.aguaY() != null && h.y > J.aguaY() + 4 ? 1 : 0;
    c.molhado = Math.max(0, Math.min(100, c.molhado + dt * (chuva * 6 + agua * 25) - dt * (fogo ? 14 : 1.2)));
    // frio: o lugar, a neve, o vento, a noite e a roupa molhada; a roupa esquenta, o fogo esquenta mais
    const base = (FRIA[reg] || 0) + (dentro ? 0 : J.cl('neve') * 40 + J.cl('vento') * 12) + (J.ehNoite() ? 12 : 0) + c.molhado * 0.35;
    const alvo = fogo ? 0 : Math.max(0, base * (1 - (CALOR[s.roupa] || 0)));
    c.frio += (alvo - c.frio) * Math.min(1, dt / (alvo < c.frio ? 8 : 25));
    // sede: lugar quente seca a boca; o cantil bebe sozinho
    const q = QUENTE[reg] || 0; c.sede = Math.max(0, Math.min(100, c.sede - dt * (q * 0.9 + 0.05) + (fogo && q === 0 ? 0 : 0)));
    if (['lar', 'vale', 'mangue'].includes(reg) || reg === 'lar') { if ((s.inv.cantil || 0) > 0) c.goles = 3; c.sede = Math.min(100, c.sede + dt * 4); }
    if (c.sede < 40 && c.goles > 0 && (s.inv.cantil || 0) > 0) { c.goles--; c.sede = Math.min(100, c.sede + 40); texto(h.x, h.y - 66, 'um gole', '#9fd8ff'); som('beber', 0.5, 1.2); }
    // efeitos: frio e sede cansam; no fundo, ferem
    if (c.frio > 55 || c.sede < 25) h.vigor = Math.max(0, h.vigor - dt * (c.frio > 55 ? (c.frio - 55) * 0.09 : 0) - dt * (c.sede < 25 ? 2 : 0));
    dor += dt; if (dor > 3) { dor = 0; if (c.frio > 85) { h.hp -= 2; texto(h.x, h.y - 62, 'frio', '#9fd8ff'); } if (c.sede <= 0) { h.hp -= 2; texto(h.x, h.y - 62, 'sede', '#e0b070'); } if (h.hp <= 0) { h.hp = 0; J.morrer(c.frio > 85 ? 'frio' : 'sede'); } }
    hudCorpo(c);
  };
  // comida também mata a sede
  const comer0 = J.comer; J.comer = function (qual) { const s = J.save, antes = Object.assign({}, s.inv), ok = comer0(qual); if (ok) { const m = Object.keys(antes).find((k) => (s.inv[k] || 0) < antes[k]); const d = { fruta: 25, mel: 15, peixe: 12, ovo: 8 }[m]; if (d) corpo().sede = Math.min(100, corpo().sede + d); } return ok; };
  C.MORTES = C.MORTES || {}; C.MORTES.frio = C.MORTES.frio || 'O frio entrou devagar e não saiu mais.'; C.MORTES.sede = C.MORTES.sede || 'A boca secou antes do caminho acabar.';
  // ---------- HUD: aviso pequeno embaixo da fome ----------
  let el = null, ult = '';
  function hudCorpo(c) {
    if (typeof document === 'undefined') return;
    if (!el) { const b = document.getElementById('b-fome'); if (!b) return; el = document.createElement('div'); el.id = 'h-corpo'; b.parentElement.after(el); }
    const l = []; if (c.frio > 30) l.push('<b class="frio">' + (c.frio > 85 ? 'congelando' : c.frio > 55 ? 'com frio' : 'frio') + '</b>'); if (c.molhado > 30) l.push('<b class="molhado">molhado</b>'); if (QUENTE[F.atual.regiao] || c.sede < 60) l.push('<b class="sede">sede ' + Math.round(c.sede) + '%' + ((J.save.inv.cantil || 0) > 0 ? ' · cantil ' + c.goles : '') + '</b>');
    const k = l.join(''); if (k !== ult) { ult = k; el.innerHTML = k; }
  }
  // ---------- acampamento portátil ----------
  function poeAcampa() { const a = J.save && J.save.acampa; if (!a) return; const A = F.area(a.area); if (!A.fogos.some((f) => f.id === a.id)) A.fogos.push({ id: a.id, nome: 'Acampamento', x: a.x, y: a.y, tx: Math.floor(a.x / 16), acampa: true }); J.save.fogos[a.id] = 1; }
  const entrar0 = J.entrarArea; J.entrarArea = function (id, porta) { poeAcampa(); return entrar0(id, porta); };
  J.acampar = function () {
    const s = J.save, h = J.heroi, A = F.atual;
    if (!(s.inv.acampa > 0)) return false;
    if (A.id.startsWith('covil') || A.id === 'lar' || J.chefeAtivo || J.emb || !h.noChao || J.inimigos.some((e) => e.vivo && e.estado !== 'vaga' && Math.abs(e.x - h.x) < 400)) { texto(h.x, h.y - 66, 'não dá para acampar aqui agora', '#e0b070'); return false; }
    if (s.acampa) { const V = F.area(s.acampa.area); V.fogos = V.fogos.filter((f) => f.id !== s.acampa.id); }
    s.inv.acampa--; s.acampa = { area: A.id, x: Math.round(h.x + h.dir * 30), y: F.chao(h.x + h.dir * 30), id: A.id + '_camp' }; poeAcampa();
    som('fogo', 0.8); J.faiscas(s.acampa.x, s.acampa.y - 14, 26, '#ff9a40', 1.2, 'brasa'); J.salvar(); return true;
  };
  const passo0 = J.passoCaca; J.passoCaca = function (dt) { if (passo0) passo0(dt); J.passoCorpo(dt); };
})();

/* ---------- de onde vem cada material (ideia do JEI, do Minecraft) ---------- */
(function () {
  const J = window.Jogo, C = window.Dados, F = window.Fase;
  const COLHE = { galho: 'chão de quase toda mata', pedra: 'chão e barrancos', fibra: 'capim alto', folha: 'mato baixo', fruta: 'arbustos com fruta', erva: 'ervas que brilham na mata', madeira: 'árvores, com machado', mel: 'ninhos no alto das árvores', ovo: 'ninhos no alto das árvores', peixe: 'remanso do rio, com vara' };
  const ESF = { couro: 'lobo', carne: 'lobo, caranguejo', presa: 'lobo, cobra', osso: 'lobo', pele: 'cobra', casca: 'caranguejo' };
  const nomeReg = (r) => (C.REGIOES[r] && C.REGIOES[r].nome) || r;
  J.ondeAcha = function (m) {
    const s = J.save, l = [];
    if (COLHE[m]) l.push('Colher: ' + COLHE[m] + '.');
    const bichos = Object.keys(C.TIPOS).filter((t) => C.TIPOS[t].cai && C.TIPOS[t].cai[m]).map((t) => ((s.abates[t] || 0) > 0 ? C.TIPOS[t].nome : '???'));
    if (bichos.length) l.push('Derrubam: ' + [...new Set(bichos)].slice(0, 6).join(', ') + '.');
    if (ESF[m]) l.push('Esfolando: ' + ESF[m] + ' (com lâmina).');
    const bau = Object.keys(J.ESPOLIO || {}).filter((r) => J.ESPOLIO[r].includes(m)).filter((r) => s.visitas[r] || r === 'floresta'); if (bau.length) l.push('Baús: ' + bau.map(nomeReg).join(', ') + '.');
    const ter = Object.keys(J.ENTERRADO || {}).filter((r) => J.ENTERRADO[r].includes(m)).filter((r) => s.visitas[r] || r === 'floresta'); if (ter.length) l.push('Terra fofa (pá): ' + ter.map(nomeReg).join(', ') + '.');
    if (m === 'ferro' || m === 'prata') l.push('Veios brilhantes nos barrancos, com picareta.');
    return l;
  };
})();

/* ---------- herdeiros com traços (ideia do Rogue Legacy) e túmulo para recuperar o que caiu (Hollow Knight, Salt and Sanctuary) ---------- */
(function () {
  'use strict';
  const J = window.Jogo, F = window.Fase, C = window.Dados, K = J.k;
  const { som, texto, avisa } = K;
  C.TRACOS = {
    forte: ['Braço forte', '+10% de dano'], rijo: ['Couro duro', '+12% de vida'], ligeiro: ['Ligeiro', '+8% de velocidade'], pulmao: ['Fôlego de lobo', '+15 de fôlego'],
    aguia: ['Olho de águia', '+6% de golpe crítico'], mao: ['Mão boa', 'comida e remédio curam 25% mais'], sina: ['Nasceu com a Sina', 'magias 12% mais fortes e começa com Sina cheia'],
    medroso: ['Medroso', '-8% de dano, mas rolar gasta 30% menos'], faminto: ['Faminto', 'a fome cai 25% mais rápido, mas +10% de vida'], teimoso: ['Teimoso', 'golpes não interrompem o ataque forte'],
  };
  const sorteia = () => { const l = Object.keys(C.TRACOS), a = l[Math.floor(Math.random() * l.length)]; let b = a; while (b === a) b = l[Math.floor(Math.random() * l.length)]; return [a, b]; };
  const nasce0 = J.nasceFilho; J.nasceFilho = function (nome) { nasce0(nome); const p = J.save.prole[J.save.prole.length - 1]; if (p && !p.tracos) p.tracos = sorteia(); J.salvar(); };
  J.tracosDe = (p) => (p.tracos || (p.tracos = sorteia()));
  J.tem = (t) => (J.save && J.save.tracos || []).includes(t);
  // o herdeiro escolhido no lar; sem escolha, o mais velho
  const her0 = J.herdeiro; J.herdeiro = () => { const s = J.save, l = s.prole || []; return (s.herdeiroNome && l.find((p) => p.nome === s.herdeiroNome)) || her0(); };
  const ficha0 = J.aoFicha; J.aoFicha = function (f) {
    if (ficha0) ficha0(f); const t = J.tem;
    if (t('forte')) f.dano *= 1.1; if (t('rijo')) f.vida *= 1.12; if (t('ligeiro')) f.vel += 0.08; if (t('pulmao')) f.vigor += 15; if (t('aguia')) f.critico += 0.06;
    if (t('mao')) f.cura = (f.cura || 1) * 1.25; if (t('sina')) f.magia *= 1.12; if (t('medroso')) { f.dano *= 0.92; f.rola *= 0.7; } if (t('faminto')) f.vida *= 1.1;
    f.vida = Math.round(f.vida); f.vigor = Math.round(f.vigor);
  };
  // ---------- túmulo: o que caiu com você espera no lugar da morte (só o último) ----------
  const GUARDA = ['pa', 'picareta', 'pa_ferro', 'picareta_ferro', 'cantil', 'acampa', 'vara', 'tocha'];
  J.fazTumulo = function (perda) {
    const s = J.save, h = J.heroi; if (!h) return; const inv = {}; let n = 0;
    for (const m in perda) if (perda[m] > 0 && !GUARDA.includes(m)) { inv[m] = perda[m]; n += perda[m]; }
    if (!n) return; s.tumulo = { area: F.atual.id, x: Math.round(h.x), y: Math.round(F.chao(h.x)), inv, dono: s.nome };
  };
  J.passoTumulo = function () {
    const s = J.save, h = J.heroi, t = s && s.tumulo; if (!t || !h || t.area !== F.atual.id || h.estado === 'morto') return;
    if (Math.abs(h.x - t.x) < 30 && Math.abs(h.y - t.y) < 50) { for (const m in t.inv) s.inv[m] = (s.inv[m] || 0) + t.inv[m]; s.tumulo = null; som('raro', 0.8); J.faiscas(t.x, t.y - 16, 30, '#ffb060', 1.3, 'brasa'); texto(h.x, h.y - 70, 'Você recuperou o que ' + (t.dono === s.nome ? 'perdeu' : t.dono + ' deixou'), '#ffd890', true); J.recalcular(); J.salvar(); }
  };
  const passo0 = J.passoCaca; J.passoCaca = function (dt) { if (passo0) passo0(dt); J.passoTumulo(); };
})();

/* ---------- desafio do dia (contra a repetição do fim de jogo, como as corridas diárias dos roguelites) ---------- */
(function () {
  'use strict';
  const J = window.Jogo, F = window.Fase, C = window.Dados, K = J.k;
  const { som, texto, avisa } = K;
  C.REGRAS_DESAFIO = [['Veteranos', 'todo inimigo é veterano'], ['Escuridão', 'é sempre noite lá dentro'], ['Frágil', 'você leva 30% a mais'], ['Faminto', 'a fome cai três vezes mais rápido'], ['Sangue quente', 'cada golpe seu enche a Sina em dobro']];
  J.desafioHoje = () => { const n = F.diaDesafio(); return { n, reg: F.regiaoDesafio(n), regra: C.REGRAS_DESAFIO[(n * 7) % C.REGRAS_DESAFIO.length] }; };
  J.desafioFeito = () => J.save && J.save.desafio === F.diaDesafio();
  J.entraDesafio = function () {
    const s = J.save, h = J.heroi; if (J.desafioFeito()) return false;
    s.desafioVolta = { area: s.area, x: h.x, y: h.y }; s.desafioRegra = J.desafioHoje().regra[0];
    J.entrarArea('desafio', 'volta'); if (s.desafioRegra === 'Veteranos') for (const e of J.inimigos) if (!e.T.chefe && !e.veterano) { e.veterano = true; e.hp = e.hpMax = Math.round(e.hpMax * 1.45); e.forca = (e.forca || 1) * 1.2; }
    return true;
  };
  const entrar0 = J.entrarArea;
  J.entrarArea = function (id, porta) {
    const s = J.save;
    if (id === 'desafio_volta') { const v = s.desafioVolta || { area: 'floresta' }; s.desafioRegra = null; s.area = v.area; s.x = v.x; s.y = v.y; return entrar0(v.area); }
    return entrar0(id, porta);
  };
  // regras durante o desafio
  const fere0 = J.feriHeroi; if (fere0) J.feriHeroi = function (d, ...r) { if (J.save && J.save.desafioRegra === 'Frágil' && F.atual.id === 'desafio') d *= 1.3; return fere0(d, ...r); };
  const passo0 = J.passoCaca; J.passoCaca = function (dt) {
    if (passo0) passo0(dt); const s = J.save; if (!s || F.atual.id !== 'desafio') return;
    if (s.desafioRegra === 'Escuridão') s.hora = 23; if (s.desafioRegra === 'Faminto') s.fome = Math.max(0, s.fome - dt / 4.5);
    if (s.desafioRegra === 'Sangue quente' && J.heroi && J.combo > (J.heroi.ultCombo || 0)) { J.heroi.sina = Math.min(J.heroi.ficha.sina, J.heroi.sina + 2); } if (J.heroi) J.heroi.ultCombo = J.combo || 0;
  };
  // o baú do desafio fecha o dia
  const bau0 = J.abreBau; J.abreBau = function (b) {
    const s = J.save, era = F.atual.id === 'desafio' && !s.baus[b.id]; bau0(b);
    if (era) { s.desafio = F.diaDesafio(); s.desafios = (s.desafios || 0) + 1; s.serie = s.ultDesafio === F.diaDesafio() - 1 ? (s.serie || 0) + 1 : 1; s.ultDesafio = F.diaDesafio(); for (const m of ['prata', 'prata', 'prata', 'curativo']) J.restos.push({ m, x: b.x, y: b.y - 24, vx: (Math.random() - 0.5) * 160, vy: -220, w: 6, h: 8, t: 0 }); for (const k in s.per) J.treina(k, 6); avisa('desafio', s); J.salvar(); }
  };
})();
