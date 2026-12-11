/* =====================================================================
   REACT BITS INSPIRED ANIMATION CONTROLLERS (Vanilla JS + CSS)
   1. InfiniteSpiral — 3D Continuous Helix Capability Showcase
   2. CircularGallery — Curved Arc Gallery with Bend & Momentum Physics
   ===================================================================== */
(function () {
  'use strict';

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, min, max) { return Math.min(max, Math.max(min, v)); };
  var wrap = function (v, span) { return ((((v % span) + span) % span)); };

  /* ---------- 1. InfiniteSpiral ---------- */
  function initInfiniteSpiral() {
    var containers = document.querySelectorAll('[data-cy-infinite-spiral]');
    if (!containers.length) return;

    containers.forEach(function (root) {
      var viewport = root.querySelector('.cy-spiral');
      var stage = root.querySelector('.cy-spiral__stage');
      var counterEl = root.querySelector('.cy-spiral__counter');
      var labelEl = root.querySelector('.cy-spiral__label');
      var sourceNodes = Array.prototype.slice.call(root.querySelectorAll('[data-spiral-item]'));
      if (!viewport || !stage || !sourceNodes.length) return;

      var baseItems = sourceNodes.map(function (node) {
        return {
          src: node.getAttribute('data-src') || '',
          label: node.getAttribute('data-label') || ''
        };
      });
      stage.innerHTML = '';

      // Duplicate once so the vertical helix wraps seamlessly with 10 nodes
      var nodes = [];
      var loops = 2;
      for (var l = 0; l < loops; l++) {
        baseItems.forEach(function (item, idx) {
          var card = document.createElement('div');
          card.className = 'cy-spiral__item';
          card.setAttribute('data-base-idx', String(idx));
          card.innerHTML =
            '<img src="' + item.src + '" alt="' + item.label + '" loading="eager">' +
            '<span class="cy-spiral__item-tag">' + item.label + '</span>';
          stage.appendChild(card);
          nodes.push({ el: card, baseIdx: idx });
        });
      }

      var total = nodes.length;
      var phase = 0;
      var velocity = 0;
      var hover = false;
      var dragging = false;
      var startY = 0;
      var startPhase = 0;
      var moved = false;
      var lastY = 0;
      var lastT = 0;
      var activeBase = -1;

      var updateCounter = function (idx) {
        if (idx === activeBase) return;
        activeBase = idx;
        if (counterEl) {
          counterEl.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(baseItems.length).padStart(2, '0');
        }
        if (labelEl) {
          labelEl.textContent = baseItems[idx] ? baseItems[idx].label : '';
        }
      };

      var render = function () {
        var rect = viewport.getBoundingClientRect();
        var w = rect.width || 380;
        var h = rect.height || 410;
        var sampleCard = nodes[0] && nodes[0].el;
        var cardW = sampleCard ? sampleCard.offsetWidth : (w < 400 ? 144 : (w < 600 ? 164 : 214));
        var cardH = sampleCard ? sampleCard.offsetHeight : (w < 400 ? 98 : (w < 600 ? 112 : 142));
        var isCompact = w < 460;
        var safePadX = isCompact ? 18 : 22;
        var maxSafeRx = Math.max(14, (w - cardW * 0.92) * 0.5 - safePadX);
        var rx = Math.min(isCompact ? 54 : 84, w * (isCompact ? 0.14 : 0.2), maxSafeRx);
        var rz = isCompact ? 96 : 135;
        var spanY = Math.max(h * 0.96, h - cardH * 0.28);
        var turns = isCompact ? 1.15 : 1.45;

        var bestDist = Infinity;
        var bestIdx = 0;

        for (var i = 0; i < total; i++) {
          var raw = (i / total) + phase;
          var u = wrap(raw, 1) - 0.5; // [-0.5, 0.5]
          var theta = u * Math.PI * 2 * turns;
          var x = Math.sin(theta) * rx;
          var z = Math.cos(theta) * rz;
          var y = u * spanY;
          var depthNorm = (z + rz) / (2 * rz); // 0..1
          var scale = 0.66 + 0.42 * depthNorm;
          var rotY = -(theta * 180 / Math.PI) * 0.26;
          var edgeFade = 1 - Math.pow(Math.min(1, Math.abs(u) * 2.05), 3);
          var opacity = clamp((0.25 + 0.75 * depthNorm) * edgeFade, 0, 1);

          var node = nodes[i];
          node.el.style.transform =
            'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,' + z.toFixed(1) + 'px) ' +
            'rotateY(' + rotY.toFixed(1) + 'deg) scale(' + scale.toFixed(3) + ')';
          node.el.style.opacity = opacity.toFixed(3);
          node.el.style.zIndex = String(Math.round(depthNorm * 100));

          var centerDist = Math.abs(u);
          if (centerDist < bestDist) {
            bestDist = centerDist;
            bestIdx = i;
          }
          node.el.classList.remove('is-front');
        }

        if (nodes[bestIdx]) {
          nodes[bestIdx].el.classList.add('is-front');
          updateCounter(nodes[bestIdx].baseIdx);
        }
      };

      var prevTime = performance.now();
      var tick = function (now) {
        var dt = Math.min(0.05, (now - prevTime) / 1000 || 0.016);
        prevTime = now;

        if (!dragging && !prefersReduced) {
          var targetSpeed = hover ? 0.018 : 0.055;
          velocity += (targetSpeed - velocity) * Math.min(1, dt * 4);
          phase += velocity * dt;
        }
        render();
        if (!prefersReduced) requestAnimationFrame(tick);
      };

      viewport.addEventListener('pointerenter', function () { hover = true; });
      viewport.addEventListener('pointerleave', function () { hover = false; });

      viewport.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        dragging = true;
        moved = false;
        startY = e.clientY;
        lastY = e.clientY;
        lastT = performance.now();
        startPhase = phase;
        velocity = 0;
        viewport.classList.add('is-dragging');
        try { viewport.setPointerCapture(e.pointerId); } catch (_) {}
      });

      viewport.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var dy = e.clientY - startY;
        if (Math.abs(dy) > 4) moved = true;
        phase = startPhase + dy / 420;
        var now = performance.now();
        var dt = (now - lastT) / 1000;
        if (dt > 0.004) {
          velocity = clamp(((e.clientY - lastY) / 420) / dt, -1.8, 1.8);
          lastY = e.clientY;
          lastT = now;
        }
      });

      var endDrag = function (e) {
        if (!dragging) return;
        dragging = false;
        viewport.classList.remove('is-dragging');
        if (e.type === 'pointercancel') return;
        if (!moved) {
          var card = e.target && e.target.closest ? e.target.closest('.cy-spiral__item') : null;
          if (card) {
            var idx = nodes.findIndex(function (n) { return n.el === card; });
            if (idx !== -1) {
              var currentPos = wrap((idx / total) + phase, 1);
              var delta = 0.5 - currentPos;
              phase += delta;
              render();
            }
          }
        }
      };
      viewport.addEventListener('pointerup', endDrag);
      viewport.addEventListener('pointercancel', endDrag);
      window.addEventListener('resize', render);
      if ('ResizeObserver' in window) {
        new ResizeObserver(render).observe(viewport);
      }

      render();
      if (!prefersReduced) requestAnimationFrame(tick);
    });
  }

  /* ---------- 2. CircularGallery ---------- */
  function initCircularGallery() {
    var root = document.querySelector('[data-cy-circular-gallery]');
    if (!root) return;

    var stage = root.querySelector('.cy-cgallery');
    var track = root.querySelector('.cy-cgallery__track');
    var prevBtn = root.querySelector('[data-cy-cg-prev]');
    var nextBtn = root.querySelector('[data-cy-cg-next]');
    var codeEl = root.querySelector('[data-cy-cg-code]');
    var catEl = root.querySelector('[data-cy-cg-cat]');
    var titleEl = root.querySelector('[data-cy-cg-title]');
    var descEl = root.querySelector('[data-cy-cg-desc]');
    var metricEl = root.querySelector('[data-cy-cg-metric]');
    var linkEl = root.querySelector('[data-cy-cg-link]');

    var sourceItems = Array.prototype.slice.call(root.querySelectorAll('[data-cg-item]')).map(function (el) {
      return {
        cat: el.getAttribute('data-cat') || 'all',
        code: el.getAttribute('data-code') || '',
        subcat: el.getAttribute('data-subcat') || '',
        badge: el.getAttribute('data-badge') || '',
        img: el.getAttribute('data-img') || '',
        title: el.getAttribute('data-title') || '',
        desc: el.getAttribute('data-desc') || '',
        metric: el.getAttribute('data-metric') || '',
        href: el.getAttribute('data-href') || 'portfolio.html'
      };
    });
    if (!stage || !track || !sourceItems.length) return;

    var bend = 3;
    var scrollEase = 0.08;
    var scrollSpeed = 2;
    var activeFilter = 'all';
    var filtered = sourceItems.slice();
    var ringItems = [];
    var cards = [];
    var scrollCurrent = 0;
    var scrollTarget = 0;
    var pitch = 344;
    var hover = false;
    var dragging = false;
    var dragMoved = false;
    var startX = 0;
    var startTarget = 0;
    var activeIdx = -1;

    var getPitch = function () {
      if (window.innerWidth <= 480) return 244;
      return window.innerWidth <= 809 ? 274 : 344;
    };

    var updateDetails = function (item) {
      if (!item) return;
      if (codeEl) codeEl.textContent = item.code;
      if (catEl) catEl.textContent = item.subcat;
      if (titleEl) titleEl.textContent = item.title;
      if (descEl) descEl.textContent = item.desc;
      if (metricEl) metricEl.textContent = item.metric;
      if (linkEl) {
        linkEl.setAttribute('href', item.href);
        if (item.href.indexOf('http') === 0) {
          linkEl.setAttribute('target', '_blank');
          linkEl.setAttribute('rel', 'noopener noreferrer');
        } else {
          linkEl.removeAttribute('target');
          linkEl.removeAttribute('rel');
        }
      }
    };

    var buildCards = function (filter) {
      activeFilter = filter || 'all';
      filtered = sourceItems.filter(function (it) {
        return activeFilter === 'all' || it.cat === activeFilter;
      });
      if (!filtered.length) filtered = sourceItems.slice();

      // Ensure enough cards to form a seamless curved ring even when filtered to 4 items
      ringItems = filtered.slice();
      while (ringItems.length < 8) {
        ringItems = ringItems.concat(filtered);
      }

      track.innerHTML = '';
      cards = ringItems.map(function (item, idx) {
        var el = document.createElement('div');
        el.className = 'cy-cgallery__card';
        el.setAttribute('data-ring-idx', String(idx));
        el.innerHTML =
          '<img src="' + item.img + '" alt="' + item.title + '" loading="eager">' +
          '<span class="cy-cgallery__badge">' + item.badge + '</span>' +
          '<div class="cy-cgallery__caption">' +
            '<span class="cy-cgallery__code">' + item.code + ' · ' + item.subcat + '</span>' +
            '<span class="cy-cgallery__title">' + item.title + '</span>' +
          '</div>';
        track.appendChild(el);
        return { el: el, item: item, idx: idx };
      });

      scrollCurrent = 0;
      scrollTarget = 0;
      activeIdx = -1;
      render();
    };

    var render = function () {
      pitch = getPitch();
      var n = cards.length;
      if (!n) return;
      var totalW = n * pitch;
      var vw = stage.clientWidth || 1200;
      var radius = Math.max(vw * 0.9, 980) / (bend * 0.34);

      var closestIdx = 0;
      var closestDist = Infinity;

      for (var i = 0; i < n; i++) {
        var rawX = i * pitch - scrollCurrent;
        var x = wrap(rawX + totalW / 2, totalW) - totalW / 2;
        var norm = clamp(x / (vw * 0.58), -1.6, 1.6);
        var angle = x / radius;
        var yArc = (1 - Math.cos(angle)) * radius * 0.62;
        var rotZ = (angle * 180 / Math.PI) * 0.72;
        var rotY = -norm * 14;
        var z = -Math.abs(norm) * 90;
        var scale = 1 - Math.min(0.18, Math.abs(norm) * 0.13);
        var opacity = clamp(1.06 - Math.pow(Math.abs(norm), 1.7) * 0.55, 0.15, 1);

        var c = cards[i];
        c.el.style.transform =
          'translate3d(' + x.toFixed(1) + 'px,' + yArc.toFixed(1) + 'px,' + z.toFixed(1) + 'px) ' +
          'rotateZ(' + rotZ.toFixed(2) + 'deg) rotateY(' + rotY.toFixed(2) + 'deg) scale(' + scale.toFixed(3) + ')';
        c.el.style.opacity = opacity.toFixed(3);
        c.el.style.zIndex = String(Math.round((1 - Math.abs(norm) * 0.5) * 50));
        c.el.classList.remove('is-active');

        if (Math.abs(x) < closestDist) {
          closestDist = Math.abs(x);
          closestIdx = i;
        }
      }

      if (cards[closestIdx]) {
        cards[closestIdx].el.classList.add('is-active');
        if (closestIdx !== activeIdx) {
          activeIdx = closestIdx;
          updateDetails(cards[closestIdx].item);
        }
      }
    };

    var stepBy = function (dir) {
      pitch = getPitch();
      var snapped = Math.round(scrollTarget / pitch) * pitch;
      scrollTarget = snapped + dir * pitch;
    };

    var lastTime = performance.now();
    var tick = function (now) {
      var dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
      lastTime = now;

      if (!dragging && !hover && !prefersReduced) {
        scrollTarget += 26 * dt;
      }
      var diff = scrollTarget - scrollCurrent;
      scrollCurrent += diff * Math.min(1, scrollEase * (dt * 60));
      if (Math.abs(diff) < 0.05 && (dragging || hover || prefersReduced)) {
        scrollCurrent = scrollTarget;
      }
      render();
      requestAnimationFrame(tick);
    };

    stage.addEventListener('pointerenter', function () { hover = true; });
    stage.addEventListener('pointerleave', function () { hover = false; });

    stage.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('button')) return;
      dragging = true;
      dragMoved = false;
      startX = e.clientX;
      startTarget = scrollTarget;
      stage.classList.add('is-dragging');
      try { stage.setPointerCapture(e.pointerId); } catch (_) {}
    });

    stage.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 5) dragMoved = true;
      scrollTarget = startTarget - dx * scrollSpeed * 0.65;
    });

    var endDrag = function (e) {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove('is-dragging');
      if (e.type === 'pointercancel') return;
      if (!dragMoved) {
        var card = e.target && e.target.closest ? e.target.closest('.cy-cgallery__card') : null;
        if (card) {
          var idx = Number(card.getAttribute('data-ring-idx'));
          var entry = cards[idx];
          if (!entry) return;
          if (idx === activeIdx) {
            if (entry.item.href.indexOf('http') === 0) {
              window.open(entry.item.href, '_blank', 'noopener,noreferrer');
            } else {
              window.location.href = entry.item.href;
            }
          } else {
            var n = cards.length;
            var totalW = n * pitch;
            var rawX = idx * pitch - scrollCurrent;
            var offset = wrap(rawX + totalW / 2, totalW) - totalW / 2;
            scrollTarget = scrollCurrent + offset;
          }
        }
      } else {
        pitch = getPitch();
        scrollTarget = Math.round(scrollTarget / pitch) * pitch;
      }
    };
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);

    stage.addEventListener('wheel', function (e) {
      var delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0;
      if (!delta) return;
      e.preventDefault();
      scrollTarget += delta * scrollSpeed * 0.45;
    }, { passive: false });

    if (prevBtn) prevBtn.addEventListener('click', function () { stepBy(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { stepBy(1); });

    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepBy(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); stepBy(1); }
    });

    // Wire category filter tabs
    var tabWrap = document.querySelector('[data-cy-gallery-tabs]');
    if (tabWrap) {
      var tabs = tabWrap.querySelectorAll('.cy-tab');
      tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          var filter = tab.getAttribute('data-filter') || 'all';
          tabs.forEach(function (t) { t.classList.toggle('is-active', t === tab); });
          buildCards(filter);
        });
      });
    }

    window.addEventListener('resize', render);

    buildCards('all');
    if (!prefersReduced) requestAnimationFrame(tick);
  }

  initInfiniteSpiral();
  initCircularGallery();
})();
