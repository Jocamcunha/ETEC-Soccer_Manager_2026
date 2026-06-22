'use strict';

const DB = (() => {
  // ── Names pool ──────────────────────────────────────────────
  const FIRST_NAMES = [
    'Lucas','Gabriel','Matheus','Pedro','Rafael','Diego','Felipe','Bruno',
    'André','Carlos','Gustavo','Leandro','Rodrigo','João','Thiago','Victor',
    'Enzo','Nicolas','Alan','Arthur','Caio','Daniel','Eduardo','Fábio',
    'Henrique','Igor','Jorge','Kevin','Luan','Marcos','Nathan','Otávio',
    'Paulo','Renato','Sandro','Tiago','Ulisses','Vinícius','Wagner','Xavier',
    'Alessandro','Bernardo','César','Davi','Eric','Flávio','Guilherme',
    'Hudson','Ivan','Jefferson','Kayke','Luan','Murilo','Nilton','Olavo',
    'Patrick','Quirino','Ruan','Sávio','Túlio','Ubiratan','Valmir','Wanderson',
    'Yago','Zé Carlos','Ademir','Bebeto','Cristian','Danilo','Everton',
    'Fernandinho','Gerson','Hulk','Isaque','Jadson','Kleber','Leo','Mauro'
  ];
  const LAST_NAMES = [
    'Silva','Santos','Oliveira','Souza','Rodrigues','Ferreira','Alves',
    'Pereira','Lima','Gomes','Costa','Ribeiro','Martins','Carvalho','Almeida',
    'Lopes','Sousa','Fernandes','Vieira','Barbosa','Rocha','Dias','Nascimento',
    'Andrade','Moreira','Nunes','Marques','Machado','Mendes','Freitas',
    'Cardoso','Ramos','Gonçalves','Araújo','Cavalcanti','Rezende','Teixeira',
    'Moraes','Correia','Miranda','Figueiredo','Pinto','Borges','Campos',
    'Castro','Cruz','Dantas','Esposito','Fogaça','Guimarães','Henrique',
    'Izidoro','Jardim','Kaminski','Lacerda','Matos','Nogueira','Orsi',
    'Paixão','Quintela','Rangel','Soares','Torres','Uchoa','Valente',
    'Xavier','Yunes','Zamora','Abreu','Brito','Cerqueira','Domingues'
  ];
  const NATIONALITIES = [
    'Brasileiro','Argentino','Colombiano','Uruguaio','Chileno','Peruano',
    'Venezolano','Paraguaio','Boliviano','Equatoriano','Português','Espanhol',
    'Francês','Italiano','Alemão','Holandês','Inglês','Belga','Croata','Senegalês'
  ];

  // ── Clubs ────────────────────────────────────────────────────
  const SERIE_A_CLUBS = [
    { nome:'Flamengo',      escudo:'🔴⚫', cidade:'Rio de Janeiro', estadio:'Maracanã',          orcamento:120000000, reputacao:95, torcida:800000 },
    { nome:'Palmeiras',     escudo:'🟢',   cidade:'São Paulo',      estadio:'Allianz Parque',     orcamento:110000000, reputacao:93, torcida:700000 },
    { nome:'Corinthians',   escudo:'⚫⚪', cidade:'São Paulo',      estadio:'Neo Química Arena',  orcamento:90000000,  reputacao:91, torcida:750000 },
    { nome:'São Paulo',     escudo:'🔴⚪', cidade:'São Paulo',      estadio:'MorumBIS',           orcamento:85000000,  reputacao:90, torcida:680000 },
    { nome:'Santos',        escudo:'⚪⚫', cidade:'Santos',         estadio:'Vila Belmiro',       orcamento:70000000,  reputacao:87, torcida:500000 },
    { nome:'Grêmio',        escudo:'🔵⚫', cidade:'Porto Alegre',   estadio:'Arena do Grêmio',    orcamento:75000000,  reputacao:88, torcida:550000 },
    { nome:'Internacional', escudo:'🔴',   cidade:'Porto Alegre',   estadio:'Beira-Rio',          orcamento:80000000,  reputacao:89, torcida:570000 },
    { nome:'Atletico-MG',  escudo:'⚫🔲', cidade:'Belo Horizonte',  estadio:'Arena MRV',          orcamento:95000000,  reputacao:92, torcida:600000 },
    { nome:'Fluminense',    escudo:'🔴🟢', cidade:'Rio de Janeiro', estadio:'Maracanã',           orcamento:72000000,  reputacao:86, torcida:480000 },
    { nome:'Vasco',         escudo:'⚫⚪', cidade:'Rio de Janeiro', estadio:'São Januário',        orcamento:65000000,  reputacao:84, torcida:510000 },
    { nome:'Botafogo',      escudo:'⚫⚪', cidade:'Rio de Janeiro', estadio:'Nilton Santos',       orcamento:68000000,  reputacao:85, torcida:490000 },
    { nome:'Cruzeiro',      escudo:'🔵',   cidade:'Belo Horizonte',  estadio:'Mineirão',           orcamento:70000000,  reputacao:86, torcida:520000 },
    { nome:'Athletico-PR',  escudo:'🔴⚫', cidade:'Curitiba',       estadio:'Ligga Arena',        orcamento:62000000,  reputacao:83, torcida:420000 },
    { nome:'Coritiba',      escudo:'🟢⚪', cidade:'Curitiba',       estadio:'Couto Pereira',      orcamento:45000000,  reputacao:78, torcida:320000 },
    { nome:'Fortaleza',     escudo:'🔴🔵', cidade:'Fortaleza',      estadio:'Castelão',           orcamento:55000000,  reputacao:80, torcida:370000 },
    { nome:'Ceará',         escudo:'⚫⚪', cidade:'Fortaleza',      estadio:'Castelão',           orcamento:48000000,  reputacao:79, torcida:340000 },
    { nome:'Bahia',         escudo:'🔵🔴', cidade:'Salvador',       estadio:'Arena Fonte Nova',   orcamento:52000000,  reputacao:80, torcida:380000 },
    { nome:'Sport',         escudo:'🔴⚫', cidade:'Recife',         estadio:'Ilha do Retiro',     orcamento:42000000,  reputacao:77, torcida:310000 },
    { nome:'Goiás',         escudo:'🟢⚪', cidade:'Goiânia',        estadio:'Serrinha',           orcamento:40000000,  reputacao:76, torcida:280000 },
    { nome: 'Bragantino', escudo: '🔴⚫', cidade: 'Bragança Paulista', estadio: 'Nabi Abi Chedid', orcamento: 60000000, reputacao: 82, torcida: 290000 }
  ];

  const SERIE_B_CLUBS = [
    { nome:'América-MG',    escudo:'🟢⚫', cidade:'Belo Horizonte',  estadio:'Arena Independência',orcamento:35000000, reputacao:74, torcida:250000 },
    { nome:'Ponte Preta',   escudo:'⚫⚪', cidade:'Campinas',        estadio:'Moisés Lucarelli',   orcamento:28000000, reputacao:70, torcida:200000 },
    { nome:'Guarani',       escudo:'🟢',   cidade:'Campinas',        estadio:'Brinco de Ouro',     orcamento:25000000, reputacao:68, torcida:180000 },
    { nome:'Chapecoense',   escudo:'🟢',   cidade:'Chapecó',         estadio:'Arena Condá',        orcamento:26000000, reputacao:69, torcida:190000 },
    { nome:'Avaí',          escudo:'🔵',   cidade:'Florianópolis',   estadio:'Ressacada',          orcamento:24000000, reputacao:68, torcida:175000 },
    { nome:'Figueirense',   escudo:'⚫⚪', cidade:'Florianópolis',   estadio:'Orlando Scarpelli',  orcamento:22000000, reputacao:66, torcida:160000 },
    { nome:'CRB',           escudo:'🔵🔴', cidade:'Maceió',         estadio:'Rei Pelé',           orcamento:20000000, reputacao:65, torcida:150000 },
    { nome:'CSA',           escudo:'🔵',   cidade:'Maceió',         estadio:'Rei Pelé',           orcamento:19000000, reputacao:64, torcida:145000 },
    { nome:'Náutico',       escudo:'🔴⚫', cidade:'Recife',         estadio:'Aflitos',            orcamento:21000000, reputacao:65, torcida:155000 },
    { nome:'Santa Cruz',    escudo:'🔴⚫', cidade:'Recife',         estadio:'Arruda',             orcamento:18000000, reputacao:63, torcida:140000 },
    { nome:'Sampaio Corrêa',escudo:'🔵🔴', cidade:'São Luís',       estadio:'Castelão MA',        orcamento:17000000, reputacao:62, torcida:130000 },
    { nome:'Vila Nova',     escudo:'🔴⚪', cidade:'Goiânia',        estadio:'Serra Dourada',      orcamento:18000000, reputacao:63, torcida:135000 },
    { nome:'ABC',           escudo:'🔴⚫', cidade:'Natal',          estadio:'Frasqueirão',        orcamento:16000000, reputacao:61, torcida:125000 },
    { nome:'Ituano',        escudo:'🔴',   cidade:'Itu',            estadio:'Novelli Júnior',     orcamento:15000000, reputacao:60, torcida:110000 },
    { nome:'Tombense',      escudo:'⚫🟡', cidade:'Tombos',         estadio:'Antônio Guimarães',  orcamento:14000000, reputacao:59, torcida:100000 },
    { nome:'Londrina',      escudo:'🔴⚫', cidade:'Londrina',       estadio:'Estádio do Café',    orcamento:16000000, reputacao:61, torcida:120000 },
    { nome:'Criciúma',      escudo:'🟡⚫', cidade:'Criciúma',       estadio:'Heriberto Hülse',    orcamento:17000000, reputacao:62, torcida:130000 },
    { nome:'Operário-PR',   escudo:'⚫⚪', cidade:'Ponta Grossa',   estadio:'Germano Krüger',     orcamento:15000000, reputacao:60, torcida:115000 },
    { nome:'Botafogo-SP',   escudo:'⚫⚪', cidade:'Ribeirão Preto', estadio:'Santa Cruz',         orcamento:16000000, reputacao:61, torcida:118000 },
    { nome:'Paysandu',      escudo:'🔵',   cidade:'Belém',          estadio:'Curuzu',             orcamento:14000000, reputacao:59, torcida:105000 },
  ];

  const POSITIONS = ['GK','LB','CB','CB','RB','CDM','CM','CAM','LW','RW','ST'];
  const POS_GROUPS = {
    GK:['GK'], DEF:['LB','CB','RB'], MID:['CDM','CM','CAM'], ATT:['LW','RW','ST']
  };

  function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function generateName() {
    return pick(FIRST_NAMES) + ' ' + pick(LAST_NAMES);
  }

  function overallByReputation(rep, pos) {
    // Base range from reputation
    let base = Math.floor(rep * 0.65);
    let variance = 18;
    let ovr = base + rand(-variance, variance);
    ovr = Math.max(50, Math.min(88, ovr));
    return ovr;
  }

  function generatePlayer(id, clubId, rep, forcedPos = null) {
    const pos = forcedPos || pick(POSITIONS);
    const age = rand(17, 35);
    const ovr = overallByReputation(rep, pos);
    // Potential: young players can grow more
    let pot = ovr;
    if (age <= 22) pot = Math.min(95, ovr + rand(5, 25));
    else if (age <= 26) pot = Math.min(92, ovr + rand(0, 12));
    else if (age <= 30) pot = Math.min(88, ovr + rand(0, 5));
    else pot = ovr;

    const valorBase = (ovr - 50) * 500000 * (age < 24 ? 1.5 : age > 30 ? 0.6 : 1.0);
    const valor = Math.max(200000, Math.floor(valorBase * (0.8 + Math.random() * 0.4) / 100000) * 100000);
    const salario = Math.floor(valor * 0.04 / 1000) * 1000;

    return {
      id,
      nome: generateName(),
      idade: age,
      nacionalidade: pick(NATIONALITIES),
      posicao: pos,
      numero: rand(1, 99),
      overall: ovr,
      potencial: pot,
      valorMercado: valor,
      salario: salario,
      moral: rand(60, 100),
      energia: rand(70, 100),
      forma: rand(50, 100),
      lesao: null,
      suspensao: 0,
      clubId: clubId,
      contrato: rand(1, 4), // seasons remaining
      gols: 0,
      assistencias: 0,
      jogos: 0,
      cartoesAmarelos: 0,
      cartoesVermelhos: 0,
      evolucaoSeason: 0,
    };
  }

  function buildPositionSet(formation) {
    const sets = {
      '4-4-2':   ['GK','LB','CB','CB','RB','LW','CM','CM','RW','ST','ST'],
      '4-3-3':   ['GK','LB','CB','CB','RB','CDM','CM','CM','LW','ST','RW'],
      '4-2-3-1': ['GK','LB','CB','CB','RB','CDM','CDM','CAM','LW','RW','ST'],
      '4-5-1':   ['GK','LB','CB','CB','RB','LW','CDM','CM','CM','RW','ST'],
      '3-5-2':   ['GK','CB','CB','CB','LB','CDM','CM','CM','RB','ST','ST'],
      '3-4-3':   ['GK','CB','CB','CB','LW','CM','CM','RW','LW','ST','RW'],
      '5-3-2':   ['GK','LB','CB','CB','CB','RB','CDM','CM','CAM','ST','ST'],
      '5-4-1':   ['GK','LB','CB','CB','CB','RB','LW','CM','CM','RW','ST'],
    };
    return sets[formation] || sets['4-3-3'];
  }

  function generateSquad(clubId, rep, startId) {
    const players = [];
    const posReqs = ['GK','GK','LB','LB','CB','CB','CB','RB','RB','CDM','CDM','CM','CM','CM','CAM','CAM','LW','LW','RW','RW','ST','ST','ST'];
    // Fill to 25
    while (posReqs.length < 25) posReqs.push(pick(POSITIONS));

    for (let i = 0; i < 25; i++) {
      players.push(generatePlayer(startId + i, clubId, rep, posReqs[i]));
    }
    return players;
  }

  function buildInitialData() {
    const clubs = [];
    const allPlayers = [];
    let playerId = 1;
    let clubId = 1;

    SERIE_A_CLUBS.forEach(cd => {
      const club = { ...cd, id: clubId, serie: 'A',
        titulares: [], reservas: [], formacao: '4-3-3',
        mentalidade: 'Equilibrada', estilo: 'Posse de Bola', intensidade: 60,
        vitorias: 0, empates: 0, derrotas: 0, gp: 0, gc: 0, pontos: 0, jogos: 0,
        caixa: cd.orcamento, historia: [] };
      const squad = generateSquad(clubId, cd.reputacao, playerId);
      playerId += squad.length;
      allPlayers.push(...squad);
      // Set default lineup by formation
      const posSet = buildPositionSet(club.formacao);
      club.titulares = squad.slice(0, 11).map((p, i) => ({ ...p, slotPos: posSet[i] })).map(p => p.id);
      club.reservas  = squad.slice(11, 18).map(p => p.id);
      clubs.push(club);
      clubId++;
    });

    SERIE_B_CLUBS.forEach(cd => {
      const club = { ...cd, id: clubId, serie: 'B',
        titulares: [], reservas: [], formacao: '4-4-2',
        mentalidade: 'Equilibrada', estilo: 'Contra-Ataque', intensidade: 55,
        vitorias: 0, empates: 0, derrotas: 0, gp: 0, gc: 0, pontos: 0, jogos: 0,
        caixa: cd.orcamento, historia: [] };
      const squad = generateSquad(clubId, cd.reputacao, playerId);
      playerId += squad.length;
      allPlayers.push(...squad);
      club.titulares = squad.slice(0, 11).map(p => p.id);
      club.reservas  = squad.slice(11, 18).map(p => p.id);
      clubs.push(club);
      clubId++;
    });

    return { clubs, players: allPlayers, nextPlayerId: playerId, nextClubId: clubId };
  }

  function generateYouthPlayer(nextId) {
    const pos = pick(POSITIONS);
    const age = rand(16, 19);
    const ovr = rand(52, 68);
    const pot = Math.min(94, ovr + rand(10, 30));
    const valor = rand(100000, 800000);
    return {
      id: nextId,
      nome: generateName(),
      idade: age,
      nacionalidade: pick(NATIONALITIES),
      posicao: pos,
      numero: rand(1, 99),
      overall: ovr,
      potencial: pot,
      valorMercado: valor,
      salario: Math.floor(valor * 0.05 / 500) * 500,
      moral: rand(70, 95),
      energia: 100,
      forma: rand(55, 80),
      lesao: null,
      suspensao: 0,
      clubId: null,
      contrato: rand(2, 4),
      gols: 0, assistencias: 0, jogos: 0,
      cartoesAmarelos: 0, cartoesVermelhos: 0,
      evolucaoSeason: 0,
    };
  }

  return {
    POSITIONS,
    POS_GROUPS,
    buildInitialData,
    generatePlayer,
    generateYouthPlayer,
    generateName,
    buildPositionSet,
    rand,
    pick,
    NATIONALITIES,
  };
})();
