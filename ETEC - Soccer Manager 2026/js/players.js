'use strict';

const Players = (() => {
  function getOverallClass(ovr) {
    if (ovr >= 90) return 'ov-elite';
    if (ovr >= 80) return 'ov-exc';
    if (ovr >= 70) return 'ov-good';
    if (ovr >= 60) return 'ov-regular';
    return 'ov-weak';
  }

  function getOverallLabel(ovr) {
    if (ovr >= 90) return 'Elite Mundial';
    if (ovr >= 80) return 'Excelente';
    if (ovr >= 70) return 'Bom';
    if (ovr >= 60) return 'Regular';
    return 'Fraco';
  }

  function formatValue(val) {
    if (val >= 1000000) return `R$ ${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000)    return `R$ ${(val / 1000).toFixed(0)}K`;
    return `R$ ${val}`;
  }

  function formatSalary(val) {
    if (val >= 1000000) return `R$ ${(val / 1000000).toFixed(2)}M/mês`;
    if (val >= 1000)    return `R$ ${(val / 1000).toFixed(0)}K/mês`;
    return `R$ ${val}/mês`;
  }

  function getPosGroup(pos) {
    if (pos === 'GK') return 'GK';
    if (['LB','CB','RB'].includes(pos)) return 'DEF';
    if (['CDM','CM','CAM'].includes(pos)) return 'MID';
    return 'ATT';
  }

  function getPosColor(pos) {
    const g = getPosGroup(pos);
    if (g === 'GK')  return 'gk';
    if (g === 'DEF') return 'def';
    if (g === 'MID') return 'mid';
    return 'att';
  }

  function evolveAfterMatch(player, played, scored, assisted, yellowCard, redCard, fatigueMod = 1.0) {
    if (!played) return player;
 
    let gain = 0;
    gain += scored * 0.15;
    gain += assisted * 0.08;
    gain -= yellowCard * 0.02;
    gain -= redCard * 0.05;
    gain += DB.rand(0, 10) > 7 ? 0.1 : 0;
 
    player.evolucaoSeason = (player.evolucaoSeason || 0) + gain;
    player.moral = Math.min(100, player.moral + (scored > 0 ? 5 : 1));
 
    const baseEnergyLoss = DB.rand(8, 18);
    player.energia = Math.max(40, player.energia - Math.round(baseEnergyLoss * fatigueMod));
 
    const energyFactor = player.energia > 60 ? 1.0 : 0.7;
 
    if (player.evolucaoSeason >= 1.0 && player.overall < player.potencial) {
      const maxGrowth = player.potencial - player.overall;
      const ageBonus = player.idade <= 22 ? 1.5 : player.idade <= 26 ? 1.0 : 0.5;
      const increment = Math.min(maxGrowth, Math.ceil(DB.rand(1, 2) * ageBonus * energyFactor));
      player.overall = Math.min(99, player.overall + increment);
      player.evolucaoSeason -= 1.0;
      player.valorMercado = calcValue(player);
    }
 
    return player;
  }

  function evolveAfterTraining(player, type) {
    const gains = {
      'Ataque':     { att: 0.4, mid: 0.1, def: 0.05, gk: 0.02 },
      'Defesa':     { def: 0.4, mid: 0.1, att: 0.05, gk: 0.1  },
      'Passe':      { mid: 0.35, att: 0.1, def: 0.1, gk: 0.05 },
      'Finalização':{ att: 0.5, mid: 0.15, def: 0.02, gk: 0.02 },
      'Resistência':{ att: 0.15, mid: 0.15, def: 0.15, gk: 0.1 },
    };
    const group = getPosGroup(player.posicao);
    const key = group.toLowerCase();
    const g = gains[type] || {};
    const boost = g[key] || 0.05;

    player.evolucaoSeason = (player.evolucaoSeason || 0) + boost;
    player.moral = Math.min(100, player.moral + 1);
    player.energia = Math.max(50, player.energia - DB.rand(3, 8));

    if (player.evolucaoSeason >= 1.0 && player.overall < player.potencial) {
      const increment = player.idade <= 23 ? DB.rand(1, 2) : 1;
      player.overall = Math.min(99, player.overall + increment);
      player.evolucaoSeason -= 1.0;
      player.valorMercado = calcValue(player);
    }
    return player;
  }

  function restEnergy(player) {
    player.energia = Math.min(100, player.energia + DB.rand(12, 20));
    return player;
  }

  function agePlayer(player) {
    player.idade += 1;
    // Decline for older players
    if (player.idade > 32) {
      const decline = DB.rand(0, 2);
      player.overall = Math.max(50, player.overall - decline);
      player.potencial = Math.max(player.overall, player.potencial - decline);
      player.valorMercado = calcValue(player);
    }
    player.contrato = Math.max(0, player.contrato - 1);
    return player;
  }

  function calcValue(player) {
    const base = (player.overall - 50) * 500000;
    const ageMul = player.idade <= 22 ? 1.6 : player.idade <= 26 ? 1.2 : player.idade <= 30 ? 0.9 : 0.5;
    const potMul = (player.potencial - player.overall) > 10 ? 1.3 : 1.0;
    const v = base * ageMul * potMul;
    return Math.max(100000, Math.floor(v / 100000) * 100000);
  }

  function getPositionAvgOverall(players) {
    if (!players.length) return 0;
    return Math.round(players.reduce((s, p) => s + p.overall, 0) / players.length);
  }

  function getSquadOverall(players) {
    if (!players.length) return 60;
    return getPositionAvgOverall(players);
  }

  function shouldRetire(player) {
  if (player.idade < 35) return false;

  const retireChance = Math.min(
    0.95,
    (player.idade - 34) * 0.2
  );

  return Math.random() < retireChance;
}

function clearTempBonuses(player) {
  player.bonusTemporarios = {};
  player.treinosSessao = 0;
}

function getEffectiveOverall(player) {
  let effective = player.overall;

  const bonuses =
    player.bonusTemporarios || {};

  for (const val of Object.values(bonuses)) {
    effective += val * 0.5;
  }

  return Math.round(
    Math.min(99, effective)
  );
}

function updateAtributo(
  player,
  attr,
  delta
) {
  if (!player.atributos) return;

  if (player.atributos[attr] !== undefined) {
    player.atributos[attr] = Math.max(
      1,
      Math.min(
        20,
        player.atributos[attr] + delta
      )
    );
  }
}

function registerMatchRating(
  player,
  rating
) {
  if (!player.notasPartidas)
    player.notasPartidas = [];

  player.notasPartidas.push(rating);

  const last10 =
    player.notasPartidas.slice(-10);

  player.notaMedia =
    last10.reduce((s, v) => s + v, 0) /
    last10.length;
}

function hasComportamento(
  player,
  comportamento
) {
  return (
    player.comportamentos || []
  ).includes(comportamento);
}

function calcComportamentoBonus(
  player,
  context
) {
  let bonus = 0;

  const c =
    player.comportamentos || [];

  if (context === 'finalizar') {
    if (c.includes('arrisca-muito'))
      bonus += 0.5;

    if (c.includes('evita-riscos'))
      bonus -= 0.3;

    if (
      c.includes(
        'especialista-bolas-paradas'
      )
    )
      bonus += 0.3;
  }

  if (context === 'defender') {
    if (c.includes('agressivo'))
      bonus += 0.6;

    if (c.includes('concentrado'))
      bonus += 0.3;

    if (c.includes('cabeça-quente'))
      bonus -= 0.2;
  }

  if (context === 'sub') {
    if (
      c.includes(
        'super-substituto'
      )
    )
      bonus += 1.0;
  }

  if (context === 'lideranca') {
    if (c.includes('líder'))
      bonus += 0.8;

    if (c.includes('experiente'))
      bonus += 0.5;
  }

  return bonus;
}

return {
  getOverallClass,
  getOverallLabel,
  formatValue,
  formatSalary,
  getPosGroup,
  getPosColor,
  evolveAfterMatch,
  evolveAfterTraining,

  clearTempBonuses,
  getEffectiveOverall,

  restEnergy,
  agePlayer,
  calcValue,
  getSquadOverall,
  getPositionAvgOverall,

  registerMatchRating,
  hasComportamento,
  calcComportamentoBonus,

  shouldRetire,
  updateAtributo,
};
})();
