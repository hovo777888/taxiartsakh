/* Таксопарк «Арцах Армения» — https://artsakhpark.com/ */

(function () {
  const PHONE_MAX = '+79330931313';
  const splash = document.getElementById('splash');

  function hideSplash() {
    if (splash && !splash.classList.contains('hide')) {
      splash.classList.add('hide');
    }
  }

  if (splash) {
    splash.addEventListener('click', hideSplash);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') hideSplash();
    });
  }

  let toastTimer = null;
  function showToast(text) {
    let toast = document.getElementById('max-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'max-toast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, 3200);
  }

  document.querySelectorAll('.max').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(PHONE_MAX).catch(function () {});
      }
      showToast('Найдите нас в MAX по номеру ' + PHONE_MAX + ' (номер скопирован)');
    });
  });
})();
