/* FIRST · evolução. Três árvores que crescem juntas:
   1) os reinos do herói (Barro, Brasa, Ferro, Ruína...), a escada de poder da HISTORIA.md, com três graus cada;
   2) os marcos das perícias: nos níveis 5, 10 e 15 cada perícia libera um efeito de verdade;
   3) as espécies também evoluem: cada 40 mortes de uma espécie ela aprende, fica mais dura e manda veteranos. */
(function () {
  'use strict';
  const J = window.Jogo, C = window.Dados, K = J.k;
  const { texto, som, avisa } = K;

  // ---------- reinos ----------
  // pontos = soma dos níveis das perícias; donos = chefes vencidos. Graus: inicial, médio, pleno.
  C.REINOS = [
    { id: 'barro', nome: 'Barro', cor: '#c08a5a', pede: { p: 0, d: 0 }, desc: 'Corpo cru, rachado, com as marcas de dedo de quem moldou. Armas de pedra e osso.', corpo: 'Rachaduras fundas; cabelo curto e grosso.' },
    { id: 'brasa', nome: 'Brasa', cor: '#ff9a40', pede: { p: 22, d: 2 }, desc: 'A Chama acende. As rachaduras começam a fechar e as mais fundas brilham por dentro.', corpo: 'Rachaduras fechando; cabelo passa do pescoço.' },
    { id: 'ferro', nome: 'Ferro', cor: '#c8c8d0', pede: { p: 50, d: 5 }, desc: 'Corpo endurecido. Técnicas de duas mãos, prata e ferro bom.', corpo: 'Pele lisa e firme, cor de gente; cabelo pelos ombros.' },
    { id: 'ruina', nome: 'Ruína', cor: '#70e0d0', pede: { p: 85, d: 8, verdade: 1 }, desc: 'A tecnologia dos antigos responde a você. Energia nas mãos.', corpo: 'Linhas finas de luz que aparecem ao lutar; cabelo comprido, preso.' },
    { id: 'estrela', nome: 'Estrela', cor: '#b8a0ff', pede: { p: 140, d: 14, verdade: 2 }, desc: 'Magia e máquina juntas. Viagem entre mundos.', corpo: 'Brilho leve na pele; cabelo longo que se move como ao vento.', longe: true },
    { id: 'semideus', nome: 'Semideus', cor: '#ffe39a', pede: { p: 220, d: 20, verdade: 2 }, desc: 'Técnicas que mudam o campo de batalha.', corpo: 'Corpo maior e perfeito, aura constante.', longe: true },
    { id: 'divino', nome: 'Divino', cor: '#ffffff', pede: { p: 320, d: 28, verdade: 3 }, desc: 'A seleção.', corpo: 'Pele quase luz; o barro só como lembrança dourada no peito.', longe: true },
  ];
  C.GRAUS = ['inicial', 'médio', 'pleno'];
  J.pontos = () => Object.values((J.save && J.save.per) || {}).reduce((t, p) => t + (p.n || 0), 0);
  J.donos = () => Object.keys((J.save && J.save.chefes) || {}).length;
  const verdades = () => (J.save && J.save.verdade1 ? 1 : 0) + (J.save && J.save.verdade2 ? 1 : 0) + (J.save && J.save.verdade3 ? 1 : 0);
  const alcanca = (R) => J.pontos() >= R.pede.p && J.donos() >= R.pede.d && verdades() >= (R.pede.verdade || 0);
  J.reino = function () {
    let i = 0; for (let k = 1; k < C.REINOS.length; k++) if (alcanca(C.REINOS[k])) i = k; else break;
    const R = C.REINOS[i], N = C.REINOS[i + 1], p = J.pontos();
    const de = R.pede.p, ate = N ? N.pede.p : de + 60, g = Math.max(0, Math.min(2, Math.floor(((p - de) / Math.max(1, ate - de)) * 3)));
    return { i, R, grau: g, prox: N };
  };
  // cada reino: +7% de vida e dano; cada grau: +2%
  const bonusReino = () => { const r = J.reino(); return r.i * 0.07 + r.grau * 0.02; };

  // ---------- marcos das perícias ----------
  const ARMA = (nome) => [[5, 'Mão firme', '+6% de golpe crítico com ' + nome], [10, 'Golpe sabido', '+8% de dano com ' + nome], [15, 'Mestre', '+10% de dano e +6% de crítico com ' + nome]];
  C.MARCOS = {
    punho: ARMA('as mãos'), porrete: ARMA('porrete, clava e maça'), lamina: ARMA('faca e adaga'), espada: ARMA('espada'), machado: ARMA('machado'), lanca: ARMA('lança e arpão'), arco: ARMA('arco'),
    corpo: [[5, 'Couro grosso', '+4% de defesa'], [10, 'Sangue quente', 'fora de luta, recupera 1 de vida a cada 3 segundos'], [15, 'Barro cozido', '+30 de vida']],
    folego: [[5, 'Pulmão largo', '+10 de fôlego'], [10, 'Esquiva leve', 'rolar gasta 20% menos fôlego'], [15, 'Incansável', '+20 de fôlego']],
    pernas: [[5, 'Passo largo', '+4% de velocidade'], [10, 'Mola', '+4% de pulo'], [15, 'Vento nos pés', '+6% de velocidade']],
    coleta: [[5, 'Mão de curandeira', 'comida e remédio curam 20% mais'], [10, 'Olho de caçador', 'bichos derrubam material a mais (15%)'], [15, 'Mato amigo', 'comida e remédio curam 40% mais']],
    oficio: [[5, 'Fio de fábrica', 'arma nova já sai afiada (+1)'], [10, 'Costura dupla', 'roupa nova já sai reforçada (+1)'], [15, 'Mão de mestre', 'arma nova sai com +2 de fio']],
    magia: [[5, 'Chama mansa', 'magias custam 15% menos'], [10, 'Chama rápida', 'a espera das magias cai 25%'], [15, 'Chama funda', '+15% de força nas magias']],
  };
  J.marco = (k, n) => (J.nivel(k) >= n);
  J.aoFicha = function (f) {
    const s = J.save, a = f.arma, pa = a.per, b = 1 + bonusReino();
    f.vida *= b; f.dano *= b;
    if (J.marco(pa, 5)) f.critico += 0.06; if (J.marco(pa, 10)) f.dano *= 1.08; if (J.marco(pa, 15)) { f.dano *= 1.1; f.critico += 0.06; }
    if (J.marco('corpo', 5)) f.def = Math.min(0.68, f.def + 0.04); if (J.marco('corpo', 15)) f.vida += 30;
    if (J.marco('folego', 5)) f.vigor += 10; if (J.marco('folego', 10)) f.rola *= 0.8; if (J.marco('folego', 15)) f.vigor += 20;
    if (J.marco('pernas', 5)) f.vel += 0.04; if (J.marco('pernas', 10)) f.pulo += 0.04; if (J.marco('pernas', 15)) f.vel += 0.06;
    f.cura = 1 + (J.marco('coleta', 5) ? 0.2 : 0) + (J.marco('coleta', 15) ? 0.2 : 0);
    f.magCusto = J.marco('magia', 5) ? 0.85 : 1; f.magEspera = J.marco('magia', 10) ? 0.75 : 1; if (J.marco('magia', 15)) f.magia *= 1.15;
    f.vida = Math.round(f.vida); f.vigor = Math.round(f.vigor);
  };
  J.aoCriar = function (r) {
    const s = J.save;
    if (r.tipo === 'arma' && J.marco('oficio', 5)) s.afiado[r.id] = Math.max(s.afiado[r.id] || 0, J.marco('oficio', 15) ? 2 : 1);
    if (r.tipo === 'roupa' && J.marco('oficio', 10)) s.reforco[r.id] = Math.max(s.reforco[r.id] || 0, 1);
  };
  // sangue quente: recupera fora de luta
  J.passoEvolucao = function (h, dt) {
    if (!J.marco('corpo', 10) || h.hp >= h.ficha.vida || h.estado === 'morto') return;
    h.sqT = (h.sqT || 0) + dt; if (h.sqT < 3) return; h.sqT = 0;
    if (!J.inimigos.some((e) => e.vivo && e.estado !== 'vaga' && Math.abs(e.x - h.x) < 300)) h.hp = Math.min(h.ficha.vida, h.hp + 1);
  };
  // subiu de reino ou de grau: avisa
  let antes = null;
  J.confereReino = function () {
    if (!J.save || !J.heroi) return; const r = J.reino(), k = r.i * 3 + r.grau;
    if (antes == null) { antes = k; return; }
    if (k > antes) { antes = k; J.recalcular(); avisa('reino', r); som('raro', 0.9); const h = J.heroi; K.fx && J.anel(h.x, h.y - 30, 80, r.R.cor, 0.9, 3); J.faiscas(h.x, h.y - 30, 40, r.R.cor, 1.5, 'brasa'); }
    else antes = k;
  };

  // ---------- as espécies também evoluem ----------
  // a cada 40 mortes de uma espécie ela aprende: +8% de vida e golpe, e chance de mandar um veterano
  J.evoEspecie = (esp) => Math.min(5, Math.floor(((J.save && J.save.mortes[esp]) || 0) / 40));
  C.EVO_NOMES = ['comuns', 'atentos', 'astutos', 'endurecidos', 'veteranos', 'lendários'];
  // o jeito de cada um (ideia do Immersify, do GTA): covarde foge ferido, bravo bate mais e não recua
  J.aoNascer = function (e) {
    const tp = e.T; if (tp.chefe || !J.save) return;
    const r = Math.random(); e.jeito = r < 0.22 ? 'covarde' : r < 0.4 ? 'bravo' : 'comum';
    if (e.jeito === 'covarde') e.foge = 0.35; else if (e.jeito === 'bravo') { e.forca = (e.forca || 1) * 1.12; e.firmeza = (e.firmeza || 0) + 1; }
    if (e.chamado) return;
    const n = J.evoEspecie(tp.esp); if (!n) return;
    e.hp = e.hpMax = Math.round(e.hpMax * (1 + n * 0.08)); e.forca = 1 + n * 0.08;
    if (Math.random() < n * 0.05) { e.veterano = true; e.hp = e.hpMax = Math.round(e.hpMax * 1.45); e.forca *= 1.2; e.esc = (e.esc || 1) * 1.12; e.firmeza = (e.firmeza || 0) + 3; }
  };
  // conhecimento do caderno: 1 descrição, 4 hábitos, 10 fraqueza e +8% de dano, 25 números e +20% de espólio, 50 domínio e +8% de dano a mais
  C.SABER = [[1, 'Visto', 'o que é'], [4, 'Hábitos', 'como luta'], [10, 'Fraqueza', '+8% de dano nele'], [25, 'Estudado', 'vida, golpe e o que derruba; +20% de material dele'], [50, 'Dominado', '+8% de dano a mais nele']];
  J.aoMorrerInimigo = function (e) {
    if (e.veterano && window.PFX) window.PFX.toca('puf', e.x, e.y, { vel: 1.2, esc: 0.8 });
    // quem vê um companheiro cair fica alerta; o covarde pode fugir na hora
    for (const o of J.inimigos) if (o !== e && o.vivo && !o.T.chefe && Math.abs(o.x - e.x) < 240 && Math.abs(o.y - e.y) < 120) { if (o.estado === 'vaga') { o.estado = 'persegue'; o.t = 0; } if (o.jeito === 'covarde' && !o.fugiu && Math.random() < 0.45) { o.fugiu = true; o.estado = 'foge'; o.t = 0.5; } }
    const n = (J.save.abates[e.tipo] || 0), extra = (n >= 25 ? 0.2 : 0) + (J.marco('coleta', 10) ? 0.15 : 0) + (e.veterano ? 1 : 0);
    if (!extra || !e.T.cai) return;
    for (const m in e.T.cai) if (Math.random() < extra * (e.T.cai[m] >= 1 ? 1 : e.T.cai[m])) J.restos.push({ m, x: e.x, y: e.y - e.h / 2, vx: (Math.random() - 0.5) * 140, vy: -200, w: 6, h: 8, t: 0 });
  };
  J.bonusSaber = (tipo) => { const n = (J.save.abates[tipo] || 0); return n >= 50 ? 1.08 : 1; };
})();
