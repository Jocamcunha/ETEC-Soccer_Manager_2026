'use strict';

const Training = (() => {
  const TYPES = [
    { id: 'Ataque',      icon: '⚽', desc: 'Melhora atributos ofensivos dos atacantes e meias.',    cost: 50000 },
    { id: 'Defesa',      icon: '🛡️', desc: 'Melhora atributos defensivos dos zagueiros e volantes.', cost: 50000 },
    { id: 'Passe',       icon: '🎯', desc: 'Melhora a precisão de passes de toda a equipe.',          cost: 40000 },
    { id: 'Finalização', icon: '🏹', desc: 'Melhora chutes e posicionamento dos atacantes.',          cost: 60000 },
    { id: 'Resistência', icon: '💪', desc: 'Aumenta energia e resistência física de todos.',          cost: 45000 },
  ];

  function getTypes() { return TYPES; }

  function conductTraining(state, trainingId) {
    const training = TYPES.find(t => t.id === trainingId);
    if (!training) return { success: false, message: 'Treino inválido.' };

    const userClub = Teams.getClubById(state, state.userClubId);
    if (!userClub) return { success: false, message: 'Clube não encontrado.' };

    if (userClub.caixa < training.cost) return { success: false, message: `Saldo insuficiente. Custo: ${Finance.formatMoney(training.cost)}` };

    userClub.caixa -= training.cost;
    Finance.addTransaction(state, userClub.id, -training.cost, `Treino: ${training.id}`, 'expense');

    const squad = Teams.getClubPlayers(state, userClub.id);
    let improved = 0;
    squad.forEach(p => {
      const before = p.overall;
      Players.evolveAfterTraining(p, trainingId);
      if (p.overall > before) improved++;
    });

    const msg = improved > 0
      ? `Treino de ${trainingId} concluído! ${improved} jogador(es) melhorou.`
      : `Treino de ${trainingId} concluído! Evolução acumulada.`;

    News.addNews(state, {
      title: `${userClub.nome} realiza treino de ${trainingId}`,
      body: msg, type: 'general',
    });

    Save.saveGame(state);
    return { success: true, message: msg };
  }

  function getSquadFitness(state) {
    const squad = Teams.getClubPlayers(state, state.userClubId);
    if (!squad.length) return { avg: 0, list: [] };
    const avg = Math.round(squad.reduce((s, p) => s + p.energia, 0) / squad.length);
    return { avg, list: squad.map(p => ({ id: p.id, nome: p.nome, energia: p.energia, posicao: p.posicao })) };
  }

  return { getTypes, conductTraining, getSquadFitness };
})();
