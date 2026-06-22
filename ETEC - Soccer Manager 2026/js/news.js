'use strict';

const News = (() => {
  const TRANSFER_TPL = [
    c => `${c.nome} anuncia contratação de reforço para o elenco.`,
    c => `Negociação bilionária: ${c.nome} fecha acordo surpreendente.`,
    c => `${c.nome} vende jogador para clube europeu.`,
  ];
  const MATCH_TPL = [
    (h, a, hg, ag) => `${h} vence ${a} por ${hg}x${ag} em partida emocionante.`,
    (h, a, hg, ag) => `${h} e ${a} empatam sem gols em duelo fraco.`,
    (h, a, hg, ag) => `Virada incrível: ${a} busca empate contra ${h} no último minuto.`,
  ];

  function addNews(state, news) {
    if (!state.news) state.news = [];
    state.news.unshift({
      id: Date.now() + Math.random(),
      ...news,
      round: state.currentRound || 0,
      season: state.season || 1,
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    });
    if (state.news.length > 100) state.news.pop();
  }

  function generateRoundNews(state, round, fixtures) {
    // Pick 1-2 random fixtures to report
    const sample = fixtures.sort(() => Math.random() - 0.5).slice(0, 2);
    sample.forEach(m => {
      const res = state.results?.find(r => r.round === round && r.homeId === m.home && r.awayId === m.away);
      if (res) {
        const home = Teams.getClubById(state, m.home);
        const away = Teams.getClubById(state, m.away);
        if (home && away) {
          addNews(state, {
            title: `${home.nome} ${res.homeGoals} x ${res.awayGoals} ${away.nome}`,
            body: `Resultado da rodada ${round}.`,
            type: 'match',
          });
        }
      }
    });

    // Scorer news occasionally
    if (round % 5 === 0) {
      const topScorer = League.getTopScorers(state, 'A', 1)[0];
      if (topScorer && topScorer.gols > 0) {
        addNews(state, {
          title: `${topScorer.nome} lidera artilharia da Série A`,
          body: `Com ${topScorer.gols} gols, ${topScorer.nome} do ${topScorer.clubNome} é o artilheiro.`,
          type: 'award',
        });
      }
    }
  }

  function generateSeasonEndNews(state, tableA, tableB) {
    if (tableA[0]) addNews(state, { title: `${tableA[0].nome} é CAMPEÃO da Série A!`, body: `Com ${tableA[0].pts} pontos, ${tableA[0].nome} conquista o título nacional.`, type: 'award' });
    if (tableB[0]) addNews(state, { title: `${tableB[0].nome} vence a Série B`, body: `${tableB[0].nome} sobe para a Série A na próxima temporada.`, type: 'award' });
    const rel = tableA.slice(16);
    rel.forEach(c => addNews(state, { title: `${c.nome} rebaixado para Série B`, body: `Ao terminar em ${tableA.indexOf(c) + 1}º lugar, ${c.nome} cai de divisão.`, type: 'general' }));
  }

  function getLatestNews(state, limit = 15) {
    return (state.news || []).slice(0, limit);
  }

  return { addNews, generateRoundNews, generateSeasonEndNews, getLatestNews };
})();
