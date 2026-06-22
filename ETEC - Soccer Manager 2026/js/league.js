'use strict';

const League = (() => {
  function generateFixtures(clubs) {
    const ids = clubs.map(c => c.id);
    const n = ids.length;
    const rounds = [];
    const schedule = [...ids];
    if (n % 2 !== 0) schedule.push(null); // bye
    const total = schedule.length;

    for (let r = 0; r < total - 1; r++) {
      const round = [];
      for (let i = 0; i < total / 2; i++) {
        const h = schedule[i];
        const a = schedule[total - 1 - i];
        if (h !== null && a !== null) round.push({ home: h, away: a });
      }
      rounds.push(round);
      // Rotate
      const last = schedule.splice(total - 1, 1)[0];
      schedule.splice(1, 0, last);
    }

    // Second leg (reverse)
    const secondLeg = rounds.map(r => r.map(m => ({ home: m.away, away: m.home })));
    return [...rounds, ...secondLeg];
  }

  function initLeague(state) {
    const serieA = state.clubs.filter(c => c.serie === 'A');
    const serieB = state.clubs.filter(c => c.serie === 'B');

    state.fixturesA = generateFixtures(serieA);
    state.fixturesB = generateFixtures(serieB);

    // Copa: all clubs, group by top 32 (or all)
    state.copa = initCopa(state.clubs);

    // Reset all club stats
    state.clubs.forEach(c => Teams.resetStats(c));

    state.currentRound = 1;
    state.totalRounds = 38;
  }

  function initCopa(clubs) {
    // Pick 32 clubs (or all if less)
    const pool = [...clubs].sort(() => Math.random() - 0.5).slice(0, Math.min(32, clubs.length));
    // Pair them
    const matches = [];
    for (let i = 0; i < pool.length; i += 2) {
      if (pool[i + 1]) {
        matches.push({ home: pool[i].id, away: pool[i + 1].id, homeGoals: null, awayGoals: null, homeEsc: pool[i].escudo, awayEsc: pool[i + 1].escudo, homeName: pool[i].nome, awayName: pool[i + 1].nome });
      }
    }
    return {
      oitavas: matches.slice(0, 8),
      quartas: [],
      semifinais: [],
      final: [],
      campeao: null,
      currentPhase: 'oitavas',
    };
  }

  function processRound(state) {
    const round = state.currentRound;
    const roundIdx = round - 1;

    // Serie A fixtures for this round
    const fixtA = state.fixturesA[roundIdx] || [];
    fixtA.forEach(m => {
      Matches.simulateMatch(state, m.home, m.away);
    });

    // Serie B fixtures
    const fixtB = state.fixturesB[roundIdx] || [];
    fixtB.forEach(m => {
      Matches.simulateMatch(state, m.home, m.away);
    });

    // Finance
    Finance.processRoundFinances(state);

    // Reduce suspension/injury
    state.players.forEach(p => {
      if (p.suspensao > 0) p.suspensao--;
      if (p.lesao) { p.lesao.rounds--; if (p.lesao.rounds <= 0) p.lesao = null; }
    });

    // Reduce energy for benched players (rest)
    state.clubs.forEach(club => {
      Teams.getClubPlayers(state, club.id).forEach(p => {
        if (!club.titulares.includes(p.id)) Players.restEnergy(p);
      });
      // AI update lineup
      if (club.id !== state.userClubId) Teams.aiManageSquad(state, club);
    });

    state.currentRound++;

    // Generate news
    News.generateRoundNews(state, round, fixtA.concat(fixtB));

    // Check if season is over
    if (state.currentRound > state.totalRounds) {
      endSeason(state);
    }
  }

  function endSeason(state) {
    state.seasonEnded = true;
    const tableA = Teams.getLeagueTable(state, 'A');
    const tableB = Teams.getLeagueTable(state, 'B');

    // Prize money
    tableA.forEach((row, i) => Finance.processSeasonEndFinances(state, row.id, i + 1, 'A'));
    tableB.forEach((row, i) => Finance.processSeasonEndFinances(state, row.id, i + 1, 'B'));

    // Promotion & relegation
    // Serie A bottom 4 → B
    const relegatedA = tableA.slice(16).map(r => r.id);
    // Serie B top 4 → A
    const promotedB  = tableB.slice(0, 4).map(r => r.id);

    relegatedA.forEach(id => {
      const c = Teams.getClubById(state, id); if (c) c.serie = 'B';
    });
    promotedB.forEach(id => {
      const c = Teams.getClubById(state, id); if (c) c.serie = 'A';
    });

    // Champions
    const champA = tableA[0];
    const champB = tableB[0];
    if (champA) {
      const club = Teams.getClubById(state, champA.id);
      if (club) club.historia.push({ season: state.season, title: 'Série A Campeão' });
      state.history = state.history || [];
      state.history.unshift({ season: state.season, comp: 'Série A', champ: champA.nome, escudo: champA.escudo });
    }

    // Age players, update contracts
    state.players.forEach(p => {
      Players.agePlayer(p);
      if (p.contrato <= 0 && p.clubId !== null) {
        // Released
        const club = Teams.getClubById(state, p.clubId);
        if (club) {
          club.titulares = club.titulares.filter(id => id !== p.id);
          club.reservas  = club.reservas.filter(id => id !== p.id);
        }
        p.clubId = null;
      }
    });

    // Generate youth players
    for (let i = 0; i < 30; i++) {
      const youth = DB.generateYouthPlayer(state.nextPlayerId++);
      state.players.push(youth);
    }

    // AI transfers
    Teams.aiTransfer(state);

    // Copa final
    if (state.copa && state.copa.currentPhase !== 'done') {
      simulateCopaPhases(state);
    }

    News.generateSeasonEndNews(state, tableA, tableB);
    state.season++;
    state.seasonEnded = true;
  }

  function advanceSeason(state) {
    initLeague(state);
    state.seasonEnded = false;
    Save.saveGame(state);
  }

  function simulateCopaTieBracket(state, matches) {
    return matches.map(m => {
      if (m.homeGoals !== null) return m; // already played
      const result = Matches.simulateMatch(state, m.home, m.away, true);
      if (!result) return m;
      const winner = result.homeGoals > result.awayGoals ? m.home :
                     result.awayGoals > result.homeGoals ? m.away :
                     (Math.random() > 0.5 ? m.home : m.away); // ET/penalties
      return { ...m, homeGoals: result.homeGoals, awayGoals: result.awayGoals, winner };
    });
  }

  function simulateCopaPhases(state) {
    const copa = state.copa;
    if (!copa) return;

    const phases = ['oitavas','quartas','semifinais','final'];
    phases.forEach(phase => {
      if (!copa[phase] || copa[phase].length === 0) return;
      copa[phase] = simulateCopaTieBracket(state, copa[phase]);
      // Build next phase
      const winners = copa[phase].map(m => m.winner).filter(Boolean);
      const nextPhaseIdx = phases.indexOf(phase) + 1;
      if (nextPhaseIdx < phases.length) {
        const nextPhase = phases[nextPhaseIdx];
        if (!copa[nextPhase] || copa[nextPhase].length === 0) {
          const nextMatches = [];
          for (let i = 0; i < winners.length; i += 2) {
            if (winners[i + 1] !== undefined) {
              const hc = Teams.getClubById(state, winners[i]);
              const ac = Teams.getClubById(state, winners[i + 1]);
              if (hc && ac) nextMatches.push({ home: hc.id, away: ac.id, homeGoals: null, awayGoals: null, homeEsc: hc.escudo, awayEsc: ac.escudo, homeName: hc.nome, awayName: ac.nome, winner: null });
            }
          }
          copa[nextPhase] = nextMatches;
        }
      }
    });

    // Determine champion
    if (copa.final && copa.final[0] && copa.final[0].winner) {
      const champClub = Teams.getClubById(state, copa.final[0].winner);
      copa.campeao = champClub ? champClub.nome : null;
      copa.campeaoEsc = champClub ? champClub.escudo : null;
      copa.currentPhase = 'done';
      if (champClub) {
        champClub.historia.push({ season: state.season, title: 'Copa Nacional Campeão' });
        state.history = state.history || [];
        state.history.unshift({ season: state.season, comp: 'Copa Nacional', champ: champClub.nome, escudo: champClub.escudo });
      }
    }
  }

  function getNextFixture(state) {
    const round = state.currentRound;
    const roundIdx = round - 1;
    const userClub = Teams.getClubById(state, state.userClubId);
    if (!userClub) return null;
    const serie = userClub.serie;
    const fixtures = serie === 'A' ? state.fixturesA : state.fixturesB;
    if (!fixtures || !fixtures[roundIdx]) return null;
    const match = fixtures[roundIdx].find(m => m.home === state.userClubId || m.away === state.userClubId);
    if (!match) return null;
    const isHome = match.home === state.userClubId;
    const oppId  = isHome ? match.away : match.home;
    const opp    = Teams.getClubById(state, oppId);
    return { isHome, opp, round, serie };
  }

  function getTopScorers(state, serie, limit = 10) {
    const clubIds = state.clubs.filter(c => c.serie === serie).map(c => c.id);
    return state.players
      .filter(p => clubIds.includes(p.clubId) && p.gols > 0)
      .sort((a, b) => b.gols - a.gols)
      .slice(0, limit)
      .map(p => ({ ...p, clubNome: Teams.getClubById(state, p.clubId)?.nome || '–', clubEsc: Teams.getClubById(state, p.clubId)?.escudo || '' }));
  }

  function getTopAssists(state, serie, limit = 10) {
    const clubIds = state.clubs.filter(c => c.serie === serie).map(c => c.id);
    return state.players
      .filter(p => clubIds.includes(p.clubId) && p.assistencias > 0)
      .sort((a, b) => b.assistencias - a.assistencias)
      .slice(0, limit)
      .map(p => ({ ...p, clubNome: Teams.getClubById(state, p.clubId)?.nome || '–', clubEsc: Teams.getClubById(state, p.clubId)?.escudo || '' }));
  }

  return {
    generateFixtures,
    initLeague,
    processRound,
    endSeason,
    advanceSeason,
    simulateCopaPhases,
    getNextFixture,
    getTopScorers,
    getTopAssists,
  };
})();
