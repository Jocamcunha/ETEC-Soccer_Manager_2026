'use strict';

const Game = (() => {
  let state = null;

  function init() {
    UI.renderSplash();
  }

  function newGame(coachName, clubId, difficulty) {
    const { clubs, players, nextPlayerId, nextClubId } = DB.buildInitialData();
    state = {
      coachName,
      userClubId: clubId,
      difficulty,
      season: 1,
      currentRound: 1,
      totalRounds: 38,
      seasonEnded: false,
      clubs,
      players,
      nextPlayerId,
      nextClubId,
      results: [],
      transactions: [],
      news: [],
      history: [],
      fixturesA: [],
      fixturesB: [],
      copa: null,
      settings: { soundOn: true, autoSave: true },
    };

    League.initLeague(state);
    News.addNews(state, {
      title: `${coachName} assume o ${getClub().nome}!`,
      body: `Novo treinador promete grandes conquistas para o clube.`,
      type: 'general',
    });

    Save.saveGame(state);
    UI.renderMain();
  }

  function loadGame() {
    const saved = Save.loadGame();
    if (!saved) return false;
    state = saved;
    return true;
  }

  function getState()  { return state; }
  function getClub()   { return Teams.getClubById(state, state.userClubId); }
  function getPlayers(){ return Teams.getClubPlayers(state, state.userClubId); }

  function advanceRound() {
    if (state.seasonEnded) return;
    League.processRound(state);
    Save.saveGame(state);
    UI.refreshDashboard();
  }

  function simulateUserMatch() {
    if (state.seasonEnded) { UI.showToast('Temporada encerrada! Avance para a próxima.', 'warning'); return; }
    const next = League.getNextFixture(state);
    if (!next) { UI.showToast('Nenhuma partida encontrada nessa rodada.', 'info'); return; }

    // Simulate only the user's match for this round visually
    const fixture = next;
    const homeId = fixture.isHome ? state.userClubId : fixture.opp.id;
    const awayId = fixture.isHome ? fixture.opp.id : state.userClubId;

    const result = Matches.simulateMatch(state, homeId, awayId);

    // Process round for AI clubs
    const round = state.currentRound - 1; // already incremented in processRound? No, simulateMatch doesn't increment
    const userClub = getClub();
    const fixtList = userClub.serie === 'A' ? state.fixturesA : state.fixturesB;
    const roundFixtures = fixtList[state.currentRound - 1] || [];
    roundFixtures.forEach(m => {
      if (m.home === state.userClubId || m.away === state.userClubId) return;
      Matches.simulateMatch(state, m.home, m.away);
    });
    const serieOther = userClub.serie === 'A' ? 'B' : 'A';
    const otherFixtures = serieOther === 'A' ? state.fixturesA : state.fixturesB;
    (otherFixtures[state.currentRound - 1] || []).forEach(m => Matches.simulateMatch(state, m.home, m.away));

    Finance.processRoundFinances(state);
    state.clubs.forEach(c => {
      Teams.getClubPlayers(state, c.id).forEach(p => {
        if (!c.titulares.includes(p.id)) Players.restEnergy(p);
      });
      if (c.id !== state.userClubId) Teams.aiManageSquad(state, c);
    });
    state.players.forEach(p => {
      if (p.suspensao > 0) p.suspensao--;
      if (p.lesao) { p.lesao.rounds--; if (p.lesao.rounds <= 0) p.lesao = null; }
    });

    state.currentRound++;
    if (state.currentRound > state.totalRounds) League.endSeason(state);

    Save.saveGame(state);
    return result;
  }

  function updateTactics(tac) {
    const club = getClub();
    if (!club) return;
 
    // Campos originais
    if (tac.formacao    !== undefined) club.formacao    = tac.formacao;
    if (tac.mentalidade !== undefined) club.mentalidade = tac.mentalidade;
    if (tac.estilo      !== undefined) club.estilo      = tac.estilo;
    if (tac.intensidade !== undefined) club.intensidade = tac.intensidade;
 
    // Novos campos — comportamento sem bola e estrutura
    if (tac.semBola           !== undefined) club.semBola           = tac.semBola;
    if (tac.amplitude         !== undefined) club.amplitude         = tac.amplitude;
    if (tac.estiloPasse        !== undefined) club.estiloPasse       = tac.estiloPasse;
    if (tac.focoPasses         !== undefined) club.focoPasses        = tac.focoPasses;
    if (tac.linhaDefensiva    !== undefined) club.linhaDefensiva    = tac.linhaDefensiva;
    if (tac.linhaPressao      !== undefined) club.linhaPressao      = tac.linhaPressao;
    if (tac.tipoUltrapassagem !== undefined) club.tipoUltrapassagem = tac.tipoUltrapassagem;
    if (tac.marcacao          !== undefined) club.marcacao          = tac.marcacao;
    if (tac.armadilhaImpedimento !== undefined) club.armadilhaImpedimento = tac.armadilhaImpedimento;
    if (tac.comportamentoPosPerda !== undefined) club.comportamentoPosPerda = tac.comportamentoPosPerda;
 
    // Sliders adicionais
    if (tac.ritmoEquipe           !== undefined) club.ritmoEquipe           = tac.ritmoEquipe;
    if (tac.liberdadeCriativa      !== undefined) club.liberdadeCriativa     = tac.liberdadeCriativa;
    if (tac.intensidadeDesarmes    !== undefined) club.intensidadeDesarmes   = tac.intensidadeDesarmes;
    if (tac.frequenciaCruzamentos  !== undefined) club.frequenciaCruzamentos = tac.frequenciaCruzamentos;
    if (tac.frequenciaChutesLonga  !== undefined) club.frequenciaChutesLonga = tac.frequenciaChutesLonga;
    if (tac.construcaoDefesa       !== undefined) club.construcaoDefesa      = tac.construcaoDefesa;
    if (tac.goleiroBola            !== undefined) club.goleiroBola           = tac.goleiroBola;
 
    Save.saveGame(state);
  }

  function setLineup(titulares, reservas) {
    const club = getClub();
    if (!club) return;
    club.titulares = titulares;
    club.reservas  = reservas;
    Save.saveGame(state);
  }

  return {
    init,
    newGame,
    loadGame,
    getState,
    getClub,
    getPlayers,
    advanceRound,
    simulateUserMatch,
    updateTactics,
    setLineup,
  };
})();
