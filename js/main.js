/* Таксопарк «Арцах Армения» — https://artsakhpark.com/ */

(function () {
  const lang = (document.documentElement.lang || 'ru').toLowerCase().slice(0, 2);
  let activeMaxPhone = '+79330931313';

  const MESSAGES = {
    ru: function (p) { return 'Найдите нас в MAX по номеру ' + p + ' (номер скопирован)'; },
    hy: function (p) { return 'Գտեք մեզ MAX-ում՝ ' + p + ' համարով (համարը պատճենվեց)'; },
    en: function (p) { return 'Find us on MAX using ' + p + ' (number copied)'; }
  };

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
    }, 3400);
  }

  document.querySelectorAll('.max').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(activeMaxPhone).catch(function () {});
      }
      const fn = MESSAGES[lang] || MESSAGES.ru;
      showToast(fn(activeMaxPhone));
    });
  });

  function resolveAssetPath(path) {
    if (!path) return '';
    if (/^(https?:|data:|\/)/i.test(path)) return path;
    const isSub = /^\/(ru|hy|en)(\/|$)/i.test(location.pathname);
    return (isSub ? '../' : '') + path.replace(/^\.\//, '');
  }

  function applyConfig(cfg) {
    if (!cfg || typeof cfg !== 'object') return;
    const c = cfg.contacts || {};

    if (c.phone) {
      document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
        a.setAttribute('href', 'tel:' + c.phone.replace(/\s+/g, ''));
        const span = a.querySelector('span');
        if (span && c.phoneDisplay) {
          const sm = span.querySelector('small');
          span.textContent = '';
          if (sm) span.appendChild(sm);
          span.appendChild(document.createTextNode(c.phoneDisplay));
        }
      });
    }

    if (c.maxPhone) {
      activeMaxPhone = c.maxPhone;
    }
    if (c.maxDisplay) {
      document.querySelectorAll('footer a.max span').forEach(function (span) {
        const sm = span.querySelector('small');
        span.textContent = '';
        if (sm) span.appendChild(sm);
        span.appendChild(document.createTextNode(c.maxDisplay));
      });
    }

    if (c.telegramUrl) {
      document.querySelectorAll('a[href*="t.me/"]').forEach(function (a) {
        a.setAttribute('href', c.telegramUrl);
        if (a.closest('footer') && c.telegramHandle) {
          const span = a.querySelector('span');
          if (span) {
            const sm = span.querySelector('small');
            span.textContent = '';
            if (sm) span.appendChild(sm);
            span.appendChild(document.createTextNode(c.telegramHandle));
          }
        }
      });
    }

    if (c.city && c.city[lang]) {
      const cityText = document.querySelector('.city-row > span:last-child');
      if (cityText) cityText.textContent = c.city[lang];
    }

    if (c.mapLat && c.mapLon) {
      const iframe = document.querySelector('.foot-map iframe');
      if (iframe) {
        const z = c.mapZoom || 11;
        const mapLang = lang === 'en' ? 'en_US' : 'ru_RU';
        const newSrc =
          'https://yandex.ru/map-widget/v1/?ll=' +
          encodeURIComponent(c.mapLon + ',' + c.mapLat) +
          '&z=' + encodeURIComponent(z) +
          '&pt=' + encodeURIComponent(c.mapLon + ',' + c.mapLat + ',pm2ywml') +
          '&lang=' + mapLang;
        if (iframe.getAttribute('src') !== newSrc) {
          iframe.setAttribute('src', newSrc);
        }
      }
    }

    if (Array.isArray(cfg.team) && cfg.team.length > 0) {
      const grid = document.querySelector('#team .team-grid');
      if (grid) {
        grid.innerHTML = '';
        cfg.team.forEach(function (member) {
          const name = (member.name && (member.name[lang] || member.name.ru || member.name.en)) || '';
          const role = (member.role && (member.role[lang] || member.role.ru || member.role.en)) || '';
          const photo = resolveAssetPath(member.photo || 'images/director.jpg');

          const fig = document.createElement('figure');
          const img = document.createElement('img');
          img.src = photo;
          img.alt = name + (role ? ' — ' + role : '');
          img.width = 480;
          img.height = 480;
          img.loading = 'lazy';
          img.decoding = 'async';

          const cap = document.createElement('figcaption');
          const b = document.createElement('b');
          b.textContent = name;
          cap.appendChild(b);
          cap.appendChild(document.createTextNode(role));

          fig.appendChild(img);
          fig.appendChild(cap);
          grid.appendChild(fig);
        });
      }
    }
  }

  const isSub = /^\/(ru|hy|en)(\/|$)/i.test(location.pathname);
  const configUrl = (isSub ? '../' : '') + 'data/site-config.json?t=' + Date.now();
  fetch(configUrl, { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (cfg) { if (cfg) applyConfig(cfg); })
    .catch(function () {});
})();
