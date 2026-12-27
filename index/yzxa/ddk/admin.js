(function () {
  const GH_OWNER = 'hovo777888';
  const GH_REPO = 'taxiartsakh';
  const GH_BRANCH = 'main';
  const CONFIG_PATH = 'data/site-config.json';
  const STORAGE_KEY = 'ap_admin_session_v1';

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

  let session = { loginName: '', token: '', ghUser: '' };
  let state = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
  let toastTimer = null;

  const loginScreen = document.getElementById('login-screen');
  const adminApp = document.getElementById('admin-app');
  const loginForm = document.getElementById('login-form');
  const loginUserInput = document.getElementById('login-user');
  const loginTokenInput = document.getElementById('login-token');
  const loginRemember = document.getElementById('login-remember');
  const loginStatus = document.getElementById('login-status');
  const btnLogin = document.getElementById('btn-login');
  const sessionUserEl = document.getElementById('session-user');
  const globalToast = document.getElementById('global-toast');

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
    status: document.getElementById('status-box')
  };

  function showToast(msg, type) {
    globalToast.textContent = msg;
    globalToast.className = 'global-toast show ' + (type || 'info');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      globalToast.classList.remove('show');
    }, 4200);
  }

  function setStatus(el, msg, type) {
    el.textContent = msg;
    el.className = 'status show ' + (type || 'info');
  }

  function ghHeaders(token) {
    return {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json'
    };
  }

  function toBase64Utf8(str) {
    return btoa(unescape(encodeURIComponent(str)));
  }

  function fromBase64Utf8(b64) {
    return decodeURIComponent(escape(atob(b64.replace(/\s+/g, ''))));
  }

  async function verifyGitHubToken(token) {
    const userRes = await fetch('https://api.github.com/user', {
      headers: ghHeaders(token)
    });
    if (!userRes.ok) {
      throw new Error('GitHub Token-ը սխալ է կամ ժամկետանց է։');
    }
    const user = await userRes.json();

    const repoRes = await fetch(
      'https://api.github.com/repos/' + GH_OWNER + '/' + GH_REPO,
      { headers: ghHeaders(token) }
    );
    if (!repoRes.ok) {
      throw new Error('Այս Token-ը հասանելիություն չունի ' + GH_OWNER + '/' + GH_REPO + ' պահոցին։');
    }
    const repo = await repoRes.json();
    if (!repo.permissions || !repo.permissions.push) {
      throw new Error('Token-ին անհրաժեշտ է գրելու իրավունք (repo / Contents: Read and write)։');
    }
    return user.login || GH_OWNER;
  }

  function saveSession(remember) {
    const data = JSON.stringify(session);
    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
      if (remember) {
        localStorage.setItem(STORAGE_KEY, data);
      } else {
        sessionStorage.setItem(STORAGE_KEY, data);
      }
    } catch (_) {}
  }

  function clearSession() {
    session = { loginName: '', token: '', ghUser: '' };
    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
  }

  function getSavedSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.token ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function enterApp() {
    loginScreen.classList.add('hidden');
    adminApp.classList.remove('hidden');
    sessionUserEl.textContent = 'Մուտք է գործել՝ ' + session.loginName + ' (GitHub: ' + session.ghUser + ')';
    loadConfigFromGitHub();
  }

  function showLogin() {
    adminApp.classList.add('hidden');
    loginScreen.classList.remove('hidden');
    loginTokenInput.value = '';
  }

  loginForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    const loginName = loginUserInput.value.trim();
    const token = loginTokenInput.value.trim();
    if (!loginName || !token) {
      setStatus(loginStatus, 'Լրացրու լոգինն ու GitHub Token-ը։', 'err');
      return;
    }

    btnLogin.disabled = true;
    btnLogin.textContent = 'Ստուգում եմ...';
    setStatus(loginStatus, 'Ստուգում եմ մուտքը GitHub-ի միջոցով...', 'info');

    try {
      const ghUser = await verifyGitHubToken(token);
      session = { loginName: loginName, token: token, ghUser: ghUser };
      saveSession(loginRemember.checked);
      loginStatus.className = 'status';
      enterApp();
      showToast('Բարի գալուստ, ' + loginName + '։ Միացված է GitHub-ին։', 'ok');
    } catch (err) {
      setStatus(loginStatus, err.message, 'err');
    } finally {
      btnLogin.disabled = false;
      btnLogin.textContent = 'Մուտք գործել';
    }
  });

  document.getElementById('btn-logout').addEventListener('click', function () {
    clearSession();
    showLogin();
    showToast('Դուրս եկար ադմին պանելից։', 'info');
  });

  function photoPreviewSrc(photo) {
    if (!photo) return '../../../images/director.jpg';
    if (/^(https?:|data:|\/)/i.test(photo)) return photo;
    return '../../../' + photo.replace(/^\.\//, '');
  }

  function syncInputsFromState() {
    const c = state.contacts || {};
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
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        callback(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function renderTeam() {
    els.teamList.innerHTML = '';
    if (!Array.isArray(state.team) || !state.team.length) {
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
    if (!Array.isArray(state.team)) state.team = [];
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

  async function loadConfigFromGitHub() {
    const apiUrl =
      'https://api.github.com/repos/' + GH_OWNER + '/' + GH_REPO +
      '/contents/' + CONFIG_PATH + '?ref=' + GH_BRANCH + '&t=' + Date.now();
    try {
      const res = await fetch(apiUrl, { headers: ghHeaders(session.token), cache: 'no-store' });
      if (res.ok) {
        const meta = await res.json();
        const parsed = JSON.parse(fromBase64Utf8(meta.content));
        state = parsed;
        syncInputsFromState();
        setStatus(els.status, 'Տվյալները բեռնվեցին ուղիղ GitHub-ից։', 'ok');
        return;
      }
    } catch (_) {}

    // Fallback to local site-config.json
    try {
      const localRes = await fetch('../../../' + CONFIG_PATH + '?t=' + Date.now(), { cache: 'no-store' });
      if (localRes.ok) {
        state = await localRes.json();
      }
    } catch (_) {}
    syncInputsFromState();
  }

  async function publishToGitHub() {
    if (!session.token) {
      showLogin();
      return;
    }

    syncStateFromContacts();
    showToast('Պահպանում եմ ուղիղ GitHub-ում...', 'info');
    setStatus(els.status, 'Պահպանում եմ փոփոխությունները GitHub-ում...', 'info');

    const apiUrl =
      'https://api.github.com/repos/' + GH_OWNER + '/' + GH_REPO +
      '/contents/' + CONFIG_PATH;

    try {
      let sha = null;
      const getRes = await fetch(apiUrl + '?ref=' + GH_BRANCH + '&t=' + Date.now(), {
        headers: ghHeaders(session.token),
        cache: 'no-store'
      });
      if (getRes.ok) {
        const meta = await getRes.json();
        sha = meta.sha;
      }

      const payload = {
        message: 'admin update by ' + session.loginName,
        content: toBase64Utf8(JSON.stringify(state, null, 2) + '\n'),
        branch: GH_BRANCH
      };
      if (sha) payload.sha = sha;

      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers: ghHeaders(session.token),
        body: JSON.stringify(payload)
      });

      if (!putRes.ok) {
        const err = await putRes.json().catch(function () { return {}; });
        throw new Error(err.message || ('HTTP ' + putRes.status));
      }

      const now = new Date().toLocaleTimeString('hy-AM');
      const okMsg = 'Պահպանված է (' + now + ')։ 30–90 վայրկյանից կթարմանա artsakhpark.com-ում։';
      setStatus(els.status, okMsg, 'ok');
      showToast(okMsg, 'ok');
    } catch (e) {
      const errMsg = 'Սխալ պահպանելիս՝ ' + e.message;
      setStatus(els.status, errMsg, 'err');
      showToast(errMsg, 'err');
    }
  }

  function downloadJson() {
    syncStateFromContacts();
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'site-config.json';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    showToast('site-config.json պահուստը ներբեռնվեց։', 'ok');
  }

  document.getElementById('btn-publish-top').addEventListener('click', publishToGitHub);
  document.getElementById('btn-publish').addEventListener('click', publishToGitHub);
  document.getElementById('btn-reload').addEventListener('click', function () {
    loadConfigFromGitHub().then(function () {
      showToast('Թարմացված է GitHub-ից։', 'ok');
    });
  });
  document.getElementById('btn-download').addEventListener('click', downloadJson);

  // Auto-resume saved session ONLY after live GitHub token verification
  const saved = getSavedSession();
  if (saved) {
    loginUserInput.value = saved.loginName || '';
    verifyGitHubToken(saved.token)
      .then(function (ghUser) {
        session = { loginName: saved.loginName || ghUser, token: saved.token, ghUser: ghUser };
        enterApp();
      })
      .catch(function () {
        clearSession();
        showLogin();
      });
  } else {
    showLogin();
  }
})();
