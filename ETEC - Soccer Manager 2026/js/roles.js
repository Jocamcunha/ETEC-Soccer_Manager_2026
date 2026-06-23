'use strict';
 
/**
* ROLES.JS — Sistema de Funções por Posição
* Cada posição possui funções táticas específicas.
* A função altera posicionamento, decisão, estatísticas e movimentação.
*/
const Roles = (() => {
 
// ── Definição completa de funções por posição ─────────────────────────────
 
const ROLE_DATA = {
 
// ─── GOLEIRO ─────────────────────────────────────────────────────────────
GK: {
'Tradicional': { posShift:{x:0,y:0}, atkMod:-2, defMod:4, pasMod:-1, statWeights:{saves:1.4,aerials:0.8}, movStyle:'conservative' },
'Sweeper Keeper': { posShift:{x:0,y:5}, atkMod:1, defMod:2, pasMod:3, statWeights:{saves:1.0,aerials:1.3,passes:1.2}, movStyle:'aggressive' },
'Goleiro de Saída':{ posShift:{x:0,y:3}, atkMod:0, defMod:2, pasMod:2, statWeights:{saves:1.1,passes:1.4}, movStyle:'moderate' },
},
 
// ─── LATERAIS ────────────────────────────────────────────────────────────
LB: {
'Defensivo': { posShift:{x:0,y:-8}, atkMod:-3, defMod:5, pasMod:0, statWeights:{tackles:1.5,interceptions:1.3}, movStyle:'stay' },
'Apoio': { posShift:{x:0,y:0}, atkMod:2, defMod:2, pasMod:1, statWeights:{tackles:1.0,crosses:1.0,passes:1.1}, movStyle:'moderate' },
'Ala Ofensivo': { posShift:{x:-5,y:12}, atkMod:6, defMod:-3, pasMod:2, statWeights:{crosses:1.6,assists:1.4,tackles:0.6}, movStyle:'attack' },
'Invertido': { posShift:{x:8,y:8}, atkMod:5, defMod:-2, pasMod:3, statWeights:{goals:1.3,passes:1.4,crosses:0.5}, movStyle:'cut-inside' },
},
RB: {
'Defensivo': { posShift:{x:0,y:-8}, atkMod:-3, defMod:5, pasMod:0, statWeights:{tackles:1.5,interceptions:1.3}, movStyle:'stay' },
'Apoio': { posShift:{x:0,y:0}, atkMod:2, defMod:2, pasMod:1, statWeights:{tackles:1.0,crosses:1.0,passes:1.1}, movStyle:'moderate' },
'Ala Ofensivo': { posShift:{x:5,y:12}, atkMod:6, defMod:-3, pasMod:2, statWeights:{crosses:1.6,assists:1.4,tackles:0.6}, movStyle:'attack' },
'Invertido': { posShift:{x:-8,y:8}, atkMod:5, defMod:-2, pasMod:3, statWeights:{goals:1.3,passes:1.4,crosses:0.5}, movStyle:'cut-inside' },
},
 
// ─── ZAGUEIROS ───────────────────────────────────────────────────────────
CB: {
'Tradicional': { posShift:{x:0,y:0}, atkMod:-4, defMod:5, pasMod:0, statWeights:{tackles:1.3,aerials:1.3,interceptions:1.2}, movStyle:'conservative' },
'Construtor': { posShift:{x:0,y:5}, atkMod:-1, defMod:2, pasMod:4, statWeights:{passes:1.6,carries:1.3,tackles:0.9}, movStyle:'build-up' },
'Cobertura': { posShift:{x:0,y:-5}, atkMod:-5, defMod:7, pasMod:-1, statWeights:{tackles:1.6,interceptions:1.5,clearances:1.4},movStyle:'cover' },
'Agressivo': { posShift:{x:0,y:3}, atkMod:-2, defMod:4, pasMod:0, statWeights:{tackles:1.7,aerials:1.4,fouls:1.2}, movStyle:'press' },
},
 
// ─── VOLANTES ────────────────────────────────────────────────────────────
CDM: {
'Cão de Guarda': { posShift:{x:0,y:-5}, atkMod:-3, defMod:6, pasMod:-1, statWeights:{tackles:1.7,interceptions:1.5,fouls:1.1}, movStyle:'destroyer' },
'Regista': { posShift:{x:0,y:5}, atkMod:2, defMod:1, pasMod:6, statWeights:{passes:1.8,keyPasses:1.5,chances:1.2}, movStyle:'dictate' },
'Primeiro Volante':{ posShift:{x:0,y:0}, atkMod:-1, defMod:3, pasMod:3, statWeights:{tackles:1.2,passes:1.3,interceptions:1.1}, movStyle:'screen' },
'Segundo Volante':{ posShift:{x:0,y:8}, atkMod:3, defMod:1, pasMod:2, statWeights:{passes:1.2,carries:1.3,goals:1.1}, movStyle:'box-to-box' },
},
 
// ─── MEIAS ───────────────────────────────────────────────────────────────
CM: {
'Armador Clássico':{ posShift:{x:0,y:5}, atkMod:2, defMod:0, pasMod:6, statWeights:{keyPasses:1.7,chances:1.5,passes:1.4}, movStyle:'dictate' },
'Armador Recuado': { posShift:{x:0,y:-5}, atkMod:0, defMod:2, pasMod:5, statWeights:{passes:1.6,carries:1.2,keyPasses:1.3}, movStyle:'deep-dictate' },
'Mezzala': { posShift:{x:6,y:8}, atkMod:4, defMod:-1, pasMod:3, statWeights:{goals:1.3,carries:1.4,passes:1.1}, movStyle:'overlapping' },
'Organizador': { posShift:{x:0,y:0}, atkMod:1, defMod:2, pasMod:4, statWeights:{passes:1.5,tackles:1.1,interceptions:1.1}, movStyle:'balanced' },
'Box-to-Box': { posShift:{x:0,y:5}, atkMod:3, defMod:3, pasMod:2, statWeights:{goals:1.1,tackles:1.2,carries:1.3,assists:1.1},movStyle:'dynamic' },
'Meia Defensivo': { posShift:{x:0,y:-8}, atkMod:-2, defMod:5, pasMod:2, statWeights:{tackles:1.5,interceptions:1.4,passes:1.1}, movStyle:'screen' },
},
 
// ─── MEIAS OFENSIVOS ──────────────────────────────────────────────────────
CAM: {
'Armador Clássico':{ posShift:{x:0,y:0}, atkMod:4, defMod:-2, pasMod:6, statWeights:{keyPasses:1.8,chances:1.6,assists:1.4}, movStyle:'playmaker' },
'Mezzala': { posShift:{x:8,y:5}, atkMod:5, defMod:-1, pasMod:3, statWeights:{goals:1.4,carries:1.3,passes:1.1}, movStyle:'overlapping' },
'Organizador': { posShift:{x:0,y:-3}, atkMod:2, defMod:1, pasMod:5, statWeights:{passes:1.4,keyPasses:1.3,chances:1.2}, movStyle:'balanced' },
'Box-to-Box': { posShift:{x:0,y:3}, atkMod:4, defMod:2, pasMod:2, statWeights:{goals:1.2,assists:1.2,tackles:1.1}, movStyle:'dynamic' },
},
 
// ─── PONTAS ───────────────────────────────────────────────────────────────
LW: {
'Invertido': { posShift:{x:10,y:5}, atkMod:6, defMod:-2, pasMod:2, statWeights:{goals:1.5,carries:1.4,shots:1.3}, movStyle:'cut-inside' },
'Construtor': { posShift:{x:-5,y:0}, atkMod:2, defMod:0, pasMod:5, statWeights:{assists:1.5,keyPasses:1.4,crosses:1.2}, movStyle:'creative' },
'Velocista': { posShift:{x:-5,y:8}, atkMod:5, defMod:-3, pasMod:0, statWeights:{carries:1.6,goals:1.2,assists:1.1}, movStyle:'pace' },
'Cruzador': { posShift:{x:-8,y:5}, atkMod:3, defMod:-1, pasMod:2, statWeights:{crosses:1.8,assists:1.4,goals:0.7}, movStyle:'cross' },
},
RW: {
'Invertido': { posShift:{x:-10,y:5}, atkMod:6, defMod:-2, pasMod:2, statWeights:{goals:1.5,carries:1.4,shots:1.3}, movStyle:'cut-inside' },
'Construtor': { posShift:{x:5,y:0}, atkMod:2, defMod:0, pasMod:5, statWeights:{assists:1.5,keyPasses:1.4,crosses:1.2}, movStyle:'creative' },
'Velocista': { posShift:{x:5,y:8}, atkMod:5, defMod:-3, pasMod:0, statWeights:{carries:1.6,goals:1.2,assists:1.1}, movStyle:'pace' },
'Cruzador': { posShift:{x:8,y:5}, atkMod:3, defMod:-1, pasMod:2, statWeights:{crosses:1.8,assists:1.4,goals:0.7}, movStyle:'cross' },
},
 
// ─── CENTROAVANTES ────────────────────────────────────────────────────────
ST: {
'Homem-Alvo': { posShift:{x:0,y:5}, atkMod:4, defMod:-2, pasMod:0, statWeights:{goals:1.3,aerials:1.8,holdUp:1.6}, movStyle:'target' },
'Finalizador': { posShift:{x:0,y:8}, atkMod:6, defMod:-4, pasMod:-1, statWeights:{goals:1.8,shots:1.5,chances:1.3}, movStyle:'poacher' },
'Falso 9': { posShift:{x:0,y:-8}, atkMod:3, defMod:0, pasMod:5, statWeights:{assists:1.4,keyPasses:1.3,carries:1.4}, movStyle:'drop-deep' },
'Atacante Móvel':{ posShift:{x:0,y:3}, atkMod:5, defMod:-1, pasMod:1, statWeights:{goals:1.4,carries:1.3,assists:1.1}, movStyle:'roaming' },
'Pressionador': { posShift:{x:0,y:-5}, atkMod:3, defMod:2, pasMod:0, statWeights:{goals:1.1,tackles:1.2,pressing:1.5}, movStyle:'press-high' },
'Referência Aérea':{ posShift:{x:0,y:6}, atkMod:3, defMod:-1, pasMod:-1, statWeights:{goals:1.3,aerials:2.0,holdUp:1.4}, movStyle:'aerial-target' },
},
};
 
// ── Mapeamento de posição para papéis naturais / compatíveis ───────────────
// Define compatibilidade para calcular penalidades por função errada
const POSITION_COMPAT = {
GK: { natural:['GK'], secondary:['GK'] },
LB: { natural:['LB'], secondary:['CB','LW'] },
RB: { natural:['RB'], secondary:['CB','RW'] },
CB: { natural:['CB'], secondary:['LB','RB','CDM'] },
CDM: { natural:['CDM'], secondary:['CM','CB'] },
CM: { natural:['CM','CAM'], secondary:['CDM','CAM'] },
CAM: { natural:['CAM','CM'], secondary:['LW','RW','ST'] },
LW: { natural:['LW'], secondary:['LB','CAM','ST'] },
RW: { natural:['RW'], secondary:['RB','CAM','ST'] },
ST: { natural:['ST'], secondary:['LW','RW','CAM'] },
};
 
// ── Funções naturais de cada posição (padrão) ─────────────────────────────
const DEFAULT_ROLES = {
GK: 'Tradicional',
LB: 'Apoio',
RB: 'Apoio',
CB: 'Tradicional',
CDM: 'Primeiro Volante',
CM: 'Box-to-Box',
CAM: 'Armador Clássico',
LW: 'Velocista',
RW: 'Velocista',
ST: 'Finalizador',
};
 
// ── Obter todas as funções disponíveis para uma posição ───────────────────
function getRolesForPos(pos) {
return Object.keys(ROLE_DATA[pos] || {});
}
 
// ── Obter dados de uma função específica ─────────────────────────────────
function getRoleData(pos, role) {
return (ROLE_DATA[pos] || {})[role] || null;
}
 
// ── Calcular penalidade de compatibilidade ────────────────────────────────
// Retorna multiplicador de penalidade (1.0 = sem penalidade, 0.5 = 50% penalidade)
function calcPositionPenalty(playerNaturalPos, assignedPos) {
if (!playerNaturalPos || !assignedPos) return 0;
const compat = POSITION_COMPAT[assignedPos];
if (!compat) return 0;
if (compat.natural.includes(playerNaturalPos)) return 0; // Posição natural — sem penalidade
if (compat.secondary.includes(playerNaturalPos)) return 0.15; // Posição secundária — penalidade leve
// Grupo errado (ex: goleiro como atacante)
const natGroup = getGroup(playerNaturalPos);
const assGroup = getGroup(assignedPos);
if (natGroup !== assGroup) return 0.45; // penalidade severa
return 0.25; // mesma linha geral mas posição incompatível
}
 
function getGroup(pos) {
if (pos === 'GK') return 'GK';
if (['LB','CB','RB'].includes(pos)) return 'DEF';
if (['CDM','CM','CAM'].includes(pos)) return 'MID';
return 'ATT';
}
 
// ── Calcular penalidade de função incompatível ────────────────────────────
// Se o jogador tem uma função natural e está jogando com outra função
function calcRolePenalty(playerNaturalRole, assignedRole, pos) {
if (!playerNaturalRole || !assignedRole || playerNaturalRole === assignedRole) return 0;
const naturalData = getRoleData(pos, playerNaturalRole);
const assignedData = getRoleData(pos, assignedRole);
if (!naturalData || !assignedData) return 0;
// Quanto mais diferentes os modificadores táticos, maior a penalidade
const atkDiff = Math.abs((naturalData.atkMod || 0) - (assignedData.atkMod || 0));
const defDiff = Math.abs((naturalData.defMod || 0) - (assignedData.defMod || 0));
const pasDiff = Math.abs((naturalData.pasMod || 0) - (assignedData.pasMod || 0));
const totalDiff = (atkDiff + defDiff + pasDiff) / 3;
return Math.min(0.3, totalDiff * 0.04);
}
 
// ── Aplicar modificadores de função ao rating de ataque/defesa ───────────
function applyRoleModifiers(player, assignedPos, role, baseRating, type) {
const roleData = getRoleData(assignedPos, role);
if (!roleData) return baseRating;
// Penalidade de posição
const posPenalty = calcPositionPenalty(player.posicao, assignedPos);
// Penalidade de função
const rolePenalty = calcRolePenalty(player.funcaoNatural, role, assignedPos);
const totalPenalty = posPenalty + rolePenalty;
let mod = 0;
if (type === 'attack') mod = roleData.atkMod || 0;
else if (type === 'defense') mod = roleData.defMod || 0;
else if (type === 'passing') mod = roleData.pasMod || 0;
return baseRating + mod - (baseRating * totalPenalty);
}
 
// ── Modificar posição visual de um jogador no campo ──────────────────────
function applyRolePosShift(basePos, role, assignedPos) {
const roleData = getRoleData(assignedPos, role);
if (!roleData || !roleData.posShift) return basePos;
return {
x: Math.max(5, Math.min(95, basePos.x + roleData.posShift.x)),
y: Math.max(5, Math.min(95, basePos.y + roleData.posShift.y)),
};
}
 
// ── Nota de compatibilidade para exibir na UI ─────────────────────────────
function getCompatibilityNote(player, assignedPos, role) {
const posPenalty = calcPositionPenalty(player.posicao, assignedPos);
const rolePenalty = calcRolePenalty(player.funcaoNatural, role, assignedPos);
const total = posPenalty + rolePenalty;
if (total === 0) return { label: 'Natural', color: '#10b981', penalty: 0 };
if (total < 0.15) return { label: 'Habitual', color: '#fbbf24', penalty: Math.round(total*100) };
if (total < 0.30) return { label: 'Desconfortável', color: '#f59e0b', penalty: Math.round(total*100) };
return { label: 'Errado', color: '#ef4444', penalty: Math.round(total*100) };
}
 
return {
ROLE_DATA,
DEFAULT_ROLES,
POSITION_COMPAT,
getRolesForPos,
getRoleData,
calcPositionPenalty,
calcRolePenalty,
applyRoleModifiers,
applyRolePosShift,
getCompatibilityNote,
getGroup,
};
 
})();
