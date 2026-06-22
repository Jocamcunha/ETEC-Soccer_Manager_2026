'use strict';

const Transfers = (() => {
  function getMarketPlayers(state, filters = {}) {
    let players = state.players.filter(p => {
      // On market: free agents OR players from other clubs
      if (p.clubId === state.userClubId) return false;
      return true;
    });

    if (filters.pos && filters.pos !== 'all') {
      players = players.filter(p => p.posicao === filters.pos || Players.getPosGroup(p.posicao) === filters.pos);
    }
    if (filters.minOvr) players = players.filter(p => p.overall >= +filters.minOvr);
    if (filters.maxVal) players = players.filter(p => p.valorMercado <= +filters.maxVal);
    if (filters.search) {
      const s = filters.search.toLowerCase();
      players = players.filter(p => p.nome.toLowerCase().includes(s));
    }

    return players.sort((a, b) => b.overall - a.overall).slice(0, 80);
  }

  function canBuy(state, playerId) {
    const player = Teams.getPlayerById(state, playerId);
    const userClub = Teams.getClubById(state, state.userClubId);
    if (!player || !userClub) return { ok: false, reason: 'Não encontrado.' };
    if (userClub.caixa < player.valorMercado) return { ok: false, reason: 'Saldo insuficiente.' };
    const squad = Teams.getClubPlayers(state, userClub.id);
    if (squad.length >= 30) return { ok: false, reason: 'Elenco cheio (máx 30).' };
    return { ok: true };
  }

  function buyPlayer(state, playerId) {
    const check = canBuy(state, playerId);
    if (!check.ok) return { success: false, message: check.reason };

    const player = Teams.getPlayerById(state, playerId);
    const userClub = Teams.getClubById(state, state.userClubId);
    const sellingClub = player.clubId ? Teams.getClubById(state, player.clubId) : null;

    const price = player.valorMercado;

    // Deduct from user
    userClub.caixa -= price;
    Finance.addTransaction(state, userClub.id, -price, `Compra: ${player.nome}`, 'expense');

    // Pay selling club
    if (sellingClub) {
      sellingClub.caixa += price * 0.85; // agent fee
      Finance.addTransaction(state, sellingClub.id, price * 0.85, `Venda: ${player.nome}`, 'income');
      sellingClub.titulares = sellingClub.titulares.filter(id => id !== player.id);
      sellingClub.reservas  = sellingClub.reservas.filter(id => id !== player.id);
    }

    player.clubId = userClub.id;
    player.contrato = DB.rand(2, 4);
    userClub.reservas.push(player.id);

    News.addNews(state, {
      title: `${userClub.nome} contrata ${player.nome}!`,
      body: `${player.nome} (${player.overall} OVR) reforça o elenco de ${userClub.nome} por ${Finance.formatMoney(price)}.`,
      type: 'transfer',
    });

    Save.saveGame(state);
    return { success: true, message: `${player.nome} contratado por ${Finance.formatMoney(price)}!` };
  }

  function sellPlayer(state, playerId) {
    const player = Teams.getPlayerById(state, playerId);
    const userClub = Teams.getClubById(state, state.userClubId);
    if (!player || !userClub || player.clubId !== userClub.id) return { success: false, message: 'Jogador não pertence ao seu clube.' };

    const price = player.valorMercado;
    userClub.caixa += price;
    Finance.addTransaction(state, userClub.id, price, `Venda: ${player.nome}`, 'income');

    userClub.titulares = userClub.titulares.filter(id => id !== player.id);
    userClub.reservas  = userClub.reservas.filter(id => id !== player.id);

    // Give to a random AI club or free agent
    const aiClubs = state.clubs.filter(c => c.id !== userClub.id && c.caixa > price * 0.6);
    const buyer = DB.pick(aiClubs);
    if (buyer) {
      buyer.caixa -= price * 0.85;
      player.clubId = buyer.id;
      buyer.reservas.push(player.id);
    } else {
      player.clubId = null;
    }

    News.addNews(state, {
      title: `${userClub.nome} vende ${player.nome}`,
      body: `${player.nome} deixa ${userClub.nome} por ${Finance.formatMoney(price)}.`,
      type: 'transfer',
    });

    Save.saveGame(state);
    return { success: true, message: `${player.nome} vendido por ${Finance.formatMoney(price)}!` };
  }

  function loanPlayer(state, playerId) {
    const player = Teams.getPlayerById(state, playerId);
    const userClub = Teams.getClubById(state, state.userClubId);
    if (!player || !userClub) return { success: false, message: 'Não encontrado.' };
    if (player.clubId === userClub.id) return { success: false, message: 'Jogador já está no seu clube.' };

    const loanFee = Math.floor(player.valorMercado * 0.08);
    if (userClub.caixa < loanFee) return { success: false, message: `Saldo insuficiente (Taxa: ${Finance.formatMoney(loanFee)}).` };

    userClub.caixa -= loanFee;
    Finance.addTransaction(state, userClub.id, -loanFee, `Empréstimo: ${player.nome}`, 'expense');

    const prevClub = player.clubId;
    player.clubId = userClub.id;
    player.emprestimo = { prevClubId: prevClub, rounds: 19 }; // ~half season
    player.contrato = 1;
    userClub.reservas.push(player.id);

    News.addNews(state, {
      title: `${player.nome} chega por empréstimo`,
      body: `${userClub.nome} garante empréstimo de ${player.nome} por ${Finance.formatMoney(loanFee)}.`,
      type: 'transfer',
    });

    Save.saveGame(state);
    return { success: true, message: `${player.nome} emprestado por ${Finance.formatMoney(loanFee)}!` };
  }

  return {
    getMarketPlayers,
    buyPlayer,
    sellPlayer,
    loanPlayer,
  };
})();
