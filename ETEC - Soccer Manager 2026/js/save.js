'use strict';

const Save = (() => {
  const KEY = 'futmanager_save';

  function saveGame(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Erro ao salvar:', e);
    }
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function hasSave() {
    return !!localStorage.getItem(KEY);
  }

  function deleteSave() {
    localStorage.removeItem(KEY);
  }

  return { saveGame, loadGame, hasSave, deleteSave };
})();
