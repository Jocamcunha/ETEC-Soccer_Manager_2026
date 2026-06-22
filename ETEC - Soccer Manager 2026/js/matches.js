'use strict';

const Matches = (() => {

  // ─── TEMPLATES DE EVENTOS ─────────────────────────────────────────────────

  const GOAL_EVENTS = [
    (sc, as) => `${sc} recebe passe de ${as} e finaliza no canto!`,
    (sc, as) => `${sc} aproveita cruzamento de ${as} e cabeceia para o fundo da rede!`,
    (sc, as) => `Jogada rápida de ${as}! ${sc} domina e chuta com categoria!`,
    (sc, as) => `${as} lança ${sc} em profundidade e ele não perdoa!`,
    (sc, as) => `Golaço de ${sc} após tabela com ${as}!`,
    (sc)     => `${sc} em boa finalização individual!`,
    (sc)     => `${sc} chuta de longe e surpreende o goleiro!`,
    (sc)     => `Pênalti convertido por ${sc}!`,
    (sc, as) => `Contra-ataque veloz! ${as} acha ${sc} na cara do gol e ele não perdoa!`,
    (sc, as) => `Cruzamento perfeito de ${as}, ${sc} aparece no segundo pau!`,
    (sc)     => `${sc} explora o espaço nas costas da defesa e conclui!`,
    (sc, as) => `Bola recuperada imediatamente, ${as} aciona ${sc} que não perdoa!`,
  ];

  const SAVE_EVENTS = [
    (gk) => `Defesa espetacular do goleiro ${gk}!`,
    (gk) => `${gk} voa no canto e evita o gol!`,
    (gk) => `Grande intervenção de ${gk}!`,
    (gk) => `${gk} sai bem do gol e corta o cruzamento!`,
    (gk) => `${gk} inicia a jogada com saída precisa pelo chão!`,
  ];

  const FOUL_EVENTS = [
    (p) => `Falta dura de ${p}.`,
    (p) => `Jogada brusca de ${p} interrompe o ataque.`,
    (p) => `${p} derruba o adversário no meio-campo.`,
    (p) => `${p} comete falta tática para travar o contra-ataque.`,
    (p) => `Pressão intensa leva ${p} a cometer falta.`,
  ];

  const PRESS_EVENTS = [
    (p) => `Pressão intensa de ${p} força o adversário a errar o passe!`,
    (p) => `${p} recupera a bola com marcação agressiva!`,
    (p) => `Equipe executa pressão imediata após perda, ${p} rouba a bola!`,
  ];

  const OFFSIDE_EVENTS = [
    (p) => `${p} cai na armadilha do impedimento!`,
    (p) => `Boa leitura defensiva: ${p} é pego em posição irregular.`,
  ];

  const CHANCE_EVENTS = [
    (p) => `${p} tenta de longa distância, mas a bola passa por cima!`,
    (p) => `Cruzamento na área, mas ${p} não consegue concluir!`,
    (p) => `${p} em boa posição desperdiça a chance!`,
    (p) => `Chute forte de ${p} obriga o goleiro a se defender!`,
  ];

  // ─── ENGINE PRINCIPAL ─────────────────────────────────────────────────────

  function simulateMatch(state, homeClubId, awayClubId, isCup = false) {
    const home = Teams.getClubById(state, homeClubId);
    const away = Teams.getClubById(state, awayClubId);
    if (!home || !away) return null;

    // Garante que os dois clubes têm todos os campos táticos
    Tactics.ensureTactics(home);
    Tactics.ensureTactics(away);

    const homePlayers = Teams.getClubTitulares(state, homeClubId);
    const awayPlayers = Teams.getClubTitulares(state, awayClubId);

    // Perfis táticos completos
    const homeProfile = Tactics.calcTacticProfile(home);
    const awayProfile = Tactics.calcTacticProfile(away);

    // Chances de criação e comportamento defensivo
    const homeChances  = Tactics.calcChanceCreationModifiers(home, homePlayers);
    const awayChances  = Tactics.calcChanceCreationModifiers(away, awayPlayers);
    const homeDefBehav = Tactics.calcDefensiveBehavior(home);
    const awayDefBehav = Tactics.calcDefensiveBehavior(away);

    // Ratings base
    let homeAtk = Tactics.calcAttackRating(home, homePlayers);
    let homeDef = Tactics.calcDefenseRating(home, homePlayers);
    let awayAtk = Tactics.calcAttackRating(away, awayPlayers);
    let awayDef = Tactics.calcDefenseRating(away, awayPlayers);

    // Vantagem em casa
    homeAtk += 4; homeDef += 3;

    // Moral e energia
    const homeAvgMoral  = avg(homePlayers.map(p => p.moral));
    const awayAvgMoral  = avg(awayPlayers.map(p => p.moral));
    const homeAvgEnergy = avg(homePlayers.map(p => p.energia));
    const awayAvgEnergy = avg(awayPlayers.map(p => p.energia));

    homeAtk += (homeAvgMoral  - 70) * 0.05;
    awayAtk += (awayAvgMoral  - 70) * 0.05;
    homeAtk += (homeAvgEnergy - 70) * 0.04;
    awayAtk += (awayAvgEnergy - 70) * 0.04;

    // Dificuldade
    const diff = state.difficulty || 'Normal';
    const isUser = (homeClubId === state.userClubId || awayClubId === state.userClubId);
    if (isUser) {
      const mods = { 'Fácil': 8, 'Normal': 0, 'Difícil': -6, 'Lendário': -12 };
      const mod = mods[diff] || 0;
      if (homeClubId === state.userClubId) { homeAtk += mod; homeDef += mod; }
      else                                 { awayAtk += mod; awayDef += mod; }
    }

    // ── Lambda de gols esperados (Poisson) ───────────────────────────────
    // Base lambda modificado por chance creation e defensive behavior
    let lambdaHome = Math.max(0.3,
      (homeAtk - awayDef) * 0.06 + 1.2
    );
    let lambdaAway = Math.max(0.3,
      (awayAtk - homeDef) * 0.06 + 0.9
    );

    // Modificadores de volume de chute
    lambdaHome *= homeChances.shotVolume;
    lambdaAway *= awayChances.shotVolume;

    // Qualidade das chances reduz ou aumenta a conversão
    lambdaHome *= (0.85 + homeChances.chanceQuality * 0.15);
    lambdaAway *= (0.85 + awayChances.chanceQuality * 0.15);

    // Exposição a contra-ataque: se um time tem linha alta, o outro se beneficia
    if (homeProfile.defensiveDepth > 0.4) lambdaAway  *= (1 + awayChances.counterProb * 0.3);
    if (awayProfile.defensiveDepth > 0.4) lambdaHome  *= (1 + homeChances.counterProb * 0.3);

    // Bloco compacto dificulta a vida do ataque adversário
    lambdaHome *= (1 - awayDefBehav.compactness);
    lambdaAway *= (1 - homeDefBehav.compactness);

    // Armadilha de impedimento cancela algumas finalizações
    lambdaHome -= (awayDefBehav.offsideTrapSuccessRate * 0.2);
    lambdaAway -= (homeDefBehav.offsideTrapSuccessRate * 0.2);

    lambdaHome = Math.max(0.15, lambdaHome);
    lambdaAway = Math.max(0.15, lambdaAway);

    const homeGoals = poisson(lambdaHome);
    const awayGoals = poisson(lambdaAway);

    // ── Posse de bola ─────────────────────────────────────────────────────
    const homePossFactor = Tactics.calcPossessionFactor(home, homePlayers);
    const awayPossFactor = Tactics.calcPossessionFactor(away, awayPlayers);
    const totalPoss = Math.max(1, homePossFactor + awayPossFactor);
    const homeRawPoss = Math.round((homePossFactor / totalPoss) * 100);
    const homePoss = Math.min(75, Math.max(25, homeRawPoss));

    // ── Estatísticas de partida ────────────────────────────────────────────
    const stats = generateStats(
      homeGoals, awayGoals,
      homeAtk, awayAtk,
      homePoss,
      homeChances, awayChances,
      homeDefBehav, awayDefBehav
    );

    // ── Eventos da partida ─────────────────────────────────────────────────
    const events = generateEvents(
      state, home, away, homePlayers, awayPlayers,
      homeGoals, awayGoals,
      homeAtk, awayAtk,
      homeProfile, awayProfile,
      homeChances, awayChances,
      homeDefBehav, awayDefBehav,
      stats
    );

    // ── Atualizar estatísticas de clubes ──────────────────────────────────
    Teams.applyResult(home, homeGoals, awayGoals);
    Teams.applyResult(away, awayGoals, homeGoals);

    // ── Modificador de desgaste tático ────────────────────────────────────
    const homeFatigueMod = Tactics.calcFatigueModifier(home);
    const awayFatigueMod = Tactics.calcFatigueModifier(away);

    // ── Notas dos jogadores ───────────────────────────────────────────────
    const homeRatings = generatePlayerRatings(
      homePlayers, events, 'home',
      Tactics.calcPositionRatingModifiers(home),
      homeGoals, awayGoals
    );
    const awayRatings = generatePlayerRatings(
      awayPlayers, events, 'away',
      Tactics.calcPositionRatingModifiers(away),
      awayGoals, homeGoals
    );

    // ── Atualizar stats individuais ───────────────────────────────────────
    events.forEach(ev => {
      if (ev.type === 'goal') {
        const scorer = Teams.getPlayerById(state, ev.scorerId);
        if (scorer) { scorer.gols++; scorer.jogos = (scorer.jogos || 0) + 1; }
        if (ev.assistId) {
          const assist = Teams.getPlayerById(state, ev.assistId);
          if (assist) assist.assistencias++;
        }
      }
      if (ev.type === 'yellow') {
        const p = Teams.getPlayerById(state, ev.playerId);
        if (p) { p.cartoesAmarelos++; if (p.cartoesAmarelos % 3 === 0) p.suspensao = 1; }
      }
      if (ev.type === 'red') {
        const p = Teams.getPlayerById(state, ev.playerId);
        if (p) { p.cartoesVermelhos++; p.suspensao = 2; }
      }
      if (ev.type === 'injury') {
        const p = Teams.getPlayerById(state, ev.playerId);
        if (p) { p.lesao = { rounds: DB.rand(2, 8), desc: ev.desc }; }
      }
    });

    // ── Evolução pós-partida ──────────────────────────────────────────────
    const allMatchPlayers = [...homePlayers, ...awayPlayers];
    allMatchPlayers.forEach(p => {
      const isHome = homePlayers.includes(p);
      const fatigueMod = isHome ? homeFatigueMod : awayFatigueMod;
      const scored    = events.filter(e => e.type === 'goal'   && e.scorerId  === p.id).length;
      const assisted  = events.filter(e => e.type === 'goal'   && e.assistId  === p.id).length;
      const yellow    = events.filter(e => e.type === 'yellow' && e.playerId  === p.id).length;
      const red       = events.filter(e => e.type === 'red'    && e.playerId  === p.id).length;
      Players.evolveAfterMatch(p, true, scored, assisted, yellow > 0, red > 0, fatigueMod);
    });

    // ── Construir resultado ───────────────────────────────────────────────
    const result = {
      homeId: homeClubId, awayId: awayClubId,
      homeGoals, awayGoals,
      homeEsc: home.escudo, awayEsc: away.escudo,
      homeName: home.nome,  awayName: away.nome,
      events, stats,
      homeRatings, awayRatings,
      isCup,
      round:  state.currentRound,
      season: state.season,
      // Resumo tático para relatório
      homeTacticSummary: Tactics.getTacticSummary(home),
      awayTacticSummary: Tactics.getTacticSummary(away),
    };

    if (!state.results) state.results = [];
    state.results.unshift(result);
    if (state.results.length > 500) state.results.pop();

    return result;
  }

  // ─── GERAÇÃO DE EVENTOS ───────────────────────────────────────────────────

  function generateEvents(
    state, home, away, homePlayers, awayPlayers,
    homeGoals, awayGoals,
    homeAtk, awayAtk,
    homeProfile, awayProfile,
    homeChances, awayChances,
    homeDefBehav, awayDefBehav,
    stats
  ) {
    const events = [];

    // ── Gols ──────────────────────────────────────────────────────────────
    const goalMinutes = [];
    for (let i = 0; i < homeGoals; i++) goalMinutes.push({ team: 'home', min: DB.rand(1, 95) });
    for (let i = 0; i < awayGoals; i++) goalMinutes.push({ team: 'away', min: DB.rand(1, 95) });
    goalMinutes.sort((a, b) => a.min - b.min);

    goalMinutes.forEach(g => {
      const isHome = g.team === 'home';
      const scorerPool = isHome ? homePlayers : awayPlayers;
      const assistPool = isHome ? homePlayers : awayPlayers;
      const cMods = isHome ? homeChances : awayChances;
      const profile = isHome ? homeProfile : awayProfile;

      // Tipo de gol baseado nas táticas
      let goalType = 'normal';
      const roll = Math.random();
      if (roll < cMods.counterProb) goalType = 'counter';
      else if (roll < cMods.counterProb + cMods.crossProb) goalType = 'cross';
      else if (roll < cMods.counterProb + cMods.crossProb + cMods.longShotProb) goalType = 'longshot';

      // Seleção de marcador: por tipo de gol
      let scorer, assist;
      if (goalType === 'longshot') {
        scorer = weightedPickPlayer(scorerPool, ['CM','CAM','CDM']);
        assist = null;
      } else if (goalType === 'cross') {
        scorer = weightedPickPlayer(scorerPool, ['ST','CF']);
        assist = weightedPickPlayer(
          assistPool.filter(p => p.id !== scorer?.id),
          ['LB','RB','LW','RW']
        );
      } else if (goalType === 'counter') {
        scorer = weightedPickPlayer(scorerPool, ['ST','LW','RW','CAM']);
        assist = assistPool.find(p => p.id !== scorer?.id && Math.random() > 0.4);
      } else {
        scorer = weightedPickPlayer(scorerPool, ['ST','LW','RW','CAM','CM']);
        assist = assistPool.find(p => p.id !== scorer?.id && Math.random() > 0.3);
      }

      // Movimento bonus: chance de chegada pelo movimento
      const movBonus = profile.movement * 0.12;
      if (!assist && Math.random() < (0.3 + movBonus)) {
        assist = assistPool.find(p => p.id !== scorer?.id);
      }

      let tpl, desc;
      if (goalType === 'counter') {
        tpl = GOAL_EVENTS[8] || GOAL_EVENTS[3];
        desc = assist ? tpl(scorer?.nome || '?', assist.nome) : GOAL_EVENTS[5](scorer?.nome || '?');
      } else if (goalType === 'cross') {
        tpl = GOAL_EVENTS[1];
        desc = assist ? tpl(scorer?.nome || '?', assist.nome) : GOAL_EVENTS[5](scorer?.nome || '?');
      } else if (goalType === 'longshot') {
        desc = GOAL_EVENTS[6](scorer?.nome || '?');
      } else {
        tpl = DB.pick(GOAL_EVENTS.slice(0, 8));
        desc = scorer
          ? (assist ? tpl(scorer.nome, assist.nome) : GOAL_EVENTS[5](scorer.nome))
          : 'Gol marcado!';
      }

      events.push({
        type: 'goal', min: g.min, team: g.team, goalType,
        scorerId:   scorer?.id,   scorerName: scorer?.nome   || '?',
        assistId:   assist?.id    || null,
        assistName: assist?.nome  || null,
        desc,
      });
    });

    // ── Cartões amarelos (influenciados pelas táticas) ────────────────────
    const homeYellowBase = Math.round(DB.rand(1, 4) * (0.7 + homeDefBehav.foulProb));
    const awayYellowBase = Math.round(DB.rand(1, 4) * (0.7 + awayDefBehav.foulProb));

    for (let i = 0; i < homeYellowBase; i++) {
      const p = DB.pick(homePlayers);
      if (p) events.push({
        type: 'yellow', min: DB.rand(5, 90), team: 'home',
        playerId: p.id, playerName: p.nome,
        desc: DB.pick(FOUL_EVENTS)(p.nome),
      });
    }
    for (let i = 0; i < awayYellowBase; i++) {
      const p = DB.pick(awayPlayers);
      if (p) events.push({
        type: 'yellow', min: DB.rand(5, 90), team: 'away',
        playerId: p.id, playerName: p.nome,
        desc: DB.pick(FOUL_EVENTS)(p.nome),
      });
    }

    // ── Cartão vermelho ───────────────────────────────────────────────────
    const homeRedProb = homeDefBehav.foulProb * 0.25;
    const awayRedProb = awayDefBehav.foulProb * 0.25;

    if (Math.random() < homeRedProb) {
      const p = DB.pick(homePlayers);
      if (p) events.push({
        type: 'red', min: DB.rand(20, 90), team: 'home',
        playerId: p.id, playerName: p.nome,
        desc: `Cartão vermelho para ${p.nome}! Time da casa fica com um a menos.`,
      });
    }
    if (Math.random() < awayRedProb) {
      const p = DB.pick(awayPlayers);
      if (p) events.push({
        type: 'red', min: DB.rand(20, 90), team: 'away',
        playerId: p.id, playerName: p.nome,
        desc: `Cartão vermelho para ${p.nome}! Visitante fica com um a menos.`,
      });
    }

    // ── Impedimentos (armadilha) ──────────────────────────────────────────
    if (homeDefBehav.offsideTrapSuccessRate > 0 && Math.random() < homeDefBehav.offsideTrapSuccessRate) {
      const p = weightedPickPlayer(awayPlayers, ['ST','LW','RW']);
      if (p) events.push({
        type: 'offside', min: DB.rand(10, 85), team: 'away',
        playerId: p.id, playerName: p.nome,
        desc: DB.pick(OFFSIDE_EVENTS)(p.nome),
      });
    }
    if (awayDefBehav.offsideTrapSuccessRate > 0 && Math.random() < awayDefBehav.offsideTrapSuccessRate) {
      const p = weightedPickPlayer(homePlayers, ['ST','LW','RW']);
      if (p) events.push({
        type: 'offside', min: DB.rand(10, 85), team: 'home',
        playerId: p.id, playerName: p.nome,
        desc: DB.pick(OFFSIDE_EVENTS)(p.nome),
      });
    }

    // ── Eventos de pressão pós-perda ──────────────────────────────────────
    if (homeProfile.posLossReaction >= 1 && Math.random() < homeDefBehav.pressureLossEffectiveness) {
      const p = weightedPickPlayer(homePlayers, ['CM','CAM','LW','RW','ST']);
      if (p) events.push({
        type: 'press', min: DB.rand(5, 85), team: 'home',
        playerId: p.id, playerName: p.nome,
        desc: DB.pick(PRESS_EVENTS)(p.nome),
      });
    }
    if (awayProfile.posLossReaction >= 1 && Math.random() < awayDefBehav.pressureLossEffectiveness) {
      const p = weightedPickPlayer(awayPlayers, ['CM','CAM','LW','RW','ST']);
      if (p) events.push({
        type: 'press', min: DB.rand(5, 85), team: 'away',
        playerId: p.id, playerName: p.nome,
        desc: DB.pick(PRESS_EVENTS)(p.nome),
      });
    }

    // ── Lesão ─────────────────────────────────────────────────────────────
    // Maior desgaste = maior probabilidade de lesão
    const homeFatigueRisk = (Tactics.calcFatigueModifier(home) - 1) * 0.05 + 0.06;
    const awayFatigueRisk = (Tactics.calcFatigueModifier(away) - 1) * 0.05 + 0.06;

    if (Math.random() < homeFatigueRisk) {
      const p = DB.pick(homePlayers.filter(pl => pl.posicao !== 'GK'));
      if (p) events.push({
        type: 'injury', min: DB.rand(10, 90), team: 'home',
        playerId: p.id, playerName: p.nome,
        desc: `${p.nome} sai de campo com dores. Suspeita de lesão.`,
      });
    }
    if (Math.random() < awayFatigueRisk) {
      const p = DB.pick(awayPlayers.filter(pl => pl.posicao !== 'GK'));
      if (p) events.push({
        type: 'injury', min: DB.rand(10, 90), team: 'away',
        playerId: p.id, playerName: p.nome,
        desc: `${p.nome} sai de campo com dores. Suspeita de lesão.`,
      });
    }

    // ── Substituições ─────────────────────────────────────────────────────
    [home, away].forEach((club, ci) => {
      const pool  = ci === 0 ? homePlayers : awayPlayers;
      const bench = ci === 0
        ? Teams.getClubReservas(state, home.id)
        : Teams.getClubReservas(state, away.id);
      const subCount = Math.min(3, bench.length);
      for (let i = 0; i < subCount; i++) {
        const out = DB.pick(pool.filter(p => p.posicao !== 'GK'));
        const inP = bench[i];
        if (out && inP) {
          events.push({
            type: 'sub', min: DB.rand(46, 89),
            team: ci === 0 ? 'home' : 'away',
            outId: out.id, outName: out.nome,
            inId:  inP.id, inName:  inP.nome,
            desc: `Substituição: entra ${inP.nome}, sai ${out.nome}.`,
          });
        }
      }
    });

    // ── Chances desperdiçadas (para enriquecer o relatório) ───────────────
    const homeMissedChances = Math.max(0, stats.shots[0] - homeGoals - 1);
    const awayMissedChances = Math.max(0, stats.shots[1] - awayGoals - 1);

    for (let i = 0; i < Math.min(2, homeMissedChances); i++) {
      const p = weightedPickPlayer(homePlayers, ['ST','LW','RW','CAM']);
      if (p) events.push({
        type: 'chance', min: DB.rand(1, 95), team: 'home',
        playerId: p.id, playerName: p.nome,
        desc: DB.pick(CHANCE_EVENTS)(p.nome),
      });
    }
    for (let i = 0; i < Math.min(2, awayMissedChances); i++) {
      const p = weightedPickPlayer(awayPlayers, ['ST','LW','RW','CAM']);
      if (p) events.push({
        type: 'chance', min: DB.rand(1, 95), team: 'away',
        playerId: p.id, playerName: p.nome,
        desc: DB.pick(CHANCE_EVENTS)(p.nome),
      });
    }

    events.sort((a, b) => a.min - b.min);
    return events;
  }

  // ─── GERAÇÃO DE ESTATÍSTICAS ──────────────────────────────────────────────

  function generateStats(hg, ag, hAtk, aAtk, homePoss, homeChances, awayChances, homeDefBehav, awayDefBehav) {
    // Chutes: baseados no volume tático
    const homeBaseShots = Math.max(1, hg * 3 + 5);
    const awayBaseShots = Math.max(1, ag * 3 + 4);
    const homeShotsTotal = Math.round(homeBaseShots * homeChances.shotVolume);
    const awayShotsTotal = Math.round(awayBaseShots * awayChances.shotVolume);

    // Chutes no alvo
    const homeShotsOnT = Math.max(hg, Math.round(homeShotsTotal * (0.35 + homeChances.chanceQuality * 0.1)));
    const awayShotsOnT = Math.max(ag, Math.round(awayShotsTotal * (0.35 + awayChances.chanceQuality * 0.1)));

    // Faltas: baseadas no comportamento defensivo
    const homeFouls = Math.round(DB.rand(6, 14) * (0.8 + homeDefBehav.foulProb));
    const awayFouls = Math.round(DB.rand(5, 13) * (0.8 + awayDefBehav.foulProb));

    // Escanteios: mais cruzamentos = mais escanteios
    const homeCorners = Math.round(DB.rand(2, 7) * (0.8 + homeChances.crossProb * 0.5));
    const awayCorners = Math.round(DB.rand(1, 6) * (0.8 + awayChances.crossProb * 0.5));

    return {
      possession: [homePoss, 100 - homePoss],
      shots:      [DB.rand(homeShotsTotal - 2, homeShotsTotal + 3), DB.rand(awayShotsTotal - 2, awayShotsTotal + 3)],
      shotsOnT:   [homeShotsOnT, awayShotsOnT],
      corners:    [homeCorners, awayCorners],
      fouls:      [homeFouls,   awayFouls],
    };
  }

  // ─── NOTAS DOS JOGADORES ──────────────────────────────────────────────────

  /**
   * Gera notas individuais de 1 a 10 para cada jogador com base nos eventos
   * e nos modificadores táticos.
   */
  function generatePlayerRatings(players, events, teamSide, tacticMods, goalsFor, goalsAgainst) {
    const ratings = {};

    players.forEach(p => {
      const group = Players.getPosGroup(p.posicao);
      let note = 6.0; // base

      // Contribuições diretas
      const scored    = events.filter(e => e.type === 'goal'   && e.scorerId  === p.id).length;
      const assisted  = events.filter(e => e.type === 'goal'   && e.assistId  === p.id).length;
      const yellow    = events.filter(e => e.type === 'yellow' && e.playerId  === p.id).length;
      const red       = events.filter(e => e.type === 'red'    && e.playerId  === p.id).length;
      const pressed   = events.filter(e => e.type === 'press'  && e.playerId  === p.id).length;

      note += scored * 1.2;
      note += assisted * 0.8;
      note -= yellow * 0.4;
      note -= red * 1.5;
      note += pressed * 0.3;

      // Resultado geral da partida afeta todos
      if (goalsFor > goalsAgainst)      note += 0.3;
      else if (goalsFor < goalsAgainst) note -= 0.3;

      // Modificadores táticos por grupo posicional
      if (group === 'GK') {
        const gkMod = tacticMods.GK || {};
        note += (gkMod.baseBonus || 0);
        // Goleiro exposto por linha alta: mais variância
        const variance = gkMod.variance || 0;
        note += (Math.random() * 2 - 1) * variance;
        // Goleiro que saiu bem com a bola recebe bônus extra
        if (events.filter(e => e.type === 'press' && e.team === teamSide).length > 0)
          note += 0.2;
      }
      if (group === 'DEF') {
        const defMod = tacticMods.DEF || {};
        note += (defMod.baseBonus || 0) + (defMod.markingBonus || 0);
        note += (Math.random() * 2 - 1) * (defMod.variance || 0);
        // Defesas a menos gols concedidos = nota melhor
        if (goalsAgainst === 0)  note += 0.5;
        if (goalsAgainst >= 3)   note -= 0.4;
      }
      if (group === 'MID') {
        const midMod = tacticMods.MID || {};
        note += (midMod.baseBonus || 0) + (midMod.buildupBonus || 0) + (midMod.passBonus || 0);
      }
      if (group === 'ATT') {
        const attMod = tacticMods.ATT || {};
        note += (attMod.baseBonus || 0) + (attMod.creativBonus || 0)
              + (attMod.widthBonus || 0) + (attMod.directBonus || 0);
      }

      // Clamp e arredondar
      note = Math.max(1.0, Math.min(10.0, note));
      note = Math.round(note * 10) / 10;
      ratings[p.id] = note;
    });

    return ratings;
  }

  // ─── UTILITÁRIOS ──────────────────────────────────────────────────────────

  function poisson(lambda) {
    const L = Math.exp(-lambda);
    let k = 0, p = 1;
    do { k++; p *= Math.random(); } while (p > L);
    return k - 1;
  }

  function avg(arr) {
    return arr.length ? arr.reduce((s, v) => s + v, 0) / arr.length : 70;
  }

  function weightedPickPlayer(pool, preferred) {
    if (!pool || !pool.length) return null;
    const pref = pool.filter(p => preferred.includes(p.posicao));
    if (pref.length && Math.random() > 0.3) return DB.pick(pref);
    return DB.pick(pool);
  }

  function getUserLastResults(state, limit = 5) {
    if (!state.results) return [];
    return state.results
      .filter(r => r.homeId === state.userClubId || r.awayId === state.userClubId)
      .slice(0, limit);
  }

  function formatResultForUser(result, userClubId) {
    const isHome = result.homeId === userClubId;
    const myGoals  = isHome ? result.homeGoals : result.awayGoals;
    const oppGoals = isHome ? result.awayGoals : result.homeGoals;
    const oppName  = isHome ? result.awayName  : result.homeName;
    const oppEsc   = isHome ? result.awayEsc   : result.homeEsc;
    const outcome  = myGoals > oppGoals ? 'win' : myGoals === oppGoals ? 'draw' : 'loss';
    return { score: `${myGoals}–${oppGoals}`, outcome, oppName, oppEsc, round: result.round, isHome };
  }

  return {
    simulateMatch,
    getUserLastResults,
    formatResultForUser,
  };

})();