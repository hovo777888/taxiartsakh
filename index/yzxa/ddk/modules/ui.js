window.AdminUI = (function () {
  let toastTimer = null;

  function showToast(msg, type) {
    const el = document.getElementById('global-toast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'global-toast show ' + (type || 'info');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 4200);
  }

  function setStatus(id, msg, type) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg;
    el.className = 'status show ' + (type || 'info');
  }

  function clearStatus(id) {
    const el = document.getElementById(id);
    if (el) el.className = 'status';
  }

  function bindTabs() {
    document.querySelectorAll('.tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        document.querySelectorAll('.tab').forEach(function (t) { t.classList.remove('active'); });
        document.querySelectorAll('.panel').forEach(function (p) { p.classList.remove('active'); });
        tab.classList.add('active');
        const target = document.getElementById('tab-' + tab.dataset.tab);
        if (target) target.classList.add('active');
      });
    });
  }

  function downloadJson(filename, obj) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  return {
    showToast: showToast,
    setStatus: setStatus,
    clearStatus: clearStatus,
    bindTabs: bindTabs,
    downloadJson: downloadJson
  };
})();
