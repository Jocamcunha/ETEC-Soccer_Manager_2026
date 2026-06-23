'use strict';
 
/**
* RELATIONSHIPS.JS — Sistema de Relações Interpessoais
* Cada jogador possui: confiança, moral, felicidade, lealdade,
* ambição, profissionalismo, relacionamento com treinador, clube, elenco.
* Esses fatores afetam: desempenho, evolução, renovação, pedidos de transferência.
*/
const Relationships = (() => {
 
// ── Valores padrão de relações ────────────────────────────────────────────
function defaultRelations() {
return {
confianca: DB.rand(55, 80), // afeta desempenho individual
moral: DB.rand(60, 85), // afeta coletivo
felicidade: DB.rand(55, 80), // afeta vontade de ficar
lealdade: DB.rand(40, 70), // afeta renovação
ambicao: DB.rand(50, 85), // afeta pedidos de saída se sem títulos
profissionalismo: DB.rand(55, 90), // afeta treinos e comprometimento
relTreinador: DB.rand(50, 75), // afeta obediência tática
relClube: DB.rand(45, 75), // afeta renovação
relElenco: DB.rand(50, 80), // afeta entrosamento
};
}
 
// ── Inicializar relações de um jogador ────────────────────────────────────
function ensureRelations(player) {
if (!player.relacoes) {
player.relacoes = defaultRelations();
}
return player;
}
 
// ── Aplicar evento de relação ─────────────────────────────────────────────
function applyEvent(player, eventKey, state) {
ensureRelations(player);
const r = player.relacoes;
const events = getEventEffects(eventKey);
if (!events) return null;
const msgs = [];
for (const [key, delta] of Object.entries(events.changes)) {
if (r[key] !== undefined) {
r[key] = Math.max(0, Math.min(100, r[key] + delta));
}
}
return { msg: events.msg(player.nome), icon: events.icon };
}
 
// ── Catálogo de eventos e seus efeitos ───────────────────────────────────
function getEventEffects(key) {
const catalog = {
// Positivos
'gol_marcado': { icon:'⚽', msg: n => `${n} marcou um gol!`, changes:{confianca:+8, moral:+5, felicidade:+3} },
'hat_trick': { icon:'🎩', msg: n => `Hat-trick de ${n}!`, changes:{confianca:+20, moral:+15, felicidade:+10, relElenco:+5} },
'assistencia': { icon:'🅰️', msg: n => `${n} deu assistência.`, changes:{confianca:+5, moral:+3} },
'elogio_treinador': { icon:'👏', msg: n => `${n} elogiado pelo treinador.`, changes:{confianca:+10, relTreinador:+8, moral:+5} },
'vitoria_importante': { icon:'🏆', msg: n => `${n} comemora vitória decisiva.`, changes:{moral:+8, felicidade:+5, relElenco:+4, confianca:+5} },
'renovacao_assinada': { icon:'📝', msg: n => `${n} renova contrato.`, changes:{felicidade:+15, lealdade:+15, relClube:+10} },
'capitao_nomeado': { icon:'🎖️', msg: n => `${n} nomeado capitão!`, changes:{confianca:+15, lealdade:+10, relTreinador:+10, moral:+8} },
'titular_regular': { icon:'✅', msg: n => `${n} consolidado como titular.`, changes:{confianca:+5, felicidade:+5, relTreinador:+3} },
'super_substituto': { icon:'⚡', msg: n => `${n} decide como substituto!`, changes:{confianca:+12, moral:+8, relTreinador:+5} },
'nota_alta': { icon:'⭐', msg: n => `${n} excelente desempenho (nota 8+).`, changes:{confianca:+7, moral:+4} },
 
// Negativos
'lesao': { icon:'🤕', msg: n => `${n} sofreu lesão.`, changes:{confianca:-12, moral:-8, felicidade:-5, energia_bônus:-10} },
'penalti_perdido': { icon:'😰', msg: n => `${n} perdeu pênalti.`, changes:{confianca:-15, moral:-10, relElenco:-3} },
'sem_jogar_rodadas': { icon:'😒', msg: n => `${n} sem jogar faz reclamações.`, changes:{moral:-10, felicidade:-8, relTreinador:-6} },
'substituido_hat': { icon:'😠', msg: n => `${n} tirado perto de hat-trick!`, changes:{felicidade:-20, relTreinador:-15, moral:-10} },
'derrota_importante': { icon:'😞', msg: n => `${n} abalado após derrota pesada.`, changes:{moral:-8, confianca:-5} },
'critica_publica': { icon:'📰', msg: n => `${n} criticado pela imprensa.`, changes:{confianca:-10, moral:-6} },
'carrao_vermelho': { icon:'🟥', msg: n => `${n} expulso. Envergonhado.`, changes:{relElenco:-5, relTreinador:-8, confianca:-8} },
'contrato_expirando': { icon:'📋', msg: n => `${n} insatisfeito com negociação.`, changes:{felicidade:-10, lealdade:-8, relClube:-8} },
'proposta_recusada': { icon:'💼', msg: n => `${n} frustrado com proposta negada.`, changes:{felicidade:-12, ambicao:+5, lealdade:-8} },
'nota_baixa': { icon:'📉', msg: n => `${n} mal desempenho.`, changes:{confianca:-5, moral:-3} },
'critica_treinador': { icon:'😤', msg: n => `${n} criticado pelo treinador.`, changes:{relTreinador:-10, confianca:-6, moral:-4} },
 
// Neutros / situacionais
'titular_eventual': { icon:'🔄', msg: n => `${n} sem espaço no time.`, changes:{moral:-5, felicidade:-3} },
'gol_contra': { icon:'😓', msg: n => `${n} marcou contra!`, changes:{confianca:-12, moral:-8, relElenco:-5} },
'empate_sofrido': { icon:'😐', msg: n => `Empate no último minuto afeta ${n}.`, changes:{moral:-5, confianca:-3} },
};
return catalog[key] || null;
}
 
// ── Gerar eventos automáticos pós-partida ─────────────────────────────────
function processMatchEvents(state, result, side, players) {
if (!result || !players) return;
const news = [];
players.forEach(p => {
ensureRelations(p);
const events = [];
const pEvents = result.events || [];
const scored = pEvents.filter(e => e.type === 'goal' && e.scorerId === p.id).length;
const assisted = pEvents.filter(e => e.type === 'goal' && e.assistId === p.id).length;
const yellow = pEvents.filter(e => e.type === 'yellow' && e.playerId === p.id).length;
const red = pEvents.filter(e => e.type === 'red' && e.playerId === p.id).length;
const injured = pEvents.filter(e => e.type === 'injury' && e.playerId === p.id).length;
const isHome = side === 'home';
const myGoals = isHome ? result.homeGoals : result.awayGoals;
const theirGoals = isHome ? result.awayGoals : result.homeGoals;
const won = myGoals > theirGoals;
const lost = myGoals < theirGoals;
 
// Gol marcado
if (scored === 1) events.push('gol_marcado');
if (scored >= 3) events.push('hat_trick');
if (assisted) events.push('assistencia');
 
// Verificar se foi substituído perto de hat-trick (2 gols antes de sair)
const isSub = pEvents.find(e => e.type === 'sub' && e.outId === p.id);
if (isSub && scored === 2) events.push('substituido_hat');
 
// Cartão vermelho
if (red) events.push('carrao_vermelho');
 
// Lesão
if (injured) events.push('lesao');
 
// Vitória/derrota
if (won) events.push('vitoria_importante');
if (lost && theirGoals >= 3) events.push('derrota_importante');
 
// Nota
const rating = (side === 'home' ? result.homeRatings : result.awayRatings)?.[p.id];
if (rating !== undefined) {
if (rating >= 8.0) events.push('nota_alta');
if (rating <= 4.5) events.push('nota_baixa');
}
 
events.forEach(ev => {
const effect = applyEvent(p, ev, state);
if (effect) news.push({ playerId: p.id, playerName: p.nome, ...effect });
});
});
return news;
}
 
// ── Processar eventos semanais (entre rodadas) ────────────────────────────
function processWeeklyEvents(state) {
const userClub = Teams.getClubById(state, state.userClubId);
if (!userClub) return;
const squad = Teams.getClubPlayers(state, state.userClubId);
const news = [];
squad.forEach(p => {
ensureRelations(p);
const r = p.relacoes;
// Decaimento natural
r.moral = Math.max(20, r.moral - DB.rand(0, 2));
r.confianca = Math.max(20, Math.min(100, r.confianca + (Math.random() > 0.7 ? 1 : -1)));
// Sem jogar: perda de moral
if (p.jogosSemanaSemTitular > 3) {
const effect = applyEvent(p, 'sem_jogar_rodadas', state);
if (effect) news.push({ playerId: p.id, playerName: p.nome, ...effect });
p.jogosSemanaSemTitular = 0;
}
// Contrato expirando
if (p.contrato <= 1 && Math.random() < 0.3) {
applyEvent(p, 'contrato_expirando', state);
}
// Bônus de profissionalismo
if (r.profissionalismo > 75 && Math.random() < 0.2) {
r.confianca = Math.min(100, r.confianca + 1);
r.moral = Math.min(100, r.moral + 1);
}
});
return news;
}
 
// ── Calcular modificador de performance baseado em relações ──────────────
function calcPerformanceModifier(player) {
ensureRelations(player);
const r = player.relacoes;
// Fórmula: confiança e moral afetam mais o desempenho
const confMod = (r.confianca - 50) / 100; // -0.5 a +0.5
const moralMod = (r.moral - 50) / 200; // -0.25 a +0.25
const profMod = (r.profissionalismo - 50) / 400; // leve
return Math.max(-0.8, Math.min(0.8, confMod + moralMod + profMod));
}
 
// ── Calcular modificador de evolução baseado em relações ─────────────────
function calcEvolutionModifier(player) {
ensureRelations(player);
const r = player.relacoes;
const profMod = (r.profissionalismo - 50) / 100;
const moralMod = (r.moral - 50) / 200;
return Math.max(-0.3, Math.min(0.5, profMod + moralMod));
}
 
// ── Verificar se jogador quer sair ────────────────────────────────────────
function wantsTransfer(player) {
ensureRelations(player);
const r = player.relacoes;
const unhappy = r.felicidade < 35;
const ambitious = r.ambicao > 75 && r.felicidade < 55;
const clubRelBad = r.relClube < 30;
const coachRelBad = r.relTreinador < 25;
return unhappy || ambitious || clubRelBad || coachRelBad;
}
 
// ── Calcular probabilidade de renovação ──────────────────────────────────
function renewalProbability(player) {
ensureRelations(player);
const r = player.relacoes;
const base = (r.felicidade + r.lealdade + r.relClube) / 300;
return Math.max(0.05, Math.min(0.98, base));
}
 
// ── Aplicar bônus do treinador ao elenco ─────────────────────────────────
function applyCoachBonus(state) {
const coach = state.coach;
if (!coach) return;
const squad = Teams.getClubPlayers(state, state.userClubId);
const moralBonus = Coach.calcMoralBonus(coach);
squad.forEach(p => {
ensureRelations(p);
p.relacoes.moral = Math.max(20, Math.min(100, p.relacoes.moral + moralBonus));
p.relacoes.relTreinador = Math.max(20, Math.min(100,
p.relacoes.relTreinador + (moralBonus > 0 ? 0.5 : -0.5)
));
});
}
 
return {
defaultRelations,
ensureRelations,
applyEvent,
getEventEffects,
processMatchEvents,
processWeeklyEvents,
calcPerformanceModifier,
calcEvolutionModifier,
wantsTransfer,
renewalProbability,
applyCoachBonus,
};
 
})();