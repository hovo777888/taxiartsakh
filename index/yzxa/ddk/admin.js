(async function () {
  const UI = window.AdminUI;
  const API = window.AdminAPI;
  const Auth = window.AdminAuth;
  const Contacts = window.AdminContacts;
  const Team = window.AdminTeam;

  let appCfg = null;
  let i18n = null;
  let session = { loginName: '', token: '', ghUser: '' };
  let state = { contacts: {}, team: [] };

  const loginScreen = document.getElementById('login-screen');
  const adminApp = document.getElementById('admin-app');
  const loginForm = document.getElementById('login-form');
  const loginUser = document.getElementById('login-user');
  const loginToken = document.getElementById('login-token');
  const loginRemember = document.getElementById('login-remember');
  const btnLogin = document.getElementById('btn-login');
  const sessionUserEl = document.getElementById('session-user');
  const jsonPreview = document.getElementById('json-preview');

  function applyTexts() {
    document.title = i18n.pageTitle;
    document.getElementById('login-brand-title').textContent = i18n.brandTitle;
    document.getElementById('login-brand-sub').textContent = i18n.brandSub;
    document.getElementById('login-desc').textContent = i18n.loginDesc;
    document.getElementById('lbl-login-user').textContent = i18n.loginLabel;
    loginUser.placeholder = i18n.loginPlaceholder;
    document.getElementById('lbl-login-token').textContent = i18n.tokenLabel;
    loginToken.placeholder = i18n.tokenPlaceholder;
    document.getElementById('lbl-remember').textContent = i18n.remember;
    btnLogin.textContent = i18n.loginBtn;
    document.getElementById('dash-title').textContent = i18n.dashboardTitle;
    document.getElementById('live-text').textContent = i18n.liveBadge;
    document.getElementById('btn-open-site').textContent = i18n.siteBtn;
    document.getElementById('btn-open-site').setAttribute('href', appCfg.siteRoot);
    document.getElementById('btn-publish-top').textContent = i18n.saveTopBtn;
    document.getElementById('btn-logout').textContent = i18n.logoutBtn;
    const H = i18n.headings || {};
    const L = i18n.labels || {};
    const B = i18n.buttons || {};
    document.getElementById('h-contacts').textContent = H.contacts || '';
    document.getElementById('sub-contacts').textContent = H.contactsSub || '';
    document.getElementById('h-map').textContent = H.map || '';
    document.getElementById('h-team').textContent = H.team || '';
    document.getElementById('sub-team').textContent = H.teamSub || '';
    document.getElementById('h-publish').textContent = H.publish || '';
    document.getElementById('l-phone').textContent = L.phone || '';
    document.getElementById('l-phoneDisplay').textContent = L.phoneDisplay || '';
    document.getElementById('l-maxPhone').textContent = L.maxPhone || '';
    document.getElementById('l-maxDisplay').textContent = L.maxDisplay || '';
    document.getElementById('l-tgHandle').textContent = L.tgHandle || '';
    document.getElementById('l-tgUrl').textContent = L.tgUrl || '';
    document.getElementById('l-city-ru').textContent = L.cityRu || '';
    document.getElementById('l-city-hy').textContent = L.cityHy || '';
    document.getElementById('l-city-en').textContent = L.cityEn || '';
    document.getElementById('l-lat').textContent = L.lat || '';
    document.getElementById('l-lon').textContent = L.lon || '';
    document.getElementById('l-zoom').textContent = L.zoom || '';
    document.getElementById('btn-add-member').textContent = B.addMember || '';
    document.getElementById('btn-publish').textContent = B.publish || '';
    document.getElementById('btn-reload').textContent = B.reload || '';
    document.getElementById('btn-download').textContent = B.download || '';
    document.querySelector('.tab[data-tab="contacts"]').textContent = i18n.tabs.contacts;
    document.querySelector('.tab[data-tab="team"]').textContent = i18n.tabs.team;
    document.querySelector('.tab[data-tab="publish"]').textContent = i18n.tabs.publish;
  }

  function updatePreview() {
    jsonPreview.value = JSON.stringify(state, null, 2);
  }

  function renderAll() {
    Contacts.fill(state);
    Team.render(state, appCfg, i18n, updatePreview);
    updatePreview();
  }

  function showLogin() {
    adminApp.classList.add('hidden');
    loginScreen.classList.remove('hidden');
    loginToken.value = '';
  }

  async function loadData() {
    try {
      state = await API.loadConfig(appCfg, session.token);
      UI.setStatus('status-box', i18n.messages.loaded, 'ok');
    } catch (_) {
      const res = await fetch(appCfg.siteRoot + appCfg.configPath + '?t=' + Date.now(), { cache: 'no-store' });
      state = res.ok ? await res.json() : { contacts: {}, team: [] };
    }
    renderAll();
  }

  function enterApp() {
    loginScreen.classList.add('hidden');
    adminApp.classList.remove('hidden');
    sessionUserEl.textContent = session.loginName + ' (' + session.ghUser + ')';
    loadData();
  }

  async function publish() {
    if (!session.token) return showLogin();
    Contacts.read(state);
    updatePreview();
    UI.showToast(i18n.messages.saving, 'info');
    UI.setStatus('status-box', i18n.messages.saving, 'info');
    try {
      await API.saveConfig(appCfg, session.token, session.loginName, state);
      const t = new Date().toLocaleTimeString('hy-AM');
      const msg = i18n.messages.saved + ' (' + t + ')';
      UI.setStatus('status-box', msg, 'ok');
      UI.showToast(msg, 'ok');
    } catch (err) {
      const msg = i18n.messages.saveError + err.message;
      UI.setStatus('status-box', msg, 'err');
      UI.showToast(msg, 'err');
    }
  }

  // Bootstrap from external JSON config files
  const [cfgRes, i18nRes] = await Promise.all([
    fetch('config/app.json?t=' + Date.now(), { cache: 'no-store' }),
    fetch('config/i18n.json?t=' + Date.now(), { cache: 'no-store' })
  ]);
  appCfg = await cfgRes.json();
  i18n = await i18nRes.json();

  applyTexts();
  UI.bindTabs();
  Contacts.bind(function () {
    Contacts.read(state);
    updatePreview();
  });

  loginForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    const u = loginUser.value.trim();
    const t = loginToken.value.trim();
    if (!u || !t) {
      UI.setStatus('login-status', i18n.messages.emptyLogin, 'err');
      return;
    }
    btnLogin.disabled = true;
    UI.setStatus('login-status', i18n.checking, 'info');
    try {
      const ghUser = await API.verifyToken(appCfg, i18n.messages, t);
      session = { loginName: u, token: t, ghUser: ghUser };
      Auth.save(appCfg.storageKey, session, loginRemember.checked);
      UI.clearStatus('login-status');
      enterApp();
      UI.showToast(i18n.messages.welcome, 'ok');
    } catch (err) {
      UI.setStatus('login-status', err.message, 'err');
    } finally {
      btnLogin.disabled = false;
    }
  });

  document.getElementById('btn-logout').addEventListener('click', function () {
    Auth.clear(appCfg.storageKey);
    session = { loginName: '', token: '', ghUser: '' };
    showLogin();
    UI.showToast(i18n.messages.logout, 'info');
  });

  document.getElementById('btn-add-member').addEventListener('click', function () {
    if (!Array.isArray(state.team)) state.team = [];
    state.team.push({
      name: Object.assign({}, i18n.newMember.name),
      role: Object.assign({}, i18n.newMember.role),
      photo: appCfg.defaultFallbackPhoto
    });
    Team.render(state, appCfg, i18n, updatePreview);
    updatePreview();
  });

  document.getElementById('btn-publish-top').addEventListener('click', publish);
  document.getElementById('btn-publish').addEventListener('click', publish);
  document.getElementById('btn-reload').addEventListener('click', async function () {
    await loadData();
    UI.showToast(i18n.messages.reloaded, 'ok');
  });
  document.getElementById('btn-download').addEventListener('click', function () {
    Contacts.read(state);
    updatePreview();
    UI.downloadJson('site-config.json', state);
    UI.showToast(i18n.messages.backupDone, 'ok');
  });

  // Restore saved session only after live GitHub token verification
  const saved = Auth.load(appCfg.storageKey);
  if (saved) {
    loginUser.value = saved.loginName || '';
    try {
      const ghUser = await API.verifyToken(appCfg, i18n.messages, saved.token);
      session = { loginName: saved.loginName || ghUser, token: saved.token, ghUser: ghUser };
      enterApp();
    } catch (_) {
      Auth.clear(appCfg.storageKey);
      showLogin();
    }
  } else {
    showLogin();
  }
})();
