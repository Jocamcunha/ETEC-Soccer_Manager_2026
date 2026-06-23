'use strict';
 
/**
* AWARDS.JS — Sistema de Premiações Individuais
* Bola de Ouro, The Best, Jogador do Ano, Revelação, etc.
* Baseado em estatísticas, títulos, desempenho e notas médias.
*/
const Awards = (() => {
 
const AWARD_LIST = [
{ id:'bola_ouro', label:'Bola de Ouro', icon:'🥇', desc:'Melhor jogador do mundo' },
{ id:'the_best', label:'The Best FIFA', icon:'🏅', desc:'Prêmio FIFA do ano' },
{ id:'jogador_ano', label:'Jogador do Ano', icon:'⭐', desc:'Melhor do campeonato nacional' },
{ id:'revelacao', label:'Revelação do Ano', icon:'🌟', desc:'Melhor jovem (até 22 anos)' },
{ id:'artilheiro', label:'Chuteira de Ouro', icon:'👟', desc:'Artilheiro da temporada' },
{ id:'rei_assistencias',label:'Rei das Assistências', icon:'🅰️', desc:'Mais assistências da temporada' },
{ id:'tecnico_ano', label:'Técnico do Ano', icon:'📋', desc:'Melhor treinador da temporada' },
{ id:'jogador_mes', label:'Jogador do Mês', icon:'📆', desc:'Melhor por mês' },
{ id:'goleiro_ano', label:'Luva de Ouro', icon:'🧤', desc:'Melhor goleiro da temporada' },
{ id:'melhor_defensor',label:'Melhor Defensor', icon:'🛡️', desc:'Melhor defensor da temporada' },
];
 
// ── Calcular pontuação de prêmio para um jogador ──────────────────────────
function calcAwardScore(player, coachName) {
const stats = player.seasonStats || {};
const rating = player.notaMedia || 6.0;
const goals = stats.gols || player.gols || 0;
const assists = stats.assistencias || player.assistencias || 0;
const games = stats.jogos || player.jogos || 1;
const consistency = rating * games;
return (goals * 3) + (assists * 2) + consistency + ((player.overall || 70) * 0.2);
}
 
// ── Calcular todos os prêmios ao final da temporada ───────────────────────
function calcSeasonAwards(state) {
const results = {};
const serieAPlayers = state.players.filter(p => {
const c = Teams.getClubById(state, p.clubId);
return c && c.serie === 'A' && (p.jogos || 0) >= 10;
});
 
// Artilheiro
const topScorer = [...serieAPlayers].sort((a,b) => (b.gols||0)-(a.gols||0))[0];
if (topScorer) results.artilheiro = buildAwardResult(topScorer, state);
 
// Rei das Assistências
const topAssist = [...serieAPlayers].sort((a,b) => (b.assistencias||0)-(a.assistencias||0))[0];
if (topAssist) results.rei_assistencias = buildAwardResult(topAssist, state);
 
// Goleiro do Ano
const topGK = serieAPlayers.filter(p => p.posicao === 'GK')
.sort((a,b) => ((b.notaMedia||6)*(b.jogos||1)) - ((a.notaMedia||6)*(a.jogos||1)))[0];
if (topGK) results.goleiro_ano = buildAwardResult(topGK, state);
 
// Melhor Defensor
const topDef = serieAPlayers.filter(p => ['LB','CB','RB','CDM'].includes(p.posicao))
.sort((a,b) => ((b.notaMedia||6)*(b.jogos||1)) - ((a.notaMedia||6)*(a.jogos||1)))[0];
if (topDef) results.melhor_defensor = buildAwardResult(topDef, state);
 
// Jogador do Ano (nota média * jogos + gols + assistências)
const topPlayer = [...serieAPlayers]
.sort((a,b) => calcAwardScore(b) - calcAwardScore(a))[0];
if (topPlayer) {
results.jogador_ano = buildAwardResult(topPlayer, state);
results.bola_ouro = buildAwardResult(topPlayer, state);
results.the_best = buildAwardResult(topPlayer, state);
}
 
// Revelação (até 22 anos)
const topYoung = serieAPlayers.filter(p => p.idade <= 22 && (p.jogos || 0) >= 5)
.sort((a,b) => calcAwardScore(b) - calcAwardScore(a))[0];
if (topYoung) results.revelacao = buildAwardResult(topYoung, state);
 
// Técnico do Ano — clube campeão
const tableA = Teams.getLeagueTable(state, 'A');
if (tableA.length > 0) {
const champClub = Teams.getClubById(state, tableA[0].id);
if (champClub) {
results.tecnico_ano = {
nome: champClub.nome === Teams.getClubById(state, state.userClubId)?.nome
? state.coachName : `Treinador do ${champClub.nome}`,
clube: champClub.nome,
escudo: champClub.escudo,
isUser: champClub.id === state.userClubId,
};
}
}
 
// Jogador do Mês (último mês simulado — baseado nos últimos 5 jogos)
const recentResults = (state.results || []).slice(0, 20);
const recentScorers = {};
recentResults.forEach(r => {
(r.events || []).forEach(e => {
if (e.type === 'goal' && e.scorerId) {
recentScorers[e.scorerId] = (recentScorers[e.scorerId] || 0) + 1;
}
});
});
const topMonthId = Object.entries(recentScorers).sort((a,b) => b[1]-a[1])[0]?.[0];
if (topMonthId) {
const p = Teams.getPlayerById(state, parseInt(topMonthId));
if (p) results.jogador_mes = buildAwardResult(p, state);
}
 
return results;
}
 
function buildAwardResult(player, state) {
const club = Teams.getClubById(state, player.clubId);
return {
id: player.id,
nome: player.nome,
posicao: player.posicao,
overall: player.overall,
gols: player.gols || 0,
assistencias: player.assistencias || 0,
jogos: player.jogos || 0,
notaMedia: player.notaMedia ? player.notaMedia.toFixed(1) : '6.0',
clube: club?.nome || '–',
escudo: club?.escudo || '⚽',
isUser: club?.id === state?.userClubId,
};
}
 
// ── Calcular premiação individual de um usuário ───────────────────────────
function getUserAwards(state) {
return state.awards || [];
}
 
// ── Registrar prêmio para o usuário ───────────────────────────────────────
function grantAward(state, awardId, playerOrCoachName, season) {
if (!state.awards) state.awards = [];
const award = AWARD_LIST.find(a => a.id === awardId);
if (!award) return;
state.awards.push({
...award,
winner: playerOrCoachName,
season: season || state.season,
});
}
 
return {
AWARD_LIST,
calcSeasonAwards,
calcAwardScore,
getUserAwards,
grantAward,
buildAwardResult,
};
 
})();
