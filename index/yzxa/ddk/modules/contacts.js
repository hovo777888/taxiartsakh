window.AdminContacts = (function () {
  function getEls() {
    return {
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
      zoom: document.getElementById('c-zoom')
    };
  }

  function fill(state) {
    const els = getEls();
    const c = (state && state.contacts) || {};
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
    els.zoom.value = c.mapZoom ?? '';
  }

  function read(state) {
    const els = getEls();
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
      mapLat: parseFloat(els.lat.value) || 0,
      mapLon: parseFloat(els.lon.value) || 0,
      mapZoom: parseInt(els.zoom.value, 10) || 11
    };
  }

  function bind(onChange) {
    const els = getEls();
    Object.keys(els).forEach(function (k) {
      if (els[k]) els[k].addEventListener('input', onChange);
    });
  }

  return { fill: fill, read: read, bind: bind };
})();
