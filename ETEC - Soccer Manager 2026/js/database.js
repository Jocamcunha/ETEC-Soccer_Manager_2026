'use strict';

/**
 * DATABASE.JS — Banco de dados inicial do jogo
 * Inclui: clubes (Série A, B, C, D), geradores de jogadores com atributos
 * expandidos (técnicos, mentais, táticos), funções naturais por posição.
 */
const DB = (() => {

  const FIRST_NAMES = [
    'Lucas','Gabriel','Matheus','Pedro','Rafael','Diego','Felipe','Bruno',
    'André','Carlos','Gustavo','Leandro','Rodrigo','João','Thiago','Victor',
    'Enzo','Nicolas','Alan','Arthur','Caio','Daniel','Eduardo','Fábio',
    'Henrique','Igor','Jorge','Kevin','Luan','Marcos','Nathan','Otávio',
    'Paulo','Renato','Sandro','Tiago','Ulisses','Vinícius','Wagner','Xavier',
    'Alessandro','Bernardo','César','Davi','Eric','Flávio','Guilherme',
    'Hudson','Ivan','Jefferson','Kayke','Murilo','Nilton','Olavo',
    'Patrick','Quirino','Ruan','Sávio','Túlio','Ubiratan','Valmir','Wanderson',
    'Yago','Zé Carlos','Ademir','Bebeto','Cristian','Danilo','Everton',
    'Fernandinho','Gerson','Hulk','Isaque','Jadson','Kleber','Leo','Mauro',
    'Neymar','Rivaldo','Ronaldo','Robinho','Kaká','Zico','Romário','Roberto',
    'Willian','Alex','Anderson','Elias','Ramires','Casemiro','Firmino','Allan',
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
    'Xavier','Yunes','Zamora','Abreu','Brito','Cerqueira','Domingues',
    'Júnior','Neto','Filho','Cunha','Batista','Monteiro','Melo','Pires',
  ];

  const NATIONALITIES = [
    'Brasileiro','Argentino','Colombiano','Uruguaio','Chileno','Peruano',
    'Venezolano','Paraguaio','Boliviano','Equatoriano','Português','Espanhol',
    'Francês','Italiano','Alemão','Holandês','Inglês','Belga','Croata','Senegalês',
    'Costa-Riquenho','Mexicano','Norte-Americano','Japonês','Coreano',
  ];

  // ── COMPORTAMENTOS ─────────────────────────────────────────────────────────
  const COMPORTAMENTOS_POOL = [
    'agressivo','provocador','líder','super-substituto','arrisca-muito',
    'evita-riscos','especialista-bolas-paradas','dedicado','preguiçoso',
    'experiente','nervoso','concentrado','cabeça-quente','jogador-de-copa',
  ];

  // ── SÉRIE A ───────────────────────────────────────────────────────────────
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
    { nome:'Vasco',         escudo:'⚫⚪', cidade:'Rio de Janeiro', estadio:'São Januário',       orcamento:65000000,  reputacao:84, torcida:510000 },
    { nome:'Botafogo',      escudo:'⚫⚪', cidade:'Rio de Janeiro', estadio:'Nilton Santos',      orcamento:68000000,  reputacao:85, torcida:490000 },
    { nome:'Cruzeiro',      escudo:'🔵',   cidade:'Belo Horizonte', estadio:'Mineirão',           orcamento:70000000,  reputacao:86, torcida:520000 },
    { nome:'Athletico-PR',  escudo:'🔴⚫', cidade:'Curitiba',       estadio:'Ligga Arena',        orcamento:62000000,  reputacao:83, torcida:420000 },
    { nome:'Coritiba',      escudo:'🟢⚪', cidade:'Curitiba',       estadio:'Couto Pereira',      orcamento:45000000,  reputacao:78, torcida:320000 },
    { nome:'Fortaleza',     escudo:'🔴🔵', cidade:'Fortaleza',      estadio:'Castelão',           orcamento:55000000,  reputacao:80, torcida:370000 },
    { nome:'Ceará',         escudo:'⚫⚪', cidade:'Fortaleza',      estadio:'Castelão',           orcamento:48000000,  reputacao:79, torcida:340000 },
    { nome:'Bahia',         escudo:'🔵🔴', cidade:'Salvador',       estadio:'Arena Fonte Nova',   orcamento:52000000,  reputacao:80, torcida:380000 },
    { nome:'Sport',         escudo:'🔴⚫', cidade:'Recife',         estadio:'Ilha do Retiro',     orcamento:42000000,  reputacao:77, torcida:310000 },
    { nome:'Goiás',         escudo:'🟢⚪', cidade:'Goiânia',        estadio:'Serrinha',           orcamento:40000000,  reputacao:76, torcida:280000 },
    { nome:'Bragantino',   escudo:'🔴⚫', cidade:'Bragança Paulista',estadio:'Nabi Abi Chedid',  orcamento:60000000,  reputacao:82, torcida:290000 },
  ];

  const SERIE_B_CLUBS = [
    { nome:'América-MG',    escudo:'🟢⚫', cidade:'Belo Horizonte', estadio:'Arena Independência',orcamento:35000000, reputacao:74, torcida:250000 },
    { nome:'Ponte Preta',   escudo:'⚫⚪', cidade:'Campinas',       estadio:'Moisés Lucarelli',   orcamento:28000000, reputacao:70, torcida:200000 },
    { nome:'Guarani',       escudo:'🟢',   cidade:'Campinas',       estadio:'Brinco de Ouro',     orcamento:25000000, reputacao:68, torcida:180000 },
    { nome:'Chapecoense',   escudo:'🟢',   cidade:'Chapecó',        estadio:'Arena Condá',        orcamento:26000000, reputacao:69, torcida:190000 },
    { nome:'Avaí',          escudo:'🔵',   cidade:'Florianópolis',  estadio:'Ressacada',          orcamento:24000000, reputacao:68, torcida:175000 },
    { nome:'Figueirense',   escudo:'⚫⚪', cidade:'Florianópolis',  estadio:'Orlando Scarpelli',  orcamento:22000000, reputacao:66, torcida:160000 },
    { nome:'CRB',           escudo:'🔵🔴', cidade:'Maceió',        estadio:'Rei Pelé',           orcamento:20000000, reputacao:65, torcida:150000 },
    { nome:'CSA',           escudo:'🔵',   cidade:'Maceió',        estadio:'Rei Pelé',           orcamento:19000000, reputacao:64, torcida:145000 },
    { nome:'Náutico',       escudo:'🔴⚫', cidade:'Recife',        estadio:'Aflitos',            orcamento:21000000, reputacao:65, torcida:155000 },
    { nome:'Santa Cruz',    escudo:'🔴⚫', cidade:'Recife',        estadio:'Arruda',             orcamento:18000000, reputacao:63, torcida:140000 },
    { nome:'Sampaio Corrêa',escudo:'🔵🔴', cidade:'São Luís',      estadio:'Castelão MA',        orcamento:17000000, reputacao:62, torcida:130000 },
    { nome:'Vila Nova',     escudo:'🔴⚪', cidade:'Goiânia',       estadio:'Serra Dourada',      orcamento:18000000, reputacao:63, torcida:135000 },
    { nome:'ABC',           escudo:'🔴⚫', cidade:'Natal',         estadio:'Frasqueirão',        orcamento:16000000, reputacao:61, torcida:125000 },
    { nome:'Ituano',        escudo:'🔴',   cidade:'Itu',           estadio:'Novelli Júnior',     orcamento:15000000, reputacao:60, torcida:110000 },
    { nome:'Tombense',      escudo:'⚫🟡', cidade:'Tombos',        estadio:'Antônio Guimarães',  orcamento:14000000, reputacao:59, torcida:100000 },
    { nome:'Londrina',      escudo:'🔴⚫', cidade:'Londrina',      estadio:'Estádio do Café',    orcamento:16000000, reputacao:61, torcida:120000 },
    { nome:'Criciúma',      escudo:'🟡⚫', cidade:'Criciúma',      estadio:'Heriberto Hülse',    orcamento:17000000, reputacao:62, torcida:130000 },
    { nome:'Operário-PR',   escudo:'⚫⚪', cidade:'Ponta Grossa',  estadio:'Germano Krüger',     orcamento:15000000, reputacao:60, torcida:115000 },
    { nome:'Botafogo-SP',   escudo:'⚫⚪', cidade:'Ribeirão Preto',estadio:'Santa Cruz',         orcamento:16000000, reputacao:61, torcida:118000 },
    { nome:'Paysandu',      escudo:'🔵',   cidade:'Belém',         estadio:'Curuzu',             orcamento:14000000, reputacao:59, torcida:105000 },
  ];

  const SERIE_C_CLUBS = [
    { nome:'Remo',          escudo:'🔵',   cidade:'Belém',         estadio:'Baenão',             orcamento:8000000,  reputacao:55, torcida:80000 },
    { nome:'Mirassol',      escudo:'🟡🔵', cidade:'Mirassol',      estadio:'Maião',              orcamento:7000000,  reputacao:53, torcida:60000 },
    { nome:'Ferroviária',   escudo:'🔴⚫', cidade:'Araraquara',    estadio:'Fonte Luminosa',     orcamento:6500000,  reputacao:52, torcida:55000 },
    { nome:'Botafogo-PB',   escudo:'⚫⚪', cidade:'João Pessoa',   estadio:'Almeidão',           orcamento:6000000,  reputacao:51, torcida:50000 },
    { nome:'Confiança',     escudo:'🔵🔴', cidade:'Aracaju',       estadio:'João Hora',          orcamento:5500000,  reputacao:50, torcida:45000 },
    { nome:'Manaus',        escudo:'🟡⚫', cidade:'Manaus',        estadio:'Carlos Zamith',      orcamento:5000000,  reputacao:49, torcida:40000 },
    { nome:'Altos',         escudo:'🔵',   cidade:'Teresina',      estadio:'Lindolfo Monteiro',  orcamento:4500000,  reputacao:48, torcida:35000 },
    { nome:'Brasil de Pelotas',escudo:'⚫🔴', cidade:'Pelotas',   estadio:'Bento Freitas',      orcamento:5000000,  reputacao:49, torcida:38000 },
    { nome:'Aparecidense',  escudo:'🟢🔵', cidade:'Aparecida de Goiânia',estadio:'Aníbal Batista',orcamento:4000000, reputacao:47, torcida:32000 },
    { nome:'São José',      escudo:'🔵⚪', cidade:'Porto Alegre',  estadio:'Francisco Novelletto',orcamento:4500000, reputacao:48, torcida:36000 },
  ];

  const SERIE_D_CLUBS = [
    { nome:'Ypiranga',      escudo:'🔴⚪', cidade:'Erechim',       estadio:'Colosso da Lagoa',   orcamento:2000000, reputacao:42, torcida:20000 },
    { nome:'4 de Julho',    escudo:'🔴⚫', cidade:'Picos',         estadio:'Helvídio Nunes',     orcamento:1800000, reputacao:40, torcida:18000 },
    { nome:'Ceilândia',     escudo:'🔴',   cidade:'Brasília',      estadio:'SRTN',               orcamento:1500000, reputacao:38, torcida:15000 },
    { nome:'Real Noroeste', escudo:'🟢⚪', cidade:'Água Boa',      estadio:'Edmir Melo',         orcamento:1200000, reputacao:36, torcida:12000 },
    { nome:'Atlético-AC',   escudo:'⚫🟡', cidade:'Rio Branco',    estadio:'Arena da Floresta',  orcamento:1000000, reputacao:34, torcida:10000 },
  ];

  const POSITIONS = ['GK','LB','CB','CB','RB','CDM','CM','CAM','LW','RW','ST'];

  const POS_GROUPS = {
    GK:['GK'], DEF:['LB','CB','RB'], MID:['CDM','CM','CAM'], ATT:['LW','RW','ST']
  };

  function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function generateName() { return pick(FIRST_NAMES) + ' ' + pick(LAST_NAMES); }

  // ── Gerar atributos técnicos expandidos ────────────────────────────────────
  function generateAttributes(ovr, pos, age) {
    const base = ovr;
    const variance = () => rand(-8, 8);
    const group = pos === 'GK' ? 'GK'
      : ['LB','CB','RB'].includes(pos) ? 'DEF'
      : ['CDM','CM','CAM'].includes(pos) ? 'MID' : 'ATT';

    // Pesos por grupo/posição
    const weights = {
      GK:  {finalizacao:0.2,passe:0.5,cruzamento:0.2,drible:0.3,cabeceio:0.6,defesaGol:1.4,reflexo:1.4,posicionamento:1.2,colocacao:1.0,
            decisao:0.9,concentracao:1.2,coragem:1.0,lideranca:0.7,trabalhoEquipe:1.0,posicionamentoTat:1.0,cobertura:0.4,movimentacao:0.4,marcacao:0.5},
      DEF: {finalizacao:0.3,passe:0.7,cruzamento:0.5,drible:0.5,cabeceio:1.2,defesaGol:0.2,reflexo:0.2,posicionamento:0.9,colocacao:0.8,
            decisao:1.1,concentracao:1.2,coragem:1.2,lideranca:0.8,trabalhoEquipe:1.0,posicionamentoTat:1.2,cobertura:1.3,movimentacao:0.8,marcacao:1.3},
      MID: {finalizacao:0.7,passe:1.3,cruzamento:0.8,drible:1.0,cabeceio:0.7,defesaGol:0.1,reflexo:0.2,posicionamento:0.9,colocacao:1.0,
            decisao:1.3,concentracao:1.1,coragem:0.9,lideranca:0.9,trabalhoEquipe:1.2,posicionamentoTat:1.1,cobertura:0.9,movimentacao:1.1,marcacao:0.9},
      ATT: {finalizacao:1.4,passe:0.8,cruzamento:0.9,drible:1.2,cabeceio:1.0,defesaGol:0.1,reflexo:0.2,posicionamento:1.2,colocacao:1.3,
            decisao:1.1,concentracao:1.0,coragem:1.0,lideranca:0.6,trabalhoEquipe:0.9,posicionamentoTat:1.1,cobertura:0.4,movimentacao:1.3,marcacao:0.4},
    };

    const w = weights[group] || weights.MID;
    const attrs = {};
    for (const [key, weight] of Object.entries(w)) {
      let val = Math.round(base * weight * 0.9 + variance() * weight);
      val = Math.max(1, Math.min(20, val));
      // Jovens têm mais variância
      if (age <= 21) val = Math.max(1, Math.min(20, val + rand(-3, 3)));
      attrs[key] = val;
    }
    return attrs;
  }

  // ── Gerar comportamentos aleatórios ───────────────────────────────────────
  function generateComportamentos() {
    const count = rand(1, 2);
    const pool = [...COMPORTAMENTOS_POOL];
    const result = [];
    for (let i = 0; i < count; i++) {
      const idx = rand(0, pool.length - 1);
      result.push(...pool.splice(idx, 1));
    }
    return result;
  }

  function overallByReputation(rep) {
    let base = Math.floor(rep * 0.65);
    let ovr = base + rand(-18, 18);
    return Math.max(50, Math.min(88, ovr));
  }

  function generatePlayer(id, clubId, rep, forcedPos = null) {
    const pos = forcedPos || pick(POSITIONS);
    const age = rand(17, 35);
    const ovr = overallByReputation(rep);

    // Potencial
    let pot = ovr;
    if (age <= 22) pot = Math.min(95, ovr + rand(5, 25));
    else if (age <= 26) pot = Math.min(92, ovr + rand(0, 12));
    else if (age <= 30) pot = Math.min(88, ovr + rand(0, 5));
    else pot = ovr;

    const ageMul = age < 24 ? 1.5 : age > 30 ? 0.6 : 1.0;
    const valorBase = (ovr - 50) * 500000 * ageMul;
    const valor = Math.max(200000, Math.floor(valorBase * (0.8 + Math.random() * 0.4) / 100000) * 100000);
    const salario = Math.max(2000, Math.floor(valor * 0.04 / 1000) * 1000);

    // Função natural
    const naturalRoles = Roles.getRolesForPos(pos);
    const funcaoNatural = naturalRoles.length > 0 ? pick(naturalRoles) : null;

    const player = {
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
      contrato: rand(1, 4),
      // Estatísticas da temporada
      gols: 0,
      assistencias: 0,
      jogos: 0,
      cartoesAmarelos: 0,
      cartoesVermelhos: 0,
      evolucaoSeason: 0,
      notaMedia: 6.0,
      notasPartidas: [],
      // Historial de estatísticas por temporada
      historicoStats: [],
      // Atributos expandidos
      atributos: generateAttributes(ovr, pos, age),
      // Comportamentos
      comportamentos: generateComportamentos(),
      // Função natural e atual
      funcaoNatural: funcaoNatural,
      funcaoAtual: funcaoNatural,
      // Relações interpessoais
      relacoes: null, // inicializado por Relationships.ensureRelations()
      // Controle de minutos sem jogar
      jogosSemanaSemTitular: 0,
      jogosConsecutivos: 0,
    };

    return player;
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

    const allClubDefs = [
      ...SERIE_A_CLUBS.map(c => ({...c, serie:'A'})),
      ...SERIE_B_CLUBS.map(c => ({...c, serie:'B'})),
      ...SERIE_C_CLUBS.map(c => ({...c, serie:'C'})),
      ...SERIE_D_CLUBS.map(c => ({...c, serie:'D'})),
    ];

    allClubDefs.forEach(cd => {
      const club = {
        ...cd, id: clubId,
        titulares: [], reservas: [], formacao: '4-3-3',
        mentalidade: 'Equilibrada', estilo: 'Posse de Bola', intensidade: 60,
        vitorias: 0, empates: 0, derrotas: 0, gp: 0, gc: 0, pontos: 0, jogos: 0,
        caixa: cd.orcamento,
        orcamentoTransferencias: Math.floor(cd.orcamento * 0.3),
        orcamentoSalarial: Math.floor(cd.orcamento * 0.05),
        historia: [],
        // Táticas por posição com funções individuais
        funcoesTitulares: {},
        patrocinadores: [],
        formaRecente: [],
      };

      const squad = generateSquad(clubId, cd.reputacao, playerId);
      playerId += squad.length;
      allPlayers.push(...squad);

      const posSet = buildPositionSet(club.formacao);
      club.titulares = squad.slice(0, 11).map(p => p.id);
      club.reservas  = squad.slice(11, 18).map(p => p.id);
      // Mapear funções padrão para titulares
      squad.slice(0, 11).forEach((p, i) => {
        const slotPos = posSet[i];
        const roleOpts = Roles.getRolesForPos(slotPos);
        club.funcoesTitulares[p.id] = {
          slotPos: slotPos,
          role: roleOpts.length > 0 ? roleOpts[0] : null,
        };
      });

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
    const naturalRoles = Roles.getRolesForPos(pos);
    const funcaoNatural = naturalRoles.length > 0 ? pick(naturalRoles) : null;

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
      salario: Math.max(1500, Math.floor(valor * 0.05 / 500) * 500),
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
      notaMedia: 6.0,
      notasPartidas: [],
      historicoStats: [],
      atributos: generateAttributes(ovr, pos, age),
      comportamentos: generateComportamentos(),
      funcaoNatural: funcaoNatural,
      funcaoAtual: funcaoNatural,
      relacoes: null,
      jogosSemanaSemTitular: 0,
      jogosConsecutivos: 0,
      orcamentoTransferencias: 0,
      orcamentoSalarial: 0,
    };
  }

  return {
    POSITIONS,
    POS_GROUPS,
    COMPORTAMENTOS_POOL,
    buildInitialData,
    generatePlayer,
    generateYouthPlayer,
    generateName,
    buildPositionSet,
    generateAttributes,
    generateComportamentos,
    rand,
    pick,
    NATIONALITIES,
  };

})();
