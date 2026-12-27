window.AdminAPI = (function () {
  function headers(token) {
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

  async function verifyToken(appCfg, messages, token) {
    const userRes = await fetch('https://api.github.com/user', { headers: headers(token) });
    if (!userRes.ok) throw new Error(messages.badToken);
    const user = await userRes.json();

    const repoUrl = 'https://api.github.com/repos/' + appCfg.owner + '/' + appCfg.repo;
    const repoRes = await fetch(repoUrl, { headers: headers(token) });
    if (!repoRes.ok) throw new Error(messages.noRepo);
    const repo = await repoRes.json();
    if (!repo.permissions || !repo.permissions.push) throw new Error(messages.noPush);

    return user.login || appCfg.owner;
  }

  async function loadConfig(appCfg, token) {
    const apiUrl =
      'https://api.github.com/repos/' + appCfg.owner + '/' + appCfg.repo +
      '/contents/' + appCfg.configPath + '?ref=' + appCfg.branch + '&t=' + Date.now();
    const res = await fetch(apiUrl, { headers: headers(token), cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const meta = await res.json();
    return JSON.parse(fromBase64Utf8(meta.content));
  }

  async function saveConfig(appCfg, token, loginName, data) {
    const apiUrl =
      'https://api.github.com/repos/' + appCfg.owner + '/' + appCfg.repo +
      '/contents/' + appCfg.configPath;

    let sha = null;
    const getRes = await fetch(apiUrl + '?ref=' + appCfg.branch + '&t=' + Date.now(), {
      headers: headers(token),
      cache: 'no-store'
    });
    if (getRes.ok) {
      const meta = await getRes.json();
      sha = meta.sha;
    }

    const payload = {
      message: 'admin update by ' + loginName,
      content: toBase64Utf8(JSON.stringify(data, null, 2) + '\n'),
      branch: appCfg.branch
    };
    if (sha) payload.sha = sha;

    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers: headers(token),
      body: JSON.stringify(payload)
    });
    if (!putRes.ok) {
      const err = await putRes.json().catch(function () { return {}; });
      throw new Error(err.message || ('HTTP ' + putRes.status));
    }
    return true;
  }

  return {
    verifyToken: verifyToken,
    loadConfig: loadConfig,
    saveConfig: saveConfig
  };
})();
