/* JM VERTEX TECHNOLOGIES PVT LTD — Netlify Blobs Admin CMS (admin.html) */
(function () {
  'use strict';

  var THEME_STORAGE_KEY = 'jm_admin_theme';

  var STUDIO_CAT_LABELS = {
    web: 'Web & Commerce UI',
    saas: 'SaaS & Dashboards',
    ai: 'AI, Cloud & Systems'
  };

  var WORK_CAT_LABELS = {
    platforms: 'Web Development',
    ai: 'AI / ML'
  };

  var API_BASE = '/api/cms';

  var state = {
    serverAvailable: false,
    initialized: false,
    userEmail: '',
    posters: [],
    studio: [],
    hirings: [],
    works: [],
    adminUsers: [],
    cookie: {
      enabled: true,
      text: 'We use essential cookies to keep this site fast and reliable.'
    }
  };

  var $ = function (id) { return document.getElementById(id); };

  var authView = $('admin-auth-view');
  var appView = $('admin-app-view');
  var authStatus = $('auth-status');
  var dashToast = $('dash-toast');
  var passwordForm = $('auth-password-form');
  var setupForm = $('auth-setup-form');

  /* ---------------- UTILITIES ---------------- */
  var showStatus = function (el, type, msg) {
    if (!el) return;
    el.className = 'cy-form-status' + (type ? ' is-' + type : '');
    el.textContent = msg;
    el.style.display = 'block';
  };

  var clearStatus = function (el) {
    if (!el) return;
    el.style.display = 'none';
    el.textContent = '';
  };

  var toastTimer = null;
  var toast = function (msg, isError) {
    showStatus(dashToast, isError ? 'error' : 'success', msg);
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { clearStatus(dashToast); }, 4200);
  };

  var pad2 = function (n) {
    return n < 10 ? '0' + n : String(n);
  };

  var isValidEmailFormat = function (email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
  };

  var makeId = function (prefix) {
    return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  };

  var sortByOrder = function (arr) {
    return (arr || []).slice().sort(function (a, b) {
      return (Number(a.display_order) || 0) - (Number(b.display_order) || 0);
    });
  };

  var isItemEnabled = function (item) {
    return Boolean(item && item.enabled !== false && item.is_enabled !== false && item.is_published !== false);
  };

  var resolveMediaUrl = function (url) {
    return String(url || '').trim();
  };

  var normalizeMediaInput = function (url) {
    var val = String(url || '').trim();
    if (!val) return '';
    if (val.indexOf('../assets/') === 0) return val.slice(3);
    return val;
  };

  var apiRequest = function (action, bodyObj, method) {
    var reqMethod = method || (bodyObj ? 'POST' : 'GET');
    var url = API_BASE + '?action=' + encodeURIComponent(action) + (reqMethod === 'GET' ? '&_=' + Date.now() : '');
    var opts = {
      method: reqMethod,
      credentials: 'same-origin',
      headers: {}
    };
    if (bodyObj && typeof FormData !== 'undefined' && bodyObj instanceof FormData) {
      opts.body = bodyObj;
    } else if (bodyObj) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(bodyObj);
    }

    return fetch(url, opts).then(function (resp) {
      return resp.text().then(function (txt) {
        var parsed = null;
        try {
          parsed = JSON.parse(txt);
        } catch (_) {
          throw new Error('SERVER_UNAVAILABLE');
        }
        if (!resp.ok || !parsed || parsed.ok === false) {
          throw new Error((parsed && parsed.error) || ('Request failed (' + resp.status + ')'));
        }
        return parsed;
      });
    });
  };

  /* ---------------- THEME SWITCHER ---------------- */
  var applyTheme = function (theme) {
    var clean = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', clean);
    try { localStorage.setItem(THEME_STORAGE_KEY, clean); } catch (_) {}
    var label = $('theme-toggle-label');
    if (label) label.textContent = clean === 'dark' ? 'Light Mode' : 'Dark Mode';
  };

  var initThemeToggle = function () {
    applyTheme(document.documentElement.getAttribute('data-theme') || 'light');
    var btn = $('theme-toggle-btn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(cur === 'dark' ? 'light' : 'dark');
    });
  };

  /* ---------------- DATA SYNC (NETLIFY SERVERLESS CMS) ---------------- */
  var buildPayload = function () {
    return {
      posters: sortByOrder(state.posters),
      studio: sortByOrder(state.studio),
      hirings: sortByOrder(state.hirings),
      works: sortByOrder(state.works),
      cookie: {
        enabled: state.cookie && state.cookie.enabled !== false,
        text: (state.cookie && state.cookie.text) || 'We use essential cookies to keep this site fast and reliable.'
      }
    };
  };

  var applyContentObject = function (data) {
    var src = data && typeof data === 'object' ? data : {};
    state.posters = sortByOrder(Array.isArray(src.posters) ? src.posters : []);
    state.studio = sortByOrder(Array.isArray(src.studio) ? src.studio : []);
    state.hirings = sortByOrder(Array.isArray(src.hirings) ? src.hirings : []);
    state.works = sortByOrder(Array.isArray(src.works) ? src.works : []);
    var ck = src.cookie && typeof src.cookie === 'object' ? src.cookie : {};
    state.cookie = {
      enabled: ck.enabled !== false,
      text: ck.text || 'We use essential cookies to keep this site fast and reliable.'
    };
  };

  var saveAllContent = function (successMsg) {
    var payload = buildPayload();
    renderAllViews();

    if (!state.serverAvailable) {
      toast('Server connection unavailable.', true);
      return Promise.resolve(false);
    }

    return apiRequest('save_content', { content: payload })
      .then(function (res) {
        if (res && res.content) {
          applyContentObject(res.content);
          renderAllViews();
        }
        if (successMsg) toast(successMsg);
        return true;
      })
      .catch(function (err) {
        toast(err.message || 'Could not save to server.', true);
        return false;
      });
  };

  var refreshAllData = function () {
    if (!state.serverAvailable) {
      return Promise.resolve();
    }

    return apiRequest('load', null, 'GET')
      .then(function (res) {
        if (res.email) state.userEmail = res.email;
        applyContentObject(res.content || {});
        state.adminUsers = Array.isArray(res.users) ? res.users : [];
        renderAllViews();
      })
      .catch(function (err) {
        toast(err.message || 'Failed to load dashboard data.', true);
      });
  };

  /* ---------------- RENDER STATS, TABS & VIEWS ---------------- */
  var updateStatsAndCounts = function () {
    var activeStudio = state.studio.filter(isItemEnabled).length;
    var activeHirings = state.hirings.filter(isItemEnabled).length;
    var activeWorks = state.works.filter(isItemEnabled).length;
    var activePosters = state.posters.filter(isItemEnabled).length;

    if ($('stat-studio-active')) $('stat-studio-active').textContent = pad2(activeStudio);
    if ($('stat-hirings-active')) $('stat-hirings-active').textContent = pad2(activeHirings);
    if ($('stat-works-active')) $('stat-works-active').textContent = pad2(activeWorks);
    if ($('stat-posters-active')) $('stat-posters-active').textContent = pad2(activePosters);

    if ($('tab-count-studio')) $('tab-count-studio').textContent = pad2(state.studio.length);
    if ($('tab-count-hirings')) $('tab-count-hirings').textContent = pad2(state.hirings.length);
    if ($('tab-count-works')) $('tab-count-works').textContent = pad2(state.works.length);
    if ($('tab-count-posters')) $('tab-count-posters').textContent = pad2(state.posters.length);
    if ($('tab-count-access')) $('tab-count-access').textContent = pad2(state.adminUsers.length);

    if ($('cookie-enabled')) $('cookie-enabled').checked = state.cookie.enabled !== false;
    if ($('cookie-text')) $('cookie-text').value = state.cookie.text || '';
  };

  var renderAllViews = function () {
    updateStatsAndCounts();
    renderStudioList();
    renderHiringsList();
    renderWorksList();
    renderPostersList();
    renderAccessList();
  };

  /* ---------------- WORKSPACE TABS ---------------- */
  var tabsWrap = $('admin-workspace-tabs');
  if (tabsWrap) {
    tabsWrap.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-admin-tab]');
      if (!btn) return;
      var target = btn.getAttribute('data-admin-tab');
      tabsWrap.querySelectorAll('.cy-tab').forEach(function (t) {
        t.classList.toggle('is-active', t === btn);
      });
      document.querySelectorAll('[data-admin-panel]').forEach(function (panel) {
        panel.style.display = panel.getAttribute('data-admin-panel') === target ? 'block' : 'none';
      });
    });
  }

  /* ---------------- DROPZONE & MEDIA PREVIEW HELPERS ---------------- */
  var updateDropPreview = function (previewId, type, url) {
    var wrap = $(previewId);
    if (!wrap) return;
    wrap.innerHTML = '';
    var src = resolveMediaUrl(url);
    if (!src) return;
    if (type === 'video') {
      var v = document.createElement('video');
      v.src = src;
      v.muted = true;
      v.loop = true;
      v.autoplay = true;
      v.playsInline = true;
      wrap.appendChild(v);
    } else {
      var i = document.createElement('img');
      i.src = src;
      i.alt = 'Media preview';
      wrap.appendChild(i);
    }
  };

  var handleMediaUpload = function (file, mediaType, urlInputId, dropLabelId, previewId) {
    if (!file) return;
    var labelEl = $(dropLabelId);
    if (!state.serverAvailable) {
      toast('Server connection unavailable.', true);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast('File exceeds 5MB upload limit. Compress the media or paste an external URL.', true);
      return;
    }
    if (labelEl) labelEl.textContent = 'Uploading ' + file.name + '...';

    var fd = new FormData();
    fd.append('file', file);
    apiRequest('upload', fd, 'POST')
      .then(function (res) {
        if ($(urlInputId)) $(urlInputId).value = res.url;
        if (labelEl) labelEl.textContent = 'Uploaded: ' + file.name;
        if (previewId) updateDropPreview(previewId, mediaType, res.url);
        toast('Uploaded ' + file.name);
      })
      .catch(function (err) {
        if (labelEl) labelEl.textContent = 'Drop file here or click to browse';
        toast(err.message || 'Upload failed.', true);
      });
  };

  var bindDropzone = function (dropzoneId, fileInputId, getMediaTypeFn, urlInputId, labelId, previewId) {
    var dz = $(dropzoneId);
    var fi = $(fileInputId);
    if (!dz || !fi) return;
    fi.addEventListener('change', function () {
      var f = fi.files && fi.files[0];
      if (f) handleMediaUpload(f, getMediaTypeFn(f), urlInputId, labelId, previewId);
    });
    dz.addEventListener('dragover', function (e) { e.preventDefault(); dz.classList.add('is-drag'); });
    dz.addEventListener('dragleave', function () { dz.classList.remove('is-drag'); });
    dz.addEventListener('drop', function (e) {
      e.preventDefault();
      dz.classList.remove('is-drag');
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) handleMediaUpload(f, getMediaTypeFn(f), urlInputId, labelId, previewId);
    });
  };

  var makeMiniButton = function (label, action, id, extraClass) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cy-mini-btn' + (extraClass ? ' ' + extraClass : '');
    btn.textContent = label;
    btn.setAttribute('data-action', action);
    btn.setAttribute('data-id', id);
    return btn;
  };

  var makeStatusBadge = function (enabled) {
    var badge = document.createElement('span');
    badge.className = 'cy-work-tile__badge ' + (enabled ? 'is-on' : 'is-off');
    badge.textContent = enabled ? 'ENABLED' : 'DISABLED';
    return badge;
  };

  var appendMediaBlock = function (card, mediaType, mediaUrl, enabled) {
    var mediaWrap = document.createElement('div');
    mediaWrap.className = 'cy-admin-item__media';
    var src = resolveMediaUrl(mediaUrl);
    if (src) {
      if (mediaType === 'video') {
        var vid = document.createElement('video');
        vid.src = src;
        vid.muted = true;
        vid.loop = true;
        vid.playsInline = true;
        mediaWrap.appendChild(vid);
      } else {
        var img = document.createElement('img');
        img.src = src;
        img.alt = 'Preview';
        img.loading = 'lazy';
        mediaWrap.appendChild(img);
      }
    }
    mediaWrap.appendChild(makeStatusBadge(enabled));
    card.appendChild(mediaWrap);
  };

  /* ---------------- 1. STUDIO MANAGEMENT ---------------- */
  var studioForm = $('studio-form');

  var resetStudioForm = function () {
    if (!studioForm) return;
    studioForm.reset();
    $('studio-id').value = '';
    $('studio-code').value = 'D—' + pad2(state.studio.length + 1);
    $('studio-badge').value = 'LIVE PRODUCT UI';
    $('studio-order').value = state.studio.length + 1;
    $('studio-published').checked = true;
    $('studio-form-title').textContent = 'Add Studio Post';
    $('btn-studio-save').textContent = 'Save Studio Post';
    if ($('studio-drop-label')) $('studio-drop-label').textContent = 'Drop photo/video here or click to browse';
    if ($('studio-file-preview')) $('studio-file-preview').innerHTML = '';
    if ($('studio-poster-url-wrap')) $('studio-poster-url-wrap').style.display = 'none';
  };

  if ($('studio-media-type')) {
    $('studio-media-type').addEventListener('change', function () {
      var isVideo = $('studio-media-type').value === 'video';
      if ($('studio-poster-url-wrap')) $('studio-poster-url-wrap').style.display = isVideo ? 'flex' : 'none';
      updateDropPreview('studio-file-preview', $('studio-media-type').value, $('studio-media-url').value.trim());
    });
  }

  if ($('studio-media-url')) {
    $('studio-media-url').addEventListener('change', function () {
      updateDropPreview('studio-file-preview', $('studio-media-type').value, $('studio-media-url').value.trim());
    });
  }

  bindDropzone(
    'studio-dropzone',
    'studio-file',
    function (file) {
      var isVid = /^video\//i.test(file.type);
      if ($('studio-media-type')) {
        $('studio-media-type').value = isVid ? 'video' : 'image';
        if ($('studio-poster-url-wrap')) $('studio-poster-url-wrap').style.display = isVid ? 'flex' : 'none';
      }
      return isVid ? 'video' : 'image';
    },
    'studio-media-url',
    'studio-drop-label',
    'studio-file-preview'
  );

  if ($('studio-poster-file')) {
    $('studio-poster-file').addEventListener('change', function () {
      var f = $('studio-poster-file').files && $('studio-poster-file').files[0];
      if (f) handleMediaUpload(f, 'image', 'studio-poster-url', 'studio-poster-upload-label', null);
    });
  }

  if ($('btn-studio-reset')) $('btn-studio-reset').addEventListener('click', resetStudioForm);
  if ($('btn-refresh-studio')) $('btn-refresh-studio').addEventListener('click', refreshAllData);

  if ($('btn-studio-preview')) {
    $('btn-studio-preview').addEventListener('click', function () {
      var url = $('studio-media-url').value.trim();
      if (!url) {
        toast('Add an image/video URL or upload a file to preview.', true);
        return;
      }
      openLightboxPreview({
        title: $('studio-heading').value.trim() || 'Studio Preview',
        media_type: $('studio-media-type').value,
        media_url: url,
        link_url: $('studio-ext-link').value.trim(),
        open_new_tab: true,
        position: 'center',
        max_width_px: 740,
        max_height_vh: 85
      });
    });
  }

  if (studioForm) {
    studioForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var editId = $('studio-id').value.trim();
      var cat = $('studio-category').value;
      var payloadItem = {
        id: editId || makeId('studio'),
        code: $('studio-code').value.trim() || 'D—NEW',
        category: cat,
        cat_label: STUDIO_CAT_LABELS[cat] || 'Studio Showcase',
        badge: $('studio-badge').value.trim() || 'STUDIO SHOWCASE',
        media_type: $('studio-media-type').value,
        media_url: normalizeMediaInput($('studio-media-url').value),
        poster_url: normalizeMediaInput($('studio-poster-url').value),
        heading: $('studio-heading').value.trim(),
        body: $('studio-body').value.trim(),
        tags: $('studio-tags').value.trim(),
        external_link: $('studio-ext-link').value.trim(),
        enabled: $('studio-published').checked,
        display_order: parseInt($('studio-order').value || '0', 10) || 0
      };

      if (!payloadItem.media_url || !payloadItem.heading || !payloadItem.body) {
        toast('Please enter Media URL, Title, and Description.', true);
        return;
      }

      if (editId) {
        state.studio = state.studio.map(function (x) { return x.id === editId ? payloadItem : x; });
      } else {
        state.studio.push(payloadItem);
      }

      saveAllContent(editId ? 'Studio post updated.' : 'Studio post created.').then(function (ok) {
        if (ok) resetStudioForm();
      });
    });
  }

  var renderStudioList = function () {
    var list = $('studio-list');
    if (!list) return;
    list.innerHTML = '';

    if (!state.studio.length) {
      list.innerHTML = '<div class="cy-empty">No Studio posts yet. Use the form on the left to add one.</div>';
      return;
    }

    var frag = document.createDocumentFragment();
    state.studio.forEach(function (item) {
      var enabled = isItemEnabled(item);
      var card = document.createElement('div');
      card.className = 'cy-admin-item' + (enabled ? '' : ' is-disabled');

      appendMediaBlock(card, item.media_type, item.media_url, enabled);

      var body = document.createElement('div');
      body.className = 'cy-admin-item__body';

      var metaLine = document.createElement('div');
      metaLine.className = 't-label';
      metaLine.style.color = 'var(--dim)';
      metaLine.textContent = (item.code || 'D—') + ' · ' + (item.cat_label || item.category || 'studio') + ' · Order ' + (item.display_order || 0);

      var titleEl = document.createElement('div');
      titleEl.style.fontWeight = '600';
      titleEl.style.fontSize = '14px';
      titleEl.textContent = item.heading || 'Untitled';

      var descEl = document.createElement('div');
      descEl.style.fontSize = '12.5px';
      descEl.style.color = 'var(--dim)';
      descEl.textContent = item.body || '';

      var actions = document.createElement('div');
      actions.className = 'cy-admin-item__actions';
      actions.appendChild(makeMiniButton('Preview', 'preview', item.id));
      actions.appendChild(makeMiniButton('Edit', 'edit', item.id));
      actions.appendChild(makeMiniButton(enabled ? 'Disable' : 'Enable', 'toggle', item.id));
      actions.appendChild(makeMiniButton('Delete', 'delete', item.id, 'cy-mini-btn--danger'));

      body.appendChild(metaLine);
      body.appendChild(titleEl);
      body.appendChild(descEl);
      body.appendChild(actions);
      card.appendChild(body);
      frag.appendChild(card);
    });
    list.appendChild(frag);
  };

  if ($('studio-list')) {
    $('studio-list').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-action]');
      if (!btn) return;
      var action = btn.getAttribute('data-action');
      var id = btn.getAttribute('data-id');
      var item = state.studio.filter(function (x) { return x.id === id; })[0];
      if (!item) return;

      if (action === 'preview') {
        openLightboxPreview({
          title: item.heading,
          media_type: item.media_type,
          media_url: item.media_url,
          link_url: item.external_link,
          open_new_tab: true,
          position: 'center',
          max_width_px: 740,
          max_height_vh: 85
        });
      } else if (action === 'edit') {
        $('studio-id').value = item.id;
        $('studio-category').value = item.category || 'web';
        $('studio-media-type').value = item.media_type || 'image';
        $('studio-media-url').value = item.media_url || '';
        $('studio-poster-url').value = item.poster_url || '';
        $('studio-heading').value = item.heading || '';
        $('studio-body').value = item.body || '';
        $('studio-code').value = item.code || '';
        $('studio-badge').value = item.badge || '';
        $('studio-tags').value = item.tags || '';
        $('studio-order').value = item.display_order || 0;
        $('studio-ext-link').value = item.external_link || '';
        $('studio-published').checked = isItemEnabled(item);
        if ($('studio-poster-url-wrap')) $('studio-poster-url-wrap').style.display = item.media_type === 'video' ? 'flex' : 'none';
        updateDropPreview('studio-file-preview', item.media_type, item.media_url);
        $('studio-form-title').textContent = 'Edit Studio Post';
        $('btn-studio-save').textContent = 'Update Studio Post';
        studioForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (action === 'toggle') {
        var nextState = !isItemEnabled(item);
        item.enabled = nextState;
        saveAllContent('Studio post ' + (nextState ? 'enabled' : 'disabled') + '.');
      } else if (action === 'delete') {
        if (!window.confirm('Delete Studio post "' + (item.heading || item.code) + '"?')) return;
        state.studio = state.studio.filter(function (x) { return x.id !== id; });
        saveAllContent('Studio post deleted.');
        if ($('studio-id').value === id) resetStudioForm();
      }
    });
  }

  /* ---------------- 2. HIRINGS MANAGEMENT ---------------- */
  var hiringForm = $('hiring-form');

  var resetHiringForm = function () {
    if (!hiringForm) return;
    hiringForm.reset();
    $('hiring-id').value = '';
    $('hiring-code').value = pad2(state.hirings.length + 1);
    $('hiring-badge').value = 'OPEN';
    $('hiring-schedule').value = 'Full-Time';
    $('hiring-location').value = 'Coimbatore · Hybrid';
    $('hiring-cta').value = 'Apply for Vacancy';
    $('hiring-order').value = state.hirings.length + 1;
    $('hiring-enabled').checked = true;
    $('hiring-form-title').textContent = 'Add Hiring Role';
    $('btn-hiring-save').textContent = 'Save Hiring Role';
  };

  if ($('hiring-category')) {
    $('hiring-category').addEventListener('change', function () {
      if ($('hiring-id').value) return;
      var isIntern = $('hiring-category').value === 'internship';
      if ($('hiring-schedule')) $('hiring-schedule').value = isIntern ? '3–6 Months' : 'Full-Time';
      if ($('hiring-cta')) $('hiring-cta').value = isIntern ? 'Apply for Internship' : 'Apply for Vacancy';
    });
  }

  if ($('btn-hiring-reset')) $('btn-hiring-reset').addEventListener('click', resetHiringForm);
  if ($('btn-refresh-hirings')) $('btn-refresh-hirings').addEventListener('click', refreshAllData);

  if (hiringForm) {
    hiringForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var editId = $('hiring-id').value.trim();
      var titleVal = $('hiring-title').value.trim();
      var descVal = $('hiring-description').value.trim();
      var rawFeatures = $('hiring-features').value || '';
      var featuresArr = rawFeatures
        .split(/\r?\n/)
        .map(function (line) { return line.trim(); })
        .filter(Boolean);

      if (!titleVal || !descVal) {
        toast('Please enter Role Title and Role Summary.', true);
        return;
      }

      var cat = $('hiring-category').value || 'fulltime';
      var defaultSchedule = cat === 'internship' ? '3–6 Months' : 'Full-Time';
      var payloadItem = {
        id: editId || makeId('hiring'),
        code: $('hiring-code').value.trim() || pad2(state.hirings.length + 1),
        category: cat,
        title: titleVal,
        badge: $('hiring-badge').value.trim() || 'OPEN',
        schedule: $('hiring-schedule').value.trim() || defaultSchedule,
        location: $('hiring-location').value.trim() || 'Remote · Hybrid',
        description: descVal,
        features: featuresArr,
        apply_role: $('hiring-apply-role').value.trim() || titleVal,
        cta_label: $('hiring-cta').value.trim() || 'Apply Now →',
        enabled: $('hiring-enabled').checked,
        display_order: parseInt($('hiring-order').value || '0', 10) || 0
      };

      if (editId) {
        state.hirings = state.hirings.map(function (x) { return x.id === editId ? payloadItem : x; });
      } else {
        state.hirings.push(payloadItem);
      }

      saveAllContent(editId ? 'Hiring role updated.' : 'Hiring role created.').then(function (ok) {
        if (ok) resetHiringForm();
      });
    });
  }

  var renderHiringsList = function () {
    var list = $('hirings-list');
    if (!list) return;
    list.innerHTML = '';

    if (!state.hirings.length) {
      list.innerHTML = '<div class="cy-empty">No hiring openings yet. Use the form on the left to add one.</div>';
      return;
    }

    var frag = document.createDocumentFragment();
    state.hirings.forEach(function (item) {
      var enabled = isItemEnabled(item);
      var card = document.createElement('div');
      card.className = 'cy-admin-item' + (enabled ? '' : ' is-disabled');

      var head = document.createElement('div');
      head.className = 'cy-admin-item__head';
      var codeText = document.createElement('span');
      codeText.className = 't-label';
      codeText.style.color = 'var(--stone)';
      codeText.textContent = (item.code || '00') + ' · ' + (item.category === 'internship' ? 'Internship' : 'Full-Time');
      head.appendChild(codeText);
      head.appendChild(makeStatusBadge(enabled));
      card.appendChild(head);

      var body = document.createElement('div');
      body.className = 'cy-admin-item__body';

      var titleEl = document.createElement('div');
      titleEl.style.fontWeight = '600';
      titleEl.style.fontSize = '14px';
      titleEl.textContent = item.title || 'Untitled Role';

      var metaLine = document.createElement('div');
      metaLine.className = 't-label';
      metaLine.style.color = 'var(--dim)';
      metaLine.textContent = [item.schedule, item.location, 'Order ' + (item.display_order || 0)].filter(Boolean).join(' · ');

      var descEl = document.createElement('div');
      descEl.style.fontSize = '12.5px';
      descEl.style.color = 'var(--dim)';
      descEl.textContent = item.description || '';

      var actions = document.createElement('div');
      actions.className = 'cy-admin-item__actions';
      actions.appendChild(makeMiniButton('Edit', 'edit', item.id));
      actions.appendChild(makeMiniButton(enabled ? 'Disable' : 'Enable', 'toggle', item.id));
      actions.appendChild(makeMiniButton('Delete', 'delete', item.id, 'cy-mini-btn--danger'));

      body.appendChild(titleEl);
      body.appendChild(metaLine);
      body.appendChild(descEl);
      body.appendChild(actions);
      card.appendChild(body);
      frag.appendChild(card);
    });
    list.appendChild(frag);
  };

  if ($('hirings-list')) {
    $('hirings-list').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-action]');
      if (!btn) return;
      var action = btn.getAttribute('data-action');
      var id = btn.getAttribute('data-id');
      var item = state.hirings.filter(function (x) { return x.id === id; })[0];
      if (!item) return;

      if (action === 'edit') {
        $('hiring-id').value = item.id;
        $('hiring-category').value = item.category || 'fulltime';
        $('hiring-code').value = item.code || '';
        $('hiring-title').value = item.title || '';
        $('hiring-badge').value = item.badge || 'OPEN';
        $('hiring-schedule').value = item.schedule || '';
        $('hiring-location').value = item.location || '';
        $('hiring-order').value = item.display_order || 0;
        $('hiring-description').value = item.description || '';
        $('hiring-features').value = Array.isArray(item.features) ? item.features.join('\n') : '';
        $('hiring-apply-role').value = item.apply_role || '';
        $('hiring-cta').value = item.cta_label || '';
        $('hiring-enabled').checked = isItemEnabled(item);
        $('hiring-form-title').textContent = 'Edit Hiring Role';
        $('btn-hiring-save').textContent = 'Update Hiring Role';
        hiringForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (action === 'toggle') {
        var nextState = !isItemEnabled(item);
        item.enabled = nextState;
        saveAllContent('Hiring role ' + (nextState ? 'enabled' : 'disabled') + '.');
      } else if (action === 'delete') {
        if (!window.confirm('Delete hiring role "' + (item.title || item.code) + '"?')) return;
        state.hirings = state.hirings.filter(function (x) { return x.id !== id; });
        saveAllContent('Hiring role deleted.');
        if ($('hiring-id').value === id) resetHiringForm();
      }
    });
  }

  /* ---------------- 3. WORKS (PORTFOLIO) MANAGEMENT ---------------- */
  var workForm = $('work-form');

  var resetWorkForm = function () {
    if (!workForm) return;
    workForm.reset();
    $('work-id').value = '';
    $('work-code').value = 'P—' + pad2(state.works.length + 1);
    $('work-badge').value = 'PRODUCTION';
    $('work-link-url').value = 'contact.html';
    $('work-link-label').value = 'Architecture Inquiry ↗';
    $('work-order').value = state.works.length + 1;
    $('work-enabled').checked = true;
    $('work-form-title').textContent = 'Add Work / Case Study';
    $('btn-work-save').textContent = 'Save Work';
    if ($('work-drop-label')) $('work-drop-label').textContent = 'Drop project image here or click to browse';
    if ($('work-file-preview')) $('work-file-preview').innerHTML = '';
  };

  if ($('work-image')) {
    $('work-image').addEventListener('change', function () {
      updateDropPreview('work-file-preview', 'image', $('work-image').value.trim());
    });
  }

  bindDropzone(
    'work-dropzone',
    'work-file',
    function () { return 'image'; },
    'work-image',
    'work-drop-label',
    'work-file-preview'
  );

  if ($('btn-work-reset')) $('btn-work-reset').addEventListener('click', resetWorkForm);
  if ($('btn-refresh-works')) $('btn-refresh-works').addEventListener('click', refreshAllData);

  if (workForm) {
    workForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var editId = $('work-id').value.trim();
      var cat = $('work-category').value || 'platforms';
      var imgUrl = normalizeMediaInput($('work-image').value);
      var titleVal = $('work-title').value.trim();
      var descVal = $('work-description').value.trim();

      if (!imgUrl || !titleVal || !descVal) {
        toast('Please enter Image URL, Project Title, and Description.', true);
        return;
      }

      var payloadItem = {
        id: editId || makeId('work'),
        code: $('work-code').value.trim() || 'P—NEW',
        category: cat,
        cat_label: $('work-cat-label').value.trim() || WORK_CAT_LABELS[cat] || 'Engineering Case Study',
        badge: $('work-badge').value.trim() || 'PRODUCTION',
        image: imgUrl,
        title: titleVal,
        description: descVal,
        tags: $('work-tags').value.trim(),
        metric: $('work-metric').value.trim(),
        link_url: $('work-link-url').value.trim() || 'contact.html',
        link_label: $('work-link-label').value.trim() || 'Visit →',
        enabled: $('work-enabled').checked,
        display_order: parseInt($('work-order').value || '0', 10) || 0
      };

      if (editId) {
        state.works = state.works.map(function (x) { return x.id === editId ? payloadItem : x; });
      } else {
        state.works.push(payloadItem);
      }

      saveAllContent(editId ? 'Work updated.' : 'Work created.').then(function (ok) {
        if (ok) resetWorkForm();
      });
    });
  }

  var renderWorksList = function () {
    var list = $('works-list');
    if (!list) return;
    list.innerHTML = '';

    if (!state.works.length) {
      list.innerHTML = '<div class="cy-empty">No portfolio works yet. Use the form on the left to add one.</div>';
      return;
    }

    var frag = document.createDocumentFragment();
    state.works.forEach(function (item) {
      var enabled = isItemEnabled(item);
      var card = document.createElement('div');
      card.className = 'cy-admin-item' + (enabled ? '' : ' is-disabled');

      appendMediaBlock(card, 'image', item.image, enabled);

      var body = document.createElement('div');
      body.className = 'cy-admin-item__body';

      var metaLine = document.createElement('div');
      metaLine.className = 't-label';
      metaLine.style.color = 'var(--dim)';
      metaLine.textContent = (item.code || 'P—') + ' · ' + (item.cat_label || item.category || 'work') + ' · Order ' + (item.display_order || 0);

      var titleEl = document.createElement('div');
      titleEl.style.fontWeight = '600';
      titleEl.style.fontSize = '14px';
      titleEl.textContent = item.title || 'Untitled Project';

      var descEl = document.createElement('div');
      descEl.style.fontSize = '12.5px';
      descEl.style.color = 'var(--dim)';
      descEl.textContent = item.description || '';

      var actions = document.createElement('div');
      actions.className = 'cy-admin-item__actions';
      actions.appendChild(makeMiniButton('Edit', 'edit', item.id));
      actions.appendChild(makeMiniButton(enabled ? 'Disable' : 'Enable', 'toggle', item.id));
      actions.appendChild(makeMiniButton('Delete', 'delete', item.id, 'cy-mini-btn--danger'));

      body.appendChild(metaLine);
      body.appendChild(titleEl);
      body.appendChild(descEl);
      body.appendChild(actions);
      card.appendChild(body);
      frag.appendChild(card);
    });
    list.appendChild(frag);
  };

  if ($('works-list')) {
    $('works-list').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-action]');
      if (!btn) return;
      var action = btn.getAttribute('data-action');
      var id = btn.getAttribute('data-id');
      var item = state.works.filter(function (x) { return x.id === id; })[0];
      if (!item) return;

      if (action === 'edit') {
        $('work-id').value = item.id;
        $('work-category').value = item.category || 'platforms';
        $('work-code').value = item.code || '';
        $('work-image').value = item.image || '';
        $('work-title').value = item.title || '';
        $('work-badge').value = item.badge || '';
        $('work-cat-label').value = item.cat_label || '';
        $('work-description').value = item.description || '';
        $('work-tags').value = item.tags || '';
        $('work-metric').value = item.metric || '';
        $('work-link-url').value = item.link_url || '';
        $('work-link-label').value = item.link_label || '';
        $('work-order').value = item.display_order || 0;
        $('work-enabled').checked = isItemEnabled(item);
        updateDropPreview('work-file-preview', 'image', item.image);
        $('work-form-title').textContent = 'Edit Work / Case Study';
        $('btn-work-save').textContent = 'Update Work';
        workForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (action === 'toggle') {
        var nextState = !isItemEnabled(item);
        item.enabled = nextState;
        saveAllContent('Work ' + (nextState ? 'enabled' : 'disabled') + '.');
      } else if (action === 'delete') {
        if (!window.confirm('Delete portfolio work "' + (item.title || item.code) + '"?')) return;
        state.works = state.works.filter(function (x) { return x.id !== id; });
        saveAllContent('Work deleted.');
        if ($('work-id').value === id) resetWorkForm();
      }
    });
  }

  /* ---------------- 4. POPUP BANNERS MANAGEMENT ---------------- */
  var posterForm = $('poster-form');
  var posGrid = $('poster-pos-grid');
  var sizePreset = $('poster-size-preset');
  var widthSlider = $('poster-width');
  var heightSlider = $('poster-height');

  var updateSliderLabels = function () {
    if ($('poster-width-val') && widthSlider) $('poster-width-val').textContent = widthSlider.value + 'px';
    if ($('poster-height-val') && heightSlider) $('poster-height-val').textContent = heightSlider.value + 'vh';
  };

  var setActivePositionBtn = function (pos) {
    if ($('poster-position')) $('poster-position').value = pos;
    if (!posGrid) return;
    posGrid.querySelectorAll('.cy-pos-btn').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-pos') === pos);
    });
  };

  if (posGrid) {
    posGrid.addEventListener('click', function (e) {
      var btn = e.target.closest('.cy-pos-btn');
      if (!btn) return;
      setActivePositionBtn(btn.getAttribute('data-pos'));
    });
  }

  if (sizePreset) {
    sizePreset.addEventListener('change', function () {
      var presets = { sm: [340, 65], md: [520, 80], lg: [740, 88] };
      if (presets[sizePreset.value] && widthSlider && heightSlider) {
        widthSlider.value = presets[sizePreset.value][0];
        heightSlider.value = presets[sizePreset.value][1];
        updateSliderLabels();
      }
    });
  }

  if (widthSlider) {
    widthSlider.addEventListener('input', function () {
      if (sizePreset) sizePreset.value = 'custom';
      updateSliderLabels();
    });
  }

  if (heightSlider) {
    heightSlider.addEventListener('input', function () {
      if (sizePreset) sizePreset.value = 'custom';
      updateSliderLabels();
    });
  }

  var resetPosterForm = function () {
    if (!posterForm) return;
    posterForm.reset();
    $('poster-id').value = '';
    $('poster-new-tab').checked = true;
    $('poster-enabled').checked = true;
    setActivePositionBtn('center');
    if (sizePreset) sizePreset.value = 'md';
    if (widthSlider) widthSlider.value = 520;
    if (heightSlider) heightSlider.value = 80;
    updateSliderLabels();
    $('poster-form-title').textContent = 'Add New Popup';
    $('btn-poster-save').textContent = 'Save Popup';
    if ($('poster-drop-label')) $('poster-drop-label').textContent = 'Drop image/video here or click to browse';
    if ($('poster-file-preview')) $('poster-file-preview').innerHTML = '';
  };

  if ($('poster-media-url')) {
    $('poster-media-url').addEventListener('change', function () {
      updateDropPreview('poster-file-preview', $('poster-media-type').value, $('poster-media-url').value.trim());
    });
  }

  bindDropzone(
    'poster-dropzone',
    'poster-file',
    function (file) {
      var isVid = /^video\//i.test(file.type);
      if ($('poster-media-type')) $('poster-media-type').value = isVid ? 'video' : 'image';
      return isVid ? 'video' : 'image';
    },
    'poster-media-url',
    'poster-drop-label',
    'poster-file-preview'
  );

  if ($('btn-poster-reset')) $('btn-poster-reset').addEventListener('click', resetPosterForm);
  if ($('btn-refresh-posters')) $('btn-refresh-posters').addEventListener('click', refreshAllData);

  if ($('btn-poster-preview')) {
    $('btn-poster-preview').addEventListener('click', function () {
      var url = $('poster-media-url').value.trim();
      if (!url) {
        toast('Please upload or paste a media URL first to preview.', true);
        return;
      }
      openLightboxPreview({
        title: $('poster-title').value.trim() || 'Popup Preview',
        media_type: $('poster-media-type').value,
        media_url: url,
        link_url: $('poster-link-url').value.trim(),
        open_new_tab: $('poster-new-tab').checked,
        position: $('poster-position').value || 'center',
        max_width_px: parseInt(widthSlider.value || '520', 10),
        max_height_vh: parseInt(heightSlider.value || '80', 10)
      });
    });
  }

  if (posterForm) {
    posterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var editId = $('poster-id').value.trim();
      var titleVal = $('poster-title').value.trim();
      var mediaUrl = normalizeMediaInput($('poster-media-url').value);

      if (!titleVal || !mediaUrl) {
        toast('Please enter Popup Title and Media URL.', true);
        return;
      }

      var payloadItem = {
        id: editId || makeId('poster'),
        title: titleVal,
        media_type: $('poster-media-type').value,
        media_url: mediaUrl,
        link_url: $('poster-link-url').value.trim(),
        open_new_tab: $('poster-new-tab').checked,
        position: $('poster-position').value || 'center',
        size_preset: sizePreset ? sizePreset.value : 'md',
        max_width_px: parseInt(widthSlider.value || '520', 10),
        max_height_vh: parseInt(heightSlider.value || '80', 10),
        enabled: $('poster-enabled').checked,
        is_enabled: $('poster-enabled').checked,
        display_order: parseInt($('poster-order').value || '0', 10) || 0
      };

      if (editId) {
        state.posters = state.posters.map(function (x) { return x.id === editId ? payloadItem : x; });
      } else {
        state.posters.push(payloadItem);
      }

      saveAllContent(editId ? 'Popup updated.' : 'Popup created.').then(function (ok) {
        if (ok) resetPosterForm();
      });
    });
  }

  var renderPostersList = function () {
    var list = $('posters-list');
    if (!list) return;
    list.innerHTML = '';

    if (!state.posters.length) {
      list.innerHTML = '<div class="cy-empty">No popup banners yet. Use the form on the left to add one.</div>';
      return;
    }

    var frag = document.createDocumentFragment();
    state.posters.forEach(function (item) {
      var enabled = isItemEnabled(item);
      var card = document.createElement('div');
      card.className = 'cy-admin-item' + (enabled ? '' : ' is-disabled');

      appendMediaBlock(card, item.media_type, item.media_url, enabled);

      var body = document.createElement('div');
      body.className = 'cy-admin-item__body';

      var titleEl = document.createElement('div');
      titleEl.style.fontWeight = '600';
      titleEl.style.fontSize = '14px';
      titleEl.textContent = item.title || 'Untitled Popup';

      var metaLine = document.createElement('div');
      metaLine.className = 't-label';
      metaLine.style.color = 'var(--dim)';
      metaLine.textContent = (item.position || 'center') + ' · ' + (item.max_width_px || 520) + 'px · Order ' + (item.display_order || 0);

      var actions = document.createElement('div');
      actions.className = 'cy-admin-item__actions';
      actions.appendChild(makeMiniButton('Preview', 'preview', item.id));
      actions.appendChild(makeMiniButton('Edit', 'edit', item.id));
      actions.appendChild(makeMiniButton(enabled ? 'Disable' : 'Enable', 'toggle', item.id));
      actions.appendChild(makeMiniButton('Delete', 'delete', item.id, 'cy-mini-btn--danger'));

      body.appendChild(titleEl);
      body.appendChild(metaLine);
      body.appendChild(actions);
      card.appendChild(body);
      frag.appendChild(card);
    });
    list.appendChild(frag);
  };

  if ($('posters-list')) {
    $('posters-list').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-action]');
      if (!btn) return;
      var action = btn.getAttribute('data-action');
      var id = btn.getAttribute('data-id');
      var item = state.posters.filter(function (x) { return x.id === id; })[0];
      if (!item) return;

      if (action === 'preview') {
        openLightboxPreview(item);
      } else if (action === 'edit') {
        $('poster-id').value = item.id;
        $('poster-title').value = item.title || '';
        $('poster-media-type').value = item.media_type || 'image';
        $('poster-media-url').value = item.media_url || '';
        $('poster-link-url').value = item.link_url || '';
        $('poster-new-tab').checked = item.open_new_tab !== false;
        $('poster-enabled').checked = isItemEnabled(item);
        $('poster-order').value = item.display_order || 0;
        setActivePositionBtn(item.position || 'center');
        if (sizePreset) sizePreset.value = item.size_preset || 'md';
        if (widthSlider) widthSlider.value = item.max_width_px || 520;
        if (heightSlider) heightSlider.value = item.max_height_vh || 80;
        updateSliderLabels();
        updateDropPreview('poster-file-preview', item.media_type, item.media_url);
        $('poster-form-title').textContent = 'Edit Popup';
        $('btn-poster-save').textContent = 'Update Popup';
        posterForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (action === 'toggle') {
        var nextState = !isItemEnabled(item);
        item.enabled = nextState;
        item.is_enabled = nextState;
        saveAllContent('Popup ' + (nextState ? 'enabled' : 'disabled') + '.');
      } else if (action === 'delete') {
        if (!window.confirm('Delete popup "' + (item.title || 'Popup') + '"?')) return;
        state.posters = state.posters.filter(function (x) { return x.id !== id; });
        saveAllContent('Popup deleted.');
        if ($('poster-id').value === id) resetPosterForm();
      }
    });
  }

  /* ---------------- 5. COOKIE, BACKUP, PASSWORD & ACCESS ---------------- */
  if ($('btn-save-cookie-cfg')) {
    $('btn-save-cookie-cfg').addEventListener('click', function () {
      state.cookie = {
        enabled: $('cookie-enabled').checked,
        text: ($('cookie-text').value || '').trim() || 'We use essential cookies to keep this site fast and reliable.'
      };
      saveAllContent('Cookie banner settings saved.');
    });
  }

  if ($('btn-reset-cookie-consent')) {
    $('btn-reset-cookie-consent').addEventListener('click', function () {
      try {
        localStorage.removeItem('jm_cookie_consent');
        toast('Your local cookie consent was cleared.');
      } catch (_) {}
    });
  }

  if ($('btn-export-json')) {
    $('btn-export-json').addEventListener('click', function () {
      var json = JSON.stringify(buildPayload(), null, 2);
      var blob = new Blob([json], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'site-content.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      toast('Downloaded site-content.json');
    });
  }

  if ($('dash-change-pw-form')) {
    $('dash-change-pw-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var p1 = $('dash-new-pw').value;
      var p2 = $('dash-confirm-pw').value;
      if (p1.length < 6) {
        toast('Password must be at least 6 characters.', true);
        return;
      }
      if (p1 !== p2) {
        toast('Passwords do not match.', true);
        return;
      }
      if (!state.serverAvailable) {
        toast('Server connection unavailable.', true);
        return;
      }
      var btn = $('btn-dash-update-pw');
      btn.disabled = true;
      apiRequest('change_password', { password: p1 })
        .then(function () {
          $('dash-change-pw-form').reset();
          toast('Password updated.');
        })
        .catch(function (err) { toast(err.message || 'Unable to update password.', true); })
        .finally(function () { btn.disabled = false; });
    });
  }

  var renderAccessList = function () {
    var listEl = $('access-list');
    if (!listEl) return;
    listEl.innerHTML = '';

    if (!state.adminUsers.length) {
      listEl.innerHTML = '<div class="cy-empty">No dashboard emails found yet.</div>';
      return;
    }

    var currentEmail = String(state.userEmail || '').toLowerCase();
    var frag = document.createDocumentFragment();
    state.adminUsers.forEach(function (u) {
      var email = String(u.email || '').toLowerCase();
      var row = document.createElement('div');
      row.className = 'adm-access-row';

      var meta = document.createElement('div');
      meta.className = 'adm-access-row__meta';

      var emEl = document.createElement('span');
      emEl.className = 'adm-access-row__email';
      emEl.textContent = email;
      meta.appendChild(emEl);

      var sub = document.createElement('span');
      sub.className = 'adm-access-row__sub';
      sub.textContent = email === currentEmail ? 'Signed in right now' : (u.added_by ? 'Added by ' + u.added_by : 'Dashboard access');
      meta.appendChild(sub);

      var actions = document.createElement('div');
      if (email === currentEmail) {
        var pill = document.createElement('span');
        pill.className = 'cy-mini-btn';
        pill.textContent = 'You';
        pill.style.cursor = 'default';
        actions.appendChild(pill);
      } else {
        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'cy-mini-btn cy-mini-btn--danger';
        delBtn.textContent = 'Delete Access';
        delBtn.setAttribute('data-delete-email', email);
        actions.appendChild(delBtn);
      }

      row.appendChild(meta);
      row.appendChild(actions);
      frag.appendChild(row);
    });
    listEl.appendChild(frag);
  };

  if ($('access-form')) {
    $('access-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var email = ($('access-email').value || '').trim().toLowerCase();
      var p1 = $('access-password').value;
      var p2 = $('access-password-confirm').value;

      if (!isValidEmailFormat(email)) {
        toast('Enter a valid email address.', true);
        return;
      }
      if (p1.length < 6) {
        toast('Password must be at least 6 characters.', true);
        return;
      }
      if (p1 !== p2) {
        toast('Passwords do not match.', true);
        return;
      }

      if (!state.serverAvailable) {
        toast('Server connection unavailable.', true);
        return;
      }

      var btn = $('btn-access-add');
      btn.disabled = true;
      apiRequest('add_user', { email: email, password: p1 })
        .then(function (res) {
          $('access-form').reset();
          state.adminUsers = Array.isArray(res.users) ? res.users : state.adminUsers;
          updateStatsAndCounts();
          renderAccessList();
          toast('Dashboard access saved for ' + email);
        })
        .catch(function (err) { toast(err.message || 'Unable to save access.', true); })
        .finally(function () { btn.disabled = false; });
    });
  }

  if ($('btn-access-reset') && $('access-form')) {
    $('btn-access-reset').addEventListener('click', function () { $('access-form').reset(); });
  }
  if ($('btn-refresh-access')) {
    $('btn-refresh-access').addEventListener('click', refreshAllData);
  }

  if ($('access-list')) {
    $('access-list').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-delete-email]');
      if (!btn) return;
      var targetEmail = btn.getAttribute('data-delete-email');
      if (!window.confirm('Remove dashboard access for ' + targetEmail + '?')) return;

      if (!state.serverAvailable) {
        toast('Server connection unavailable.', true);
        return;
      }

      btn.disabled = true;
      apiRequest('delete_user', { email: targetEmail })
        .then(function (res) {
          state.adminUsers = Array.isArray(res.users) ? res.users : state.adminUsers;
          updateStatsAndCounts();
          renderAccessList();
          toast('Deleted access for ' + targetEmail);
        })
        .catch(function (err) {
          btn.disabled = false;
          toast(err.message || 'Unable to remove user.', true);
        });
    });
  }

  /* ---------------- LIGHTBOX PREVIEW ---------------- */
  var activePreviewLayer = null;
  var openLightboxPreview = function (poster) {
    if (activePreviewLayer && activePreviewLayer.parentNode) {
      activePreviewLayer.parentNode.removeChild(activePreviewLayer);
      activePreviewLayer = null;
    }

    var layer = document.createElement('div');
    var pos = poster.position || 'center';
    layer.className = 'cy-poster-layer pos-' + pos;

    var card = document.createElement('div');
    card.className = 'cy-poster-card';
    card.style.setProperty('--poster-w', (poster.max_width_px || 520) + 'px');
    card.style.setProperty('--poster-h', (poster.max_height_vh || 80) + 'vh');

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'cy-poster-close';
    closeBtn.setAttribute('aria-label', 'Close preview');
    closeBtn.textContent = '✕';

    var closeLayer = function () {
      layer.classList.remove('is-open');
      setTimeout(function () {
        if (layer.parentNode) layer.parentNode.removeChild(layer);
        if (activePreviewLayer === layer) activePreviewLayer = null;
      }, 220);
    };
    closeBtn.addEventListener('click', closeLayer);
    layer.addEventListener('click', function (e) {
      if (e.target === layer && pos === 'center') closeLayer();
    });

    var mediaHost = document.createElement('div');
    mediaHost.className = 'cy-poster-media';
    var mediaSrc = resolveMediaUrl(poster.media_url);
    if (poster.media_type === 'video') {
      var vid = document.createElement('video');
      vid.src = mediaSrc;
      vid.autoplay = true;
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      mediaHost.appendChild(vid);

      var muteBtn = document.createElement('button');
      muteBtn.type = 'button';
      muteBtn.className = 'cy-poster-mute';
      muteBtn.textContent = 'Sound: Off';
      muteBtn.addEventListener('click', function () {
        vid.muted = !vid.muted;
        muteBtn.textContent = vid.muted ? 'Sound: Off' : 'Sound: On';
      });
      mediaHost.appendChild(muteBtn);
    } else {
      var img = document.createElement('img');
      img.src = mediaSrc;
      img.alt = poster.title || 'Preview';
      mediaHost.appendChild(img);
    }

    var foot = document.createElement('div');
    foot.className = 'cy-poster-foot';
    var titleEl = document.createElement('span');
    titleEl.className = 'cy-poster-title';
    titleEl.textContent = poster.title || 'Preview';
    foot.appendChild(titleEl);

    if (poster.link_url) {
      var link = document.createElement('a');
      link.className = 'cy-poster-cta';
      link.href = poster.link_url;
      if (poster.open_new_tab !== false) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      link.textContent = 'Open Link ↗';
      foot.appendChild(link);
    }

    card.appendChild(closeBtn);
    card.appendChild(mediaHost);
    card.appendChild(foot);
    layer.appendChild(card);
    document.body.appendChild(layer);
    activePreviewLayer = layer;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { layer.classList.add('is-open'); });
    });
  };

  /* ---------------- AUTH & SESSION ENTER/EXIT ---------------- */
  var enterDashboard = function (email) {
    state.userEmail = email || '';

    if (authView) authView.style.display = 'none';
    if (appView) appView.style.display = 'block';
    if ($('dash-user-email')) $('dash-user-email').textContent = state.userEmail;
    if ($('dash-session-label')) $('dash-session-label').textContent = 'Signed In';

    refreshAllData().then(function () {
      resetStudioForm();
      resetHiringForm();
      resetWorkForm();
      resetPosterForm();
    });
  };

  if (passwordForm) {
    passwordForm.addEventListener('submit', function (e) {
      e.preventDefault();
      clearStatus(authStatus);
      var email = ($('auth-email').value || '').trim().toLowerCase();
      var password = $('auth-password').value;

      if (!state.serverAvailable) {
        showStatus(authStatus, 'error', 'Admin backend unavailable. Open admin.html on your live Netlify site.');
        return;
      }

      var btn = $('btn-pw-signin');
      btn.disabled = true;
      btn.textContent = 'Signing in...';

      apiRequest('login', { email: email, password: password })
        .then(function (res) {
          applyContentObject(res.content || {});
          state.adminUsers = Array.isArray(res.users) ? res.users : [];
          enterDashboard(res.email || email);
        })
        .catch(function (err) {
          showStatus(authStatus, 'error', err.message || 'Sign in failed.');
        })
        .finally(function () {
          btn.disabled = false;
          btn.textContent = 'Sign In';
        });
    });
  }

  if (setupForm) {
    setupForm.addEventListener('submit', function (e) {
      e.preventDefault();
      clearStatus(authStatus);
      var setupKey = ($('setup-key').value || '').trim();
      var email = ($('setup-email').value || '').trim().toLowerCase();
      var password = $('setup-password').value;

      if (!state.serverAvailable) {
        showStatus(authStatus, 'error', 'Admin backend unavailable. Open admin.html on your live Netlify site.');
        return;
      }

      var btn = $('btn-setup-submit');
      btn.disabled = true;
      btn.textContent = 'Creating account...';

      apiRequest('setup', { setupKey: setupKey, email: email, password: password })
        .then(function (res) {
          applyContentObject(res.content || {});
          state.adminUsers = Array.isArray(res.users) ? res.users : [];
          state.initialized = true;
          enterDashboard(res.email || email);
        })
        .catch(function (err) {
          showStatus(authStatus, 'error', err.message || 'Setup failed.');
        })
        .finally(function () {
          btn.disabled = false;
          btn.textContent = 'Create First Admin Account';
        });
    });
  }

  if ($('btn-signout')) {
    $('btn-signout').addEventListener('click', function () {
      var resetToAuth = function () {
        state.userEmail = '';
        if (appView) appView.style.display = 'none';
        if (authView) authView.style.display = 'block';
        if (passwordForm) passwordForm.reset();
        clearStatus(authStatus);
        clearStatus(dashToast);
      };

      if (state.serverAvailable) {
        apiRequest('logout', {}).catch(function () {}).finally(resetToAuth);
      } else {
        resetToAuth();
      }
    });
  }

  /* ---------------- BOOTSTRAP ---------------- */
  var boot = function () {
    initThemeToggle();
    updateSliderLabels();

    apiRequest('status', null, 'GET')
      .then(function (res) {
        state.serverAvailable = Boolean(res && (res.server || res.php));
        state.initialized = Boolean(res && res.initialized);

        if (state.serverAvailable && !state.initialized) {
          if ($('auth-card-heading')) $('auth-card-heading').textContent = 'First-Time Setup';
          if (passwordForm) passwordForm.style.display = 'none';
          if (setupForm) setupForm.style.display = 'flex';
          return;
        }

        if (res && res.authenticated && res.email) {
          enterDashboard(res.email);
        }
      })
      .catch(function () {
        state.serverAvailable = false;
        if (setupForm) setupForm.style.display = 'none';
        if (passwordForm) passwordForm.style.display = 'flex';
        showStatus(authStatus, 'error', 'Admin backend unavailable. Deploy to Netlify to sign in.');
      });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
