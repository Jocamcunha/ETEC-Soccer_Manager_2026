'use strict';

const Teams = (() => {
  function getClubById(state, id) {
    return state.clubs.find(c => c.id === id);
  }

  function getPlayerById(state, id) {
    return state.players.find(p => p.id === id);
  }

  function getClubPlayers(state, clubId) {
    return state.players.filter(p => p.clubId === clubId);
  }

  function getClubTitulares(state, clubId) {
    const club = getClubById(state, clubId);
    if (!club) return [];
    return club.titulares.map(id => getPlayerById(state, id)).filter(Boolean);
  }

  function getClubReservas(state, clubId) {
    const club = getClubById(state, clubId);
    if (!club) return [];
    return club.reservas.map(id => getPlayerById(state, id)).filter(Boolean);
  }

  function getSquadOverall(state, clubId) {
    const tit = getClubTitulares(state, clubId);
    if (!tit.length) {
      const all = getClubPlayers(state, clubId);
      return Players.getSquadOverall(all);
    }
    return Players.getSquadOverall(tit);
  }

  function getTableRow(club) {
    const sg = club.gp - club.gc;
    return {
      id: club.id, nome: club.nome, escudo: club.escudo,
      j: club.jogos, v: club.vitorias, e: club.empates, d: club.derrotas,
      gp: club.gp, gc: club.gc, sg, pts: club.pontos,
    };
  }

  function sortTable(rows) {
    return rows.sort((a, b) => {
      if (b.pts !== a.pts) return b.pts - a.pts;
      if (b.v   !== a.v)   return b.v - a.v;
      if (b.sg  !== a.sg)  return b.sg - a.sg;
      return b.gp - a.gp;
    });
  }

  function getLeagueTable(state, serie) {
    const clubs = state.clubs.filter(c => c.serie === serie);
    const rows = clubs.map(getTableRow);
    return sortTable(rows);
  }

  function resetStats(club) {
    club.vitorias = 0; club.empates = 0; club.derrotas = 0;
    club.gp = 0; club.gc = 0; club.pontos = 0; club.jogos = 0;
  }

  function applyResult(club, gf, gc) {
    club.jogos++;
    club.gp += gf;
    club.gc += gc;
    if (gf > gc)      { club.vitorias++; club.pontos += 3; }
    else if (gf === gc){ club.empates++;  club.pontos += 1; }
    else              { club.derrotas++; }
  }

  function aiManageSquad(state, club) {
    buildLineup(state, club);
  }

  function aiTransfer(state) {
    // Each AI club may buy/sell one player per transfer window
    const budget = 0.15; // spend up to 15% of caixa
    state.clubs.forEach(club => {
      if (club.id === state.userClubId) return;
      const caixa = club.caixa;
      const maxSpend = caixa * budget;

      // Sell worst player sometimes
      const squad = getClubPlayers(state, club.id);
      if (squad.length > 20 && Math.random() < 0.3) {
        const worst = squad.filter(p => p.contrato <= 1)
          .sort((a, b) => a.overall - b.overall)[0];
        if (worst && worst.valorMercado < 5000000) {
          club.caixa += worst.valorMercado * 0.8;
          worst.clubId = null; worst.contrato = 2;
          Finance.addTransaction(state, club.id, worst.valorMercado * 0.8, `Venda: ${worst.nome}`, 'income');
        }
      }

      // Buy a free agent
      const freeAgents = state.players.filter(p => !p.clubId && p.valorMercado <= maxSpend)
        .sort((a, b) => b.overall - a.overall);
      if (freeAgents.length && Math.random() < 0.4) {
        const target = freeAgents[0];
        if (club.caixa >= target.valorMercado) {
          club.caixa -= target.valorMercado;
          target.clubId = club.id;
          target.contrato = DB.rand(2, 4);
          Finance.addTransaction(state, club.id, -target.valorMercado, `Contratação: ${target.nome}`, 'expense');
        }
      }
    });
  }

  function buildLineup(
    state,
    club
  ) {
    const posSet =
      DB.buildPositionSet(
        club.formacao
      );

    const available =
      getClubPlayers(
        state,
        club.id
      )
        .filter(
          p =>
            !p.lesao &&
            p.suspensao === 0
        )
        .sort(
          (a, b) =>
            Players.getEffectiveOverall(
              b
            ) -
            Players.getEffectiveOverall(
              a
            )
        );

    const titled = [];
    const used = new Set();

    for (
      let i = 0;
      i < posSet.length &&
      i < 11;
      i++
    ) {
      const slotPos =
        posSet[i];

      const slotGroup =
        Players.getPosGroup(
          slotPos
        );

      let best =
        available.find(
          p =>
            !used.has(p.id) &&
            p.posicao === slotPos
        );

      if (!best)
        best =
          available.find(
            p =>
              !used.has(p.id) &&
              Players.getPosGroup(
                p.posicao
              ) === slotGroup
          );

      if (!best)
        best =
          available.find(
            p =>
              !used.has(p.id)
          );

      if (best) {
        titled.push(best.id);
        used.add(best.id);

        if (
          !club.funcoesTitulares
        ) {
          club.funcoesTitulares =
            {};
        }

        if (
          !club.funcoesTitulares[
            best.id
          ]
        ) {
          const roleOpts =
            Roles.getRolesForPos(
              slotPos
            );

          club.funcoesTitulares[
            best.id
          ] = {
            slotPos,
            role:
              roleOpts[0] ||
              null,
          };
        } else {
          club.funcoesTitulares[
            best.id
          ].slotPos =
            slotPos;
        }
      }
    }

    club.titulares =
      titled;

    club.reservas =
      available
        .filter(
          p =>
            !used.has(p.id)
        )
        .slice(0, 7)
        .map(
          p => p.id
        );

    return club;
  }

function getPlayerSlotPos(
  club,
  playerId
) {
  const posSet =
    DB.buildPositionSet(
      club.formacao
    );

  const idx =
    (
      club.titulares || []
    ).indexOf(playerId);

  if (
    idx === -1 ||
    idx >= posSet.length
  )
    return null;

  return posSet[idx];
}

function getPlayerRole(
  club,
  playerId
) {
  if (
    !club.funcoesTitulares
  )
    return null;

  return (
    club.funcoesTitulares[
      playerId
    ]?.role || null
  );
}

function setPlayerRole(
  club,
  playerId,
  role
) {
  if (
    !club.funcoesTitulares
  ) {
    club.funcoesTitulares =
      {};
  }

  if (
    !club.funcoesTitulares[
      playerId
    ]
  ) {
    club.funcoesTitulares[
      playerId
    ] = {};
  }

  club.funcoesTitulares[
    playerId
  ].role = role;
}

function getFormRating(
  club
) {
  const forma =
    club.formaRecente ||
    [];

  if (!forma.length)
    return 0;

  const pts =
    forma.reduce(
      (s, r) =>
        s +
        (r === 'W'
          ? 3
          : r === 'D'
          ? 1
          : 0),
      0
    );

  return (
    pts /
    (forma.length * 3)
  );
}

return {
  getClubById,
  getPlayerById,
  getClubPlayers,
  getClubTitulares,
  getClubReservas,
  getSquadOverall,
  getTableRow,
  sortTable,
  getLeagueTable,
  resetStats,
  applyResult,

  aiManageSquad,
  aiTransfer,

  buildLineup,
  getPlayerSlotPos,
  getPlayerRole,
  setPlayerRole,
  getFormRating,
};
})();
