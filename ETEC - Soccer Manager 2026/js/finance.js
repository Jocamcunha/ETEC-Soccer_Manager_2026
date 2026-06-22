'use strict';

const Finance = (() => {
  function addTransaction(state, clubId, amount, desc, type) {
    if (!state.transactions) state.transactions = [];
    state.transactions.unshift({
      id: Date.now() + Math.random(),
      clubId, amount, desc, type,
      round: state.currentRound || 0,
      season: state.season || 1,
    });
    // Keep last 200
    if (state.transactions.length > 200) state.transactions.pop();
  }

  function getClubTransactions(state, clubId, limit = 30) {
    return (state.transactions || [])
      .filter(t => t.clubId === clubId)
      .slice(0, limit);
  }

  function calcMonthlySalaries(state, clubId) {
    return Teams.getClubPlayers(state, clubId)
      .reduce((sum, p) => sum + p.salario, 0);
  }

  function processRoundFinances(state) {
    const userClub = Teams.getClubById(state, state.userClubId);
    if (!userClub) return;

    // Salary payment every 4 rounds
    if (state.currentRound % 4 === 0) {
      const salaries = calcMonthlySalaries(state, userClub.id);
      userClub.caixa -= salaries;
      addTransaction(state, userClub.id, -salaries, 'Folha salarial mensal', 'expense');
    }

    // Match revenue (home game every 2 rounds roughly)
    if (state.currentRound % 2 === 0) {
      const attendance = Math.floor(userClub.torcida * DB.rand(30, 85) / 100);
      const ticketPrice = DB.rand(40, 120);
      const revenue = attendance * ticketPrice;
      userClub.caixa += revenue;
      addTransaction(state, userClub.id, revenue, `Bilheteria – Rodada ${state.currentRound}`, 'income');
    }

    // Sponsorship every 10 rounds
    if (state.currentRound % 10 === 1) {
      const sponsorship = userClub.reputacao * DB.rand(20000, 50000);
      userClub.caixa += sponsorship;
      addTransaction(state, userClub.id, sponsorship, 'Patrocínio trimestral', 'income');
    }
  }

  function processSeasonEndFinances(state, clubId, position, serie) {
    const club = Teams.getClubById(state, clubId);
    if (!club) return;

    // Prize money
    const prizes = {
      A: [15000000,12000000,10000000,8000000,6000000,5000000,4000000,3500000,3000000,2500000,
          2000000,1800000,1600000,1400000,1200000,1000000,900000,800000,700000,600000],
      B: [5000000,4000000,3000000,2500000,2000000,1500000,1200000,1000000,900000,800000,
          700000,600000,550000,500000,450000,400000,350000,300000,250000,200000],
    };
    const prizeArr = prizes[serie] || prizes.A;
    const prize = prizeArr[Math.min(position - 1, prizeArr.length - 1)] || 200000;
    club.caixa += prize;
    addTransaction(state, clubId, prize, `Premiação – ${position}º lugar Série ${serie}`, 'income');
  }

  function formatMoney(val) {
    if (val >= 1000000000) return `R$ ${(val / 1000000000).toFixed(2)}B`;
    if (val >= 1000000)    return `R$ ${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000)       return `R$ ${(val / 1000).toFixed(0)}K`;
    return `R$ ${val.toFixed(0)}`;
  }

  function getBalance(state, clubId) {
    const club = Teams.getClubById(state, clubId);
    return club ? club.caixa : 0;
  }

  return {
    addTransaction,
    getClubTransactions,
    calcMonthlySalaries,
    processRoundFinances,
    processSeasonEndFinances,
    formatMoney,
    getBalance,
  };
})();
