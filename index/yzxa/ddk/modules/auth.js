window.AdminAuth = (function () {
  function save(storageKey, session, remember) {
    const raw = JSON.stringify(session);
    try {
      localStorage.removeItem(storageKey);
      sessionStorage.removeItem(storageKey);
      if (remember) localStorage.setItem(storageKey, raw);
      else sessionStorage.setItem(storageKey, raw);
    } catch (_) {}
  }

  function load(storageKey) {
    try {
      const raw = localStorage.getItem(storageKey) || sessionStorage.getItem(storageKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.token ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function clear(storageKey) {
    try {
      localStorage.removeItem(storageKey);
      sessionStorage.removeItem(storageKey);
    } catch (_) {}
  }

  return {
    save: save,
    load: load,
    clear: clear
  };
})();
