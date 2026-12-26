/* FIRST · o Primeiro. Tudo o que é conteúdo: espécies, armas, roupas, receitas, perícias, títulos, magias e textos. */
(function () {
  'use strict';
  const C = window.Dados = {};

  // ---------- materiais ----------
  C.MAT = {
    galho: 'Galho', pedra: 'Pedra lascada', fibra: 'Fibra', folha: 'Folha grande', fruta: 'Fruta do mato', erva: 'Erva de cura', carne: 'Carne', osso: 'Osso',
    couro: 'Couro de lobo', pele: 'Pele de cobra', presa: 'Presa', trapo: 'Trapo', ferro: 'Ferro velho', orelha: 'Orelha de goblin', flecha: 'Flecha', madeira: 'Tora', seca: 'Carne seca', prata: 'Escama de prata', tocha: 'Tocha',
  };
  C.COMER = { fruta: { fome: 14, vida: 4 }, erva: { fome: 2, vida: 26, cura: true }, carne: { fome: 30, vida: 8 }, seca: { fome: 42, vida: 14 } };

  // ---------- armas ----------
  // alcance e altura: área do golpe. tempo: duração. custo: vigor. quebra: quanto abala a firmeza do inimigo
  C.ARMAS = {
    punho: { nome: 'Punhos', dano: 8, alcance: 30, altura: 34, tempo: 0.27, custo: 7, quebra: 0.7, per: 'punho', desc: 'Barro duro. É o que você tem.' },
    porrete: { nome: 'Porrete de galho', dano: 13, alcance: 42, altura: 48, tempo: 0.36, custo: 10, quebra: 1.5, per: 'porrete', desc: 'Pesado e torto. Abala quem leva.' },
    faca: { nome: 'Faca de pedra', dano: 11, alcance: 32, altura: 34, tempo: 0.22, custo: 6, quebra: 0.6, per: 'lamina', critico: 0.18, desc: 'Rápida. Às vezes acha a carne certa.' },
    machado: { nome: 'Machadinha de pedra', dano: 20, alcance: 44, altura: 52, tempo: 0.46, custo: 15, quebra: 2, per: 'machado', desc: 'Pedra amarrada com fibra. Rústica, mas parte osso.' },
    machado_osso: { nome: 'Machado de osso', dano: 27, alcance: 46, altura: 52, tempo: 0.45, custo: 15, quebra: 2.4, per: 'machado', critico: 0.08, desc: 'Lâmina de queixada e presas na nuca. Rasga onde bate.' },
    lanca: { nome: 'Lança de pedra', dano: 15, alcance: 62, altura: 22, tempo: 0.36, custo: 11, quebra: 1, per: 'lanca', estoca: true, desc: 'Mantém a fome dos outros longe.' },
    arco: { nome: 'Arco de galho', dano: 17, alcance: 30, altura: 30, tempo: 0.5, custo: 10, quebra: 0.8, per: 'arco', tiro: true, desc: 'Gasta flechas. Segure para mirar mais forte.' },
    osso_clava: { nome: 'Clava de osso', dano: 22, alcance: 46, altura: 50, tempo: 0.4, custo: 13, quebra: 2, per: 'porrete', desc: 'O osso de um bate no outro.' },
    adaga: { nome: 'Adaga de ferro', dano: 16, alcance: 34, altura: 34, tempo: 0.2, custo: 6, quebra: 0.7, per: 'lamina', critico: 0.28, desc: 'Ferro achado, fio novo.' },
    espada: { nome: 'Espada rude', dano: 26, alcance: 50, altura: 52, tempo: 0.34, custo: 11, quebra: 1.4, per: 'espada', critico: 0.1, desc: 'A primeira espada do mundo.' },
    adaga_presa: { nome: 'Adaga de presa', dano: 14, alcance: 34, altura: 34, tempo: 0.2, custo: 6, quebra: 0.7, per: 'lamina', critico: 0.2, veneno: 4, desc: 'A presa ainda pinga. Quem leva fica envenenado.' },
    lanca_prata: { nome: 'Lança de prata', dano: 27, alcance: 66, altura: 24, tempo: 0.35, custo: 12, quebra: 1.3, per: 'lanca', estoca: true, critico: 0.08, desc: 'Atravessa casca e armadura.' , fura: true },
    machado_ferro: { nome: 'Machado de guerra', dano: 36, alcance: 50, altura: 56, tempo: 0.46, custo: 16, quebra: 3, per: 'machado', desc: 'Ferro barbado, feito para gente e não para árvore.' },
    machado_prata: { nome: 'Machado duplo de prata', dano: 47, alcance: 54, altura: 60, tempo: 0.48, custo: 17, quebra: 3.6, per: 'machado', fura: true, desc: 'Duas lâminas. Atravessa casca e armadura.' },
    maca_ferro: { nome: 'Maça de ferro', dano: 33, alcance: 46, altura: 50, tempo: 0.4, custo: 14, quebra: 3.2, per: 'porrete', desc: 'Flanges de ferro. Quebra a guarda de qualquer um.' },
    espada_osso: { nome: 'Espada de osso serrilhada', dano: 20, alcance: 48, altura: 50, tempo: 0.34, custo: 10, quebra: 1.2, per: 'espada', critico: 0.1, desc: 'A primeira lâmina longa, de osso afiado na pedra.' },
    espada_prata: { nome: 'Lâmina de prata', dano: 38, alcance: 54, altura: 54, tempo: 0.32, custo: 11, quebra: 1.6, per: 'espada', critico: 0.14, desc: 'Leve e fria. Brilha quando corta.' },
    arpao: { nome: 'Arpão de presa', dano: 22, alcance: 66, altura: 22, tempo: 0.36, custo: 11, quebra: 1.1, per: 'lanca', estoca: true, veneno: 3, desc: 'Farpado. Quem leva sangra e fica envenenado.' },
    arco_osso: { nome: 'Arco de chifre', dano: 25, alcance: 30, altura: 30, tempo: 0.46, custo: 10, quebra: 0.9, per: 'arco', tiro: true, desc: 'Osso e tendão: a flecha vai mais forte e mais longe.' },
  };
  // ---------- jeito de cada arma ----------
  // passo do combo: a movimento, d dano, t tempo, v avanço, q abalo, c custo, f golpe forte; pesado: o golpe carregado
  C.ESTILOS = {
    punho: { seq: [{ a: 'golpe1', d: 1, t: 1, v: 90 }, { a: 'golpe1', d: 1, t: 0.85, v: 110 }, { a: 'golpe2', d: 1.15, t: 1, v: 90 }, { a: 'golpe3', d: 1.6, t: 1.35, v: 180, q: 1.8, c: 1.4, f: 1 }], pesado: 'gancho', nota: 'Quatro golpes. Forte: gancho que joga para cima.' },
    lamina: { seq: [{ a: 'golpe1', d: 0.95, t: 1, v: 120 }, { a: 'golpe2', d: 0.95, t: 0.9, v: 110 }, { a: 'golpe1', d: 1, t: 0.9, v: 120 }, { a: 'golpe2', d: 1.05, t: 0.9, v: 110 }, { a: 'golpe1', d: 1.6, t: 1.3, v: 300, q: 1.6, c: 1.3, f: 1 }], pesado: 'passa', nota: 'Cinco golpes rápidos. Forte: atravessa o inimigo cortando, sem levar dano.' },
    espada: { seq: [{ a: 'golpe1', d: 1, t: 1, v: 120 }, { a: 'golpe2', d: 1.05, t: 1, v: 110 }, { a: 'golpe3', d: 1.45, t: 1.3, v: 200, q: 1.5, c: 1.4, f: 1 }], pesado: 'giro', nota: 'Forte: corte em volta. No instante em que começa a carregar, apara o golpe de quem vem.' },
    porrete: { seq: [{ a: 'golpe1', d: 1, t: 1.05, v: 100, q: 1.2 }, { a: 'golpe3', d: 1.5, t: 1.35, v: 170, q: 2, c: 1.4, f: 1 }], pesado: 'onda', nota: 'Dois golpes que abalam. Forte: a pancada corre pelo chão.' },
    machado: { seq: [{ a: 'golpe3', d: 1.15, t: 1.05, v: 120, q: 1.2 }, { a: 'golpe2', d: 1, t: 0.95, v: 100 }, { a: 'golpe3', d: 1.7, t: 1.35, v: 200, q: 2, c: 1.5, f: 1 }], pesado: 'salto', nota: 'Cai de cima, sobe e cai de novo. Forte: salta e racha o chão.' },
    lanca: { seq: [{ a: 'golpe1', d: 1, t: 1, v: 100 }, { a: 'golpe1', d: 1, t: 0.9, v: 100 }, { a: 'golpe1', d: 1.5, t: 1.3, v: 240, q: 1.5, c: 1.3, f: 1 }], pesado: 'carga', nota: 'Estocadas de longe. Forte: corre com a ponta à frente e atravessa a fila.' },
    arco: { seq: [{ a: 'golpe1', d: 1, t: 1, v: 0 }], pesado: 'leque', nota: 'Segure o golpe para puxar mais. Forte: três flechas em leque.' },
  };
  C.ORDEM_ARMAS = Object.keys(C.ARMAS);
  // finais de combo: Golpe, Golpe e Forte. n golpes, intervalo, dano de cada, avanço, caixa ('frente', 'volta' em volta, 'longe', 'alto')
  C.ARREMATES = {
    punho: { nome: 'Rajada de socos', n: 5, int: 0.08, d: 0.55, avanco: 60, caixa: 'frente', fim: 1.2 },
    lamina: { nome: 'Dança das lâminas', n: 3, int: 0.12, d: 0.8, avanco: 260, caixa: 'frente', fim: 1.4 },
    espada: { nome: 'Corte ascendente', n: 2, int: 0.18, d: 1.0, avanco: 120, caixa: 'alto', fim: 1.6, joga: true },
    porrete: { nome: 'Martelada', n: 1, int: 0.3, d: 2.3, avanco: 40, caixa: 'frente', fim: 1, onda: true },
    machado: { nome: 'Redemoinho', n: 3, int: 0.14, d: 0.85, avanco: 90, caixa: 'volta', fim: 1.5 },
    lanca: { nome: 'Estocada tripla', n: 3, int: 0.11, d: 0.8, avanco: 70, caixa: 'longe', fim: 1.5 },
  };
  for (const k in C.ARREMATES) if (C.ESTILOS[k]) C.ESTILOS[k].nota += ' Golpe, Golpe e Forte: ' + C.ARREMATES[k].nome + '. Forte no ar: mergulho. Doze acertos seguidos: o próximo Forte é o Punho do Barro.';
  C.ROUPAS = {
    barro: { nome: 'Nu, de barro', def: 0, desc: 'Nada entre você e o mundo.' },
    folhas: { nome: 'Roupa de folhas', def: 0.12, vigor: 10, desc: 'Esconde o cheiro: os bichos demoram mais a ver você.' },
    couro: { nome: 'Roupa de couro de lobo', def: 0.26, vigor: 20, vida: 20, desc: 'Costurada com fibra. Segura mordida.' },
    pele: { nome: 'Roupa de pele de cobra', def: 0.2, vigor: 30, vida: 10, rola: 0.72, veneno: 0.5, desc: 'Leve e escorregadia: a esquiva gasta menos e o veneno dura metade.' },
    osso: { nome: 'Armadura de osso', def: 0.36, vigor: 0, vida: 40, firme: true, desc: 'Pesada. Golpes não interrompem o seu ataque forte e a dor passa rápido.' },
    prata: { nome: 'Couraça de prata', def: 0.46, vigor: 15, vida: 45, volta: 0.2, desc: 'Quem bate em você de perto leva de volta um quinto do golpe.' },
    peles: { nome: 'Manto de peles', def: 0.3, vigor: 15, vida: 30, desc: 'Couro grosso e osso nos ombros. Os bichos demoram a sentir seu cheiro.' },
    casca: { nome: 'Couraça de casca', def: 0.34, vigor: 25, vida: 20, mare: true, desc: 'Casca de caranguejo costurada. A maré não deixa você lento.' },
    ferro: { nome: 'Cota de ferro', def: 0.42, vigor: 5, vida: 35, firme: true, desc: 'Argolas de ferro velho. Pesada, mas o ataque forte não para.' },
    caco: { nome: 'Armadura de cacos', def: 0.4, vigor: 10, vida: 40, fogo: 0.5, desc: 'Barro queimado em escamas. O fogo queima metade.' },
    placas: { nome: 'Placas da máquina', def: 0.52, vigor: 20, vida: 55, volta: 0.12, desc: 'Metal liso dos antigos. Devolve parte do golpe de quem bate de perto.' },
  };

  // ---------- receitas ----------
  C.RECEITAS = [
    { id: 'porrete', tipo: 'arma', custo: { galho: 3 } },
    { id: 'faca', tipo: 'arma', custo: { pedra: 2, fibra: 1 } },
    { id: 'lanca', tipo: 'arma', custo: { galho: 3, pedra: 1, fibra: 2 } },
    { id: 'machado', tipo: 'arma', custo: { galho: 2, pedra: 3, fibra: 2 } },
    { id: 'arco', tipo: 'arma', custo: { galho: 4, fibra: 5 }, oficio: 2 },
    { id: 'flecha', tipo: 'item', nome: '4 flechas', qtd: 4, custo: { galho: 1, pedra: 1 } },
    { id: 'osso_clava', tipo: 'arma', custo: { osso: 6, couro: 1, fibra: 3 }, oficio: 2 },
    { id: 'adaga', tipo: 'arma', custo: { ferro: 2, presa: 1, couro: 1 }, oficio: 3 },
    { id: 'espada', tipo: 'arma', custo: { ferro: 5, couro: 2, galho: 1 }, oficio: 4 },
    { id: 'machado_ferro', tipo: 'arma', custo: { ferro: 6, galho: 3, couro: 2 }, oficio: 5 },
    { id: 'folhas', tipo: 'roupa', custo: { folha: 8, fibra: 4 } },
    { id: 'couro', tipo: 'roupa', custo: { couro: 6, fibra: 5, presa: 1 }, oficio: 2 },
    { id: 'pele', tipo: 'roupa', custo: { pele: 10, fibra: 6, presa: 3 }, oficio: 3 },
    { id: 'osso', tipo: 'roupa', custo: { osso: 16, couro: 4, fibra: 8 }, oficio: 4 },
    { id: 'prata', tipo: 'roupa', custo: { prata: 6, couro: 5, ferro: 4 }, oficio: 6 },
    { id: 'adaga_presa', tipo: 'arma', custo: { presa: 6, pele: 3, osso: 2 }, oficio: 3 },
    { id: 'lanca_prata', tipo: 'arma', custo: { prata: 4, galho: 3, couro: 2 }, oficio: 5 },
    { id: 'machado_osso', tipo: 'arma', custo: { osso: 6, presa: 3, fibra: 3 }, oficio: 2 },
    { id: 'espada_osso', tipo: 'arma', custo: { osso: 8, couro: 1, fibra: 2 }, oficio: 2 },
    { id: 'maca_ferro', tipo: 'arma', custo: { ferro: 5, osso: 2, couro: 1 }, oficio: 4 },
    { id: 'arpao', tipo: 'arma', custo: { presa: 5, casca: 2, galho: 3, fibra: 3 }, oficio: 4 },
    { id: 'arco_osso', tipo: 'arma', custo: { osso: 5, couro: 2, fibra: 4 }, oficio: 4 },
    { id: 'espada_prata', tipo: 'arma', custo: { prata: 6, ferro: 3, couro: 2 }, oficio: 6 },
    { id: 'machado_prata', tipo: 'arma', custo: { prata: 7, ferro: 5, couro: 3, placa: 1 }, oficio: 7 },
    { id: 'peles', tipo: 'roupa', custo: { couro: 8, osso: 4, fibra: 4 }, oficio: 3 },
    { id: 'casca', tipo: 'roupa', custo: { casca: 8, couro: 3, fibra: 6 }, oficio: 4 },
    { id: 'ferro', tipo: 'roupa', custo: { ferro: 10, couro: 4 }, oficio: 5 },
    { id: 'caco', tipo: 'roupa', custo: { caco: 12, couro: 4, fibra: 6 }, oficio: 5 },
    { id: 'placas', tipo: 'roupa', custo: { placa: 8, prata: 3, couro: 4 }, oficio: 7 },
    { id: 'orelhas', tipo: 'amuleto', custo: { orelha: 10, fibra: 4 } },
    { id: 'presas', tipo: 'amuleto', custo: { presa: 8, fibra: 4 } },
    { id: 'escama', tipo: 'amuleto', custo: { prata: 3, pele: 4 } },
    { id: 'apito', tipo: 'amuleto', custo: { osso: 10, trapo: 3 } },
    { id: 'garra', tipo: 'amuleto', custo: { osso: 6, presa: 4, fibra: 2 }, oficio: 2 },
    { id: 'concha', tipo: 'amuleto', custo: { casca: 5, fibra: 3 }, oficio: 3 },
    { id: 'lua', tipo: 'amuleto', custo: { prata: 5, pele: 2 }, oficio: 4 },
    { id: 'engrenagem', tipo: 'amuleto', custo: { placa: 3, ferro: 3 }, oficio: 6 },
    { id: 'tocha', tipo: 'item', nome: 'Tocha', qtd: 1, custo: { galho: 2, fibra: 2, trapo: 1 }, desc: 'Cinco minutos de luz (tecla V). Lobos e cobras hesitam; mortos e goblins veem de longe.' },
    { id: 'vara', tipo: 'item', nome: 'Vara de pescar', qtd: 1, custo: { galho: 3, fibra: 3 }, desc: 'Para o remanso do rio, na clareira. Puxe quando a linha afundar.' },
    { id: 'curativo', tipo: 'item', nome: 'Curativo', qtd: 1, custo: { erva: 2, trapo: 1 }, vai: 'curativo', desc: 'Cura mais e tira veneno.' },
    { id: 'isca', tipo: 'item', nome: 'Fio mais afiado', vai: 'afiar', custo: { pedra: 3, osso: 2 }, desc: 'A arma na mão ganha +4% de dano (até 5 vezes).' },
  ];
  // ---------- amuletos: dois de cada vez ----------
  C.AMULETOS = {
    orelhas: { nome: 'Colar de orelhas', desc: '+20% de dano em goblins, e nenhum deles rouba você.' },
    presas: { nome: 'Colar de presas', desc: '+10% de chance de golpe crítico.' },
    escama: { nome: 'Escama no peito', desc: 'Cobras causam 25% menos, e o veneno dura menos.' },
    apito: { nome: 'Apito de osso', desc: 'Acertar golpes enche a Chama 50% mais rápido.' },
    garra: { nome: 'Garra de osso', desc: '+6% de golpe crítico. Feita de osso e presa.' },
    concha: { nome: 'Concha do mangue', desc: '+5% de defesa. Casca de caranguejo amarrada no peito.' },
    engrenagem: { nome: 'Engrenagem dos antigos', desc: 'Magias voltam 20% mais rápido.' },
    lua: { nome: 'Pedra da lua', desc: '+12 de fôlego. Prata que só brilha de noite.' },
    brasa: { nome: 'Brasa do primeiro fogo', desc: 'Fora de luta, devolve 1 de vida a cada 2 segundos. Só se acha.', achado: true },
    pena: { nome: 'Pena do xamã', desc: 'Pula mais alto e o avanço no ar vai mais longe. Só se acha.', achado: true },
    olho: { nome: 'Olho de pedra', desc: 'Chão oco e baús brilham quando você chega perto. Só se acha.', achado: true },
    raiz: { nome: 'Nó de raiz', desc: 'A fome cai 40% mais devagar. Só se acha.', achado: true },
  };
  Object.assign(C.MAT, { casca: 'Casca de caranguejo', caco: 'Caco queimado', placa: 'Placa da máquina' });
  C.MAT.curativo = 'Curativo';
  C.COMER.curativo = { vida: 55, fome: 0, cura: true };
  C.MAT.peixe = 'Peixe'; C.COMER.peixe = { fome: 26, vida: 10 }; C.MAT.vara = 'Vara de pescar';

  // ---------- perícias: crescem com o uso ----------
  C.PERICIAS = {
    punho: ['Punhos', 'dano com as mãos'], porrete: ['Porretes e clavas', 'dano com porrete e clava'], lamina: ['Lâminas curtas', 'dano com faca e adaga'], espada: ['Espadas', 'dano com espada'],
    machado: ['Machados', 'dano com machado'], lanca: ['Lanças', 'dano com lança'], arco: ['Arcos', 'dano com arco'], magia: ['Chama', 'força das magias'],
    corpo: ['Corpo', 'vida máxima, cresce ao apanhar'], folego: ['Fôlego', 'vigor máximo, cresce ao esquivar'], pernas: ['Pernas', 'velocidade e pulo'], coleta: ['Coleta', 'chance de achar em dobro'], oficio: ['Ofício', 'libera receitas melhores'],
  };
  C.xpNivel = (n) => Math.round(10 + n * n * 9); // experiência para sair do nível n
  C.BONUS = 0.055;

  // ---------- espécies e títulos ----------
  C.ESPECIES = {
    mutante: { nome: 'Mutantes', um: 'queimado', cor: '#70e0d0' }, barro: { nome: 'Gente de barro', um: 'boneco', cor: '#d08a5a' }, mare: { nome: 'Gente da maré', um: 'caranguejo', cor: '#7fc0b0' }, pedra: { nome: 'Gente de pedra', um: 'golem', cor: '#d0a070' }, lobo: { nome: 'Lobos', um: 'lobo', cor: '#9fb4d0' }, cobra: { nome: 'Cobras', um: 'cobra', cor: '#b8c060' }, zumbi: { nome: 'Zumbis', um: 'zumbi', cor: '#b8a0c8' }, goblin: { nome: 'Goblins', um: 'goblin', cor: '#d8a060' },
  };
  C.TITULOS = {
    mutante: [[25, 'Apaga-brasa', '+12% de dano nos mutantes'], [100, 'Sobrevivente', '+30% de dano neles'], [250, 'Imune', 'a casca deles não segura mais os seus golpes']],
    barro: [[25, 'Quebra-potes', '+12% de dano na gente de barro'], [100, 'Ceramista', '+30% de dano neles'], [250, 'Irmão de Barro', 'a casca deles não segura mais os seus golpes']],
    mare: [[25, 'Catador', '+12% de dano na gente da maré'], [100, 'Pescador', '+30% de dano neles, e a maré alta não te deixa lento'], [250, 'Filho da Maré', 'a casca deles não segura mais os seus golpes']],
    pedra: [[25, 'Quebra-pedra', '+12% de dano na gente de pedra'], [100, 'Mineiro', 'Pele de Pedra: os golpes deles tiram 20% menos de você'], [250, 'Coração de Ferro', 'a casca deles não segura mais os seus golpes']],
    lobo: [[25, 'Perseguidor de Lobos', '+12% de dano em lobos'], [100, 'Caçador de Lobos', 'Faro do Lobo: você corre 12% mais, e a esquiva gasta metade do vigor'], [250, 'Flagelo da Matilha', 'lobos fogem feridos e o bote deles não derruba você']],
    cobra: [[25, 'Pisador de Cobras', '+12% de dano em cobras'], [100, 'Caçador de Cobras', 'Sangue Frio: veneno não pega em você, e seus golpes envenenam'], [250, 'Língua de Serpente', 'seu veneno vale o dobro']],
    zumbi: [[25, 'Coveiro', '+12% de dano em zumbis'], [100, 'Caçador de Mortos', 'Barro Vivo: cada morte devolve 6 de vida'], [250, 'Fim do Descanso', 'mortos explodem em brasa quando caem']],
    goblin: [[25, 'Cortador de Orelhas', '+12% de dano em goblins'], [100, 'Caçador de Goblins', 'Olho Esperto: materiais em dobro dos inimigos e +15% de chance de golpe crítico'], [250, 'Terror dos Goblins', 'goblins recuam quando você chega perto']],
  };

  // ---------- magias ----------
  C.MAGIAS = {
    brasa: { nome: 'Brasa do Barro', custo: 24, espera: 0.5, cor: '#ff9a40', desc: 'Um pedaço do fogo que assou você. Explode no que tocar.' },
    vento: { nome: 'Passo do Vento', custo: 30, espera: 8, cor: '#9fd8ff', desc: 'Por 6 segundos, corra e esquive sem gastar vigor.' },
    espinhos: { nome: 'Espinhos da Mata', custo: 34, espera: 2, cor: '#a8d060', desc: 'Três espinhos que atravessam a fila toda.' },
    folego: { nome: 'Fôlego da Terra', custo: 48, espera: 16, cor: '#ffe39a', desc: 'A terra devolve um terço da sua vida.' },
    pulso: { nome: 'Pulso', custo: 40, espera: 10, cor: '#70e0d0', desc: 'Magia e máquina juntas: uma onda de energia que fere e derruba tudo em volta.' },
    cacos: { nome: 'Cacos', custo: 30, espera: 6, cor: '#e09060', desc: 'Joga um leque de cacos quentes para a frente.' },
    mare: { nome: 'Maré', custo: 34, espera: 16, cor: '#7fd0c0', desc: 'A água lava: cura 30, tira o veneno e empurra quem estiver perto.' },
    ferro: { nome: 'Pele de Ferro', custo: 36, espera: 14, cor: '#d8a070', desc: 'Por 6 segundos, os golpes tiram metade e não derrubam você.' },
    tremor: { nome: 'Tremor', custo: 38, espera: 4, cor: '#d8b070', desc: 'Soca o chão: duas ondas de pedra.' },
  };

  // ---------- caderno do caçador: [o que é, o que faz, como cair em cima] ----------
  C.BICHOS = {
    fundido: ['Barro, bicho e ferro que a máquina juntou.', 'Rasteja rápido e salta mordendo. A placa das costas segura golpe fraco.', 'Golpe forte ou machado: a placa racha.'],
    queimado: ['Era gente. A máquina queimou o resto.', 'Bate duas vezes e o toque queima por um tempo.', 'Não troque golpes: bata e saia.'],
    sentinela: ['Uma máquina dos antigos que ainda cumpre ordens.', 'Atira de longe, duas vezes, e recua.', 'Feche a distância: de perto ela é lenta.'],
    mutacao: ['O que ficou tempo demais perto do coração da máquina.', 'Salta, chama os fundidos e solta pulsos de energia.', 'Depois do pulso ele fica aberto.'],
    boneco: ['Um homem que o Oleiro começou e largou.', 'Lento, bate com o braço comprido e levanta depois de cair.', 'Termine com golpe forte, senão ele se junta de novo.'],
    pote: ['Uma ânfora velha que aprendeu a andar.', 'Salta mordendo com a boca quebrada.', 'Um golpe bem dado e ela vira caco.'],
    guardiao: ['Guardava a oficina. Ainda guarda.', 'Escudo na frente e estocada longa de lança.', 'Gaste o escudo com golpe pesado ou pegue por trás.'],
    molde: ['A primeira tentativa. Grande demais, quente demais.', 'Salta, chama os rejeitados e solta fogo do peito.', 'Depois do fogo ele esfria: é a hora de bater.'],
    caranguejo: ['Do tamanho de um cachorro, e com mais raiva.', 'Anda de lado, rápido, e belisca duas vezes. A casca segura golpe fraco.', 'Golpe forte ou machado: a casca racha.'],
    afogado: ['Saiu para pescar e a maré não deixou voltar.', 'Joga o arpão de longe e recua.', 'Feche a distância: de perto ele só tem as mãos.'],
    guaiamum: ['O avô de todos os caranguejos do mangue.', 'Pinça pesada, duas vezes seguidas, e não recua.', 'Espere a segunda pinçada e bata nas costas.'],
    caboclo: ['O dono do rio. Pede fumo, e cobra quem esquece.', 'Puxa a maré, chama os caranguejos e salta sobre você.', 'Na maré baixa ele fica lento: aproveite.'],
    rastejante: ['Uma pedra que anda e morde.', 'Rola para cima de você. A casca segura golpe fraco.', 'Porrete, machado ou golpe forte: a casca não aguenta.'],
    minerador: ['Cavou fundo demais e ficou.', 'Bate com a picareta duas vezes. Às vezes levanta de novo.', 'Termine com golpe forte, senão ele volta.'],
    golem: ['Uma pilha de pedra que lembra de um homem.', 'Lento, mas a pancada corre pelo chão.', 'Pule a onda e bata nas costas, no descanso.'],
    golem_ferro: ['O minério pegou nele por dentro.', 'Bate duas vezes seguidas e quase não cambaleia.', 'Gaste a guarda com golpes pesados antes de chegar perto.'],
    capataz: ['Ainda manda na mina, mesmo sem ninguém vivo.', 'Salta, corre de ombro e derruba o teto. Chama os rastejantes.', 'Quando bate na parede, fica tonto: é a hora.'],
    lobo: ['Cinza, magro, nunca só de verdade.', 'Salta para fora do golpe e volta. Ferido, uiva.', 'Espere o bote e role por dentro dele. Cansa depois de errar.'],
    lobo_negro: ['O que fica atrás do bando, olhando.', 'Morde e some. Procura as suas costas.', 'Encoste numa parede: sem costas, ele perde o jeito.'],
    lobo_rubro: ['Maior que você deitado. Cheira a ferro.', 'Dois botes seguidos. Não para quando apanha.', 'Golpe carregado quebra a postura; depois do segundo bote ele respira.'],
    cobra: ['Da cor da folha podre.', 'Espera quieta até você chegar perto.', 'Golpe para baixo e quique. Ela não sabe olhar para cima.'],
    cobra_cuspe: ['Cospe antes de morder.', 'Mira onde você vai estar.', 'Rebata o cuspe com um golpe: volta nela.'],
    cobra_coral: ['Pequena, bonita e a pior de todas.', 'O veneno dura o triplo.', 'Uma pancada basta. Leve erva ou a Escama no peito.'],
    cobra_prata: ['Escama dura como pedra.', 'De frente, quase nada entra.', 'Porrete, machado, magia ou prata atravessam a casca. Ou pelas costas.'],
    zumbi: ['Alguém que já teve nome.', 'Agarra: você fica lento. Às vezes levanta de novo.', 'Termine com golpe forte, e ele não levanta.'],
    zumbi_mulher: ['Corre. É isso que assusta.', 'O grito dela chama e enfurece os outros.', 'Derrube-a primeiro, antes do segundo grito.'],
    zumbi_machado: ['Guarda o machado que o matou.', 'Lento, mas um golpe vale três.', 'Entre depois que a lâmina desce. Nunca troque pancada.'],
    zumbi_lanca: ['Ainda caça, sem saber o quê.', 'Estocada de longe, às vezes fingida.', 'Entre na ponta: colado, a lança dela não serve.'],
    zumbi_inchado: ['Não chegue perto quando cair.', 'O chão treme quando bate. Solta gás ao morrer.', 'Mate de longe, ou role para fora assim que ele cair.'],
    goblin: ['Conta orelhas para dormir.', 'Finge o golpe e rouba a sua mochila.', 'Persiga o ladrão: ele devolve tudo quando cai.'],
    goblin_pedra: ['Atira o que achar.', 'Recua quando você avança.', 'Golpeie a pedra no ar e ela volta.'],
    goblin_arco: ['Capuz de trapo, mira boa.', 'Duas flechas seguidas. Foge saltando.', 'Corra em zigue-zague; ele mira onde você ia estar.'],
    goblin_xama: ['Reza numa língua que machuca.', 'Cura os outros. O feitiço faz curva.', 'Sempre o primeiro a cair.'],
    goblin_guerreiro: ['Roubou o elmo de alguém melhor.', 'O escudo apara tudo que vem de frente.', 'Golpe carregado quebra a guarda. Ou passe para as costas.'],
    goblin_porrete: ['Três goblins num só.', 'A pancada corre pelo chão.', 'Pule a onda e bata no descanso.'],
    alfa: ['O dono da Serra. Carrega as lanças de quem tentou.', 'Some e atravessa a arena. A terceira mordida atrasa.', 'Pule quando os olhos acenderem.'],
    rainha: ['Pálida porque nunca precisou sair ao sol.', 'Mergulha e nasce embaixo de você.', 'Não pare de andar enquanto o chão tremer.'],
    carcereiro: ['Trancou a cidade inteira e ficou com a chave.', 'O ritmo da espada nunca é o mesmo.', 'Não role no susto: espere a lâmina começar.'],
    chefe: ['Gurgo come primeiro.', 'Corre de ombro. Derruba o teto.', 'Faça-o bater na parede e aproveite.'],
  };

  // ---------- inimigos ----------
  // vel px/s, alcance do golpe, prep: aviso, golpe: duração, recua: descanso, firme: golpes até cambalear
  // reflexo: chance de reagir ao seu golpe; flanco: vontade de ir às suas costas; finta: golpe falso; bruto: não recua
  C.TIPOS = {
    // os primeiros mutantes: o que a energia da máquina do Forno fez com barro, bicho e ferro
    fundido: { nome: 'Fundido', esp: 'mutante', spr: 'fundido', hp: 52, dano: 15, vel: 98, visao: 250, alcance: 58, prep: 0.32, golpe: 0.24, recua: 0.5, firme: 4, reflexo: 0.45, casca: true, salta: 230, w: 30, h: 24, cai: { ferro: 0.6, pedra: 0.4 }, passo: 7 },
    queimado: { nome: 'Queimado', esp: 'mutante', spr: 'queimado', hp: 70, dano: 18, vel: 64, visao: 270, alcance: 52, prep: 0.42, golpe: 0.24, recua: 0.45, firme: 5, levanta: 0.25, veneno: 6, seguidos: 2, avanco: 120, w: 22, h: 58, cai: { trapo: 0.5, osso: 0.4, ferro: 0.3 }, passo: 9, tinta: 'rgba(255,120,40,0.18)' },
    sentinela: { nome: 'Sentinela antiga', esp: 'mutante', spr: 'sentinela', hp: 170, dano: 20, vel: 54, visao: 380, alcance: 300, prep: 0.6, golpe: 0.2, recua: 0.6, firme: 10, reflexo: 0.5, rajada: true, atira: 'flechaI', distancia: 190, w: 26, h: 62, cai: { ferro: 2, prata: 0.6 }, passo: 10 },
    mutacao: { nome: 'O Coração Mutado', esp: 'mutante', spr: 'mutacao', hp: 1080, dano: 25, vel: 66, visao: 520, alcance: 70, prep: 0.54, golpe: 0.28, recua: 0.6, firme: 13, w: 52, h: 100, chefe: true, seguidos: 2, poder: 'salto', chama: 'mutante', chamaL: ['fundido', 'queimado', 'fundido'], cai: { ferro: 8, prata: 5 }, passo: 10, magia: 'pulso' },
    // a gente de barro das Ruínas do Oleiro: os que não deram certo
    boneco: { nome: 'Boneco rejeitado', esp: 'barro', spr: 'boneco', hp: 66, dano: 17, vel: 58, visao: 260, alcance: 54, prep: 0.46, golpe: 0.24, recua: 0.45, firme: 4, levanta: 0.35, avanco: 110, w: 22, h: 58, cai: { pedra: 0.6, fibra: 0.4, osso: 0.2 }, passo: 9 },
    pote: { nome: 'Pote que anda', esp: 'barro', spr: 'pote', hp: 30, dano: 12, vel: 96, visao: 230, alcance: 58, prep: 0.3, golpe: 0.24, recua: 0.5, firme: 2, reflexo: 0.4, salta: 240, w: 22, h: 26, cai: { pedra: 0.5, prata: 0.08 }, passo: 6 },
    guardiao: { nome: 'Guardião de louça', esp: 'barro', spr: 'guardiao', hp: 140, dano: 21, vel: 62, visao: 290, alcance: 78, prep: 0.42, golpe: 0.24, recua: 0.4, firme: 9, reflexo: 0.7, escudo: true, seguidos: 2, avanco: 140, w: 24, h: 60, cai: { ferro: 1, pedra: 1, prata: 0.3 }, passo: 9 },
    molde: { nome: 'O Primeiro Molde', esp: 'barro', spr: 'molde', hp: 1040, dano: 25, vel: 64, visao: 520, alcance: 66, prep: 0.56, golpe: 0.28, recua: 0.6, firme: 12, w: 50, h: 98, chefe: true, seguidos: 2, poder: 'salto', chama: 'barro', chamaL: ['boneco', 'pote', 'boneco'], cai: { pedra: 6, prata: 4, ferro: 4 }, passo: 10, magia: 'cacos' },
    // a gente da maré do Mangue
    caranguejo: { nome: 'Caranguejo do mangue', esp: 'mare', spr: 'caranguejo', hp: 46, dano: 13, vel: 104, visao: 230, alcance: 52, prep: 0.3, golpe: 0.22, recua: 0.45, firme: 3, reflexo: 0.45, casca: true, seguidos: 2, w: 30, h: 22, cai: { carne: 0.7, presa: 0.25 }, passo: 6 },
    afogado: { nome: 'Pescador afogado', esp: 'mare', spr: 'afogado', hp: 58, dano: 15, vel: 60, visao: 340, alcance: 260, prep: 0.6, golpe: 0.2, recua: 0.7, firme: 3, reflexo: 0.3, atira: 'flechaI', distancia: 170, levanta: 0.2, w: 20, h: 56, cai: { trapo: 0.6, fibra: 0.6, osso: 0.3, flecha: 0.8 }, passo: 9 },
    guaiamum: { nome: 'Guaiamum velho', esp: 'mare', spr: 'caranguejo', hp: 200, dano: 28, vel: 72, visao: 240, alcance: 64, prep: 0.5, golpe: 0.26, recua: 0.5, firme: 11, casca: true, bruto: true, seguidos: 2, avanco: 80, w: 46, h: 34, esc: 1.6, cai: { carne: 2, presa: 1, couro: 0.5 }, passo: 8, tinta: 'rgba(200,60,40,0.3)' },
    caboclo: { nome: "O Caboclo d'Água", esp: 'mare', spr: 'caboclo', hp: 900, dano: 22, vel: 70, visao: 520, alcance: 66, prep: 0.55, golpe: 0.28, recua: 0.6, firme: 12, w: 48, h: 96, chefe: true, seguidos: 2, poder: 'salto', chama: 'mare', chamaL: ['caranguejo', 'afogado', 'caranguejo'], cai: { carne: 6, presa: 4, prata: 3 }, passo: 10, magia: 'mare' },
    // a gente de pedra das Minas de Ferro
    rastejante: { nome: 'Rastejante de pedra', esp: 'pedra', spr: 'rastejante', hp: 38, dano: 11, vel: 92, visao: 240, alcance: 62, prep: 0.32, golpe: 0.26, recua: 0.5, firme: 3, reflexo: 0.4, casca: true, w: 30, h: 22, salta: 230, cai: { pedra: 0.8, ferro: 0.2 }, passo: 7 },
    minerador: { nome: 'Minerador morto', esp: 'pedra', spr: 'minerador', hp: 72, dano: 19, vel: 52, visao: 250, alcance: 48, prep: 0.44, golpe: 0.24, recua: 0.45, firme: 5, levanta: 0.25, seguidos: 2, avanco: 130, w: 22, h: 58, cai: { ferro: 0.45, trapo: 0.4, tocha: 0.12 }, passo: 8 },
    golem: { nome: 'Homem de pedra', esp: 'pedra', spr: 'golem', hp: 175, dano: 28, vel: 40, visao: 230, alcance: 54, prep: 0.62, golpe: 0.3, recua: 0.6, firme: 10, casca: true, bruto: true, onda: true, avanco: 60, w: 40, h: 64, cai: { pedra: 2, ferro: 0.8, prata: 0.15 }, passo: 10 },
    golem_ferro: { nome: 'Homem de ferro', esp: 'pedra', spr: 'golem', hp: 220, dano: 27, vel: 46, visao: 260, alcance: 58, prep: 0.56, golpe: 0.3, recua: 0.55, firme: 13, casca: true, bruto: true, onda: true, seguidos: 2, avanco: 90, w: 44, h: 70, esc: 1.12, cai: { ferro: 2, prata: 0.5, pedra: 1 }, passo: 10, tinta: 'rgba(170,96,40,0.3)' },
    capataz: { nome: 'O Capataz de Ferro', esp: 'pedra', spr: 'capataz', hp: 980, dano: 24, vel: 66, visao: 520, alcance: 64, prep: 0.56, golpe: 0.28, recua: 0.6, firme: 12, w: 46, h: 86, chefe: true, seguidos: 2, poder: 'salto', chama: 'pedra', chamaL: ['rastejante', 'minerador', 'rastejante'], cai: { ferro: 8, prata: 3, pedra: 6 }, passo: 10, magia: 'ferro' },
    // lobos
    lobo: { nome: 'Lobo', esp: 'lobo', spr: 'lobo', hp: 40, dano: 14, vel: 126, visao: 280, alcance: 88, prep: 0.34, golpe: 0.34, recua: 0.5, firme: 2.4, reflexo: 0.55, flanco: 0.6, finta: 0.22, uiva: true, w: 40, h: 30, salta: 270, cai: { couro: 0.45, carne: 0.5, osso: 0.3, presa: 0.12 }, passo: 9 },
    lobo_negro: { nome: 'Lobo negro', esp: 'lobo', spr: 'lobo_negro', hp: 30, dano: 12, vel: 172, visao: 320, alcance: 96, prep: 0.26, golpe: 0.32, recua: 0.55, firme: 1.8, reflexo: 0.8, flanco: 1, finta: 0.35, sorrateiro: true, batecorre: true, w: 38, h: 30, salta: 310, cai: { couro: 0.4, carne: 0.3, presa: 0.35 }, passo: 8 },
    lobo_rubro: { nome: 'Lobo vermelho', esp: 'lobo', spr: 'lobo_rubro', hp: 160, dano: 25, vel: 132, visao: 320, alcance: 104, prep: 0.42, golpe: 0.36, recua: 0.5, firme: 6, reflexo: 0.3, flanco: 0.2, seguidos: 2, uiva: true, bruto: true, w: 58, h: 48, salta: 300, cai: { couro: 2, carne: 2, presa: 1, osso: 0.6 }, passo: 11 },
    // cobras
    cobra: { nome: 'Cobra', esp: 'cobra', spr: 'cobra', hp: 36, dano: 9, vel: 54, visao: 180, alcance: 66, prep: 0.36, golpe: 0.26, recua: 0.6, firme: 1.6, reflexo: 0.5, escondida: 0.4, w: 30, h: 26, salta: 200, veneno: 4, cai: { pele: 0.5, presa: 0.4, carne: 0.3 }, passo: 8 },
    cobra_cuspe: { nome: 'Cobra cuspideira', esp: 'cobra', spr: 'cobra', hp: 36, dano: 10, vel: 46, visao: 280, alcance: 200, prep: 0.5, golpe: 0.2, recua: 0.9, firme: 1.4, reflexo: 0.3, rajada: true, atira: 'veneno', distancia: 130, veneno: 5, w: 30, h: 26, cai: { pele: 0.4, presa: 0.6 }, passo: 8, tinta: 'rgba(160,220,60,0.2)' },
    cobra_coral: { nome: 'Cobra coral', esp: 'cobra', spr: 'cobra_coral', hp: 20, dano: 6, vel: 96, visao: 150, alcance: 70, prep: 0.22, golpe: 0.22, recua: 0.5, firme: 1, reflexo: 0.6, escondida: 0.12, w: 24, h: 20, salta: 230, veneno: 9, cai: { pele: 0.3, presa: 0.8 }, passo: 6 },
    cobra_prata: { nome: 'Cobra de prata', esp: 'cobra', spr: 'cobra_prata', hp: 92, dano: 19, vel: 48, visao: 240, alcance: 84, prep: 0.46, golpe: 0.3, recua: 0.6, firme: 6, reflexo: 0.2, casca: true, seguidos: 2, bruto: true, w: 42, h: 44, salta: 220, veneno: 3, cai: { prata: 1, pele: 1, presa: 0.5 }, passo: 9 },
    // zumbis
    zumbi: { nome: 'Morto', esp: 'zumbi', spr: 'zumbi', hp: 66, dano: 17, vel: 42, visao: 240, alcance: 38, prep: 0.42, golpe: 0.24, recua: 0.45, firme: 5, agarra: true, levanta: 0.35, seguidos: 2, w: 20, h: 58, cai: { trapo: 0.6, osso: 0.5, ferro: 0.18 }, passo: 8 },
    zumbi_mulher: { nome: 'A que grita', esp: 'zumbi', spr: 'zumbi_mulher', hp: 48, dano: 13, vel: 112, visao: 280, alcance: 46, prep: 0.28, golpe: 0.22, recua: 0.35, firme: 2.6, reflexo: 0.25, flanco: 0.3, seguidos: 3, grito: true, levanta: 0.2, salta2: true, avanco: 170, w: 20, h: 54, cai: { trapo: 0.8, osso: 0.4 }, passo: 9 },
    zumbi_machado: { nome: 'Morto do machado', esp: 'zumbi', spr: 'zumbi_machado', hp: 92, dano: 27, vel: 48, visao: 260, alcance: 50, prep: 0.52, golpe: 0.26, recua: 0.5, firme: 7, bruto: true, levanta: 0.25, avanco: 150, w: 24, h: 62, cai: { pedra: 1, osso: 0.6, ferro: 0.35, trapo: 0.4 }, passo: 9 },
    zumbi_lanca: { nome: 'Caçadora morta', esp: 'zumbi', spr: 'zumbi_lanca', hp: 62, dano: 20, vel: 70, visao: 290, alcance: 82, prep: 0.4, golpe: 0.24, recua: 0.45, firme: 4, reflexo: 0.35, finta: 0.3, levanta: 0.2, avanco: 120, w: 20, h: 58, cai: { galho: 0.8, pedra: 0.6, trapo: 0.5, ferro: 0.2 }, passo: 9 },
    zumbi_inchado: { nome: 'Inchado', esp: 'zumbi', spr: 'zumbi_inchado', hp: 130, dano: 30, vel: 30, visao: 220, alcance: 44, prep: 0.6, golpe: 0.28, recua: 0.6, firme: 9, bruto: true, gas: true, onda: true, w: 34, h: 66, cai: { pedra: 1, trapo: 1, osso: 1, ferro: 0.4 }, passo: 9 },
    // goblins
    goblin: { nome: 'Goblin da faca', esp: 'goblin', spr: 'goblin', hp: 42, dano: 12, vel: 96, visao: 270, alcance: 36, prep: 0.24, golpe: 0.18, recua: 0.35, firme: 2, reflexo: 0.6, flanco: 0.5, finta: 0.35, seguidos: 2, foge: 0.25, rouba: true, w: 20, h: 42, cai: { orelha: 0.7, ferro: 0.35, trapo: 0.3 }, passo: 7 },
    goblin_pedra: { nome: 'Goblin da funda', esp: 'goblin', spr: 'goblin', hp: 32, dano: 11, vel: 78, visao: 320, alcance: 240, prep: 0.5, golpe: 0.16, recua: 0.7, firme: 1.4, reflexo: 0.4, atira: 'pedra', distancia: 160, w: 20, h: 42, cai: { orelha: 0.6, pedra: 0.8, ferro: 0.25 }, passo: 7, tinta: 'rgba(120,60,30,0.25)' },
    goblin_arco: { nome: 'Goblin arqueiro', esp: 'goblin', spr: 'goblin_arco', hp: 38, dano: 14, vel: 88, visao: 380, alcance: 300, prep: 0.55, golpe: 0.2, recua: 0.6, firme: 1.6, reflexo: 0.5, rajada: true, atira: 'flechaI', distancia: 200, w: 20, h: 46, cai: { flecha: 2, orelha: 0.6, fibra: 0.6 }, passo: 7 },
    goblin_xama: { nome: 'Xamã goblin', esp: 'goblin', spr: 'goblin_xama', hp: 46, dano: 16, vel: 62, visao: 340, alcance: 250, prep: 0.6, golpe: 0.24, recua: 0.8, firme: 2, reflexo: 0.3, cura: true, atira: 'feitico', distancia: 180, w: 22, h: 48, cai: { orelha: 1, erva: 1, osso: 0.6, presa: 0.4 }, passo: 7 },
    goblin_porrete: { nome: 'Bruto do porrete', esp: 'goblin', spr: 'goblin_porrete', hp: 150, dano: 30, vel: 58, visao: 260, alcance: 52, prep: 0.56, golpe: 0.28, recua: 0.55, firme: 9, bruto: true, onda: true, avanco: 60, w: 38, h: 66, cai: { orelha: 1, galho: 2, couro: 1, ferro: 0.5 }, passo: 10 },
    goblin_guerreiro: { nome: 'Goblin guerreiro', esp: 'goblin', spr: 'goblin_guerreiro', hp: 72, dano: 18, vel: 78, visao: 280, alcance: 44, prep: 0.32, golpe: 0.2, recua: 0.35, firme: 4, reflexo: 0.75, escudo: true, seguidos: 2, avanco: 160, w: 24, h: 48, cai: { ferro: 1, orelha: 0.8, couro: 0.3 }, passo: 8 },
    // os líderes de cada caminho
    alfa: { nome: 'O Alfa Cravado', esp: 'lobo', spr: 'alfa', hp: 900, dano: 24, vel: 150, visao: 520, alcance: 110, prep: 0.42, golpe: 0.4, recua: 0.6, firme: 7, w: 62, h: 50, salta: 340, chefe: true, seguidos: 3, poder: 'uivo', chama: 'lobo', chamaL: ['lobo', 'lobo_negro', 'lobo'], cai: { couro: 4, presa: 3, carne: 3 }, passo: 11, magia: 'vento' },
    rainha: { nome: 'A Rainha Pálida', esp: 'cobra', spr: 'rainha', hp: 840, dano: 17, vel: 60, visao: 520, alcance: 92, prep: 0.5, golpe: 0.3, recua: 0.7, firme: 8, w: 50, h: 66, salta: 250, chefe: true, seguidos: 2, veneno: 8, poder: 'cuspe', chama: 'cobra', chamaL: ['cobra', 'cobra_coral', 'cobra'], cai: { pele: 4, presa: 5, ferro: 2 }, passo: 10, magia: 'espinhos' },
    carcereiro: { nome: 'O Carcereiro', esp: 'zumbi', spr: 'carcereiro', hp: 920, dano: 23, vel: 46, visao: 520, alcance: 52, prep: 0.62, golpe: 0.26, recua: 0.7, firme: 8, w: 26, h: 70, chefe: true, seguidos: 3, poder: 'cova', chama: 'zumbi', chamaL: ['zumbi', 'zumbi_mulher', 'zumbi_lanca'], cai: { ferro: 6, osso: 4, trapo: 3 }, passo: 9, magia: 'folego' },
    chefe: { nome: 'Gurgo, dono do Fortim', esp: 'goblin', spr: 'chefe', hp: 860, dano: 20, vel: 72, visao: 520, alcance: 58, prep: 0.56, golpe: 0.28, recua: 0.6, firme: 11, w: 34, h: 70, chefe: true, seguidos: 2, poder: 'salto', chama: 'goblin', chamaL: ['goblin', 'goblin_guerreiro', 'goblin_arco'], cai: { ferro: 7, orelha: 3, couro: 2 }, passo: 9, magia: 'tremor' },
  };

  // ---------- regiões ----------
  C.REGIOES = {
    forno: { frase: 'Quente demais para ser só barro.', nome: 'O Forno', fundo: 'f_forno', p: 'forno', nevoa: '150,82,62', luz: [118, 86, 76], amb: 'mina', mus: 'forno', ar: ['brasinha', 'cinza', 'brasinha'], terra: [34, 20, 16], semArvores: true, fundo0: 0.42 },
    ruinas: { frase: 'Aqui ele aprendeu a fazer você. Mas estas paredes são mais velhas que ele.', nome: 'Ruínas do Oleiro', fundo: 'f_ruinas', p: 'ruinas', nevoa: '170,134,108', luz: [124, 106, 94], amb: 'cinzas', mus: 'ruinas', ar: ['cinza', 'brasinha', 'cinza'], terra: [40, 26, 18], semArvores: true },
    mangue: { frase: 'A água sobe duas vezes por dia. Os mortos, uma vez só.', nome: 'Mangue das Marés', fundo: 'f_mangue', p: 'mangue', nevoa: '104,132,124', luz: [104, 122, 116], amb: 'rio', mus: 'mangue', ar: ['vagalume', 'nevoa', 'esporo'], terra: [26, 30, 24] },
    minas: { frase: 'Ninguém subiu de volta.', nome: 'Minas de Ferro', fundo: 'f_minas', p: 'minas', nevoa: '92,84,96', luz: [96, 90, 104], amb: 'mina', mus: 'minas', ar: ['cinza', 'cinza', 'brasinha'], terra: [24, 20, 22], semArvores: true, fundo0: 0.3 },
    floresta: { frase: 'Onde o barro acordou.', nome: 'Floresta Antiga', fundo: 'f_floresta', p: 'floresta', nevoa: '96,168,156', luz: [150, 172, 166], amb: 'brisa', ar: ['vagalume', 'vagalume', 'folha', 'esporo'], terra: [30, 22, 16] },
    lobos: { frase: 'O vento aqui tem dentes.', nome: 'Serra dos Uivos', fundo: 'f_lobos', p: 'lobos', nevoa: '120,146,184', luz: [112, 124, 152], amb: 'noite', mus: 'serra', ar: ['neve', 'neve', 'nevoa'], terra: [22, 24, 30] },
    cobras: { frase: 'A água parada também respira.', nome: 'Alagado das Presas', fundo: 'f_cobras', p: 'cobras', nevoa: '150,166,86', luz: [146, 146, 104], amb: 'rio', mus: 'alagado', ar: ['esporo', 'vagalume', 'nevoa'], terra: [30, 27, 14] },
    zumbis: { frase: 'Os mortos não ficaram deitados.', nome: 'Chão dos Enterrados', fundo: 'f_zumbis', p: 'zumbis', nevoa: '160,146,176', luz: [136, 124, 144], amb: 'cripta', mus: 'enterrados', ar: ['cinza', 'nevoa', 'cinza'], terra: [28, 23, 28] },
    goblins: { frase: 'A fumaça vem de um fortim.', nome: 'Barrancos do Fortim', fundo: 'f_goblins', p: 'goblins', nevoa: '200,142,100', luz: [178, 154, 132], amb: 'cinzas', mus: 'fortim', ar: ['brasinha', 'cinza', 'brasinha'], terra: [36, 22, 14] },
    vale: { frase: 'O rio que corre manso.', nome: 'Vale do Rio Manso', fundo: 'f_vale', p: 'vale', nevoa: '150,166,140', luz: [160, 160, 138], amb: 'rio', ar: ['vagalume', 'folha', 'esporo', 'vagalume'], terra: [32, 25, 17] },
  };

  // ---------- história ----------
  C.NASCE = [
    'Antes de haver nome para as coisas, havia a floresta.',
    'E alguém, que não quis ficar sozinho com ela, desceu as mãos até o barro.',
    'Moldou um peito. Dois olhos. Um medo.',
    'Soprou. E foi embora sem dizer por quê.',
  ];
  // a abertura em vídeo: [entra, sai, fala], em segundos do vídeo (arte-ia/cenas/abertura2/montar-livre.sh)
  C.NASCE_V = [
    [1.5, 7.2, 'Antes de haver nome para as coisas, havia a floresta.'],
    [9.4, 13.6, 'E alguém, que não quis ficar sozinho com ela,'],
    [14.6, 19.5, 'desceu as mãos até o barro.'],
    [21.8, 26.8, 'Moldou um peito. Dois olhos.'],
    [30.3, 34.5, 'Um medo.'],
    [36.3, 41.8, 'Soprou. E foi embora sem dizer por quê.'],
    [43.8, 50.5, 'Você é o primeiro. E precisa continuar vivo.'],
  ];
  C.ACORDA = ['Frio. É a primeira coisa que você sabe.', 'A segunda: precisa continuar vivo.'];
  C.MORTES = {
    lobo: 'Os lobos não deixaram nem o barro.', cobra: 'O veneno endureceu o barro por dentro.', zumbi: 'Agora você também está embaixo da terra.', goblin: 'Alguém usa sua orelha num colar.',
    fome: 'O corpo de barro secou de fome.', espinhos: 'A floresta cravou você nela.', raio: 'O céu também caça.', queda: 'O barro quebrou na queda.',
  };
  C.DICAS = {
    combo2: ['Golpe, Golpe e K: um final de combo diferente para cada arma. K no ar: mergulho.', 'Golpe, Golpe e Forte: um final de combo diferente para cada arma. Forte no ar: mergulho.'],
    botoes: ['', 'Os botões não estão bons? Em Opções, Controles na tela, arraste cada um para onde o polegar quer.'],
    andar: ['A e D andam. Espaço pula: segure para ir mais alto.', 'Arraste o lado esquerdo da tela para andar. A bota pula.'],
    colher: ['E colhe o que brilha: galhos, pedras, folhas, fibras.', 'Passe por cima do que brilha para colher.'],
    criar: ['Já dá para fazer um porrete: abra a mochila com I.', 'Já dá para fazer um porrete: toque na mochila, no alto.'],
    golpe: ['J ou clique golpeia. Três seguidos fazem o combo. Shift esquiva.', 'Segure o botão grande para o combo. A espiral rola por dentro do ataque.'],
    baixo: ['No ar, S com golpe acerta para baixo e quica.', 'No ar, arraste o botão de golpe para baixo: quica no alvo.'],
    forte: ['Segure K para o golpe carregado. Cada arma solta de um jeito: veja na mochila.', 'Segure o machado em brasa para o golpe carregado. Cada arma solta de um jeito: veja na mochila.'],
    comer: ['Q come a melhor coisa da mochila. A fome não espera.', 'A coxa de carne come a melhor coisa da mochila. A fome não espera.'],
    magia: ['R solta a Brasa do Barro. Acertar golpes enche a Chama.', 'O botão de fogo solta a Brasa. Acertar golpes enche a Chama.'],
    fogo: ['Descansar no fogo cura e guarda o caminho. Mas os bichos voltam.', 'Descansar no fogo cura. Mas os bichos voltam.'],
    caminhos: ['Quatro caminhos. Cada um tem seu dono, e você pode voltar.', 'Quatro caminhos. Cada um tem seu dono, e você pode voltar.'],
  };
  // as mesmas dicas para quem joga no controle
  C.DICAS_PAD = {
    combo2: 'X, X e RT: um final de combo diferente para cada arma. RT no ar: mergulho.', andar: 'O analógico esquerdo anda. A pula: segure para ir mais alto.', colher: 'Y colhe o que brilha: galhos, pedras, folhas, fibras.',
    criar: 'Já dá para fazer um porrete: aperte Menu e vá até Criar com RB.', golpe: 'X golpeia. Três seguidos fazem o combo. B esquiva.', baixo: 'No ar, analógico para baixo com X: acerta para baixo e quica.',
    forte: 'Segure RT para o golpe carregado. Cada arma solta de um jeito: veja na mochila.', comer: 'LT come a melhor coisa da mochila. A fome não espera.', magia: 'RB solta a Brasa do Barro. Acertar golpes enche a Chama.',
  };
  // os donos dos caminhos batem mais forte e cambaleiam menos que os bichos comuns
  for (const k in C.TIPOS) { const t = C.TIPOS[k]; if (t.chefe && !t.duro) { t.duro = 1; t.dano = Math.round(t.dano * 1.25); t.firme = Math.round(t.firme * 1.3); } }
  // cada área dá o material da sua roupa
  for (const k in C.TIPOS) { const t = C.TIPOS[k], m = { mare: 'casca', barro: 'caco', mutante: 'placa' }[t.esp]; if (m && t.cai && !t.cai[m]) t.cai[m] = t.chefe ? 4 : t.esp === 'mutante' ? 0.4 : 0.6; }
})();
