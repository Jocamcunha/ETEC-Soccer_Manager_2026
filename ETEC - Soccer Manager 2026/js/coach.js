'use strict';
 
/**
* COACH.JS — Sistema de Atributos do Treinador
* Os atributos influenciam desempenho dos jogadores, evolução,
* negociações, moral do elenco e qualidade tática.
*/
const Coach = (() => {
 
const ATTRIBUTE_GROUPS = {
mental: {
label: 'Mental e Interpessoal',
icon: '🧠',
attrs: {
lideranca: { label: 'Liderança', desc: 'Capacidade de inspirar e motivar o elenco', min:1, max:20 },
gestaoGrupo: { label: 'Gestão de Grupo', desc: 'Gerenciar conflitos e coesão do elenco', min:1, max:20 },
motivacao: { label: 'Motivação', desc: 'Elevar o moral antes dos jogos', min:1, max:20 },
disciplina: { label: 'Disciplina', desc: 'Manter ordem e comprometimento', min:1, max:20 },
}
},
tactical: {
label: 'Tático',
icon: '📋',
attrs: {
leituraJogo: { label: 'Leitura de Jogo', desc: 'Identificar pontos fracos adversários', min:1, max:20 },
orgDefensiva: { label: 'Organização Defensiva', desc: 'Montar defesas sólidas', min:1, max:20 },
orgOfensiva: { label: 'Organização Ofensiva', desc: 'Criar padrões de ataque eficientes', min:1, max:20 },
}
},
technical: {
label: 'Técnico',
icon: '⚽',
attrs: {
treinoOfensivo:{ label: 'Treino Ofensivo', desc: 'Qualidade dos treinos de ataque', min:1, max:20 },
treinoDefensivo:{ label: 'Treino Defensivo', desc: 'Qualidade dos treinos de defesa', min:1, max:20 },
desenvJovens: { label: 'Desenvolvimento de Jovens',desc: 'Capacidade de evoluir jovens talentos', min:1, max:20 },
}
},
};
 
const TOTAL_POINTS = 70; // pontos para distribuir no início
 
// ── Gerar atributos padrão (distribuição aleatória) ───────────────────────
function generateDefaultAttributes(points = TOTAL_POINTS) {
const all = {};
for (const group of Object.values(ATTRIBUTE_GROUPS)) {
for (const [key] of Object.entries(group.attrs)) {
all[key] = 5; // mínimo inicial
}
}
const keys = Object.keys(all);
let remaining = points - (keys.length * 5);
while (remaining > 0) {
const k = keys[Math.floor(Math.random() * keys.length)];
if (all[k] < 20) { all[k]++; remaining--; }
}
return all;
}
 
// ── Calcular reputação do treinador ───────────────────────────────────────
function calcReputation(coachData) {
if (!coachData) return 30;
const attrs = coachData.attributes || {};
const avg = Object.values(attrs).reduce((s,v) => s+v, 0) / Math.max(1, Object.values(attrs).length);
const titleBonus = ((coachData.titles || []).length) * 5;
const seasonsBonus = (coachData.seasons || 0) * 2;
return Math.min(100, Math.max(1, Math.round(avg * 2 + titleBonus + seasonsBonus)));
}
 
// ── Bônus de moral semanal do treinador ───────────────────────────────────
// Afeta o moral médio do elenco
function calcMoralBonus(coachData) {
const attrs = coachData?.attributes || {};
return Math.round(
(attrs.lideranca || 10) * 0.3 +
(attrs.motivacao || 10) * 0.4 +
(attrs.gestaoGrupo || 10) * 0.3
) / 10 - 1; // -1 a +1.9
}
 
// ── Bônus de evolução de jovens ───────────────────────────────────────────
function calcYouthDevBonus(coachData) {
const attrs = coachData?.attributes || {};
return Math.round(
(attrs.desenvJovens || 10) * 0.5 +
(attrs.treinoOfensivo || 10) * 0.25 +
(attrs.treinoDefensivo || 10) * 0.25
) / 100; // 0.05 a 0.10 extra de evolução
}
 
// ── Bônus tático de ataque ─────────────────────────────────────────────────
function calcTacticalAttackBonus(coachData) {
const attrs = coachData?.attributes || {};
return Math.round(
(attrs.orgOfensiva || 10) * 0.4 +
(attrs.leituraJogo || 10) * 0.3 +
(attrs.treinoOfensivo || 10) * 0.3
) / 5 - 2; // -2 a +2
}
 
// ── Bônus tático de defesa ─────────────────────────────────────────────────
function calcTacticalDefenseBonus(coachData) {
const attrs = coachData?.attributes || {};
return Math.round(
(attrs.orgDefensiva || 10) * 0.4 +
(attrs.leituraJogo || 10) * 0.3 +
(attrs.treinoDefensivo || 10) * 0.3
) / 5 - 2;
}
 
// ── Bônus de negociação ───────────────────────────────────────────────────
function calcNegotiationBonus(coachData) {
const attrs = coachData?.attributes || {};
return Math.round(
(attrs.gestaoGrupo || 10) * 0.4 +
(attrs.lideranca || 10) * 0.3 +
(attrs.disciplina || 10) * 0.3
) / 20; // 0.0 a 1.0 — reduz custo de contratações
}
 
// ── Calcular nível de prestígio para ofertas de emprego ───────────────────
// Retorna 'baixo', 'médio', 'alto', 'elite'
function getPrestigeLevel(coachData) {
const rep = calcReputation(coachData);
if (rep >= 80) return 'elite';
if (rep >= 60) return 'alto';
if (rep >= 40) return 'médio';
return 'baixo';
}
 
// ── Calcular se treinador se desenvolveu após temporada ──────────────────
function developCoach(coachData, results) {
if (!coachData || !results) return;
const attrs = coachData.attributes;
if (!attrs) return;
// Pequeno aumento aleatório após cada temporada
const keys = Object.keys(attrs);
const toImprove = Math.floor(Math.random() * 2) + 1;
for (let i = 0; i < toImprove; i++) {
const k = keys[Math.floor(Math.random() * keys.length)];
if (attrs[k] < 20) attrs[k]++;
}
// Aumentar temporadas
coachData.seasons = (coachData.seasons || 0) + 1;
}
 
return {
ATTRIBUTE_GROUPS,
TOTAL_POINTS,
generateDefaultAttributes,
calcReputation,
calcMoralBonus,
calcYouthDevBonus,
calcTacticalAttackBonus,
calcTacticalDefenseBonus,
calcNegotiationBonus,
getPrestigeLevel,
developCoach,
};
 
})();