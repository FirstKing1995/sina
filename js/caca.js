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
    aguia: ['Olho de águia', '+6% de golpe crítico'], mao: ['Mão boa', 'comida e remédio curam 25% mais'], sina: ['Nasceu com a Chama', 'magias 12% mais fortes e começa com Sina cheia'],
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
  C.REGRAS_DESAFIO = [['Veteranos', 'todo inimigo é veterano'], ['Escuridão', 'é sempre noite lá dentro'], ['Frágil', 'você leva 30% a mais'], ['Faminto', 'a fome cai três vezes mais rápido'], ['Sangue quente', 'cada golpe seu enche a Chama em dobro']];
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

/* ---------- lua de sangue (Terraria), lascas do Criador (as larvas de Hollow Knight) e feitos ---------- */
(function () {
  'use strict';
  const J = window.Jogo, F = window.Fase, C = window.Dados, K = J.k;
  const { som, texto, avisa } = K;
  const hash = (n) => { let k = (n * 374761393) | 0; k = Math.imul(k ^ (k >>> 13), 1274126177); return ((k ^ (k >>> 16)) >>> 0) / 4294967296; };
  // ---------- lua de sangue: algumas noites depois do quarto dia ----------
  J.luaSangue = () => { const s = J.save; if (!s || s.dia < 4 || !J.ehNoite()) return false; const noite = s.hora >= 20 ? s.dia : s.dia - 1; return hash(noite * 31 + 7) < 0.22; };
  let avisou = -1;
  const nasce0 = J.aoNascer; J.aoNascer = function (e) { if (nasce0) nasce0(e); if (J.luaSangue && J.luaSangue() && !e.T.chefe) { e.sangue = true; e.hp = e.hpMax = Math.round(e.hpMax * 1.3); e.forca = (e.forca || 1) * 1.25; } };
  const morre0 = J.aoMorrerInimigo; J.aoMorrerInimigo = function (e) { if (morre0) morre0(e); if (e.sangue && e.T.cai) for (const m in e.T.cai) if (Math.random() < Math.min(1, e.T.cai[m])) J.restos.push({ m, x: e.x, y: e.y - e.h / 2, vx: (Math.random() - 0.5) * 140, vy: -200, w: 6, h: 8, t: 0 }); };
  // ---------- lascas do Criador: três escondidas em cada caminho ----------
  C.MAT.lasca = 'Lasca do Criador';
  J.lascasDe = function (A) {
    if (A.lascas) return A.lascas; const l = (A.lascas = []); if (A.id.startsWith('covil') || ['lar', 'desafio'].includes(A.id) || A.id.startsWith('secreta')) return l;
    const E = J.extras ? J.extras(A) : null, sem = A.W * 13 + A.id.length * 7;
    if (E && E.arvores.length) { const a = E.arvores[Math.floor(hash(sem) * E.arvores.length)]; l.push({ id: A.id + '_l0', x: a.x - 12, y: a.y1 - 2, onde: 'no alto de uma árvore' }); }
    if (A.escuros && A.escuros.length) { const q = A.escuros[Math.floor(hash(sem + 3) * A.escuros.length)]; const x = (q.x0 + q.x1) / 2; l.push({ id: A.id + '_l1', x, y: F.chao ? A.topo[Math.floor(x / 16)] * 16 : q.y1, onde: 'no escuro de uma gruta' }); }
    const tx = Math.floor(A.W * (0.82 + hash(sem + 9) * 0.1)); l.push({ id: A.id + '_l2', x: tx * 16 + 8, y: A.topo[tx] * 16, onde: 'perto do fim do caminho' });
    return l;
  };
  J.passoLascas = function () {
    const s = J.save, h = J.heroi, A = F.atual; if (!s || !h || h.estado === 'morto') return; s.lascas = s.lascas || {};
    for (const q of J.lascasDe(A)) if (!s.lascas[q.id] && Math.abs(q.x - h.x) < 20 && Math.abs(q.y - h.y) < 30) {
      s.lascas[q.id] = 1; const n = Object.keys(s.lascas).length; som('raro', 0.9, 1.1); J.faiscas(q.x, q.y - 14, 30, '#ffd890', 1.4, 'brasa'); texto(h.x, h.y - 76, 'Lasca do Criador ' + n, '#ffd890', true);
      if (n % 5 === 0) { s.lascaVida = (s.lascaVida || 0) + 6; J.recalcular(); avisa('lascas', n); }
      J.salvar();
    }
  };
  const ficha0 = J.aoFicha; J.aoFicha = function (f) { if (ficha0) ficha0(f); const s = J.save; if (s && s.lascaVida) f.vida = Math.round(f.vida + s.lascaVida); };
  const passo0 = J.passoCaca; J.passoCaca = function (dt) {
    if (passo0) passo0(dt); J.passoLascas();
    const ls = J.luaSangue(), s = J.save; if (ls && avisou !== s.dia) { avisou = s.dia; avisa('luaSangue'); }
  };
  // ---------- feitos: o que já fez nesta vida e nas anteriores ----------
  const soma = (o) => Object.values(o || {}).reduce((t, v) => t + (v || 0), 0);
  C.FEITOS = [
    ['Primeiro sangue', 'derrube um bicho', (s) => [soma(s.mortes), 1]], ['Caçador', 'derrube 200 bichos', (s) => [soma(s.mortes), 200]], ['Carrasco', 'derrube 1000 bichos', (s) => [soma(s.mortes), 1000]],
    ['Dono dos caminhos', 'vença os quatro donos da floresta', (s) => [['alfa', 'rainha', 'carcereiro', 'chefe'].filter((k) => s.chefes[k]).length, 4]],
    ['Fundo do Forno', 'vença o Coração Mutado', (s) => [s.chefes.mutacao ? 1 : 0, 1]], ['A primeira verdade', 'abra a Porta Antiga', (s) => [s.verdade1 ? 1 : 0, 1]],
    ['Arsenal', 'tenha 8 armas', (s) => [s.armas.length - 1, 8]], ['Guarda-roupa', 'tenha 6 roupas', (s) => [s.roupas.length - 1, 6]],
    ['Lascas', 'ache 15 Lascas do Criador', (s) => [Object.keys(s.lascas || {}).length, 15]], ['Todas as lascas', 'ache as 27 Lascas do Criador', (s) => [Object.keys(s.lascas || {}).length, 27]],
    ['Escavador', 'abra 5 passagens escondidas', (s) => [Object.keys(s.secretas || {}).length, 5]], ['Todo dia', 'vença 7 desafios do dia', (s) => [s.desafios || 0, 7]],
    ['Linhagem', 'continue a vida num filho', (s) => [(s.vida || 1) - 1, 1]], ['Casa cheia', 'tenha três filhos', (s) => [(s.prole || []).length, 3]],
    ['Reino de Ferro', 'chegue ao reino Ferro', (s) => [J.reino ? Math.min(2, J.reino().i) : 0, 2]], ['Estudioso', 'domine 5 bichos no caderno (50 mortes)', (s) => [Object.values(s.abates || {}).filter((n) => n >= 50).length, 5]],
    ['Mestre', 'chegue ao nível 15 numa perícia de arma', (s) => [Math.max(0, ...['punho', 'porrete', 'lamina', 'espada', 'machado', 'lanca', 'arco'].map((k) => (s.per[k] || {}).n || 0)), 15]],
    ['Sobrevivente', 'viva 20 dias', (s) => [s.dia || 1, 20]],
  ];
})();

