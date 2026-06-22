'use strict';

const UI = (() => {
  const app = document.getElementById('app');
  let currentPage = 'dashboard';

  // ── Toast ────────────────────────────────────────────────────
  function showToast(msg, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span class="toast-icon">${icons[type] || 'ℹ️'}</span><span>${msg}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('toast-out');
      setTimeout(() => toast.remove(), 320);
    }, 3200);
  }

  // ── Modal ────────────────────────────────────────────────────
  function showModal(title, bodyHTML, size = '') {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal ${size}">
        <div class="modal-header">
          <h2>${title}</h2>
          <button class="modal-close" id="closeModal">✕</button>
        </div>
        <div class="modal-body">${bodyHTML}</div>
      </div>`;
    document.body.appendChild(overlay);
    overlay.querySelector('#closeModal').addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
    return overlay;
  }

  // ── Splash ───────────────────────────────────────────────────
  function renderSplash() {
    app.innerHTML = `
      <div id="screen-splash">
        <div class="splash-logo">
          <span class="logo-icon">⚽</span>
          <h1>FutManager Pro</h1>
          <p>O simulador de futebol mais completo do Brasil</p>
        </div>
        <div class="splash-buttons">
          <button class="btn btn-primary btn-lg" id="btnNewGame">🎮 Novo Jogo</button>
          <button class="btn btn-secondary btn-lg" id="btnContinue" ${Save.hasSave() ? '' : 'disabled'}>📂 Continuar</button>
          <button class="btn btn-ghost btn-lg" id="btnSettings">⚙️ Configurações</button>
        </div>
        <span class="splash-version">v1.0.0 — HTML5 + CSS3 + JS</span>
      </div>`;

    document.getElementById('btnNewGame').addEventListener('click', renderNewGame);
    document.getElementById('btnContinue').addEventListener('click', () => {
      if (Game.loadGame()) { UI.renderMain(); }
      else showToast('Nenhum save encontrado.', 'error');
    });
    document.getElementById('btnSettings').addEventListener('click', () => {
      showModal('Configurações', `
        <div class="form-group"><label>Deletar save</label><button class="btn btn-danger" id="delSave">🗑️ Deletar Save</button></div>
        <p style="margin-top:12px;font-size:0.85rem">FutManager Pro — Desenvolvido em HTML, CSS e JavaScript puro.</p>
      `);
      setTimeout(() => {
        const btn = document.getElementById('delSave');
        if (btn) btn.addEventListener('click', () => {
          Save.deleteSave();
          document.querySelector('.modal-overlay')?.remove();
          renderSplash();
          showToast('Save deletado.', 'info');
        });
      }, 50);
    });
  }

  // ── New Game ─────────────────────────────────────────────────
  function renderNewGame() {
    let step = 1;
    let selectedClub = null;
    let coachName = 'Treinador';
    let difficulty = 'Normal';

    const diffs = [
      { id:'Fácil',    icon:'😊', desc:'IA mais fraca, finanças generosas.' },
      { id:'Normal',   icon:'⚖️',  desc:'Experiência balanceada e realista.' },
      { id:'Difícil',  icon:'💀', desc:'IA agressiva, menos recursos.' },
      { id:'Lendário', icon:'🏆', desc:'Máxima dificuldade. Boa sorte!' },
    ];

    function renderStep() {
      app.innerHTML = `
        <div id="screen-newgame">
          <div class="newgame-container">
            <div class="newgame-header">
              <h1>Novo Jogo</h1>
              <p>Configure sua jornada</p>
            </div>
            <div class="step-indicator">
              <div class="step ${step >= 1 ? 'active' : ''} ${step > 1 ? 'done' : ''}">1</div>
              <div class="step-line ${step > 1 ? 'done' : ''}"></div>
              <div class="step ${step >= 2 ? 'active' : ''} ${step > 2 ? 'done' : ''}">2</div>
              <div class="step-line ${step > 2 ? 'done' : ''}"></div>
              <div class="step ${step >= 3 ? 'active' : ''}">3</div>
            </div>
            <div id="step-content"></div>
          </div>
        </div>`;

      const content = document.getElementById('step-content');

      if (step === 1) {
        const { clubs } = DB.buildInitialData();
        const serieA = clubs.filter(c => c.serie === 'A');
        const serieB = clubs.filter(c => c.serie === 'B');

        content.innerHTML = `
          <h3 style="margin-bottom:12px">Escolha seu Clube</h3>
          <div class="tabs mb-16">
            <button class="tab-btn active" data-tab="ta">Série A (${serieA.length})</button>
            <button class="tab-btn" data-tab="tb">Série B (${serieB.length})</button>
          </div>
          <div class="tab-content">
            <div class="active" data-panel="ta">
              <div class="clubs-grid" id="clubsA">
                ${serieA.map(c => `
                  <div class="club-pick-card" data-clubid="${c.id}" data-name="${c.nome}" data-esc="${c.escudo}" data-serie="A" data-budget="${c.orcamento}">
                    <span class="escudo">${c.escudo}</span>
                    <div class="name">${c.nome}</div>
                    <div class="serie">Série A</div>
                    <div class="budget">${Finance.formatMoney(c.orcamento)}</div>
                  </div>`).join('')}
              </div>
            </div>
            <div data-panel="tb">
              <div class="clubs-grid" id="clubsB">
                ${serieB.map(c => `
                  <div class="club-pick-card" data-clubid="${c.id}" data-name="${c.nome}" data-esc="${c.escudo}" data-serie="B" data-budget="${c.orcamento}">
                    <span class="escudo">${c.escudo}</span>
                    <div class="name">${c.nome}</div>
                    <div class="serie">Série B</div>
                    <div class="budget">${Finance.formatMoney(c.orcamento)}</div>
                  </div>`).join('')}
              </div>
            </div>
          </div>
          <div style="margin-top:20px;text-align:right">
            <button class="btn btn-secondary" id="btnBack0">← Voltar</button>
            <button class="btn btn-primary" id="btnNext1" disabled style="margin-left:8px">Próximo →</button>
          </div>`;

        setupTabs(content);

        content.querySelectorAll('.club-pick-card').forEach(card => {
          card.addEventListener('click', () => {
            content.querySelectorAll('.club-pick-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            selectedClub = {
              id: +card.dataset.clubid,
              nome: card.dataset.name,
              escudo: card.dataset.esc,
              serie: card.dataset.serie,
              budget: +card.dataset.budget,
            };
            document.getElementById('btnNext1').disabled = false;
          });
        });

        document.getElementById('btnBack0').addEventListener('click', renderSplash);
        document.getElementById('btnNext1').addEventListener('click', () => { step = 2; renderStep(); });
      }

      if (step === 2) {
        content.innerHTML = `
          <h3 style="margin-bottom:16px">Nome do Treinador</h3>
          <div class="form-group">
            <label>Seu nome</label>
            <input type="text" class="input" id="coachName" value="${coachName}" placeholder="Nome do treinador" maxlength="30" />
          </div>
          <h3 style="margin:20px 0 12px">Dificuldade</h3>
          <div class="diff-grid">
            ${diffs.map(d => `
              <div class="diff-card ${difficulty === d.id ? 'selected' : ''}" data-diff="${d.id}">
                <span class="diff-icon">${d.icon}</span>
                <h3>${d.id}</h3>
                <p>${d.desc}</p>
              </div>`).join('')}
          </div>
          <div style="margin-top:20px;text-align:right">
            <button class="btn btn-secondary" id="btnBack1">← Voltar</button>
            <button class="btn btn-primary" id="btnNext2" style="margin-left:8px">Próximo →</button>
          </div>`;

        content.querySelectorAll('.diff-card').forEach(card => {
          card.addEventListener('click', () => {
            content.querySelectorAll('.diff-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            difficulty = card.dataset.diff;
          });
        });

        document.getElementById('btnBack1').addEventListener('click', () => { step = 1; renderStep(); });
        document.getElementById('btnNext2').addEventListener('click', () => {
          coachName = document.getElementById('coachName').value.trim() || 'Treinador';
          step = 3; renderStep();
        });
      }

      if (step === 3) {
        content.innerHTML = `
          <div class="card" style="text-align:center;padding:40px">
            <span style="font-size:4rem">${selectedClub.escudo}</span>
            <h2 style="margin:16px 0 8px">${selectedClub.nome}</h2>
            <p>Série ${selectedClub.serie} · Orçamento: ${Finance.formatMoney(selectedClub.budget)}</p>
            <div class="divider"></div>
            <p><strong style="color:var(--text-primary)">Treinador:</strong> ${coachName}</p>
            <p style="margin-top:6px"><strong style="color:var(--text-primary)">Dificuldade:</strong> ${difficulty}</p>
            <div style="margin-top:28px;display:flex;gap:12px;justify-content:center">
              <button class="btn btn-secondary" id="btnBack2">← Voltar</button>
              <button class="btn btn-primary btn-lg" id="btnStart">🚀 Iniciar Jogo!</button>
            </div>
          </div>`;

        document.getElementById('btnBack2').addEventListener('click', () => { step = 2; renderStep(); });
        document.getElementById('btnStart').addEventListener('click', () => {
          Game.newGame(coachName, selectedClub.id, difficulty);
        });
      }
    }

    renderStep();
  }

  // ── Main Layout ──────────────────────────────────────────────
  function renderMain() {
    const state = Game.getState();
    const club  = Game.getClub();
    if (!club) return;

    app.innerHTML = `
      <div id="screen-main">
        <aside class="sidebar">
          <div class="sidebar-header">
            <div class="sidebar-club">
              <span class="escudo">${club.escudo}</span>
              <div class="info">
                <div class="name">${club.nome}</div>
                <div class="role">${state.coachName}</div>
              </div>
            </div>
          </div>
          <nav class="sidebar-nav" id="sidebar-nav">
            <div class="nav-section">
              <div class="nav-section-title">Principal</div>
              <button class="nav-item active" data-page="dashboard"><span class="icon">🏠</span><span>Dashboard</span></button>
              <button class="nav-item" data-page="squad"><span class="icon">👥</span><span>Elenco</span></button>
              <button class="nav-item" data-page="tactics"><span class="icon">📐</span><span>Táticas</span></button>
              <button class="nav-item" data-page="match"><span class="icon">⚽</span><span>Partida</span></button>
            </div>
            <div class="nav-section">
              <div class="nav-section-title">Competições</div>
              <button class="nav-item" data-page="league"><span class="icon">🏆</span><span>Campeonato</span></button>
              <button class="nav-item" data-page="copa"><span class="icon">🥇</span><span>Copa</span></button>
              <button class="nav-item" data-page="scorers"><span class="icon">🎯</span><span>Artilharia</span></button>
            </div>
            <div class="nav-section">
              <div class="nav-section-title">Gestão</div>
              <button class="nav-item" data-page="transfers"><span class="icon">🔄</span><span>Transferências</span></button>
              <button class="nav-item" data-page="finance"><span class="icon">💰</span><span>Finanças</span></button>
              <button class="nav-item" data-page="training"><span class="icon">💪</span><span>Treinos</span></button>
              <button class="nav-item" data-page="history"><span class="icon">📜</span><span>Histórico</span></button>
            </div>
          </nav>
          <div class="sidebar-footer">
            <div class="season-info">
              <div>Temporada <span class="season-val">${state.season}</span></div>
              <div style="margin-top:4px;font-size:0.78rem">Rodada ${state.currentRound} / ${state.totalRounds}</div>
              <div style="margin-top:4px;font-size:0.78rem;color:var(--accent3)">Série ${club.serie}</div>
            </div>
          </div>
        </aside>
        <div class="main-content">
          <div class="page-header" id="page-header">
            <h2 id="page-title">Dashboard</h2>
            <div id="page-actions"></div>
          </div>
          <div class="page-body" id="page-body"></div>
        </div>
      </div>`;

    document.querySelectorAll('.nav-item[data-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentPage = btn.dataset.page;
        renderPage(currentPage);
      });
    });

    renderPage('dashboard');
  }

  function renderPage(page) {
    const titleMap = {
      dashboard:'Dashboard', squad:'Elenco', tactics:'Táticas', match:'Partida',
      league:'Campeonato', copa:'Copa Nacional', scorers:'Artilharia & Assistências',
      transfers:'Mercado de Transferências', finance:'Finanças',
      training:'Centro de Treinamento', history:'Histórico',
    };
    document.getElementById('page-title').textContent = titleMap[page] || page;
    document.getElementById('page-actions').innerHTML = '';

    const pages = {
      dashboard:  renderDashboard,
      squad:      renderSquad,
      tactics:    renderTactics,
      match:      renderMatch,
      league:     renderLeague,
      copa:       renderCopa,
      scorers:    renderScorers,
      transfers:  renderTransfers,
      finance:    renderFinance,
      training:   renderTraining,
      history:    renderHistory,
    };
    const fn = pages[page];
    if (fn) fn();
  }

  // ── Dashboard ────────────────────────────────────────────────
  function renderDashboard() {
    const state = Game.getState();
    const club  = Game.getClub();
    const balance = Finance.formatMoney(club.caixa);
    const table = Teams.getLeagueTable(state, club.serie);
    const myPos = table.findIndex(r => r.id === club.id) + 1;
    const squad = Teams.getClubPlayers(state, club.id);
    const ovr   = Players.getSquadOverall(squad);
    const lastResults = Matches.getUserLastResults(state, 5);
    const next  = League.getNextFixture(state);
    const news  = News.getLatestNews(state, 6);

    const body = document.getElementById('page-body');
    body.innerHTML = `
      <div class="dashboard-grid">
        <div class="stat-card">
          <div class="stat-icon blue">🏅</div>
          <div class="stat-info">
            <div class="label">Posição</div>
            <div class="value">${myPos}º</div>
            <div class="sub">Série ${club.serie}</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon green">💰</div>
          <div class="stat-info">
            <div class="label">Caixa</div>
            <div class="value" style="font-size:1.1rem">${balance}</div>
            <div class="sub">Saldo disponível</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon yellow">⭐</div>
          <div class="stat-info">
            <div class="label">Overall</div>
            <div class="value ${Players.getOverallClass(ovr)}">${ovr}</div>
            <div class="sub">${Players.getOverallLabel(ovr)}</div>
          </div>
        </div>
      </div>

      <div class="grid-2 mt-16">
        <div>
          ${next ? `
            <div class="next-match-card mb-16">
              <div class="card-header">
                <span class="card-title">⚽ Próxima Partida</span>
                <span class="badge badge-blue">Rodada ${next.round}</span>
              </div>
              <div class="match-teams">
                <div class="match-team">
                  <span class="escudo">${next.isHome ? club.escudo : next.opp.escudo}</span>
                  <div class="team-name">${next.isHome ? club.nome : next.opp.nome}</div>
                  <div class="ovr">OVR ${Teams.getSquadOverall(state, next.isHome ? club.id : next.opp.id)}</div>
                </div>
                <div class="match-vs">VS</div>
                <div class="match-team">
                  <span class="escudo">${next.isHome ? next.opp.escudo : club.escudo}</span>
                  <div class="team-name">${next.isHome ? next.opp.nome : club.nome}</div>
                  <div class="ovr">OVR ${Teams.getSquadOverall(state, next.isHome ? next.opp.id : club.id)}</div>
                </div>
              </div>
              <div class="match-info">
                <div class="comp">Série ${next.serie}</div>
                <div class="round">${next.isHome ? '🏠 Jogo em Casa' : '✈️ Jogo Fora'}</div>
              </div>
              <button class="btn btn-primary btn-full mt-12" id="btnPlayMatch">▶️ Jogar Partida</button>
            </div>
          ` : (state.seasonEnded ? `
            <div class="card mb-16 text-center">
              <h3 style="margin-bottom:8px">🏆 Temporada Encerrada!</h3>
              <p>A temporada ${state.season - 1} acabou. Pronto para a próxima?</p>
              <button class="btn btn-success mt-12" id="btnNextSeason">➡️ Próxima Temporada</button>
            </div>
          ` : `<div class="card mb-16 text-center"><p>Nenhuma partida programada.</p></div>`)}

          <div class="card">
            <div class="card-header">
              <span class="card-title">📊 Últimos Resultados</span>
            </div>
            <div class="results-list">
              ${lastResults.length ? lastResults.map(r => {
                const fmt = Matches.formatResultForUser(r, state.userClubId);
                return `<div class="result-item">
                  <span class="result-score ${fmt.outcome}">${fmt.score}</span>
                  <span class="result-opponent">${fmt.oppEsc} ${fmt.oppName}</span>
                  <span class="result-comp">R${fmt.round}</span>
                </div>`;
              }).join('') : '<p style="padding:8px 0">Nenhum resultado ainda.</p>'}
            </div>
          </div>
        </div>
        <div>
          <div class="card mb-16">
            <div class="card-header"><span class="card-title">📋 Classificação</span></div>
            <table>
              <thead><tr><th>#</th><th>Time</th><th>J</th><th>Pts</th><th>SG</th></tr></thead>
              <tbody>
                ${table.slice(0, 6).map((row, i) => {
                  const isMe = row.id === state.userClubId;
                  return `<tr class="${isMe ? 'league-my-team' : ''}">
                    <td>${i + 1}</td>
                    <td>${row.escudo} ${row.nome}</td>
                    <td>${row.j}</td>
                    <td><strong>${row.pts}</strong></td>
                    <td>${row.sg > 0 ? '+' : ''}${row.sg}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
          <div class="card">
            <div class="card-header"><span class="card-title">📰 Notícias</span></div>
            <div class="news-feed">
              ${news.map(n => `
                <div class="news-item ${n.type}">
                  <div class="news-title">${n.title}</div>
                  <div class="news-time">Rodada ${n.round} · Temp ${n.season}</div>
                </div>`).join('') || '<p style="padding:8px 0">Sem notícias.</p>'}
            </div>
          </div>
        </div>
      </div>`;

    const btnPlay = document.getElementById('btnPlayMatch');
    if (btnPlay) btnPlay.addEventListener('click', () => { renderPage('match'); document.querySelector('[data-page="match"]')?.click(); });

    const btnNext = document.getElementById('btnNextSeason');
    if (btnNext) btnNext.addEventListener('click', () => {
      League.advanceSeason(state);
      renderMain();
      showToast('Nova temporada iniciada!', 'success');
    });
  }

  function refreshDashboard() {
    if (currentPage === 'dashboard') renderDashboard();
  }

  // ── Squad ────────────────────────────────────────────────────
  function renderSquad() {
    const state = Game.getState();
    const players = Teams.getClubPlayers(state, state.userClubId)
      .sort((a, b) => b.overall - a.overall);

    const body = document.getElementById('page-body');
    body.innerHTML = `
      <div class="squad-filters">
        <input type="text" class="input search" id="squadSearch" placeholder="🔍 Buscar jogador...">
        <select class="select" id="posFilter" style="width:140px">
          <option value="all">Todas posições</option>
          <option value="GK">Goleiros</option>
          <option value="DEF">Defensores</option>
          <option value="MID">Meio-campistas</option>
          <option value="ATT">Atacantes</option>
        </select>
        <select class="select" id="sortFilter" style="width:160px">
          <option value="ovr">Overall</option>
          <option value="val">Valor</option>
          <option value="age">Idade</option>
          <option value="pot">Potencial</option>
        </select>
      </div>
      <div class="players-grid" id="playersGrid"></div>`;

    function renderGrid() {
      const search = document.getElementById('squadSearch').value.toLowerCase();
      const posF   = document.getElementById('posFilter').value;
      const sortF  = document.getElementById('sortFilter').value;

      let list = [...players];
      if (search) list = list.filter(p => p.nome.toLowerCase().includes(search));
      if (posF !== 'all') list = list.filter(p => {
        if (posF === 'GK')  return p.posicao === 'GK';
        if (posF === 'DEF') return ['LB','CB','RB'].includes(p.posicao);
        if (posF === 'MID') return ['CDM','CM','CAM'].includes(p.posicao);
        if (posF === 'ATT') return ['LW','RW','ST'].includes(p.posicao);
        return true;
      });
      const sorts = {
        ovr: (a, b) => b.overall - a.overall,
        val: (a, b) => b.valorMercado - a.valorMercado,
        age: (a, b) => a.idade - b.idade,
        pot: (a, b) => b.potencial - a.potencial,
      };
      list.sort(sorts[sortF] || sorts.ovr);

      const grid = document.getElementById('playersGrid');
      if (!grid) return;
      grid.innerHTML = list.map(p => {
        const inj  = p.lesao ? '🤕 Lesionado' : '';
        const susp = p.suspensao > 0 ? `🟨 Susp ${p.suspensao}` : '';
        const status = inj || susp || '';
        const isTit = Game.getClub().titulares.includes(p.id);
        return `
          <div class="player-card" data-pid="${p.id}">
            <div class="player-number">${p.numero}</div>
            <div class="player-pos-badge">${p.posicao}</div>
            <div class="player-info">
              <div class="player-name">${p.nome} ${isTit ? '<span class="badge badge-blue" style="font-size:0.68rem">TIT</span>' : ''}</div>
              <div class="player-meta">${p.idade} anos · ${p.nacionalidade}</div>
              <div class="player-stats-row">
                <span class="player-stat-mini">⚡ ${p.energia}%</span>
                <span class="player-stat-mini">😊 ${p.moral}</span>
                ${status ? `<span class="badge badge-red" style="font-size:0.68rem">${status}</span>` : ''}
              </div>
            </div>
            <div class="player-ovr ${Players.getOverallClass(p.overall)}">${p.overall}</div>
            <div class="player-value">${Players.formatValue(p.valorMercado)}</div>
          </div>`;
      }).join('') || '<p style="padding:20px 0;color:var(--text-muted)">Nenhum jogador encontrado.</p>';

      grid.querySelectorAll('.player-card[data-pid]').forEach(card => {
        card.addEventListener('click', () => showPlayerDetail(state, +card.dataset.pid));
      });
    }

    renderGrid();
    document.getElementById('squadSearch').addEventListener('input', renderGrid);
    document.getElementById('posFilter').addEventListener('change', renderGrid);
    document.getElementById('sortFilter').addEventListener('change', renderGrid);

    // Header actions
    document.getElementById('page-actions').innerHTML = `<span class="text-muted font-sm">${players.length} jogadores</span>`;
  }

  function showPlayerDetail(state, playerId) {
    const p = Teams.getPlayerById(state, playerId);
    if (!p) return;
    const club = Game.getClub();
    const isOwn = p.clubId === club.id;

    const modal = showModal(`${p.nome}`, `
      <div class="player-detail-header">
        <div class="player-avatar">👤</div>
        <div class="player-detail-info">
          <h2>${p.nome}</h2>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
            <span class="badge badge-blue">${p.posicao}</span>
            <span class="badge badge-gray">${p.idade} anos</span>
            <span class="badge badge-gray">${p.nacionalidade}</span>
            ${p.lesao ? '<span class="badge badge-red">🤕 Lesionado</span>' : ''}
            ${p.suspensao > 0 ? `<span class="badge badge-yellow">🟨 Susp. ${p.suspensao}R</span>` : ''}
          </div>
        </div>
        <div style="text-align:center">
          <div class="player-ovr ${Players.getOverallClass(p.overall)}" style="font-size:2.5rem">${p.overall}</div>
          <div class="font-xs text-muted">Overall</div>
        </div>
      </div>
      <div class="attrs-grid">
        <div class="attr-item">
          <div class="attr-label">Potencial</div>
          <div class="attr-value ${Players.getOverallClass(p.potencial)}">${p.potencial}</div>
          <div class="attr-bar"><div class="progress-bar"><div class="progress-fill blue" style="width:${p.potencial}%"></div></div></div>
        </div>
        <div class="attr-item">
          <div class="attr-label">Energia</div>
          <div class="attr-value">${p.energia}%</div>
          <div class="attr-bar"><div class="progress-bar"><div class="progress-fill ${p.energia > 70 ? 'green' : p.energia > 40 ? 'yellow' : 'red'}" style="width:${p.energia}%"></div></div></div>
        </div>
        <div class="attr-item">
          <div class="attr-label">Moral</div>
          <div class="attr-value">${p.moral}</div>
          <div class="attr-bar"><div class="progress-bar"><div class="progress-fill ${p.moral > 70 ? 'green' : 'yellow'}" style="width:${p.moral}%"></div></div></div>
        </div>
        <div class="attr-item">
          <div class="attr-label">Forma</div>
          <div class="attr-value">${p.forma}</div>
          <div class="attr-bar"><div class="progress-bar"><div class="progress-fill blue" style="width:${p.forma}%"></div></div></div>
        </div>
        <div class="attr-item">
          <div class="attr-label">Valor de Mercado</div>
          <div class="attr-value text-green">${Players.formatValue(p.valorMercado)}</div>
        </div>
        <div class="attr-item">
          <div class="attr-label">Salário</div>
          <div class="attr-value">${Players.formatSalary(p.salario)}</div>
        </div>
        <div class="attr-item">
          <div class="attr-label">Contrato</div>
          <div class="attr-value">${p.contrato} temporada(s)</div>
        </div>
        <div class="attr-item">
          <div class="attr-label">Gols</div>
          <div class="attr-value text-accent">${p.gols}</div>
        </div>
        <div class="attr-item">
          <div class="attr-label">Assistências</div>
          <div class="attr-value">${p.assistencias}</div>
        </div>
      </div>
      ${isOwn ? `
        <div style="margin-top:20px;display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn btn-danger btn-sm" id="btnSellModal">💸 Vender</button>
          ${club.titulares.includes(p.id)
            ? `<button class="btn btn-secondary btn-sm" id="btnBenchModal">⬇️ Para o Banco</button>`
            : `<button class="btn btn-success btn-sm" id="btnStartModal">⬆️ Titular</button>`}
        </div>` : `
        <div style="margin-top:20px;display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn btn-primary btn-sm" id="btnBuyModal">💰 Comprar</button>
          <button class="btn btn-secondary btn-sm" id="btnLoanModal">🤝 Emprestar</button>
        </div>`}
    `, 'modal-lg');

    setTimeout(() => {
      const btnSell = document.getElementById('btnSellModal');
      if (btnSell) btnSell.addEventListener('click', () => {
        const res = Transfers.sellPlayer(state, p.id);
        modal.remove();
        showToast(res.message, res.success ? 'success' : 'error');
        if (res.success && currentPage === 'squad') renderSquad();
      });

      const btnBench = document.getElementById('btnBenchModal');
      if (btnBench) btnBench.addEventListener('click', () => {
        const c = Game.getClub();
        c.titulares = c.titulares.filter(id => id !== p.id);
        if (!c.reservas.includes(p.id)) c.reservas.push(p.id);
        Save.saveGame(state);
        modal.remove();
        showToast(`${p.nome} movido para o banco.`, 'info');
        if (currentPage === 'squad') renderSquad();
      });

      const btnStart = document.getElementById('btnStartModal');
      if (btnStart) btnStart.addEventListener('click', () => {
        const c = Game.getClub();
        c.reservas = c.reservas.filter(id => id !== p.id);
        if (c.titulares.length < 11) {
          c.titulares.push(p.id);
          Save.saveGame(state);
          modal.remove();
          showToast(`${p.nome} promovido a titular.`, 'success');
          if (currentPage === 'squad') renderSquad();
        } else {
          showToast('Já tem 11 titulares. Remova um primeiro.', 'warning');
        }
      });

      const btnBuy = document.getElementById('btnBuyModal');
      if (btnBuy) btnBuy.addEventListener('click', () => {
        const res = Transfers.buyPlayer(state, p.id);
        modal.remove();
        showToast(res.message, res.success ? 'success' : 'error');
        if (res.success && currentPage === 'transfers') renderTransfers();
      });

      const btnLoan = document.getElementById('btnLoanModal');
      if (btnLoan) btnLoan.addEventListener('click', () => {
        const res = Transfers.loanPlayer(state, p.id);
        modal.remove();
        showToast(res.message, res.success ? 'success' : 'error');
      });
    }, 50);
  }

  // ── Tactics ──────────────────────────────────────────────────────────────
  function renderTactics() {
    const state = Game.getState();
    const club  = Game.getClub();
    // Garante que campos novos existam
    Tactics.ensureTactics(club);
 
    const squad = Teams.getClubPlayers(state, club.id).sort((a, b) => b.overall - a.overall);
    const body  = document.getElementById('page-body');
 
    // Sumário tático
    const summary = Tactics.getTacticSummary(club);
 
    body.innerHTML = `
      <div class="grid-2">
        <!-- Coluna Esquerda: Campo + Formação -->
        <div>
          <div class="card mb-16">
            <div class="card-header"><span class="card-title">⚽ Formação</span></div>
            <div class="formation-select-grid mb-16">
              ${Tactics.FORMATIONS.map(f => `
                <div class="formation-btn ${club.formacao === f ? 'active' : ''}" data-form="${f}">${f}</div>
              `).join('')}
            </div>
            <div class="field-container">
              <div class="field" id="tacticsField"></div>
            </div>
          </div>
 
          <!-- Resumo tático -->
          <div class="card mb-16">
            <div class="card-header"><span class="card-title">📊 Resumo Tático</span></div>
            <div style="display:flex;flex-direction:column;gap:6px">
              ${summary.map(line => `<div style="font-size:0.85rem;color:var(--text-secondary)">${line}</div>`).join('')}
            </div>
          </div>
 
          <!-- Escalação -->
          <div class="card">
            <div class="card-header"><span class="card-title">📋 Escalação</span></div>
            <div id="lineupEditor"></div>
            <button class="btn btn-primary mt-12 btn-full" id="btnAutoLineup">🤖 Escalar Automaticamente</button>
          </div>
        </div>
 
        <!-- Coluna Direita: Todas as Instruções Táticas -->
        <div>
 
          <!-- Mentalidade -->
          <div class="card mb-16">
            <div class="card-header"><span class="card-title">🧠 Mentalidade</span></div>
            <div class="mentality-btns">
              ${Tactics.MENTALITIES.map(m => `
                <button class="mentality-btn ${club.mentalidade === m ? 'active' : ''}" data-ment="${m}">${m}</button>
              `).join('')}
            </div>
          </div>
 
          <!-- Estilo Principal -->
          <div class="card mb-16">
            <div class="card-header"><span class="card-title">🎭 Estilo de Jogo</span></div>
            <div class="style-btns">
              ${Tactics.STYLES.map(s => `
                <button class="style-btn ${club.estilo === s ? 'active' : ''}" data-style="${s}">${s}</button>
              `).join('')}
            </div>
          </div>
 
          <!-- Tabs para os sistemas táticos avançados -->
          <div class="card mb-16">
            <div class="card-header"><span class="card-title">⚙️ Instruções Táticas Avançadas</span></div>
            <div class="tabs mb-12" id="tacticsTabs">
              <button class="tab-btn active" data-tab="tac-estrutura">Estrutura</button>
              <button class="tab-btn" data-tab="tac-construcao">Construção</button>
              <button class="tab-btn" data-tab="tac-defesa">Defesa</button>
              <button class="tab-btn" data-tab="tac-ataque">Ataque</button>
            </div>
 
            <div class="tab-content" id="tacticsTabContent">
 
              <!-- TAB: Estrutura -->
              <div id="tac-estrutura" class="active">
                ${renderOptionGroup('Amplitude da Equipe', 'amplitude', Tactics.AMPLITUDE, club.amplitude)}
                ${renderOptionGroup('Comportamento Sem Bola', 'semBola', Tactics.SEM_BOLA, club.semBola)}
                ${renderOptionGroup('Tipo de Ultrapassagem dos Laterais', 'tipoUltrapassagem', Tactics.TIPO_ULTRAPASSAGEM, club.tipoUltrapassagem)}
              </div>
 
              <!-- TAB: Construção -->
              <div id="tac-construcao">
                ${renderOptionGroup('Estilo de Passe', 'estiloPasse', Tactics.ESTILO_PASSE, club.estiloPasse)}
                ${renderOptionGroup('Foco dos Passes', 'focoPasses', Tactics.FOCO_PASSES, club.focoPasses)}
                ${renderSliderGroup('Construção desde a Defesa', 'construcaoDefesa', club.construcaoDefesa, 'Conservador', 'Profundo')}
                ${renderSliderGroup('Goleiro Participa da Saída', 'goleiroBola', club.goleiroBola, 'Não', 'Sempre')}
                ${renderSliderGroup('Ritmo da Equipe', 'ritmoEquipe', club.ritmoEquipe, 'Lento', 'Acelerado')}
              </div>
 
              <!-- TAB: Defesa -->
              <div id="tac-defesa">
                ${renderOptionGroup('Linha Defensiva', 'linhaDefensiva', Tactics.LINHA_DEFENSIVA, club.linhaDefensiva)}
                ${renderOptionGroup('Linha de Pressão', 'linhaPressao', Tactics.LINHA_PRESSAO, club.linhaPressao)}
                ${renderOptionGroup('Sistema de Marcação', 'marcacao', Tactics.MARCACAO, club.marcacao)}
                ${renderOptionGroup('Comportamento Pós-Perda', 'comportamentoPosPerda', Tactics.COMPORTAMENTO_POS_PERDA, club.comportamentoPosPerda)}
                ${renderOptionGroup('Armadilha de Impedimento', 'armadilhaImpedimento', Tactics.ARMADILHA_IMPEDIMENTO, club.armadilhaImpedimento)}
                ${renderSliderGroup('Intensidade dos Desarmes', 'intensidadeDesarmes', club.intensidadeDesarmes, 'Suave', 'Agressivo')}
              </div>
 
              <!-- TAB: Ataque -->
              <div id="tac-ataque">
                ${renderSliderGroup('Intensidade Geral', 'intensidade', club.intensidade, 'Baixa', 'Máxima')}
                ${renderSliderGroup('Liberdade Criativa', 'liberdadeCriativa', club.liberdadeCriativa, 'Disciplinado', 'Livre')}
                ${renderSliderGroup('Frequência de Cruzamentos', 'frequenciaCruzamentos', club.frequenciaCruzamentos, 'Raramente', 'Frequente')}
                ${renderSliderGroup('Frequência de Chutes de Longa Distância', 'frequenciaChutesLonga', club.frequenciaChutesLonga, 'Raramente', 'Frequente')}
              </div>
 
            </div>
          </div>
 
        </div>
      </div>`;
 
    renderTacticsField(state, club, squad);
    renderLineupEditor(state, club, squad);
    attachTacticsEvents(state, club, squad);
  }
 
  // ── Helpers de renderização de grupos ─────────────────────────────────────
 
  function renderOptionGroup(label, field, options, currentValue) {
    return `
      <div class="form-group" style="margin-bottom:14px">
        <label style="font-size:0.8rem;color:var(--text-muted);font-weight:600;text-transform:uppercase;letter-spacing:.04em">${label}</label>
        <div class="tactic-option-group" data-field="${field}">
          ${options.map(opt => `
            <button class="tactic-opt-btn ${currentValue === opt ? 'active' : ''}" data-val="${opt}">${opt}</button>
          `).join('')}
        </div>
      </div>`;
  }
 
  function renderSliderGroup(label, field, value, labelMin, labelMax) {
    const safeVal = value !== undefined && value !== null ? value : 50;
    return `
      <div class="form-group" style="margin-bottom:14px">
        <label style="font-size:0.8rem;color:var(--text-muted);font-weight:600;text-transform:uppercase;letter-spacing:.04em">${label}</label>
        <div class="tactic-slider-row">
          <span class="tactic-slider-label-min">${labelMin}</span>
          <input type="range" min="0" max="100" value="${safeVal}" data-slider="${field}" style="flex:1">
          <span class="tactic-slider-label-max">${labelMax}</span>
          <span class="tactic-slider-val" id="sliderVal_${field}">${safeVal}</span>
        </div>
      </div>`;
  }
 
  // ── Eventos de Táticas ────────────────────────────────────────────────────
 
  function attachTacticsEvents(state, club, squad) {
    // Formação
    document.querySelectorAll('.formation-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.formation-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        Game.updateTactics({ formacao: btn.dataset.form });
        club.formacao = btn.dataset.form;
        renderTacticsField(state, club, squad);
        renderLineupEditor(state, club, squad);
        refreshTacticSummary(club);
      });
    });
 
    // Mentalidade
    document.querySelectorAll('.mentality-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.mentality-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        club.mentalidade = btn.dataset.ment;
        Game.updateTactics({ mentalidade: btn.dataset.ment });
        refreshTacticSummary(club);
      });
    });
 
    // Estilo
    document.querySelectorAll('.style-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.style-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        club.estilo = btn.dataset.style;
        Game.updateTactics({ estilo: btn.dataset.style });
        refreshTacticSummary(club);
      });
    });
 
    // Grupos de opção (todos os [data-field])
    document.querySelectorAll('.tactic-option-group').forEach(group => {
      const field = group.dataset.field;
      group.querySelectorAll('.tactic-opt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          group.querySelectorAll('.tactic-opt-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          club[field] = btn.dataset.val;
          Game.updateTactics({ [field]: btn.dataset.val });
          refreshTacticSummary(club);
        });
      });
    });
 
    // Sliders (todos os [data-slider])
    document.querySelectorAll('input[data-slider]').forEach(slider => {
      const field = slider.dataset.slider;
      const valEl = document.getElementById(`sliderVal_${field}`);
      slider.addEventListener('input', () => {
        if (valEl) valEl.textContent = slider.value;
        club[field] = +slider.value;
        Game.updateTactics({ [field]: +slider.value });
        refreshTacticSummary(club);
      });
    });
 
    // Tabs internas
    document.querySelectorAll('#tacticsTabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#tacticsTabs .tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const target = btn.dataset.tab;
        document.querySelectorAll('#tacticsTabContent > div').forEach(div => {
          div.classList.toggle('active', div.id === target);
        });
      });
    });
 
    // Auto-lineup
    document.getElementById('btnAutoLineup')?.addEventListener('click', () => {
      Teams.aiManageSquad(state, club);
      Save.saveGame(state);
      renderTacticsField(state, club, squad);
      renderLineupEditor(state, club, squad);
      showToast('Escalação automática aplicada!', 'success');
    });
  }
 
  // ── Atualiza o resumo tático sem re-renderizar toda a página ──────────────
  function refreshTacticSummary(club) {
    const summaryEl = document.querySelector('.card .card-title');
    // Encontra o card de resumo e atualiza
    const allCards = document.querySelectorAll('.card');
    allCards.forEach(card => {
      const title = card.querySelector('.card-title');
      if (title && title.textContent.includes('Resumo')) {
        const lines = Tactics.getTacticSummary(club);
        const contentDiv = card.querySelector('div:not(.card-header)');
        if (contentDiv) {
          contentDiv.innerHTML = lines.map(
            line => `<div style="font-size:0.85rem;color:var(--text-secondary)">${line}</div>`
          ).join('');
        }
      }
    });
  }
 
  // ── Campo tático ──────────────────────────────────────────────────────────
  function renderTacticsField(state, club, squad) {
    const field = document.getElementById('tacticsField');
    if (!field) return;
    const positions  = Tactics.getFormationPositions(club.formacao);
    const titulares  = club.titulares.map(id => Teams.getPlayerById(state, id)).filter(Boolean);
 
    field.innerHTML = positions.map((pos, i) => {
      const player   = titulares[i];
      const label    = Tactics.getPosLabel(club.formacao, i);
      const posColor = player ? Players.getPosColor(player.posicao) : '';
      return `
        <div class="player-slot ${player ? '' : 'empty'}" style="left:${pos.x}%;top:${pos.y}%" data-slot="${i}">
          <div class="jersey ${posColor}">${player ? (player.numero || i + 1) : '+'}</div>
          <span class="slot-name">${player ? player.nome.split(' ')[0] : label}</span>
          ${player ? `<span class="slot-ovr">${player.overall}</span>` : ''}
        </div>`;
    }).join('');
  }
 
  // ── Editor de Escalação ───────────────────────────────────────────────────
  function renderLineupEditor(state, club, allSquad) {
    const editor = document.getElementById('lineupEditor');
    if (!editor) return;
    const titPlayers = club.titulares.map(id => Teams.getPlayerById(state, id)).filter(Boolean);
    const resPl      = club.reservas.map(id => Teams.getPlayerById(state, id)).filter(Boolean);
 
    editor.innerHTML = `
      <div style="margin-bottom:8px">
        <div class="font-xs text-muted mb-8" style="text-transform:uppercase;letter-spacing:.05em">Titulares (${titPlayers.length}/11)</div>
        ${titPlayers.map(p => `
          <div class="player-card" style="margin-bottom:6px;padding:10px 12px">
            <div class="player-pos-badge">${p.posicao}</div>
            <div class="player-info">
              <div class="player-name" style="font-size:0.85rem">${p.nome}</div>
            </div>
            <div class="player-ovr ${Players.getOverallClass(p.overall)}" style="font-size:1rem">${p.overall}</div>
            <button class="btn btn-ghost btn-sm" data-move="tob" data-pid="${p.id}">▼</button>
          </div>`).join('')}
      </div>
      <div class="divider"></div>
      <div>
        <div class="font-xs text-muted mb-8" style="text-transform:uppercase;letter-spacing:.05em">Banco (${resPl.length})</div>
        ${resPl.map(p => `
          <div class="player-card" style="margin-bottom:6px;padding:10px 12px">
            <div class="player-pos-badge">${p.posicao}</div>
            <div class="player-info">
              <div class="player-name" style="font-size:0.85rem">${p.nome}</div>
            </div>
            <div class="player-ovr ${Players.getOverallClass(p.overall)}" style="font-size:1rem">${p.overall}</div>
            <button class="btn btn-ghost btn-sm" data-move="tot" data-pid="${p.id}">▲</button>
          </div>`).join('')}
      </div>`;
 
    editor.querySelectorAll('[data-move]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pid    = +btn.dataset.pid;
        const action = btn.dataset.move;
        if (action === 'tob') {
          club.titulares = club.titulares.filter(id => id !== pid);
          if (!club.reservas.includes(pid)) club.reservas.push(pid);
        } else {
          if (club.titulares.length >= 11) { showToast('Máximo de 11 titulares.', 'warning'); return; }
          club.reservas  = club.reservas.filter(id => id !== pid);
          club.titulares.push(pid);
        }
        Save.saveGame(state);
        renderTacticsField(state, club, allSquad);
        renderLineupEditor(state, club, allSquad);
      });
    });
  }

  // ── Match ────────────────────────────────────────────────────
  function renderMatch() {
    const state = Game.getState();
    const body = document.getElementById('page-body');

    if (state.seasonEnded) {
      body.innerHTML = `<div class="card text-center"><h3>Temporada Encerrada</h3><p>Acesse o Dashboard para iniciar uma nova temporada.</p></div>`;
      return;
    }

    const next = League.getNextFixture(state);
    if (!next) {
      body.innerHTML = `<div class="card text-center"><h3>Sem Partidas</h3><p>Nenhuma partida disponível para esta rodada.</p></div>`;
      return;
    }

    const club = Game.getClub();
    const homeId = next.isHome ? club.id : next.opp.id;
    const awayId = next.isHome ? next.opp.id : club.id;
    const homeClub = Teams.getClubById(state, homeId);
    const awayClub = Teams.getClubById(state, awayId);

    body.innerHTML = `
      <div class="match-engine">
        <div class="card mb-16">
          <div class="card-header">
            <span class="card-title">⚽ ${homeClub.nome} vs ${awayClub.nome}</span>
            <span class="badge badge-blue">Rodada ${state.currentRound} · Série ${next.serie}</span>
          </div>
          <div class="match-teams" style="margin:0">
            <div class="match-team">
              <span class="escudo">${homeClub.escudo}</span>
              <div class="team-name">${homeClub.nome}</div>
              <div class="ovr">OVR ${Teams.getSquadOverall(state, homeId)}</div>
              <div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px">${homeClub.formacao}</div>
            </div>
            <div class="match-vs">🏠 VS</div>
            <div class="match-team">
              <span class="escudo">${awayClub.escudo}</span>
              <div class="team-name">${awayClub.nome}</div>
              <div class="ovr">OVR ${Teams.getSquadOverall(state, awayId)}</div>
              <div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px">${awayClub.formacao}</div>
            </div>
          </div>
        </div>
        <button class="btn btn-primary btn-lg btn-full mb-16" id="btnSimulate">▶️ Simular Partida</button>
        <div id="matchResult" class="hidden"></div>
      </div>`;

    document.getElementById('btnSimulate').addEventListener('click', () => {
      const btn = document.getElementById('btnSimulate');
      btn.disabled = true;
      btn.textContent = '⏳ Simulando...';

      setTimeout(() => {
        const result = Game.simulateUserMatch();
        if (result) renderMatchResult(result, state.userClubId);
        else showToast('Erro ao simular partida.', 'error');
        btn.disabled = true;
        btn.textContent = '✅ Partida Concluída';
      }, 600);
    });
  }

  function renderMatchResult(result, userClubId) {
    const container = document.getElementById('matchResult');
    if (!container) return;
    container.classList.remove('hidden');

    const isHome = result.homeId === userClubId;
    const myGoals  = isHome ? result.homeGoals : result.awayGoals;
    const oppGoals = isHome ? result.awayGoals : result.homeGoals;
    const outcome  = myGoals > oppGoals ? 'win' : myGoals === oppGoals ? 'draw' : 'loss';
    const outcomeText = { win: '🏆 Vitória!', draw: '🤝 Empate!', loss: '😔 Derrota!' };
    const outcomeColor = { win: 'var(--accent3)', draw: 'var(--warning)', loss: 'var(--danger)' };

    const goals = result.events.filter(e => e.type === 'goal');
    const yellows = result.events.filter(e => e.type === 'yellow');
    const reds    = result.events.filter(e => e.type === 'red');
    const subs    = result.events.filter(e => e.type === 'sub');
    const injuries= result.events.filter(e => e.type === 'injury');

    container.innerHTML = `
      <div class="live-score-board mb-16">
        <div style="font-size:0.9rem;color:var(--text-muted);margin-bottom:12px">RESULTADO FINAL</div>
        <div class="live-teams">
          <div class="live-team">
            <span class="esc">${result.homeEsc}</span>
            <div class="nm">${result.homeName}</div>
          </div>
          <div>
            <div class="live-score">${result.homeGoals} – ${result.awayGoals}</div>
            <div style="color:${outcomeColor[outcome]};font-weight:700;font-size:1.2rem;margin-top:8px">${outcomeText[outcome]}</div>
          </div>
          <div class="live-team">
            <span class="esc">${result.awayEsc}</span>
            <div class="nm">${result.awayName}</div>
          </div>
        </div>
      </div>

      <div class="tabs mb-16">
        <button class="tab-btn active" data-tab="eventos">Eventos</button>
        <button class="tab-btn" data-tab="estatisticas">Estatísticas</button>
      </div>
      <div class="tab-content">
        <div class="active" data-panel="eventos">
          <div class="match-events" id="eventsLog">
            ${result.events.map(ev => {
              const isHomeEv = ev.team === 'home';
              let icon = '⚽', cls = '';
              if (ev.type === 'yellow')  { icon = '🟨'; }
              if (ev.type === 'red')     { icon = '🟥'; }
              if (ev.type === 'injury')  { icon = '🤕'; }
              if (ev.type === 'sub')     { icon = '🔄'; }
              if (ev.type === 'goal')    { icon = '⚽'; cls = 'event-goal'; }
              return `<div class="match-event ${cls}">
                <span class="event-time">${ev.min}'</span>
                <span class="event-icon">${icon}</span>
                <span class="event-text">
                  <strong>${isHomeEv ? result.homeName : result.awayName}</strong> — ${ev.desc}
                </span>
              </div>`;
            }).join('')}
          </div>
        </div>
        <div data-panel="estatisticas">
          <div class="card">
            <div class="card-header">
              <span>${result.homeName}</span>
              <span>Estatística</span>
              <span>${result.awayName}</span>
            </div>
            ${buildStatsBlock(result.stats, result.homeName, result.awayName)}
          </div>
        </div>
      </div>

      <div class="card mt-16">
        <div class="card-header"><span class="card-title">📊 Resumo</span></div>
        <div style="display:flex;gap:16px;flex-wrap:wrap;font-size:0.88rem">
          <div>⚽ <strong>Gols:</strong> ${goals.map(g => g.scorerName + (g.assistName ? ` (${g.assistName})` : '')).join(', ') || '–'}</div>
          <div>🟨 <strong>Amarelos:</strong> ${yellows.map(y => y.playerName).join(', ') || '–'}</div>
          <div>🟥 <strong>Vermelhos:</strong> ${reds.map(r => r.playerName).join(', ') || '–'}</div>
          <div>🤕 <strong>Lesões:</strong> ${injuries.map(i => i.playerName).join(', ') || '–'}</div>
        </div>
      </div>

      <button class="btn btn-secondary mt-16" id="btnGoDash">← Voltar ao Dashboard</button>`;

    setupTabs(container);

    document.getElementById('btnGoDash')?.addEventListener('click', () => {
      document.querySelector('[data-page="dashboard"]')?.click();
    });
  }

  function buildStatsBlock(stats, homeName, awayName) {
    if (!stats) return '';
    const rows = [
      ['Posse de Bola', `${stats.possession[0]}%`, `${stats.possession[1]}%`],
      ['Finalizações',   stats.shots[0],    stats.shots[1]   ],
      ['No Gol',         stats.shotsOnT[0], stats.shotsOnT[1]],
      ['Escanteios',     stats.corners[0],  stats.corners[1] ],
      ['Faltas',         stats.fouls[0],    stats.fouls[1]   ],
    ];
    return `<div class="match-stats-grid">
      ${rows.map(([label, h, a]) => `
        <div class="ms-home">${h}</div>
        <div class="ms-label">${label}</div>
        <div class="ms-away">${a}</div>
      `).join('')}
    </div>`;
  }

  // ── League ───────────────────────────────────────────────────
  function renderLeague() {
    const state = Game.getState();
    const body  = document.getElementById('page-body');
    const userClub = Game.getClub();

    body.innerHTML = `
      <div class="tabs mb-16">
        <button class="tab-btn active" data-tab="la">Série A</button>
        <button class="tab-btn" data-tab="lb">Série B</button>
        <button class="tab-btn" data-tab="fixtures">Calendário</button>
      </div>
      <div class="tab-content">
        <div class="active" data-panel="la">${buildLeagueTable(state, 'A', userClub.id)}</div>
        <div data-panel="lb">${buildLeagueTable(state, 'B', userClub.id)}</div>
        <div data-panel="fixtures">${buildFixtures(state, userClub)}</div>
      </div>`;

    setupTabs(body);
  }

  function buildLeagueTable(state, serie, userClubId) {
    const table = Teams.getLeagueTable(state, serie);
    const promoZone = 4, relZone = 16;

    return `
      <div class="table-wrapper">
        <table>
          <thead><tr>
            <th>#</th><th>Time</th><th>J</th><th>V</th><th>E</th><th>D</th>
            <th>GP</th><th>GC</th><th>SG</th><th>PTS</th>
          </tr></thead>
          <tbody>
            ${table.map((row, i) => {
              const pos = i + 1;
              let rowClass = '';
              if (serie === 'B' && pos <= promoZone) rowClass = 'league-promo';
              if (serie === 'A' && pos > relZone)    rowClass = 'league-relegation';
              if (row.id === userClubId) rowClass += ' league-my-team';
              return `<tr class="${rowClass}">
                <td><span class="pos-badge ${serie === 'B' && pos <= promoZone ? 'promo' : serie === 'A' && pos > relZone ? 'rel' : ''}">${pos}</span></td>
                <td>${row.escudo} <strong>${row.nome}</strong></td>
                <td>${row.j}</td><td>${row.v}</td><td>${row.e}</td><td>${row.d}</td>
                <td>${row.gp}</td><td>${row.gc}</td>
                <td>${row.sg > 0 ? '+' : ''}${row.sg}</td>
                <td><strong style="color:var(--accent)">${row.pts}</strong></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
      <div class="mt-12" style="font-size:0.8rem;color:var(--text-muted)">
        ${serie === 'B' ? '🟢 Top 4 promovidos para Série A' : '🔴 Bottom 4 rebaixados para Série B'}
      </div>`;
  }

  function buildFixtures(state, userClub) {
    const serie   = userClub.serie;
    const fixtures = serie === 'A' ? state.fixturesA : state.fixturesB;
    if (!fixtures || !fixtures.length) return '<p class="text-muted">Calendário não gerado.</p>';

    const round = state.currentRound;
    const start = Math.max(0, round - 3);
    const end   = Math.min(fixtures.length, round + 5);

    let html = '';
    for (let i = start; i < end; i++) {
      const roundFixtures = fixtures[i];
      const userFixture = roundFixtures.find(m => m.home === userClub.id || m.away === userClub.id);
      if (!userFixture) continue;
      const isHome = userFixture.home === userClub.id;
      const oppId  = isHome ? userFixture.away : userFixture.home;
      const opp    = Teams.getClubById(state, oppId);
      const result = state.results?.find(r => r.round === i + 1 &&
        ((r.homeId === userFixture.home && r.awayId === userFixture.away)));
      const isCurrent = i + 1 === round;

      html += `
        <div class="result-item ${isCurrent ? 'border-accent' : ''}" style="${isCurrent ? 'border:1px solid var(--accent);' : ''}">
          <span class="result-comp">R${i + 1}</span>
          <span>${isHome ? '🏠' : '✈️'}</span>
          <span class="result-opponent">${opp?.escudo || ''} ${opp?.nome || '?'}</span>
          ${result
            ? `<span class="result-score ${result.homeGoals > result.awayGoals === isHome ? 'win' : result.homeGoals === result.awayGoals ? 'draw' : 'loss'}">
                ${isHome ? result.homeGoals : result.awayGoals}–${isHome ? result.awayGoals : result.homeGoals}
              </span>`
            : `<span class="badge badge-gray">Pendente</span>`}
        </div>`;
    }
    return html || '<p class="text-muted">Nenhum jogo encontrado no período.</p>';
  }

  // ── Copa ─────────────────────────────────────────────────────
  function renderCopa() {
    const state = Game.getState();
    const copa  = state.copa;
    const body  = document.getElementById('page-body');

    if (!copa) {
      body.innerHTML = `<div class="card text-center"><p>Copa não inicializada.</p></div>`;
      return;
    }

    const phases = [
      { key: 'oitavas',    label: 'Oitavas' },
      { key: 'quartas',    label: 'Quartas' },
      { key: 'semifinais', label: 'Semis'   },
      { key: 'final',      label: 'Final'   },
    ];

    body.innerHTML = `
      ${copa.campeao ? `<div class="card mb-16 text-center">
        <span style="font-size:3rem">🏆</span>
        <h2 style="margin:8px 0">${copa.campeaoEsc} ${copa.campeao}</h2>
        <p>Campeão da Copa Nacional — Temporada ${state.season - 1}</p>
      </div>` : ''}
      <div class="bracket">
        ${phases.map(ph => {
          const matches = copa[ph.key] || [];
          if (!matches.length) return '';
          return `
            <div class="bracket-round">
              <div class="bracket-title">${ph.label}</div>
              ${matches.map(m => `
                <div class="bracket-match">
                  <div class="bracket-team ${m.winner === m.home ? 'winner' : ''}">
                    <span class="esc">${m.homeEsc || '⚽'}</span>
                    <span style="flex:1">${m.homeName || '?'}</span>
                    <span class="sc">${m.homeGoals ?? '–'}</span>
                  </div>
                  <div class="bracket-team ${m.winner === m.away ? 'winner' : ''}">
                    <span class="esc">${m.awayEsc || '⚽'}</span>
                    <span style="flex:1">${m.awayName || '?'}</span>
                    <span class="sc">${m.awayGoals ?? '–'}</span>
                  </div>
                </div>`).join('')}
            </div>`;
        }).join('')}
      </div>`;
  }

  // ── Scorers ──────────────────────────────────────────────────
  function renderScorers() {
    const state = Game.getState();
    const body  = document.getElementById('page-body');

    body.innerHTML = `
      <div class="tabs mb-16">
        <button class="tab-btn active" data-tab="scA">Artilharia Série A</button>
        <button class="tab-btn" data-tab="scB">Artilharia Série B</button>
        <button class="tab-btn" data-tab="asA">Assistências A</button>
        <button class="tab-btn" data-tab="asB">Assistências B</button>
      </div>
      <div class="tab-content">
        <div class="active" data-panel="scA">${buildScorerTable(state, 'A', 'gols')}</div>
        <div data-panel="scB">${buildScorerTable(state, 'B', 'gols')}</div>
        <div data-panel="asA">${buildScorerTable(state, 'A', 'assistencias')}</div>
        <div data-panel="asB">${buildScorerTable(state, 'B', 'assistencias')}</div>
      </div>`;

    setupTabs(body);
  }

  function buildScorerTable(state, serie, stat) {
    const list = stat === 'gols'
      ? League.getTopScorers(state, serie, 15)
      : League.getTopAssists(state, serie, 15);

    if (!list.length) return '<p class="text-muted" style="padding:20px">Nenhum dado disponível.</p>';

    return `<div class="table-wrapper"><table>
      <thead><tr>
        <th>#</th><th>Jogador</th><th>Clube</th><th>Pos</th><th>${stat === 'gols' ? '⚽ Gols' : '🎯 Assistências'}</th>
      </tr></thead>
      <tbody>
        ${list.map((p, i) => `
          <tr>
            <td>
              <span class="scorer-rank ${i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : ''}">${i + 1}</span>
            </td>
            <td><strong>${p.nome}</strong></td>
            <td>${p.clubEsc} ${p.clubNome}</td>
            <td><span class="badge badge-blue">${p.posicao}</span></td>
            <td><strong style="color:var(--accent);font-size:1.1rem">${p[stat]}</strong></td>
          </tr>`).join('')}
      </tbody>
    </table></div>`;
  }

  // ── Transfers ────────────────────────────────────────────────
  function renderTransfers() {
    const state   = Game.getState();
    const club    = Game.getClub();
    const body    = document.getElementById('page-body');
    const balance = Finance.formatMoney(club.caixa);

    body.innerHTML = `
      <div class="flex items-center gap-12 mb-16" style="flex-wrap:wrap">
        <div class="stat-card" style="flex:none;padding:12px 20px">
          <div class="stat-icon green">💰</div>
          <div class="stat-info">
            <div class="label">Orçamento disponível</div>
            <div class="value" style="font-size:1.2rem">${balance}</div>
          </div>
        </div>
        <div class="stat-card" style="flex:none;padding:12px 20px">
          <div class="stat-icon blue">👥</div>
          <div class="stat-info">
            <div class="label">Elenco</div>
            <div class="value" style="font-size:1.2rem">${Teams.getClubPlayers(state, club.id).length}/30</div>
          </div>
        </div>
      </div>
      <div class="transfer-search">
        <input type="text" class="input" id="tSearch" placeholder="🔍 Buscar jogador..." style="width:200px">
        <select class="select" id="tPos" style="width:130px">
          <option value="all">Todas posições</option>
          <option value="GK">GK</option>
          <option value="DEF">Defesa</option>
          <option value="MID">Meio</option>
          <option value="ATT">Ataque</option>
        </select>
        <select class="select" id="tOvr" style="width:130px">
          <option value="0">Qualquer OVR</option>
          <option value="60">60+</option>
          <option value="70">70+</option>
          <option value="80">80+</option>
        </select>
        <button class="btn btn-primary btn-sm" id="tSearchBtn">🔍 Buscar</button>
      </div>
      <div id="marketList" class="players-grid"></div>`;

    function doSearch() {
      const filters = {
        search: document.getElementById('tSearch').value,
        pos:    document.getElementById('tPos').value,
        minOvr: document.getElementById('tOvr').value,
      };
      const players = Transfers.getMarketPlayers(state, filters);
      const ml = document.getElementById('marketList');
      if (!ml) return;
      ml.innerHTML = players.map(p => {
        const sellerClub = p.clubId ? Teams.getClubById(state, p.clubId) : null;
        const canAfford  = club.caixa >= p.valorMercado;
        return `
          <div class="player-market-card" data-pid="${p.id}">
            <div class="player-number">${p.numero}</div>
            <div class="player-pos-badge">${p.posicao}</div>
            <div class="player-info">
              <div class="player-name">${p.nome}</div>
              <div class="player-meta">${p.idade} anos · ${p.nacionalidade}</div>
              <div class="player-meta">
                ${sellerClub ? `${sellerClub.escudo} ${sellerClub.nome}` : '🆓 Livre'}
              </div>
            </div>
            <div class="player-ovr ${Players.getOverallClass(p.overall)}">${p.overall}</div>
            <div class="market-actions">
              <button class="btn btn-primary btn-sm ${canAfford ? '' : 'disabled'}" data-action="buy" data-pid="${p.id}">💰 ${Players.formatValue(p.valorMercado)}</button>
              <button class="btn btn-secondary btn-sm" data-action="loan" data-pid="${p.id}">🤝</button>
            </div>
          </div>`;
      }).join('') || '<p class="text-muted" style="padding:20px">Nenhum jogador encontrado.</p>';

      ml.querySelectorAll('[data-action]').forEach(btn => {
        btn.addEventListener('click', e => {
          e.stopPropagation();
          const pid = +btn.dataset.pid;
          const action = btn.dataset.action;
          let res;
          if (action === 'buy')  res = Transfers.buyPlayer(state, pid);
          if (action === 'loan') res = Transfers.loanPlayer(state, pid);
          if (res) {
            showToast(res.message, res.success ? 'success' : 'error');
            if (res.success) doSearch();
          }
        });
      });

      ml.querySelectorAll('.player-market-card[data-pid]').forEach(card => {
        card.addEventListener('click', e => {
          if (e.target.closest('[data-action]')) return;
          showPlayerDetail(state, +card.dataset.pid);
        });
      });
    }

    doSearch();
    document.getElementById('tSearchBtn').addEventListener('click', doSearch);
    document.getElementById('tSearch').addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });

    // My squad sell section
    document.getElementById('page-actions').innerHTML = `
      <button class="btn btn-secondary btn-sm" id="btnShowMySales">💸 Vender Jogador</button>`;
    document.getElementById('btnShowMySales').addEventListener('click', () => {
      const squad = Teams.getClubPlayers(state, club.id).sort((a, b) => a.overall - b.overall);
      const html = `<div class="players-grid">
        ${squad.map(p => `
          <div class="player-card" style="margin-bottom:6px">
            <div class="player-pos-badge">${p.posicao}</div>
            <div class="player-info">
              <div class="player-name">${p.nome}</div>
              <div class="player-meta">${Players.formatValue(p.valorMercado)}</div>
            </div>
            <div class="player-ovr ${Players.getOverallClass(p.overall)}">${p.overall}</div>
            <button class="btn btn-danger btn-sm" data-sellpid="${p.id}">Vender</button>
          </div>`).join('')}
      </div>`;
      const modal = showModal('Vender Jogador', html, 'modal-lg');
      setTimeout(() => {
        modal.querySelectorAll('[data-sellpid]').forEach(btn => {
          btn.addEventListener('click', () => {
            const res = Transfers.sellPlayer(state, +btn.dataset.sellpid);
            showToast(res.message, res.success ? 'success' : 'error');
            modal.remove();
            renderTransfers();
          });
        });
      }, 50);
    });
  }

  // ── Finance ──────────────────────────────────────────────────
  function renderFinance() {
    const state = Game.getState();
    const club  = Game.getClub();
    const body  = document.getElementById('page-body');

    const transactions = Finance.getClubTransactions(state, club.id, 40);
    const income  = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + Math.abs(t.amount), 0);
    const salaries = Finance.calcMonthlySalaries(state, club.id);

    body.innerHTML = `
      <div class="finance-grid mb-20">
        <div class="finance-card">
          <div class="label">💰 Caixa Atual</div>
          <div class="value ${club.caixa >= 0 ? 'positive' : 'negative'}">${Finance.formatMoney(club.caixa)}</div>
        </div>
        <div class="finance-card">
          <div class="label">📈 Receitas (Total)</div>
          <div class="value positive">+${Finance.formatMoney(income)}</div>
        </div>
        <div class="finance-card">
          <div class="label">📉 Despesas (Total)</div>
          <div class="value negative">-${Finance.formatMoney(expense)}</div>
        </div>
        <div class="finance-card">
          <div class="label">👥 Folha Mensal</div>
          <div class="value neutral">${Finance.formatMoney(salaries)}</div>
        </div>
        <div class="finance-card">
          <div class="label">🏟️ Patrocinador</div>
          <div class="value neutral">${Finance.formatMoney(club.reputacao * 30000)}/tri</div>
        </div>
        <div class="finance-card">
          <div class="label">⭐ Reputação</div>
          <div class="value neutral">${club.reputacao}/100</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><span class="card-title">📋 Últimas Transações</span></div>
        <div>
          ${transactions.length ? transactions.map(t => `
            <div class="transaction-item">
              <div class="transaction-icon ${t.type}">${t.type === 'income' ? '📈' : '📉'}</div>
              <div class="transaction-desc">
                <div style="font-size:0.88rem;font-weight:500">${t.desc}</div>
                <div class="font-xs text-muted">Rodada ${t.round} · Temp. ${t.season}</div>
              </div>
              <div class="transaction-amount ${t.type}">${t.type === 'income' ? '+' : '-'}${Finance.formatMoney(Math.abs(t.amount))}</div>
            </div>`).join('')
          : '<p class="text-muted" style="padding:16px">Nenhuma transação registrada.</p>'}
        </div>
      </div>`;
  }

  // ── Training ─────────────────────────────────────────────────
  function renderTraining() {
    const state = Game.getState();
    const body  = document.getElementById('page-body');
    const types = Training.getTypes();
    const fitness = Training.getSquadFitness(state);

    body.innerHTML = `
      <div class="stat-card mb-20" style="width:fit-content">
        <div class="stat-icon green">💪</div>
        <div class="stat-info">
          <div class="label">Energia Média do Elenco</div>
          <div class="value">${fitness.avg}%</div>
        </div>
      </div>
      <h3 class="mb-12">Escolha o Tipo de Treino</h3>
      <div class="training-grid mb-20">
        ${types.map(t => `
          <div class="training-card" data-tid="${t.id}">
            <span class="t-icon">${t.icon}</span>
            <h3>${t.id}</h3>
            <p>${t.desc}</p>
            <div class="t-cost">Custo: ${Finance.formatMoney(t.cost)}</div>
          </div>`).join('')}
      </div>
      <div class="card">
        <div class="card-header"><span class="card-title">⚡ Estado Físico do Elenco</span></div>
        <div class="players-grid">
          ${fitness.list.sort((a, b) => a.energia - b.energia).slice(0, 10).map(p => `
            <div class="player-card" style="padding:10px 14px">
              <div class="player-pos-badge">${p.posicao}</div>
              <div class="player-info">
                <div class="player-name" style="font-size:0.85rem">${p.nome}</div>
                <div class="progress-bar mt-8" style="width:100px">
                  <div class="progress-fill ${p.energia > 70 ? 'green' : p.energia > 40 ? 'yellow' : 'red'}" style="width:${p.energia}%"></div>
                </div>
              </div>
              <div style="font-size:0.9rem;font-weight:700">${p.energia}%</div>
            </div>`).join('')}
        </div>
      </div>`;

    document.querySelectorAll('.training-card').forEach(card => {
      card.addEventListener('click', () => {
        const res = Training.conductTraining(state, card.dataset.tid);
        showToast(res.message, res.success ? 'success' : 'error');
        if (res.success) renderTraining();
      });
    });
  }

  // ── History ──────────────────────────────────────────────────
  function renderHistory() {
    const state = Game.getState();
    const body  = document.getElementById('page-body');
    const hist  = state.history || [];

    body.innerHTML = `
      <div class="grid-2">
        <div>
          <h3 class="mb-12">🏆 Títulos e Conquistas</h3>
          ${hist.length ? hist.map(h => `
            <div class="history-item">
              <span class="trophy">${h.comp.includes('Copa') ? '🥇' : '🏆'}</span>
              <div>
                <div class="champ">${h.escudo} ${h.champ}</div>
                <div class="season">Temporada ${h.season}</div>
                <div class="detail">${h.comp}</div>
              </div>
            </div>`).join('')
          : `<div class="card text-center"><p>Nenhum título ainda.<br>A história ainda está sendo escrita! 🌟</p></div>`}
        </div>
        <div>
          <h3 class="mb-12">📊 Estatísticas da Carreira</h3>
          <div class="card">
            ${[
              ['Temporadas jogadas', state.season - 1],
              ['Clube atual', Game.getClub()?.nome],
              ['Série atual', Game.getClub()?.serie],
              ['Rodada atual', state.currentRound],
              ['Total de jogadores', state.players.length],
              ['Títulos conquistados', hist.filter(h => h.champ === Game.getClub()?.nome).length],
            ].map(([label, val]) => `
              <div class="transaction-item">
                <div class="transaction-desc"><strong>${label}</strong></div>
                <div style="font-weight:700;color:var(--accent)">${val ?? '–'}</div>
              </div>`).join('')}
          </div>
        </div>
      </div>`;
  }

  // ── Utils ────────────────────────────────────────────────────
  function setupTabs(container) {
    const tabs    = container.querySelectorAll('.tab-btn');
    const panels  = container.querySelectorAll('.tab-content > [data-panel]');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const target = tab.dataset.tab;
        panels.forEach(p => {
          p.classList.toggle('active', p.dataset.panel === target);
        });
      });
    });
  }

  return {
    renderSplash,
    renderNewGame,
    renderMain,
    renderPage,
    refreshDashboard,
    showToast,
    showModal,
  };
})();