'use strict';

const Tactics = (() => {

  // ─── FORMAÇÕES ────────────────────────────────────────────────────────────
  const FORMATIONS = ['4-4-2','4-3-3','4-2-3-1','4-5-1','3-5-2','3-4-3','5-3-2','5-4-1'];

  const FORMATION_POSITIONS = {
    '4-4-2': [
      {x:50,y:8},
      {x:15,y:28},{x:35,y:25},{x:65,y:25},{x:85,y:28},
      {x:15,y:52},{x:35,y:50},{x:65,y:50},{x:85,y:52},
      {x:35,y:75},{x:65,y:75},
    ],
    '4-3-3': [
      {x:50,y:8},
      {x:15,y:28},{x:35,y:25},{x:65,y:25},{x:85,y:28},
      {x:25,y:52},{x:50,y:50},{x:75,y:52},
      {x:15,y:76},{x:50,y:80},{x:85,y:76},
    ],
    '4-2-3-1': [
      {x:50,y:8},
      {x:15,y:28},{x:35,y:25},{x:65,y:25},{x:85,y:28},
      {x:32,y:48},{x:68,y:48},
      {x:15,y:65},{x:50,y:63},{x:85,y:65},
      {x:50,y:82},
    ],
    '4-5-1': [
      {x:50,y:8},
      {x:15,y:26},{x:35,y:24},{x:65,y:24},{x:85,y:26},
      {x:12,y:52},{x:30,y:50},{x:50,y:48},{x:70,y:50},{x:88,y:52},
      {x:50,y:78},
    ],
    '3-5-2': [
      {x:50,y:8},
      {x:28,y:26},{x:50,y:24},{x:72,y:26},
      {x:12,y:50},{x:30,y:50},{x:50,y:48},{x:70,y:50},{x:88,y:50},
      {x:35,y:78},{x:65,y:78},
    ],
    '3-4-3': [
      {x:50,y:8},
      {x:28,y:26},{x:50,y:24},{x:72,y:26},
      {x:15,y:52},{x:38,y:50},{x:62,y:50},{x:85,y:52},
      {x:15,y:78},{x:50,y:82},{x:85,y:78},
    ],
    '5-3-2': [
      {x:50,y:8},
      {x:10,y:28},{x:28,y:25},{x:50,y:24},{x:72,y:25},{x:90,y:28},
      {x:28,y:52},{x:50,y:50},{x:72,y:52},
      {x:35,y:78},{x:65,y:78},
    ],
    '5-4-1': [
      {x:50,y:8},
      {x:10,y:28},{x:28,y:25},{x:50,y:24},{x:72,y:25},{x:90,y:28},
      {x:15,y:54},{x:38,y:52},{x:62,y:52},{x:85,y:54},
      {x:50,y:80},
    ],
  };

  // ─── OPÇÕES TÁTICAS ───────────────────────────────────────────────────────

  const MENTALITIES = [
    'Ultra Defensiva','Defensiva','Equilibrada','Ofensiva','Ultra Ofensiva'
  ];

  const STYLES = [
    'Posse de Bola','Contra-Ataque','Pressão Alta','Jogo pelas Laterais','Ligações Diretas'
  ];

  // Novos sistemas táticos
  const SEM_BOLA = ['Muito Estático','Equilibrado','Movimentação Constante'];
  const AMPLITUDE = ['Muito Estreita','Estreita','Equilibrada','Aberta','Muito Aberta'];
  const ESTILO_PASSE = ['Curtos','Mistos','Diretos','Muito Diretos'];
  const FOCO_PASSES = ['Pelo Centro','Equilibrado','Pelas Laterais'];
  const LINHA_DEFENSIVA = ['Muito Recuada','Recuada','Média','Alta','Muito Alta'];
  const LINHA_PRESSAO = ['Muito Baixa','Baixa','Média','Alta','Muito Alta'];
  const TIPO_ULTRAPASSAGEM = ['Não Ultrapassar','Ultrapassar por Fora','Inverter por Dentro'];
  const MARCACAO = ['Individual','Zona','Híbrida'];
  const ARMADILHA_IMPEDIMENTO = ['Ativada','Desativada'];
  const COMPORTAMENTO_POS_PERDA = ['Recuar Imediatamente','Pressão Pós-Perda','Pressão Agressiva'];

  // ─── DEFAULTS TÁTICOS ─────────────────────────────────────────────────────
  const DEFAULTS = {
    formacao:           '4-3-3',
    mentalidade:        'Equilibrada',
    estilo:             'Posse de Bola',
    intensidade:        60,
    // Novos
    semBola:            'Equilibrado',
    amplitude:          'Equilibrada',
    estiloPasse:        'Mistos',
    focoPasses:         'Equilibrado',
    linhaDefensiva:     'Média',
    linhaPressao:       'Média',
    tipoUltrapassagem:  'Ultrapassar por Fora',
    marcacao:           'Zona',
    armadilhaImpedimento: 'Desativada',
    comportamentoPosPerda: 'Pressão Pós-Perda',
    // Sliders adicionais (0-100)
    ritmoEquipe:        50,
    liberdadeCriativa:  50,
    intensidadeDesarmes: 50,
    frequenciaCruzamentos: 50,
    frequenciaChutesLonga: 30,
    construcaoDefesa:   50,
    goleiroBola:        30,
  };

  // ─── HELPERS DE LOOKUP ────────────────────────────────────────────────────

  /** Retorna o índice normalizado de um valor dentro de um array (-1 a +1) */
  function normalizeOption(arr, value) {
    const idx = arr.indexOf(value);
    if (idx === -1) return 0;
    return (idx / (arr.length - 1)) * 2 - 1; // -1 a +1
  }

  /** Normaliza slider 0-100 para -1 a +1 */
  function normalizeSlider(val, neutral = 50) {
    return (val - neutral) / neutral;
  }

  // ─── CÁLCULO DO PERFIL TÁTICO ─────────────────────────────────────────────
  /**
   * Calcula um perfil tático com múltiplas dimensões para uso na simulação.
   * Cada dimensão é um número contínuo usado diretamente no engine de partida.
   */
  function calcTacticProfile(club) {
    const t = { ...DEFAULTS, ...(club || {}) };

    // Mentalidade: escala -2 a +2
    const mentIdx = MENTALITIES.indexOf(t.mentalidade);
    const mentScale = mentIdx === -1 ? 0 : (mentIdx - 2); // -2 a +2

    // Estilo principal
    const styleEffects = {
      'Posse de Bola':        { poss: +0.15, press: +0.05, longball: -0.15, counter: -0.10 },
      'Contra-Ataque':        { poss: -0.15, press: -0.10, longball: +0.05, counter: +0.25 },
      'Pressão Alta':         { poss: +0.05, press: +0.25, longball: -0.10, counter: -0.05 },
      'Jogo pelas Laterais':  { poss: +0.05, press: 0,     longball: -0.05, counter: 0     },
      'Ligações Diretas':     { poss: -0.10, press: -0.05, longball: +0.25, counter: +0.10 },
    };
    const sty = styleEffects[t.estilo] || { poss: 0, press: 0, longball: 0, counter: 0 };

    // Sem bola
    const semBolaNorm = normalizeOption(SEM_BOLA, t.semBola); // -1=estático, +1=movimentação constante

    // Amplitude: -1=muito estreita, +1=muito aberta
    const ampNorm = normalizeOption(AMPLITUDE, t.amplitude);

    // Estilo de passe: -1=curtos, +1=muito diretos
    const passeNorm = normalizeOption(ESTILO_PASSE, t.estiloPasse);

    // Foco passes: -1=centro, +1=laterais
    const focoPNorm = normalizeOption(FOCO_PASSES, t.focoPasses);

    // Linha defensiva: -1=muito recuada, +1=muito alta
    const linhaDefNorm = normalizeOption(LINHA_DEFENSIVA, t.linhaDefensiva);

    // Linha pressão: -1=muito baixa, +1=muito alta
    const linhaPressNorm = normalizeOption(LINHA_PRESSAO, t.linhaPressao);

    // Ultrapasse laterais
    const ultrapassIdx = TIPO_ULTRAPASSAGEM.indexOf(t.tipoUltrapassagem);
    const ultrapassNorm = (ultrapassIdx - 1) / 1; // -1, 0, +1

    // Comportamento pós-perda: 0=recuar, 1=pressão pós-perda, 2=pressão agressiva
    const posPerda = COMPORTAMENTO_POS_PERDA.indexOf(t.comportamentoPosPerda);
    const posPerdaNorm = posPerda === -1 ? 0 : posPerda; // 0, 1, 2

    // Sliders normalizados
    const ritmoN     = normalizeSlider(t.ritmoEquipe);
    const criatN     = normalizeSlider(t.liberdadeCriativa);
    const desarmeN   = normalizeSlider(t.intensidadeDesarmes);
    const cruzN      = normalizeSlider(t.frequenciaCruzamentos);
    const chuteLongN = normalizeSlider(t.frequenciaChutesLonga, 30);
    const constrN    = normalizeSlider(t.construcaoDefesa);
    const golN       = normalizeSlider(t.goleiroBola, 30);
    const intensN    = normalizeSlider(t.intensidade);

    return {
      // Dimensões de base
      mentScale,         // -2 a +2: quão ofensiva é a mentalidade
      style: sty,        // objeto com efeitos do estilo principal

      // Dimensões derivadas usadas na simulação
      possession:        sty.poss + (passeNorm * -0.08) + (mentScale * 0.04) + (constrN * 0.05),
      pressureLevel:     sty.press + linhaPressNorm * 0.15 + (posPerdaNorm * 0.05) + intensN * 0.08,
      defensiveDepth:    linhaDefNorm,        // +1=linha alta, -1=linha baixa
      width:             ampNorm,             // +1=muito aberta
      passingStyle:      passeNorm,           // +1=muito direto
      passChannel:       focoPNorm,           // +1=pelas laterais
      movement:          semBolaNorm,         // +1=movimentação constante
      crossingFreq:      cruzN + (focoPNorm * 0.3) + (ampNorm * 0.2),
      longShotFreq:      chuteLongN + (passeNorm * 0.2),
      tackleIntensity:   desarmeN,
      counterAttack:     sty.counter + (mentScale * -0.05),
      creativeFreedom:   criatN,
      tempo:             ritmoN,
      buildupDepth:      constrN + golN * 0.4,  // quão fundo constrói
      offside:           t.armadilhaImpedimento === 'Ativada' ? 0.8 : 0,
      marking:           t.marcacao,            // 'Individual'|'Zona'|'Híbrida'
      fullbackOverlap:   ultrapassNorm,          // -1=nunca, +1=inverte
      posLossReaction:   posPerdaNorm,           // 0=recua, 2=pressão agressiva
      intensidade:       intensN,
    };
  }

  // ─── RATINGS DE ATAQUE E DEFESA ───────────────────────────────────────────

  function mentalityAttackBonus(ment) {
    const map = {
      'Ultra Defensiva': -10, 'Defensiva': -5, 'Equilibrada': 0,
      'Ofensiva': 5, 'Ultra Ofensiva': 12,
    };
    return map[ment] || 0;
  }

  function mentalityDefenseBonus(ment) {
    const map = {
      'Ultra Defensiva': 12, 'Defensiva': 6, 'Equilibrada': 0,
      'Ofensiva': -5, 'Ultra Ofensiva': -10,
    };
    return map[ment] || 0;
  }

  function styleBonus(style) {
    const map = {
      'Posse de Bola':        { att: 2,  def: 2  },
      'Contra-Ataque':        { att: 4,  def: 1  },
      'Pressão Alta':         { att: 5,  def: -2 },
      'Jogo pelas Laterais':  { att: 3,  def: 1  },
      'Ligações Diretas':     { att: 6,  def: -3 },
    };
    return map[style] || { att: 0, def: 0 };
  }

  function calcAttackRating(club, players) {
    const ovr   = Players.getSquadOverall(players);
    const profile = calcTacticProfile(club);
    const mentB = mentalityAttackBonus(club.mentalidade || 'Equilibrada');
    const styB  = styleBonus(club.estilo || 'Posse de Bola');
    const intens = (club.intensidade || 60) / 100;

    // Contribuições dos novos sistemas
    const movBonus      = profile.movement * 2;          // movimentação gera mais opções
    const widthBonus    = Math.abs(profile.width) * 1.5; // amplitude gera mais espaço
    const tempoBonus    = profile.tempo * 2;
    const creativBonus  = profile.creativeFreedom * 2;
    const crossBonus    = profile.crossingFreq * 1;
    const longShotBonus = profile.longShotFreq * 0.8;
    const pressBonus    = profile.pressureLevel * 1.5;   // pressão alta gera chances
    const counterBonus  = profile.counterAttack * 2;

    return Math.round(
      ovr + mentB + styB.att +
      (intens * 5) +
      movBonus + widthBonus + tempoBonus + creativBonus +
      crossBonus + longShotBonus + pressBonus + counterBonus
    );
  }

  function calcDefenseRating(club, players) {
    const ovr   = Players.getSquadOverall(players);
    const profile = calcTacticProfile(club);
    const mentB = mentalityDefenseBonus(club.mentalidade || 'Equilibrada');
    const styB  = styleBonus(club.estilo || 'Posse de Bola');

    // Linha defensiva alta é risco/recompensa
    const linhaBonus   = profile.defensiveDepth * -1.5; // +1=alto risco, -1=seguro
    const tackleBonus  = profile.tackleIntensity * 2;
    const pressDefBonus = profile.pressureLevel * 1;
    const offsideBonus = profile.offside * 2;

    // Marcação
    const marcBonus = { 'Individual': 2, 'Zona': 0, 'Híbrida': 1 }[club.marcacao || 'Zona'] || 0;

    // Movimentação constante expõe mais a defesa
    const movPenalty   = profile.movement * -0.5;

    // Comportamento pós-perda
    const posLossBonus = profile.posLossReaction * 0.5;

    return Math.round(
      ovr + mentB + styB.def +
      linhaBonus + tackleBonus + pressDefBonus + offsideBonus +
      marcBonus + movPenalty + posLossBonus
    );
  }

  // ─── CÁLCULO DE POSSE ─────────────────────────────────────────────────────
  /**
   * Retorna a posse de bola base da equipe com base nas táticas.
   * Usado pelo engine de partida para calcular a posse final.
   */
  function calcPossessionFactor(club, players) {
    const ovr = Players.getSquadOverall(players);
    const profile = calcTacticProfile(club);

    // Base: qualidade dos jogadores
    let factor = ovr * 0.4;

    // Estilo
    factor += profile.possession * 20;

    // Estilo de passe: passes curtos aumentam a posse
    factor += profile.passingStyle * -8; // mais direto = menos posse

    // Construção desde a defesa
    factor += profile.buildupDepth * 5;

    // Ritmo: equipes mais lentas seguram mais a bola
    factor += profile.tempo * -3;

    // Linha defensiva baixa: equipe recua mais, menos posse
    factor += profile.defensiveDepth * -3;

    return factor;
  }

  // ─── CÁLCULO DE CHANCES CRIADAS ───────────────────────────────────────────
  /**
   * Retorna modificadores para criação de chances com base nas táticas.
   * Influencia diretamente o número de finalizações e gols esperados.
   */
  function calcChanceCreationModifiers(club, players) {
    const profile = calcTacticProfile(club);

    return {
      // Modificador de volume de finalizações (multiplicador)
      shotVolume: 1.0
        + profile.pressureLevel * 0.15
        + profile.counterAttack * 0.12
        + profile.movement * 0.10
        + profile.crossingFreq * 0.08
        + profile.longShotFreq * 0.08
        + Math.abs(profile.width) * 0.05,

      // Modificador de qualidade das chances (influencia xG por chute)
      chanceQuality: 1.0
        + profile.creativeFreedom * 0.12
        + profile.movement * 0.08
        + profile.passingStyle * -0.05, // passes muito diretos reduzem qualidade

      // Probabilidade de chute de longa distância (0-1)
      longShotProb: Math.max(0.05, Math.min(0.5, 0.15 + profile.longShotFreq * 0.3)),

      // Probabilidade de cruzamento (0-1)
      crossProb: Math.max(0.05, Math.min(0.6, 0.20 + profile.crossingFreq * 0.35 + profile.passChannel * 0.15)),

      // Probabilidade de contra-ataque
      counterProb: Math.max(0, Math.min(0.4, 0.10 + profile.counterAttack * 0.3)),

      // Bônus de gol por movimentação (jogadores chegando em espaços vazios)
      movementBonus: Math.max(0, profile.movement * 0.08),
    };
  }

  // ─── DESGASTE FÍSICO ──────────────────────────────────────────────────────
  /**
   * Retorna o modificador de desgaste por rodada com base nas táticas.
   * Influencia a perda de energia dos jogadores.
   */
  function calcFatigueModifier(club) {
    const profile = calcTacticProfile(club);

    let fatigue = 1.0;

    // Intensidade base
    fatigue += profile.intensidade * 0.3;

    // Pressão alta gasta muita energia
    fatigue += profile.pressureLevel * 0.25;

    // Movimentação constante cansa mais
    fatigue += profile.movement * 0.15;

    // Ritmo alto cansa mais
    fatigue += profile.tempo * 0.10;

    // Desarmes intensos custam energia
    fatigue += profile.tackleIntensity * 0.10;

    // Comportamento agressivo pós-perda
    fatigue += (profile.posLossReaction / 2) * 0.08;

    // Linha alta exige mais corridas
    fatigue += Math.max(0, profile.defensiveDepth) * 0.08;

    return Math.max(0.7, Math.min(1.8, fatigue));
  }

  // ─── MODIFICADORES DE NOTA INDIVIDUAL ────────────────────────────────────
  /**
   * Retorna modificadores de nota para cada grupo posicional.
   * Influencia as notas individuais dos jogadores no relatório de partida.
   */
  function calcPositionRatingModifiers(club) {
    const profile = calcTacticProfile(club);

    return {
      GK: {
        // Goleiro participando da saída de bola aumenta a nota
        baseBonus: profile.buildupDepth * 0.4,
        // Linha alta expõe o goleiro: maior variância
        variance: Math.max(0, profile.defensiveDepth) * 0.5,
      },
      DEF: {
        // Linha defensiva alta: mais risco = maior variância de nota
        baseBonus: profile.tackleIntensity * 0.3,
        variance: Math.abs(profile.defensiveDepth) * 0.4,
        // Marcação individual recompensa defesa individual
        markingBonus: profile.marking === 'Individual' ? 0.3 : 0,
      },
      MID: {
        // Liberdade criativa valoriza meias
        baseBonus: profile.creativeFreedom * 0.5,
        // Construção desde a defesa passa pelos meias
        buildupBonus: profile.buildupDepth * 0.3,
        // Passes curtos aumentam participações dos meias
        passBonus: profile.passingStyle * -0.3, // mais curto = +nota meia
      },
      ATT: {
        // Movimentação constante gera mais oportunidades
        baseBonus: profile.movement * 0.5,
        // Liberdade criativa
        creativBonus: profile.creativeFreedom * 0.4,
        // Largura: pelas laterais favorece pontas
        widthBonus: profile.passChannel * 0.3,
        // Linhas diretas favorecem o atacante de referência
        directBonus: profile.passingStyle * 0.4,
      },
    };
  }

  // ─── MODIFICADORES DE COMPORTAMENTO DEFENSIVO ────────────────────────────
  /**
   * Retorna parâmetros usados pelo engine para simular o comportamento defensivo.
   */
  function calcDefensiveBehavior(club) {
    const profile = calcTacticProfile(club);

    return {
      // Probabilidade de gol sofrido em contra-ataque adversário
      counterExposure: Math.max(0.02, 0.15 + profile.defensiveDepth * 0.10 + profile.intensidade * 0.03),

      // Probabilidade de falta (marcação mais intensa = mais faltas)
      foulProb: Math.max(0.1, Math.min(0.5, 0.25 + profile.tackleIntensity * 0.2 + profile.pressureLevel * 0.05)),

      // Probabilidade de cartão amarelo
      yellowCardProb: Math.max(0.05, Math.min(0.35, 0.15 + profile.tackleIntensity * 0.15)),

      // Probabilidade de armadilha de impedimento funcionar
      offsideTrapSuccessRate: profile.offside * 0.3,

      // Probabilidade de pressão pós-perda ser efetiva
      pressureLossEffectiveness: Math.max(0, Math.min(0.4, profile.posLossReaction * 0.15)),

      // Bloco compacto: linha baixa = mais difícil de passar
      compactness: Math.max(0, (-profile.defensiveDepth) * 0.15),
    };
  }

  // ─── COMPATIBILIDADE DE POSIÇÕES ─────────────────────────────────────────

  function getFormationPositions(formation) {
    return FORMATION_POSITIONS[formation] || FORMATION_POSITIONS['4-3-3'];
  }

  function getPosLabel(formation, index) {
    const posMap = {
      '4-4-2':   ['GK','LE','ZAG','ZAG','LD','ALA E','MC','MC','ALA D','CA','CA'],
      '4-3-3':   ['GK','LE','ZAG','ZAG','LD','VOL','MC','MC','PE','CA','PD'],
      '4-2-3-1': ['GK','LE','ZAG','ZAG','LD','VOL','VOL','MEI','PE','PD','CA'],
      '4-5-1':   ['GK','LE','ZAG','ZAG','LD','PE','VOL','MC','MC','PD','CA'],
      '3-5-2':   ['GK','ZAG','ZAG','ZAG','ALA E','VOL','MC','MC','ALA D','CA','CA'],
      '3-4-3':   ['GK','ZAG','ZAG','ZAG','ALA E','MC','MC','ALA D','PE','CA','PD'],
      '5-3-2':   ['GK','LE','ZAG','ZAG','ZAG','LD','MC','VOL','MC','CA','CA'],
      '5-4-1':   ['GK','LE','ZAG','ZAG','ZAG','LD','ALA E','MC','MC','ALA D','CA'],
    };
    return (posMap[formation] || posMap['4-3-3'])[index] || '?';
  }

  // ─── RESUMO TÁTICO PARA UI ────────────────────────────────────────────────
  /**
   * Gera um resumo textual do estilo de jogo para exibir na tela de táticas.
   */
  function getTacticSummary(club) {
    const t = { ...DEFAULTS, ...(club || {}) };
    const profile = calcTacticProfile(club);
    const lines = [];

    // Mentalidade + estilo geral
    lines.push(`${t.mentalidade} · ${t.estilo}`);

    // Linha defensiva
    lines.push(`Linha ${t.linhaDefensiva.toLowerCase()} · Pressão ${t.linhaPressao.toLowerCase()}`);

    // Jogo sem bola
    lines.push(`Sem bola: ${t.semBola.toLowerCase()}`);

    // Construção
    if (t.goleiroBola > 60) lines.push('Goleiro participa da saída');
    if (t.construcaoDefesa > 65) lines.push('Constrói desde a defesa');

    // Aviso de risco
    if (profile.defensiveDepth > 0.5 && profile.mentScale > 0)
      lines.push('⚠️ Linha alta + ofensiva: risco de contra-ataque');

    if (profile.pressureLevel > 0.6 && profile.intensidade > 0.3)
      lines.push('⚠️ Alta intensidade: desgaste físico elevado');

    return lines;
  }

  // ─── VALIDAÇÃO E INICIALIZAÇÃO DE TÁTICAS ────────────────────────────────
  /**
   * Garante que o clube tem todos os campos táticos com valores válidos.
   * Deve ser chamado ao carregar o jogo para migrar dados antigos.
   */
  function ensureTactics(club) {
    for (const [key, val] of Object.entries(DEFAULTS)) {
      if (club[key] === undefined || club[key] === null) {
        club[key] = val;
      }
    }
    return club;
  }

  // ─── EXPORTS ──────────────────────────────────────────────────────────────
  return {
    // Constantes
    FORMATIONS,
    FORMATION_POSITIONS,
    MENTALITIES,
    STYLES,
    SEM_BOLA,
    AMPLITUDE,
    ESTILO_PASSE,
    FOCO_PASSES,
    LINHA_DEFENSIVA,
    LINHA_PRESSAO,
    TIPO_ULTRAPASSAGEM,
    MARCACAO,
    ARMADILHA_IMPEDIMENTO,
    COMPORTAMENTO_POS_PERDA,
    DEFAULTS,

    // Cálculos táticos
    calcTacticProfile,
    calcAttackRating,
    calcDefenseRating,
    calcPossessionFactor,
    calcChanceCreationModifiers,
    calcFatigueModifier,
    calcPositionRatingModifiers,
    calcDefensiveBehavior,

    // Compat/legacy (mesmos nomes que o código anterior usava)
    mentalityAttackBonus,
    mentalityDefenseBonus,
    styleBonus,
    getFormationPositions,
    getPosLabel,

    // Utilitários
    getTacticSummary,
    ensureTactics,
    normalizeOption,
    normalizeSlider,
  };

})();