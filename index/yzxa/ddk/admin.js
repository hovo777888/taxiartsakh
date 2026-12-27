(function () {
  const DEFAULT_CONFIG = {
    contacts: {
      phone: '+79330931313',
      phoneDisplay: '+7 933 093 13 13',
      maxPhone: '+79330931313',
      maxDisplay: '+7 933 093 13 13',
      telegramHandle: '@Spec0001',
      telegramUrl: 'https://t.me/Spec0001',
      city: {
        ru: 'Саратов · работаем по всей России',
        hy: 'Սարատով · աշխատում ենք ամբողջ Ռուսաստանում',
        en: 'Saratov · operating across all of Russia'
      },
      mapLat: 51.533562,
      mapLon: 46.034266,
      mapZoom: 11
    },
    team: []
  };

  let state = JSON.parse(JSON.stringify(DEFAULT_CONFIG));

  const els = {
    phone: document.getElementById('c-phone'),
    phoneDisplay: document.getElementById('c-phoneDisplay'),
    maxPhone: document.getElementById('c-maxPhone'),
    maxDisplay: document.getElementById('c-maxDisplay'),
    tgHandle: document.getElementById('c-tgHandle'),
    tgUrl: document.getElementById('c-tgUrl'),
    cityRu: document.getElementById('c-city-ru'),
    cityHy: document.getElementById('c-city-hy'),
    cityEn: document.getElementById('c-city-en'),
    lat: document.getElementById('c-lat'),
    lon: document.getElementById('c-lon'),
    zoom: document.getElementById('c-zoom'),
    teamList: document.getElementById('team-list'),
    jsonPreview: document.getElementById('json-preview'),
    status: document.getElementById('status-box'),
    ghOwner: document.getElementById('gh-owner'),
    ghRepo: document.getElementById('gh-repo'),
    ghBranch: document.getElementById('gh-branch'),
    ghToken: document.getElementById('gh-token')
  };

  // Restore saved GitHub prefs (local only)
  try {
    const savedGh = JSON.parse(localStorage.getItem('ap_admin_gh') || '{}');
    if (savedGh.owner) els.ghOwner.value = savedGh.owner;
    if (savedGh.repo) els.ghRepo.value = savedGh.repo;
    if (savedGh.branch) els.ghBranch.value = savedGh.branch;
    if (savedGh.token) els.ghToken.value = savedGh.token;
  } catch (_) {}

  function saveGhPrefs() {
    try {
      localStorage.setItem('ap_admin_gh', JSON.stringify({
        owner: els.ghOwner.value.trim(),
        repo: els.ghRepo.value.trim(),
        branch: els.ghBranch.value.trim(),
        token: els.ghToken.value.trim()
      }));
    } catch (_) {}
  }

  function showStatus(msg, type) {
    els.status.textContent = msg;
    els.status.className = 'status show ' + (type || 'info');
  }

  function photoPreviewSrc(photo) {
    if (!photo) return '../../../images/director.jpg';
    if (/^(https?:|data:|\/)/i.test(photo)) return photo;
    return '../../../' + photo.replace(/^\.\//, '');
  }

  function syncInputsFromState() {
    const c = state.contacts;
    els.phone.value = c.phone || '';
    els.phoneDisplay.value = c.phoneDisplay || '';
    els.maxPhone.value = c.maxPhone || '';
    els.maxDisplay.value = c.maxDisplay || '';
    els.tgHandle.value = c.telegramHandle || '';
    els.tgUrl.value = c.telegramUrl || '';
    els.cityRu.value = (c.city && c.city.ru) || '';
    els.cityHy.value = (c.city && c.city.hy) || '';
    els.cityEn.value = (c.city && c.city.en) || '';
    els.lat.value = c.mapLat ?? '';
    els.lon.value = c.mapLon ?? '';
    els.zoom.value = c.mapZoom ?? 11;
    renderTeam();
    updatePreview();
  }

  function syncStateFromContacts() {
    state.contacts = {
      phone: els.phone.value.trim(),
      phoneDisplay: els.phoneDisplay.value.trim(),
      maxPhone: els.maxPhone.value.trim(),
      maxDisplay: els.maxDisplay.value.trim(),
      telegramHandle: els.tgHandle.value.trim(),
      telegramUrl: els.tgUrl.value.trim(),
      city: {
        ru: els.cityRu.value.trim(),
        hy: els.cityHy.value.trim(),
        en: els.cityEn.value.trim()
      },
      mapLat: parseFloat(els.lat.value) || 51.533562,
      mapLon: parseFloat(els.lon.value) || 46.034266,
      mapZoom: parseInt(els.zoom.value, 10) || 11
    };
    updatePreview();
  }

  [
    els.phone, els.phoneDisplay, els.maxPhone, els.maxDisplay,
    els.tgHandle, els.tgUrl, els.cityRu, els.cityHy, els.cityEn,
    els.lat, els.lon, els.zoom
  ].forEach(function (inp) {
    inp.addEventListener('input', syncStateFromContacts);
  });

  function updatePreview() {
    els.jsonPreview.value = JSON.stringify(state, null, 2);
  }

  function resizeImageToDataUrl(file, callback) {
    const reader = new FileReader();
    reader.onload = function (ev) {
      const img = new Image();
      img.onload = function () {
        const maxSide = 480;
        let w = img.width;
        let h = img.height;
        if (w > maxSide || h > maxSide) {
          const ratio = Math.min(maxSide / w, maxSide / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        callback(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function renderTeam() {
    els.teamList.innerHTML = '';
    if (!state.team.length) {
      const empty = document.createElement('p');
      empty.className = 'panel-sub';
      empty.textContent = 'Թիմի ցուցակը դատարկ է․ սեղմիր «+ Ավելացնել աշխատակից»։';
      els.teamList.appendChild(empty);
      return;
    }

    state.team.forEach(function (m, idx) {
      const card = document.createElement('div');
      card.className = 'member-card';

      const photoCol = document.createElement('div');
      photoCol.className = 'member-photo-col';

      const img = document.createElement('img');
      img.className = 'member-preview';
      img.src = photoPreviewSrc(m.photo);
      img.alt = (m.name && m.name.hy) || 'Team member';

      const uploadLbl = document.createElement('label');
      uploadLbl.className = 'upload-lbl';
      uploadLbl.textContent = 'Փոխել նկարը';
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/*';
      fileInput.addEventListener('change', function () {
        if (!fileInput.files || !fileInput.files[0]) return;
        resizeImageToDataUrl(fileInput.files[0], function (dataUrl) {
          m.photo = dataUrl;
          img.src = dataUrl;
          updatePreview();
        });
      });
      uploadLbl.appendChild(fileInput);

      photoCol.appendChild(img);
      photoCol.appendChild(uploadLbl);

      const fieldsCol = document.createElement('div');
      const grid = document.createElement('div');
      grid.className = 'grid-3';

      function makeInput(labelText, val, onChange) {
        const wrap = document.createElement('div');
        wrap.className = 'field';
        const lbl = document.createElement('label');
        lbl.textContent = labelText;
        const inp = document.createElement('input');
        inp.type = 'text';
        inp.value = val || '';
        inp.addEventListener('input', function () {
          onChange(inp.value);
          updatePreview();
        });
        wrap.appendChild(lbl);
        wrap.appendChild(inp);
        return wrap;
      }

      m.name = m.name || { ru: '', hy: '', en: '' };
      m.role = m.role || { ru: '', hy: '', en: '' };

      grid.appendChild(makeInput('Անուն (RU)', m.name.ru, function (v) { m.name.ru = v; }));
      grid.appendChild(makeInput('Անուն (HY)', m.name.hy, function (v) { m.name.hy = v; }));
      grid.appendChild(makeInput('Անուն (EN)', m.name.en, function (v) { m.name.en = v; }));
      grid.appendChild(makeInput('Պաշտոն (RU)', m.role.ru, function (v) { m.role.ru = v; }));
      grid.appendChild(makeInput('Պաշտոն (HY)', m.role.hy, function (v) { m.role.hy = v; }));
      grid.appendChild(makeInput('Պաշտոն (EN)', m.role.en, function (v) { m.role.en = v; }));

      const actions = document.createElement('div');
      actions.className = 'member-actions';

      const btnUp = document.createElement('button');
      btnUp.type = 'button';
      btnUp.className = 'btn btn-sm';
      btnUp.textContent = '↑ Վերև';
      btnUp.disabled = idx === 0;
      btnUp.addEventListener('click', function () {
        if (idx === 0) return;
        const tmp = state.team[idx - 1];
        state.team[idx - 1] = state.team[idx];
        state.team[idx] = tmp;
        renderTeam();
        updatePreview();
      });

      const btnDown = document.createElement('button');
      btnDown.type = 'button';
      btnDown.className = 'btn btn-sm';
      btnDown.textContent = '↓ Ներքև';
      btnDown.disabled = idx === state.team.length - 1;
      btnDown.addEventListener('click', function () {
        if (idx >= state.team.length - 1) return;
        const tmp = state.team[idx + 1];
        state.team[idx + 1] = state.team[idx];
        state.team[idx] = tmp;
        renderTeam();
        updatePreview();
      });

      const btnDel = document.createElement('button');
      btnDel.type = 'button';
      btnDel.className = 'btn btn-danger btn-sm';
      btnDel.textContent = 'Հեռացնել';
      btnDel.addEventListener('click', function () {
        state.team.splice(idx, 1);
        renderTeam();
        updatePreview();
      });

      actions.appendChild(btnUp);
      actions.appendChild(btnDown);
      actions.appendChild(btnDel);

      fieldsCol.appendChild(grid);
      fieldsCol.appendChild(actions);

      card.appendChild(photoCol);
      card.appendChild(fieldsCol);
      els.teamList.appendChild(card);
    });
  }

  document.getElementById('btn-add-member').addEventListener('click', function () {
    state.team.push({
      name: { ru: 'Новый сотрудник', hy: 'Նոր աշխատակից', en: 'New team member' },
      role: { ru: 'Менеджер таксопарка', hy: 'Տաքսոպարկի մենեջեր', en: 'Fleet manager' },
      photo: 'images/director.jpg'
    });
    renderTeam();
    updatePreview();
  });

  // Tabs
  document.querySelectorAll('.tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.tab').forEach(function (t) { t.classList.remove('active'); });
      document.querySelectorAll('.panel').forEach(function (p) { p.classList.remove('active'); });
      tab.classList.add('active');
      document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
    });
  });

  function downloadJson() {
    syncStateFromContacts();
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'site-config.json';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    showStatus('site-config.json ֆայլը ներբեռնվեց։ Տեղադրիր data/ պանակում և արա git push։', 'ok');
  }

  function toBase64Utf8(str) {
    return btoa(unescape(encodeURIComponent(str)));
  }

  async function publishToGitHub() {
    syncStateFromContacts();
    const owner = els.ghOwner.value.trim();
    const repo = els.ghRepo.value.trim();
    const branch = els.ghBranch.value.trim() || 'main';
    const token = els.ghToken.value.trim();

    if (!token) {
      document.querySelector('.tab[data-tab="publish"]').click();
      showStatus('Մուտքագրիր քո GitHub Personal Access Token-ը, որ կարողանամ ուղիղ պահպանել կայքում։', 'info');
      els.ghToken.focus();
      return;
    }

    saveGhPrefs();
    document.querySelector('.tab[data-tab="publish"]').click();
    showStatus('Պահպանում եմ GitHub-ում...', 'info');

    const apiUrl = 'https://api.github.com/repos/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repo) + '/contents/data/site-config.json';
    const headers = {
      Authorization: 'token ' + token,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json'
    };

    try {
      let sha = null;
      const getRes = await fetch(apiUrl + '?ref=' + encodeURIComponent(branch), { headers: headers });
      if (getRes.ok) {
        const meta = await getRes.json();
        sha = meta.sha;
      }

      const payload = {
        message: 'update site config from admin panel',
        content: toBase64Utf8(JSON.stringify(state, null, 2) + '\n'),
        branch: branch
      };
      if (sha) payload.sha = sha;

      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers: headers,
        body: JSON.stringify(payload)
      });

      if (!putRes.ok) {
        const err = await putRes.json().catch(function () { return {}; });
        throw new Error(err.message || ('HTTP ' + putRes.status));
      }

      showStatus('Պատրաստ է․ փոփոխությունները ուղարկվեցին GitHub։ 1–2 րոպեից կթարմանան artsakhpark.com-ում։', 'ok');
    } catch (e) {
      showStatus('Սխալ պահպանելիս՝ ' + e.message, 'err');
    }
  }

  document.getElementById('btn-download').addEventListener('click', downloadJson);
  document.getElementById('btn-download-top').addEventListener('click', downloadJson);
  document.getElementById('btn-publish').addEventListener('click', publishToGitHub);
  document.getElementById('btn-publish-top').addEventListener('click', publishToGitHub);
  document.getElementById('btn-reset').addEventListener('click', loadCurrentConfig);

  function loadCurrentConfig() {
    fetch('../../../data/site-config.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : DEFAULT_CONFIG; })
      .then(function (cfg) {
        state = cfg;
        syncInputsFromState();
      })
      .catch(function () {
        state = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
        syncInputsFromState();
      });
  }

  loadCurrentConfig();
})();