/* ---------- Nova Jornada+ (as células de chefe do Dead Cells): o mundo de novo, mais duro, e você com tudo o que aprendeu ---------- */
(function () {
  'use strict';
  const J = window.Jogo, F = window.Fase, C = window.Dados;
  J.ng = () => (J.save && J.save.ng) || 0;
  const nasce0 = J.aoNascer; J.aoNascer = function (e) { if (nasce0) nasce0(e); const n = J.ng(); if (n) { e.hp = e.hpMax = Math.round(e.hpMax * (1 + 0.45 * n)); e.forca = (e.forca || 1) * (1 + 0.25 * n); } };
  J.novaJornada = function () {
    const s = J.save; if (!s.verdade1) return false;
    s.ng = (s.ng || 0) + 1; s.chefes = {}; s.verdade1 = 0; s.baus = {}; s.emb = {}; s.fogos = {}; s.fogo = null; s.secretas = {}; s.rochas = {}; s.cenasNg = s.ng;
    s.area = 'floresta'; s.x = null; s.hp = null; s.acampa = null; s.tumulo = null;
    J.heroi = null; J.entrarArea('floresta'); J.salvar(); return true;
  };
})();

/* ---------- revanche dos donos (o Salão dos Deuses do Hollow Knight): lutar de novo com quem já caiu, mais duro ---------- */
(function () {
  'use strict';
  const J = window.Jogo, F = window.Fase, C = window.Dados, K = J.k;
  const { avisa } = K;
  J.covilDe = (tipo) => F.IDS.find((id) => id.startsWith('covil_') && F.area(id).arena && F.area(id).arena.chefe === tipo);
  J.revanche = function (tipo) { const s = J.save, id = J.covilDe(tipo); if (!id || !s.chefes[tipo]) return false; s.revanche = tipo; J.entrarArea(id, 'volta'); return true; };
  const nasce0 = J.aoNascer; J.aoNascer = function (e) { if (nasce0) nasce0(e); if (e.T.chefe && J.save && J.save.revanche === e.tipo) { e.revanche = true; e.hp = e.hpMax = Math.round(e.hpMax * 1.6); e.forca = (e.forca || 1) * 1.35; } };
  const entrar0 = J.entrarArea; J.entrarArea = function (id, porta) { const s = J.save; if (s && s.revanche && id !== J.covilDe(s.revanche)) s.revanche = null; return entrar0(id, porta); };
  const venceu0 = J.venceuChefe; J.venceuChefe = function (e) {
    venceu0(e); if (!e.revanche) return; const s = J.save; s.revanche = null; s.revanches = s.revanches || {}; s.revanches[e.tipo] = (s.revanches[e.tipo] || 0) + 1;
    for (const m of ['prata', 'prata', 'prata', 'prata', 'ferro', 'ferro', 'ferro', 'curativo']) J.restos.push({ m, x: e.x, y: e.y - 30, vx: (Math.random() - 0.5) * 180, vy: -240, w: 6, h: 8, t: 0 });
    for (const k in s.per) J.treina(k, 10); avisa('revanche', e); J.salvar();
  };
})();

