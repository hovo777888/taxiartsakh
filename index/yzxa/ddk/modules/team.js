window.AdminTeam = (function () {
  function photoSrc(appCfg, photo) {
    const fallback = appCfg.siteRoot + appCfg.defaultFallbackPhoto;
    if (!photo) return fallback;
    if (/^(https?:|data:|\/)/i.test(photo)) return photo;
    return appCfg.siteRoot + photo.replace(/^\.\//, '');
  }

  function resizeImage(appCfg, file, cb) {
    const reader = new FileReader();
    reader.onload = function (ev) {
      const img = new Image();
      img.onload = function () {
        const maxSide = appCfg.maxPhotoSide || 480;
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
        cb(canvas.toDataURL('image/jpeg', appCfg.photoQuality || 0.84));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function makeInput(labelText, val, onInput) {
    const wrap = document.createElement('div');
    wrap.className = 'field';
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.value = val || '';
    inp.addEventListener('input', function () { onInput(inp.value); });
    wrap.appendChild(lbl);
    wrap.appendChild(inp);
    return wrap;
  }

  function render(state, appCfg, i18n, onUpdate) {
    const list = document.getElementById('team-list');
    if (!list) return;
    list.innerHTML = '';

    if (!Array.isArray(state.team) || !state.team.length) {
      const empty = document.createElement('p');
      empty.className = 'panel-sub';
      empty.textContent = i18n.messages.teamEmpty;
      list.appendChild(empty);
      return;
    }

    state.team.forEach(function (m, idx) {
      const card = document.createElement('div');
      card.className = 'member-card';

      const photoCol = document.createElement('div');
      photoCol.className = 'member-photo-col';

      const img = document.createElement('img');
      img.className = 'member-preview';
      img.src = photoSrc(appCfg, m.photo);
      img.alt = (m.name && m.name.hy) || '';

      const uploadLbl = document.createElement('label');
      uploadLbl.className = 'upload-lbl';
      uploadLbl.textContent = 'Փոխել նկարը';
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/*';
      fileInput.addEventListener('change', function () {
        if (!fileInput.files || !fileInput.files[0]) return;
        resizeImage(appCfg, fileInput.files[0], function (dataUrl) {
          m.photo = dataUrl;
          img.src = dataUrl;
          onUpdate();
        });
      });
      uploadLbl.appendChild(fileInput);

      photoCol.appendChild(img);
      photoCol.appendChild(uploadLbl);

      const fieldsCol = document.createElement('div');
      const grid = document.createElement('div');
      grid.className = 'grid-3';

      m.name = m.name || { ru: '', hy: '', en: '' };
      m.role = m.role || { ru: '', hy: '', en: '' };

      grid.appendChild(makeInput('Անուն (RU)', m.name.ru, function (v) { m.name.ru = v; onUpdate(); }));
      grid.appendChild(makeInput('Անուն (HY)', m.name.hy, function (v) { m.name.hy = v; onUpdate(); }));
      grid.appendChild(makeInput('Անուն (EN)', m.name.en, function (v) { m.name.en = v; onUpdate(); }));
      grid.appendChild(makeInput('Պաշտոն (RU)', m.role.ru, function (v) { m.role.ru = v; onUpdate(); }));
      grid.appendChild(makeInput('Պաշտոն (HY)', m.role.hy, function (v) { m.role.hy = v; onUpdate(); }));
      grid.appendChild(makeInput('Պաշտոն (EN)', m.role.en, function (v) { m.role.en = v; onUpdate(); }));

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
        render(state, appCfg, i18n, onUpdate);
        onUpdate();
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
        render(state, appCfg, i18n, onUpdate);
        onUpdate();
      });

      const btnDel = document.createElement('button');
      btnDel.type = 'button';
      btnDel.className = 'btn btn-danger btn-sm';
      btnDel.textContent = 'Հեռացնել';
      btnDel.addEventListener('click', function () {
        state.team.splice(idx, 1);
        render(state, appCfg, i18n, onUpdate);
        onUpdate();
      });

      actions.appendChild(btnUp);
      actions.appendChild(btnDown);
      actions.appendChild(btnDel);

      fieldsCol.appendChild(grid);
      fieldsCol.appendChild(actions);

      card.appendChild(photoCol);
      card.appendChild(fieldsCol);
      list.appendChild(card);
    });
  }

  return { render: render };
})();