/* ---------- qualidade das armas (o espólio do Dead Cells): comum, boa, rara, lendária ---------- */
(function () {
  'use strict';
  const J = window.Jogo, C = window.Dados, K = J.k;
  const { texto, som } = K;
  C.QUALIDADE = [['comum', 0, 0, '#c9bfa2'], ['boa', 0.08, 0, '#9fd890'], ['rara', 0.16, 0.03, '#8fc0ff'], ['lendária', 0.27, 0.06, '#ffb060']];
  C.RECEITAS.push({ id: 'reforja', tipo: 'item', nome: 'Reforjar a arma na mão', vai: 'reforja', custo: { prata: 2, ferro: 2 }, oficio: 3, desc: 'Bate de novo a arma que está na mão: pode subir de qualidade (nunca cai).' });
  const sorteia = () => { const o = J.nivel('oficio'), r = Math.random(); return r < 0.02 + o * 0.005 ? 3 : r < 0.1 + o * 0.012 ? 2 : r < 0.35 + o * 0.015 ? 1 : 0; };
  J.qualidade = (a) => (J.save && J.save.qual && J.save.qual[a]) || 0;
  J.nomeArma = (a) => C.ARMAS[a].nome + (J.qualidade(a) ? ' ' + C.QUALIDADE[J.qualidade(a)][0] : '');
  const criar0 = J.aoCriar; J.aoCriar = function (r) {
    if (criar0) criar0(r); const s = J.save; s.qual = s.qual || {};
    if (r.tipo === 'arma') { const q = sorteia(); s.qual[r.id] = Math.max(s.qual[r.id] || 0, q); if (q) { const h = J.heroi; texto(h.x, h.y - 84, C.ARMAS[r.id].nome + ' ' + C.QUALIDADE[q][0], C.QUALIDADE[q][3], true); if (q >= 2) som('raro', 0.8, 1); } }
    if (r.vai === 'reforja') { const a = s.arma, q = sorteia(), antes = s.qual[a] || 0; s.qual[a] = Math.max(antes, q); const h = J.heroi; texto(h.x, h.y - 84, s.qual[a] > antes ? 'Subiu: ' + C.QUALIDADE[s.qual[a]][0] : 'Não melhorou desta vez', s.qual[a] > antes ? C.QUALIDADE[s.qual[a]][3] : '#c9bfa2', true); }
  };
  const ficha0 = J.aoFicha; J.aoFicha = function (f) { if (ficha0) ficha0(f); const q = C.QUALIDADE[J.qualidade(f.armaId)]; if (q) { f.dano *= 1 + q[1]; f.critico += q[2]; } };
})();

/* ---------- lembranças do barro: cada lasca achada conta um pedaço da memória de quem moldou (em ordem) ---------- */
(function () {
  'use strict';
  const J = window.Jogo, C = window.Dados, K = J.k;
  C.LEMBRANCAS = [
    'Antes do barro, havia uma voz. Ela não falava com ninguém.', 'A mão que moldou você tremia. Não de medo. De pressa.', 'Havia outros moldes, quebrados, enterrados no rio.',
    'O fogo que coze o barro veio de longe, de uma estrela que já caiu.', 'Alguém, antes de você, também olhou para estas árvores pela primeira vez.', 'As mãos de pedra ajoelhadas esperavam alguém que não voltou.',
    'O Oleiro não era o primeiro a moldar. Só o mais paciente.', 'Debaixo do barro, metal. Debaixo do metal, mais barro.', 'Uma cidade inteira cabia na palma de quem a fez.',
    'Os antigos sabiam ler as luzes. As luzes ainda escrevem.', 'Houve uma fome tão grande que comeu mundos inteiros.', 'Muitos deuses. Uma guerra. Um só que queria ser tudo.',
    'Quando ele caiu, o chão rachou até o céu.', 'O silêncio depois da guerra durou mais do que a guerra.', 'Então algo mais velho que os deuses abriu os olhos.',
    'Não tinha nome. Os que vieram depois chamaram de Origem.', 'A Origem não criou para ser adorada. Criou para equilibrar.', 'Barro, porque o barro lembra. Fogo, porque o fogo esquece.',
    'Você foi o primeiro deste tempo. Não o primeiro de todos.', 'Outros acordaram longe daqui, sozinhos, como você.', 'Cada um carrega uma lasca da mesma mão.',
    'A mão não se foi. Ela espera para ver o que vocês fazem.', 'Os servos do que caiu ainda contam os dias para ele voltar.', 'Além do céu cinza, as estrelas também são ruínas.',
    'Quem sobe de reino em reino ouve mais alto a voz do começo.', 'No fim, alguém será escolhido. Talvez não para ficar.', 'Até a Origem olha para cima, às vezes. Há algo maior.',
  ];
  const passo0 = J.passoLascas; J.passoLascas = function () {
    const s = J.save, antes = s ? Object.keys(s.lascas || {}).length : 0; passo0();
    const n = s ? Object.keys(s.lascas || {}).length : 0;
    if (n > antes && C.LEMBRANCAS[n - 1]) K.avisa('lembranca', [n, C.LEMBRANCAS[n - 1]]);
  };
})();

/* ---------- amuletos novos ---------- */
(function () {
  const J = window.Jogo;
  const ficha0 = J.aoFicha; J.aoFicha = function (f) { if (ficha0) ficha0(f); const a = J.amu; if (!a) return; if (a('garra')) f.critico += 0.06; if (a('concha')) f.def = Math.min(0.7, f.def + 0.05); if (a('engrenagem')) f.magEspera = (f.magEspera || 1) * 0.8; if (a('lua')) f.vigor += 12; };
})();

/* ---------- a voz do herói: poucas palavras, nos momentos fortes ---------- */
(function () {
  'use strict';
  const J = window.Jogo, C = window.Dados, K = J.k;
  C.FALAS_HEROI = {
    chefe: ['Você também foi feito por alguém?', 'Não vim de tão longe para cair aqui.', 'Barro contra pedra. Vamos ver quem racha.', 'Eu sei como você luta. Já vi nos ossos pelo caminho.'],
    venceu: ['Mais um que não vai voltar.', 'Ainda de pé.', 'O barro aguenta.', 'Quem te fez não vai sentir sua falta.'],
    quase: ['Ainda não.', 'Não aqui.', 'Respira. Rola. Volta.'],
    lasca: ['Isto é... dele.', 'Ainda está quente.', 'A mão que me fez esteve aqui.'],
    reino: ['Sinto a pele fechar.', 'Estou ficando outra coisa.', 'Mais forte. Mais longe do barro.'],
    noite: ['A noite tem dentes aqui.', 'Preciso de fogo.'],
  };
  const um = (l) => l[Math.floor(Math.random() * l.length)];
  let ultima = 0;
  J.falaHeroi = function (tipo, forca) { const agora = J.relogio || 0; if (!forca && agora - ultima < 25) return; ultima = agora; const l = C.FALAS_HEROI[tipo]; if (l) K.avisa('falaHeroi', um(l)); };
  const acorda0 = J.acordaChefe; J.acordaChefe = function (e) { const novo = !J.chefeAtivo; acorda0(e); if (novo && J.chefeAtivo) setTimeout(() => J.falaHeroi('chefe', true), 1600); };
  const venceu0 = J.venceuChefe; J.venceuChefe = function (e) { venceu0(e); setTimeout(() => J.falaHeroi('venceu', true), 2600); };
  const passo0 = J.passoCaca; let baixo = false;
  J.passoCaca = function (dt) { if (passo0) passo0(dt); const h = J.heroi; if (!h || h.estado === 'morto') return; const q = h.hp < h.ficha.vida * 0.2; if (q && !baixo) J.falaHeroi('quase'); baixo = q; };
  const reino0 = J.confereReino; if (reino0) J.confereReino = function () { const r0 = J.reino && J.reino().i; reino0(); if (J.reino && J.reino().i > r0) J.falaHeroi('reino', true); };
  const lasca0 = J.passoLascas; J.passoLascas = function () { const s = J.save, a = s ? Object.keys(s.lascas || {}).length : 0; lasca0(); if (s && Object.keys(s.lascas || {}).length > a && a === 0) J.falaHeroi('lasca', true); };
})();
