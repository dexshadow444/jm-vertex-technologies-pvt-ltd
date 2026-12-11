/* JM VERTEX TECHNOLOGIES PVT LTD — Cyclo Lab Interaction & Telemetry Engine */
(function () {
  'use strict';

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  /* 1. Preloader Ignition Handoff (Homepage First Load) */
  var preloader = document.getElementById('cy-preloader');
  if (preloader) {
    var pctEl = preloader.querySelector('.cy-preloader__pct');
    var barEl = preloader.querySelector('.cy-preloader__bar-fill');
    var seen = sessionStorage.getItem('jm_cy_seen');
    if (seen || prefersReduced) {
      preloader.classList.add('is-done');
    } else {
      var val = 0;
      var tickPre = function () {
        val += Math.floor(Math.random() * 14) + 8;
        if (val >= 100) val = 100;
        if (pctEl) pctEl.textContent = String(val).padStart(3, '0');
        if (barEl) barEl.style.width = val + '%';
        if (val < 100) {
          setTimeout(tickPre, 45);
        } else {
          sessionStorage.setItem('jm_cy_seen', '1');
          setTimeout(function () {
            preloader.classList.add('is-done');
          }, 220);
        }
      };
      tickPre();
    }
  }

  /* 2. Live Coimbatore IST Clock */
  var clockEls = document.querySelectorAll('[data-cy-clock]');
  if (clockEls.length) {
    var updateClock = function () {
      var now = new Date();
      var fmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).format(now);
      clockEls.forEach(function (el) {
        el.textContent = fmt + ' IST';
      });
    };
    updateClock();
    setInterval(updateClock, 1000);
  }

  /* 2b. Fixed Nav Scrolled State */
  var navEl = document.querySelector('.cy-nav');
  if (navEl) {
    var syncNav = function () {
      navEl.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', syncNav, { passive: true });
    syncNav();
  }

  /* 3. Mobile Drawer Menu */
  var burger = document.querySelector('.cy-burger');
  var mobileMenu = document.getElementById('cy-mobile-menu');
  if (burger && mobileMenu) {
    var setMenu = function (open) {
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      mobileMenu.classList.toggle('is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    };
    burger.addEventListener('click', function () {
      setMenu(!mobileMenu.classList.contains('is-open'));
    });
    mobileMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) setMenu(false);
    });
  }

  /* 4. Hero Wordmark White & Green Particle Field */
  document.querySelectorAll('[data-cy-led]').forEach(function (el) {
    var host = el.closest('.cy-led');
    if (!host) return;

    var canvas = document.createElement('canvas');
    canvas.className = 'cy-led__particles';
    canvas.setAttribute('aria-hidden', 'true');
    host.insertBefore(canvas, el);

    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var dpr = 1;
    var w = 0;
    var h = 0;
    var particles = [];
    var rafId = 0;
    var isVisible = true;

    var makeParticle = function (randomY) {
      var isGreen = Math.random() < 0.48;
      return {
        x: Math.random() * (w || 600),
        y: randomY ? Math.random() * (h || 90) : (h || 90) + Math.random() * 8,
        r: 0.8 + Math.random() * 1.9,
        vx: (Math.random() - 0.5) * 14,
        vy: -(7 + Math.random() * 14),
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 1.4 + Math.random() * 2.2,
        baseAlpha: 0.35 + Math.random() * 0.55,
        color: isGreen ? '56, 211, 153' : '255, 255, 255',
        glow: isGreen ? 'rgba(56, 211, 153, 0.85)' : 'rgba(255, 255, 255, 0.85)'
      };
    };

    var fitWordmark = function () {
      if (!host.classList.contains('cy-led--long')) return;
      var cs = window.getComputedStyle(host);
      var padL = parseFloat(cs.paddingLeft) || 0;
      var padR = parseFloat(cs.paddingRight) || 0;
      var avail = host.clientWidth - padL - padR;
      if (avail <= 0) return;
      el.style.maxWidth = 'none';
      el.style.fontSize = '100px';
      var textW = el.getBoundingClientRect().width;
      if (textW > 0) {
        var fitted = Math.max(10, (100 * avail) / textW);
        el.style.fontSize = fitted.toFixed(2) + 'px';
      }
      el.style.maxWidth = '';
    };

    var syncSize = function () {
      fitWordmark();
      var rect = canvas.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      var targetCount = Math.max(24, Math.min(64, Math.round(w / 22)));
      while (particles.length < targetCount) particles.push(makeParticle(true));
      if (particles.length > targetCount) particles.length = targetCount;
    };

    var drawFrame = function (dt, nowSec) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        if (!prefersReduced) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y < -6 || p.x < -10 || p.x > w + 10) {
            particles[i] = makeParticle(false);
            p = particles[i];
          }
        }

        // Soft vertical fade near top/bottom edges so particles dissolve cleanly
        var edgeY = Math.min(p.y / 14, (h - p.y) / 14, 1);
        edgeY = Math.max(0, edgeY);
        var twinkle = prefersReduced ? 1 : (0.45 + 0.55 * Math.sin(nowSec * p.twinkleSpeed + p.phase));
        var alpha = p.baseAlpha * twinkle * edgeY;
        if (alpha <= 0.02) continue;

        ctx.save();
        ctx.shadowBlur = p.r * 5.5;
        ctx.shadowColor = p.glow;
        ctx.fillStyle = 'rgba(' + p.color + ', ' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    syncSize();
    window.addEventListener('resize', syncSize);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fitWordmark);
    }
    if ('ResizeObserver' in window) {
      new ResizeObserver(syncSize).observe(host);
    }

    if (prefersReduced) {
      drawFrame(0, 0);
      return;
    }

    var lastTime = performance.now();
    var tickParticles = function (now) {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      var dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
      lastTime = now;
      drawFrame(dt, now / 1000);
      rafId = requestAnimationFrame(tickParticles);
    };

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        isVisible = entries[0] ? entries[0].isIntersecting : true;
        if (isVisible && !rafId) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(tickParticles);
        }
      }, { threshold: 0.01 }).observe(host);
    }

    rafId = requestAnimationFrame(tickParticles);
  });

  /* 5. Hero Showcase Reel (01 / 06 Auto-Advance) */
  document.querySelectorAll('[data-cy-reel]').forEach(function (reel) {
    var slides = reel.querySelectorAll('.cy-reel__slide');
    var dots = reel.querySelectorAll('.cy-reel__dot');
    var counter = reel.querySelector('.cy-reel__counter');
    var label = reel.querySelector('.cy-reel__label');
    if (!slides.length) return;
    var idx = 0;
    var show = function (n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle('is-active', i === idx); });
      dots.forEach(function (d, i) { d.classList.toggle('is-active', i === idx); });
      if (counter) counter.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
      if (label) label.textContent = slides[idx].getAttribute('data-label') || '';
    };
    dots.forEach(function (d, i) {
      d.addEventListener('click', function () { show(i); });
    });
    if (!prefersReduced) {
      setInterval(function () { show(idx + 1); }, 2600);
    }
  });

  /* 6. Work Category Filter Tabs */
  document.querySelectorAll('[data-cy-tabs]').forEach(function (wrap) {
    var tabs = wrap.querySelectorAll('.cy-tab');
    var gridSelector = wrap.getAttribute('data-cy-tabs');
    var grid = document.querySelector(gridSelector);
    if (!grid) return;
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var filter = tab.getAttribute('data-filter');
        var tiles = grid.querySelectorAll('[data-cat]');
        tabs.forEach(function (t) { t.classList.toggle('is-active', t === tab); });
        tiles.forEach(function (tile) {
          var cats = (tile.getAttribute('data-cat') || '').split(',');
          tile.style.display = (filter === 'all' || cats.indexOf(filter) !== -1) ? '' : 'none';
        });
      });
    });
  });

  /* 7. FAQ Accordion */
  document.querySelectorAll('.cy-faq-item .cy-faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.cy-faq-item');
      var wasOpen = item.classList.contains('is-open');
      var list = item.parentElement;
      if (list) {
        list.querySelectorAll('.cy-faq-item.is-open').forEach(function (other) {
          other.classList.remove('is-open');
          var ob = other.querySelector('.cy-faq-q');
          if (ob) ob.setAttribute('aria-expanded', 'false');
        });
      }
      if (!wasOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* 7b. Why JM Vertex Technologies PVT LTD Single-Line Click-to-Reveal Box */
  document.querySelectorAll('[data-cy-why-toggle]').forEach(function (btn) {
    var targetId = btn.getAttribute('aria-controls');
    var panel = targetId ? document.getElementById(targetId) : null;
    if (!panel) return;
    var labelEl = btn.querySelector('[data-cy-why-label]');
    var iconEl = btn.querySelector('[data-cy-why-icon]');
    btn.addEventListener('click', function () {
      var isOpen = panel.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      panel.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
      if (labelEl) labelEl.textContent = isOpen ? 'Close brief' : 'Explore why';
      if (iconEl) iconEl.textContent = isOpen ? '−' : '+';
    });
  });

  /* 8. Manifesto Word-by-Word Scroll Reveal & Generic Reveal */
  var words = document.querySelectorAll('.cy-word');
  var reveals = document.querySelectorAll('.cy-reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  if (words.length) {
    var updateWords = function () {
      var vh = window.innerHeight || 800;
      var stmt = words[0].closest('.cy-statement');
      if (!stmt) return;
      var rect = stmt.getBoundingClientRect();
      var progress = Math.min(1, Math.max(0, (vh * 0.85 - rect.top) / (rect.height + vh * 0.35)));
      var litCount = Math.ceil(progress * words.length);
      words.forEach(function (w, i) { w.classList.toggle('is-lit', i < litCount || progress > 0.85); });
    };
    window.addEventListener('scroll', updateWords, { passive: true });
    updateWords();
  }

  /* 9. Custom Right-Edge Scrollbar (000 - 100) */
  var sb = document.querySelector('.cy-scrollbar');
  if (sb) {
    var thumb = sb.querySelector('.cy-scrollbar__thumb');
    var readout = sb.querySelector('.cy-scrollbar__readout');
    var hideTimer = null;
    var syncScroll = function () {
      var doc = document.documentElement;
      var max = Math.max(1, doc.scrollHeight - window.innerHeight);
      var trackH = sb.clientHeight;
      var thumbH = Math.max(40, (window.innerHeight / Math.max(1, doc.scrollHeight)) * trackH);
      var ratio = Math.min(1, Math.max(0, window.scrollY / max));
      var y = ratio * (trackH - thumbH);
      if (thumb) {
        thumb.style.height = thumbH + 'px';
        thumb.style.transform = 'translateY(' + y + 'px)';
      }
      if (readout) {
        readout.style.transform = 'translateY(' + (y + thumbH / 2) + 'px)';
        readout.textContent = String(Math.round(ratio * 100)).padStart(3, '0');
      }
      sb.style.display = doc.scrollHeight <= window.innerHeight + 10 ? 'none' : '';
    };
    window.addEventListener('scroll', function () {
      requestAnimationFrame(syncScroll);
      sb.classList.add('is-active');
      clearTimeout(hideTimer);
      hideTimer = setTimeout(function () { sb.classList.remove('is-active'); }, 900);
    }, { passive: true });
    window.addEventListener('resize', syncScroll);
    sb.addEventListener('click', function (e) {
      var r = sb.getBoundingClientRect();
      var ratio = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      var max = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo(0, ratio * max);
    });
    syncScroll();
  }

  /* 10. Desktop Fine-Pointer FX: Crosshair Cursor, ASCII Trail, Film Grain, Smooth Scroll */
  if (finePointer && !prefersReduced) {
    /* Custom Crosshair Cursor */
    var cursor = document.createElement('div');
    cursor.className = 'cy-cursor-el';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<span class="c-h"></span><span class="c-v"></span><span class="c-dot"></span><span class="c-box"></span>';
    document.body.appendChild(cursor);
    document.documentElement.classList.add('cy-cursor');

    var cx = 0, cy = 0, tx = 0, ty = 0, cRaf = 0, cInit = false;
    var moveCursor = function () {
      cx += (tx - cx) * 0.35;
      cy += (ty - cy) * 0.35;
      cursor.style.transform = 'translate3d(' + (cx - 14) + 'px,' + (cy - 14) + 'px,0)';
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.15) {
        cRaf = requestAnimationFrame(moveCursor);
      } else {
        cRaf = 0;
      }
    };
    window.addEventListener('pointermove', function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!cInit) { cx = tx; cy = ty; cInit = true; }
      cursor.classList.add('is-visible');
      if (!cRaf) cRaf = requestAnimationFrame(moveCursor);
    });
    document.addEventListener('pointerover', function (e) {
      if (e.target && e.target.closest && e.target.closest('a,button,[role="button"],input,select,textarea')) {
        cursor.classList.add('is-hover');
      }
    });
    document.addEventListener('pointerout', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('a,button,[role="button"],input,select,textarea') : null;
      if (t && !t.contains(e.relatedTarget)) cursor.classList.remove('is-hover');
    });
    window.addEventListener('pointerdown', function () { cursor.classList.add('is-down'); });
    window.addEventListener('pointerup', function () { cursor.classList.remove('is-down'); });
    document.documentElement.addEventListener('pointerleave', function () { cursor.classList.remove('is-visible'); });

    /* ASCII Pointer Trail */
    var asciiCanvas = document.createElement('canvas');
    asciiCanvas.className = 'cy-ascii';
    asciiCanvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(asciiCanvas);
    var actx = asciiCanvas.getContext('2d');
    if (actx) {
      var cell = 18, rad = 4.5, ramp = ' .:-=+*#%@'.split('');
      var cols = 0, rows = 0, dpr = 1, grid = new Float32Array(0), jitter = new Float32Array(0), aRaf = 0, lastT = 0;
      var resizeAscii = function () {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        asciiCanvas.width = Math.round(window.innerWidth * dpr);
        asciiCanvas.height = Math.round(window.innerHeight * dpr);
        cols = Math.ceil(window.innerWidth / cell);
        rows = Math.ceil(window.innerHeight / cell);
        grid = new Float32Array(cols * rows);
        jitter = new Float32Array(cols * rows);
        for (var i = 0; i < jitter.length; i++) jitter[i] = Math.random();
      };
      resizeAscii();
      window.addEventListener('resize', resizeAscii);
      var drawAscii = function (now) {
        var dt = Math.min(0.05, (now - lastT) / 1000 || 0.016);
        lastT = now;
        var decay = Math.pow(0.92, dt * 60);
        actx.setTransform(dpr, 0, 0, dpr, 0, 0);
        actx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        actx.font = '14px ui-monospace, Menlo, Consolas, monospace';
        actx.textAlign = 'center';
        actx.textBaseline = 'middle';
        actx.fillStyle = '#ecebe7';
        var active = 0;
        for (var r = 0; r < rows; r++) {
          for (var c = 0; c < cols; c++) {
            var k = r * cols + c;
            var v = grid[k];
            if (v < 0.03) { grid[k] = 0; continue; }
            active++;
            v *= decay;
            grid[k] = v;
            var ch = ramp[Math.floor(Math.min(0.999, v) * ramp.length)];
            if (ch && ch !== ' ') {
              actx.globalAlpha = Math.min(1, v) * 0.45;
              actx.fillText(ch, c * cell + cell / 2, r * cell + cell / 2);
            }
          }
        }
        actx.globalAlpha = 1;
        aRaf = active ? requestAnimationFrame(drawAscii) : 0;
      };
      window.addEventListener('pointermove', function (e) {
        var gx = e.clientX / cell, gy = e.clientY / cell;
        var x0 = Math.max(0, Math.floor(gx - rad)), x1 = Math.min(cols - 1, Math.ceil(gx + rad));
        var y0 = Math.max(0, Math.floor(gy - rad)), y1 = Math.min(rows - 1, Math.ceil(gy + rad));
        for (var r = y0; r <= y1; r++) {
          for (var c = x0; c <= x1; c++) {
            var d = Math.hypot(c + 0.5 - gx, r + 0.5 - gy);
            if (d > rad) continue;
            var val = (1 - d / rad) * (0.7 + jitter[r * cols + c] * 0.3);
            var idx = r * cols + c;
            if (val > grid[idx]) grid[idx] = val;
          }
        }
        if (!aRaf) aRaf = requestAnimationFrame(drawAscii);
      });
    }

    /* Subtle Film Grain Overlay */
    var grain = document.createElement('canvas');
    grain.className = 'cy-grain';
    grain.setAttribute('aria-hidden', 'true');
    document.body.appendChild(grain);
    var gctx = grain.getContext('2d');
    if (gctx) {
      var tile = document.createElement('canvas');
      tile.width = tile.height = 256;
      var tctx = tile.getContext('2d');
      var imgData = tctx.createImageData(256, 256);
      for (var p = 0; p < imgData.data.length; p += 4) {
        var n = Math.random() > 0.5 ? 255 : 0;
        imgData.data[p] = imgData.data[p + 1] = imgData.data[p + 2] = n;
        imgData.data[p + 3] = Math.floor(Math.random() * 140);
      }
      tctx.putImageData(imgData, 0, 0);
      var sizeGrain = function () {
        grain.width = window.innerWidth;
        grain.height = window.innerHeight;
      };
      sizeGrain();
      window.addEventListener('resize', sizeGrain);
      var pat = gctx.createPattern(tile, 'repeat');
      var lastG = 0;
      var tickGrain = function (t) {
        requestAnimationFrame(tickGrain);
        if (t - lastG < 65) return;
        lastG = t;
        gctx.clearRect(0, 0, grain.width, grain.height);
        gctx.save();
        gctx.translate(-(Math.random() * 128 | 0), -(Math.random() * 128 | 0));
        gctx.fillStyle = pat;
        gctx.fillRect(0, 0, grain.width + 128, grain.height + 128);
        gctx.restore();
      };
      requestAnimationFrame(tickGrain);
    }

    /* Smooth Wheel Scroll Interpolation */
    var targetY = window.scrollY, currentY = window.scrollY, sRaf = 0, programmatic = false;
    var stepScroll = function () {
      var diff = targetY - currentY;
      if (Math.abs(diff) < 0.25) {
        currentY = targetY;
        programmatic = true;
        window.scrollTo(0, currentY);
        programmatic = false;
        sRaf = 0;
      } else {
        currentY += diff * 0.1;
        programmatic = true;
        window.scrollTo(0, currentY);
        programmatic = false;
        sRaf = requestAnimationFrame(stepScroll);
      }
    };
    window.addEventListener('wheel', function (e) {
      if (e.ctrlKey || e.defaultPrevented) return;
      e.preventDefault();
      var mult = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
      var max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      targetY = Math.min(max, Math.max(0, targetY + e.deltaY * mult));
      if (!sRaf) sRaf = requestAnimationFrame(stepScroll);
    }, { passive: false });
    window.addEventListener('scroll', function () {
      if (!programmatic && !sRaf) targetY = currentY = window.scrollY;
    }, { passive: true });
  }
  /* 6. Holographic cards — pointer-driven tilt and light follow */
  if (finePointer && !prefersReduced) {
    var HOLO = '.cy-work-tile, .cy-plan, .cy-step, .cy-cell, .blog-card-item, .cy-faq-item, .cy-contact-meta__item, .cy-term-item, .cy-terms-box, .cy-service-row, .cy-note, .cy-legal-block, .cy-reel, .cy-photo-frame, .cy-auth-card, .cy-panel, .cy-admin-item';
    document.addEventListener('pointermove', function (e) {
      var card = e.target && e.target.closest ? e.target.closest(HOLO) : null;
      if (!card) { return; }
      var r = card.getBoundingClientRect();
      if (!r.width || !r.height) { return; }
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      card.style.setProperty('--holo-x', (px * 100).toFixed(1) + '%');
      card.style.setProperty('--holo-y', (py * 100).toFixed(1) + '%');
      card.style.setProperty('--holo-rx', ((0.5 - py) * 8).toFixed(2) + 'deg');
      card.style.setProperty('--holo-ry', ((px - 0.5) * 10).toFixed(2) + 'deg');
    }, { passive: true });
    document.addEventListener('pointerout', function (e) {
      var card = e.target && e.target.closest ? e.target.closest(HOLO) : null;
      if (card && (!e.relatedTarget || !card.contains(e.relatedTarget))) {
        card.style.setProperty('--holo-rx', '0deg');
        card.style.setProperty('--holo-ry', '0deg');
      }
    }, { passive: true });
  }

  /* 11. Web3Forms Direct Email Form Submission (Founders Inbox) */
  document.querySelectorAll('[data-cy-email-form]').forEach(function (form) {
    var submitBtn = form.querySelector('button[type="submit"]');
    var statusEl = form.querySelector('[data-cy-form-status]');
    if (!statusEl) {
      statusEl = document.createElement('div');
      statusEl.className = 'cy-form-status';
      statusEl.setAttribute('role', 'status');
      statusEl.setAttribute('aria-live', 'polite');
      statusEl.style.display = 'none';
      form.appendChild(statusEl);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      if (fd.get('botcheck')) return;

      var w3 = window.JM_WEB3FORMS_CONFIG || {};
      var accessKey = (fd.get('access_key') || w3.accessKey || '').toString().trim();
      var endpoint = form.getAttribute('action') || w3.endpoint || 'https://api.web3forms.com/submit';
      var primaryEmail = w3.primaryRecipient || 'founder@jmvertextechnologies.com';
      var ccEmail = (fd.get('cc') || w3.ccRecipient || 'founder.cao@jmvertextechnologies.com').toString().trim();

      var name = (fd.get('name') || '').toString().trim();
      var email = (fd.get('email') || '').toString().trim();
      var phone = (fd.get('phone') || '').toString().trim();
      var subject = (fd.get('subject') || 'General Inquiry').toString().trim();
      var college = (fd.get('college') || '').toString().trim();
      var body = (fd.get('body') || '').toString().trim();
      var prefix = form.getAttribute('data-subject-prefix') || 'New Website Inquiry';
      var fullSubject = prefix + ': ' + subject + (name ? ' — ' + name : '');

      var mailtoHref = 'mailto:' + primaryEmail +
        '?cc=' + encodeURIComponent(ccEmail) +
        '&subject=' + encodeURIComponent(fullSubject) +
        '&body=' + encodeURIComponent('Name: ' + name + '\nEmail: ' + email + (phone ? '\nPhone: ' + phone : '') + (college ? '\nInstitution: ' + college : '') + '\n\n' + body);

      if (!accessKey) {
        statusEl.className = 'cy-form-status is-error';
        statusEl.innerHTML = '';
        statusEl.appendChild(document.createTextNode('Web3Forms API key is not configured yet. '));
        var fallbackLink = document.createElement('a');
        fallbackLink.href = mailtoHref;
        fallbackLink.className = 'cy-link-inline';
        fallbackLink.textContent = 'Send directly via Email App →';
        statusEl.appendChild(fallbackLink);
        statusEl.style.display = 'block';
        return;
      }

      var payload = {
        access_key: accessKey,
        from_name: (fd.get('from_name') || w3.fromName || 'JM Vertex Technologies Website').toString(),
        subject: fullSubject,
        name: name,
        email: email,
        replyto: email,
        cc: ccEmail,
        engagement: subject,
        message: body
      };
      if (phone) payload.phone = phone;
      if (college) payload.institution = college;

      var origLabel = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }
      statusEl.style.display = 'none';
      statusEl.className = 'cy-form-status';

      fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          return res.json().then(function (data) {
            return { ok: res.ok, data: data };
          });
        })
        .then(function (result) {
          var ok = result.ok && result.data && result.data.success === true;
          if (ok) {
            statusEl.className = 'cy-form-status is-success';
            statusEl.textContent = 'Inquiry sent directly to JM Vertex leadership. We will respond to ' + email + ' shortly.';
            statusEl.style.display = 'block';
            form.reset();
          } else {
            var msg = (result.data && result.data.message) ? result.data.message : 'Unable to send automatically right now.';
            statusEl.className = 'cy-form-status is-error';
            statusEl.innerHTML = '';
            statusEl.appendChild(document.createTextNode(msg + ' '));
            var link = document.createElement('a');
            link.href = mailtoHref;
            link.className = 'cy-link-inline';
            link.textContent = 'Open Email App →';
            statusEl.appendChild(link);
            statusEl.style.display = 'block';
          }
        })
        .catch(function () {
          statusEl.className = 'cy-form-status is-error';
          statusEl.innerHTML = '';
          statusEl.appendChild(document.createTextNode('Direct send could not connect from this session. '));
          var link = document.createElement('a');
          link.href = mailtoHref;
          link.className = 'cy-link-inline';
          link.textContent = 'Send via Email App →';
          statusEl.appendChild(link);
          statusEl.style.display = 'block';
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = origLabel;
          }
        });
    });
  });

  /* 12. Live CMS Runtime (/api/cms + data/site-content.json fallback) */
  var contentPromise = null;
  var loadSiteContent = function () {
    if (contentPromise) return contentPromise;
    contentPromise = fetch('/api/cms?action=public_content&_=' + Date.now(), { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('CMS ' + r.status);
        return r.json();
      })
      .catch(function () {
        return fetch('data/site-content.json?v=' + Date.now(), { cache: 'no-store' })
          .then(function (r) {
            if (!r.ok) throw new Error('CMS ' + r.status);
            return r.json();
          })
          .catch(function () { return null; });
      });
    return contentPromise;
  };

  var sortByOrder = function (arr) {
    return (arr || []).slice().sort(function (a, b) {
      return (Number(a.display_order) || 0) - (Number(b.display_order) || 0);
    });
  };

  var isEnabled = function (item) {
    return item && item.enabled !== false && item.is_enabled !== false && item.is_published !== false;
  };

  var sanitizeUrl = function (raw) {
    if (!raw) return '';
    var val = String(raw).trim();
    if (!val) return '';
    if (/^(https?:\/\/|mailto:|tel:|\/|\.\/|\.\.\/|assets\/|#|[a-z0-9_-]+\.html)/i.test(val)) return val;
    return 'https://' + val.replace(/^\/+/, '');
  };

  var getPostersData = function () {
    return loadSiteContent().then(function (c) {
      if (!c || !Array.isArray(c.posters)) return [];
      return sortByOrder(c.posters.filter(isEnabled));
    });
  };

  var getStudioData = function () {
    return loadSiteContent().then(function (c) {
      if (!c || !Array.isArray(c.studio)) return null;
      return { items: sortByOrder(c.studio.filter(isEnabled)), replaceAll: true };
    });
  };

  var getHiringsData = function () {
    return loadSiteContent().then(function (c) {
      if (!c || !Array.isArray(c.hirings)) return null;
      return sortByOrder(c.hirings.filter(isEnabled));
    });
  };

  var getWorksData = function () {
    return loadSiteContent().then(function (c) {
      if (!c || !Array.isArray(c.works)) return null;
      return sortByOrder(c.works.filter(isEnabled));
    });
  };

  var getCookieConfig = function () {
    var defaultCfg = {
      enabled: true,
      text: 'We use essential cookies to keep this site fast and reliable.'
    };
    return loadSiteContent().then(function (c) {
      var val = c && c.cookie;
      if (val && typeof val === 'object') {
        return {
          enabled: val.enabled !== false,
          text: String(val.text || defaultCfg.text).trim() || defaultCfg.text
        };
      }
      return defaultCfg;
    });
  };

  window.JM_PUBLIC_API = {
    loadSiteContent: loadSiteContent,
    getPostersData: getPostersData,
    getStudioData: getStudioData,
    getHiringsData: getHiringsData,
    getWorksData: getWorksData,
    getCookieConfig: getCookieConfig,
    sanitizeUrl: sanitizeUrl
  };

  var isAdminPage = document.body && document.body.getAttribute('data-cy-admin') === 'true';

  /* 13. Popup Posters Renderer (also callable via JM_SHOW_POSTER_PREVIEW) */
  var activePosterLayer = null;
  var renderPosterPopup = function (posters, isPreview) {
    if (!posters || !posters.length) return;
    if (activePosterLayer && activePosterLayer.parentNode) {
      activePosterLayer.parentNode.removeChild(activePosterLayer);
      activePosterLayer = null;
    }

    var idx = 0;
    var layer = document.createElement('div');
    layer.className = 'cy-poster-layer';
    layer.setAttribute('role', 'dialog');
    layer.setAttribute('aria-modal', 'false');
    layer.setAttribute('aria-label', 'Featured announcement');

    var card = document.createElement('div');
    card.className = 'cy-poster-card';

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'cy-poster-close';
    closeBtn.setAttribute('aria-label', 'Close poster');
    closeBtn.textContent = '✕';

    var mediaHost = document.createElement('div');
    mediaHost.className = 'cy-poster-media';

    var foot = document.createElement('div');
    foot.className = 'cy-poster-foot';

    var titleEl = document.createElement('span');
    titleEl.className = 'cy-poster-title';

    var navWrap = document.createElement('div');
    navWrap.className = 'cy-poster-nav';

    card.appendChild(closeBtn);
    card.appendChild(mediaHost);
    card.appendChild(foot);
    layer.appendChild(card);
    document.body.appendChild(layer);
    activePosterLayer = layer;

    var closePopup = function () {
      layer.classList.remove('is-open');
      if (!isPreview) {
        try { sessionStorage.setItem('jm_posters_dismissed', '1'); } catch (e) {}
      }
      setTimeout(function () {
        if (layer.parentNode) layer.parentNode.removeChild(layer);
        if (activePosterLayer === layer) activePosterLayer = null;
      }, 360);
    };

    closeBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      closePopup();
    });

    layer.addEventListener('click', function (e) {
      if (e.target === layer && layer.classList.contains('pos-center')) {
        closePopup();
      }
    });

    document.addEventListener('keydown', function onEsc(e) {
      if (e.key === 'Escape' && activePosterLayer === layer) {
        document.removeEventListener('keydown', onEsc);
        closePopup();
      }
    });

    var sizeMap = { sm: 340, md: 520, lg: 740 };
    var allowedPos = ['center', 'top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'];

    var paint = function (i) {
      idx = (i + posters.length) % posters.length;
      var p = posters[idx];
      var pos = allowedPos.indexOf(p.position) !== -1 ? p.position : 'center';
      allowedPos.forEach(function (name) { layer.classList.remove('pos-' + name); });
      layer.classList.add('pos-' + pos);
      layer.setAttribute('aria-modal', pos === 'center' ? 'true' : 'false');

      var widthPx = p.size_preset === 'custom'
        ? Math.max(240, Math.min(1100, Number(p.max_width_px) || 520))
        : (sizeMap[p.size_preset] || Number(p.max_width_px) || 520);
      var heightVh = Math.max(35, Math.min(92, Number(p.max_height_vh) || 80));
      card.style.setProperty('--poster-w', widthPx + 'px');
      card.style.setProperty('--poster-h', heightVh + 'vh');

      mediaHost.innerHTML = '';
      var href = sanitizeUrl(p.link_url);
      mediaHost.classList.toggle('is-clickable', Boolean(href));
      if (href) {
        mediaHost.setAttribute('role', 'link');
        mediaHost.setAttribute('tabindex', '0');
        mediaHost.setAttribute('title', 'Click to open ' + href);
      } else {
        mediaHost.removeAttribute('role');
        mediaHost.removeAttribute('tabindex');
        mediaHost.removeAttribute('title');
      }

      var openLink = function () {
        if (!href) return;
        if (p.open_new_tab !== false) {
          window.open(href, '_blank', 'noopener,noreferrer');
        } else {
          window.location.href = href;
        }
      };

      mediaHost.onkeydown = href ? function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLink();
        }
      } : null;

      if (p.media_type === 'video') {
        var vid = document.createElement('video');
        var vUrl = p.media_url || '';
        if (isPreview && isAdminPage && vUrl && !/^(https?:\/\/|data:|blob:|\/|\.\.\/)/i.test(vUrl)) {
          vUrl = '../' + vUrl.replace(/^\.\//, '');
        }
        vid.src = vUrl;
        vid.autoplay = true;
        vid.muted = true;
        vid.loop = true;
        vid.playsInline = true;
        vid.setAttribute('playsinline', '');
        vid.setAttribute('aria-label', p.title || 'Featured video poster');
        mediaHost.appendChild(vid);

        var muteBtn = document.createElement('button');
        muteBtn.type = 'button';
        muteBtn.className = 'cy-poster-mute';
        muteBtn.textContent = 'Sound: Off';
        muteBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          vid.muted = !vid.muted;
          muteBtn.textContent = vid.muted ? 'Sound: Off' : 'Sound: On';
        });
        mediaHost.appendChild(muteBtn);

        mediaHost.onclick = href ? openLink : null;
      } else {
        var img = document.createElement('img');
        var iUrl = p.media_url || '';
        if (isPreview && isAdminPage && iUrl && !/^(https?:\/\/|data:|blob:|\/|\.\.\/)/i.test(iUrl)) {
          iUrl = '../' + iUrl.replace(/^\.\//, '');
        }
        img.src = iUrl;
        img.alt = p.title || 'JM Vertex announcement poster';
        mediaHost.appendChild(img);
        mediaHost.onclick = href ? openLink : null;
      }

      foot.innerHTML = '';
      titleEl.textContent = p.title || 'Announcement';
      foot.appendChild(titleEl);

      var rightSide = document.createElement('div');
      rightSide.className = 'cy-poster-nav';

      if (href) {
        var ctaLink = document.createElement('a');
        ctaLink.href = href;
        ctaLink.className = 'cy-poster-cta';
        if (p.open_new_tab !== false) {
          ctaLink.target = '_blank';
          ctaLink.rel = 'noopener noreferrer';
        }
        ctaLink.textContent = 'Open Link ↗';
        rightSide.appendChild(ctaLink);
      }

      if (posters.length > 1) {
        var prevB = document.createElement('button');
        prevB.type = 'button';
        prevB.className = 'cy-poster-nav__btn';
        prevB.textContent = '←';
        prevB.setAttribute('aria-label', 'Previous poster');
        prevB.addEventListener('click', function (e) { e.stopPropagation(); paint(idx - 1); });

        var countB = document.createElement('span');
        countB.className = 't-label';
        countB.style.fontSize = '10px';
        countB.textContent = (idx + 1) + '/' + posters.length;

        var nextB = document.createElement('button');
        nextB.type = 'button';
        nextB.className = 'cy-poster-nav__btn';
        nextB.textContent = '→';
        nextB.setAttribute('aria-label', 'Next poster');
        nextB.addEventListener('click', function (e) { e.stopPropagation(); paint(idx + 1); });

        rightSide.appendChild(prevB);
        rightSide.appendChild(countB);
        rightSide.appendChild(nextB);
      }

      if (p.title || href || posters.length > 1) {
        foot.style.display = 'flex';
        foot.appendChild(rightSide);
      } else {
        foot.style.display = 'none';
      }
    };

    paint(0);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        layer.classList.add('is-open');
      });
    });
  };

  window.JM_SHOW_POSTER_PREVIEW = function (poster) {
    renderPosterPopup([poster], true);
  };

  /* 14. Bottom-Right Minimal Cookie Notification & Initial Poster Trigger */
  var initPublicOverlays = function () {
    if (isAdminPage) return;

    // Cookie Banner (Bottom-Right)
    var consentGiven = false;
    try { consentGiven = localStorage.getItem('jm_cookie_consent') === '1'; } catch (e) {}
    if (!consentGiven) {
      getCookieConfig().then(function (cookieCfg) {
        if (!cookieCfg || cookieCfg.enabled === false) return;
        var cookieEl = document.createElement('aside');
        cookieEl.className = 'cy-cookie';
        cookieEl.setAttribute('role', 'region');
        cookieEl.setAttribute('aria-label', 'Cookie notice');

        var head = document.createElement('div');
        head.className = 'cy-cookie__head';
        head.innerHTML = '<span class="cy-cookie__tag"><span class="cy-cookie__dot" aria-hidden="true"></span>Cookies</span>';

        var textP = document.createElement('p');
        textP.className = 'cy-cookie__text';
        textP.textContent = cookieCfg.text || 'We use essential cookies to keep this site fast and reliable.';

        var actions = document.createElement('div');
        actions.className = 'cy-cookie__actions';
        actions.innerHTML =
          '<a href="privacy-policy.html" class="cy-cookie__link">Privacy</a>' +
          '<button type="button" class="cy-cookie__accept">Accept</button>';

        cookieEl.appendChild(head);
        cookieEl.appendChild(textP);
        cookieEl.appendChild(actions);
        document.body.appendChild(cookieEl);

        cookieEl.querySelector('.cy-cookie__accept').addEventListener('click', function () {
          try { localStorage.setItem('jm_cookie_consent', '1'); } catch (e) {}
          cookieEl.classList.remove('is-visible');
          setTimeout(function () {
            if (cookieEl.parentNode) cookieEl.parentNode.removeChild(cookieEl);
          }, 420);
        });

        setTimeout(function () {
          cookieEl.classList.add('is-visible');
        }, 650);
      });
    }

    // Popup Posters on Website Open
    var dismissed = false;
    try { dismissed = sessionStorage.getItem('jm_posters_dismissed') === '1'; } catch (e) {}
    if (!dismissed) {
      getPostersData().then(function (posters) {
        if (!posters || !posters.length) return;
        var launch = function () { renderPosterPopup(posters, false); };
        if (!preloader || preloader.classList.contains('is-done')) {
          setTimeout(launch, 350);
        } else {
          setTimeout(launch, 750);
        }
      });
    }
  };

  var hydrateHiringsAndWorks = function () {
    if (isAdminPage) return;

    // Delegated click handler for "Apply for Vacancy/Internship" buttons
    var roleSelect = document.getElementById('hire-role');
    if (roleSelect) {
      document.addEventListener('click', function (e) {
        var btn = e.target && e.target.closest ? e.target.closest('[data-apply-role]') : null;
        if (!btn) return;
        var val = btn.getAttribute('data-apply-role');
        if (val) roleSelect.value = val;
      });
    }

    var vacancyBoard = document.getElementById('vacancy-board');
    if (vacancyBoard) {
      getHiringsData().then(function (items) {
        if (!items) return;
        vacancyBoard.innerHTML = '';
        var counts = { all: items.length, fulltime: 0, internship: 0 };

        items.forEach(function (item, i) {
          var cat = item.category === 'internship' ? 'internship' : 'fulltime';
          counts[cat]++;

          var card = document.createElement('div');
          card.className = 'cy-plan';
          card.setAttribute('data-cat', cat);

          var head = document.createElement('div');
          head.className = 'cy-plan__head';
          var n = document.createElement('span');
          n.className = 'cy-plan__n';
          n.textContent = item.code || String(i + 1).padStart(2, '0');
          var name = document.createElement('span');
          name.className = 'cy-plan__name';
          name.textContent = item.title || '';
          head.appendChild(n);
          head.appendChild(name);
          if (item.badge) {
            var badge = document.createElement('span');
            badge.className = 'cy-plan__badge';
            badge.textContent = item.badge;
            head.appendChild(badge);
          }

          var price = document.createElement('div');
          price.className = 'cy-plan__price';
          var amt = document.createElement('span');
          amt.className = 'cy-plan__amount';
          amt.textContent = item.schedule || (cat === 'internship' ? '1–3 Mo' : 'Full-Time');
          var per = document.createElement('span');
          per.className = 'cy-plan__per';
          per.textContent = item.location ? ('/ ' + item.location) : '';
          price.appendChild(amt);
          price.appendChild(per);

          var blurb = document.createElement('p');
          blurb.className = 'cy-plan__blurb';
          blurb.textContent = item.description || '';

          var ul = document.createElement('ul');
          ul.className = 'cy-plan__features';
          var feats = Array.isArray(item.features) ? item.features : [];
          feats.forEach(function (ft) {
            if (!ft) return;
            var li = document.createElement('li');
            li.innerHTML = '<span class="cy-plan__mark">+</span>';
            var sp = document.createElement('span');
            sp.textContent = ft;
            li.appendChild(sp);
            ul.appendChild(li);
          });

          var cta = document.createElement('a');
          cta.href = '#apply';
          cta.className = 'cy-btn cy-btn--ghost';
          cta.style.width = '100%';
          cta.style.marginTop = 'auto';
          cta.setAttribute('data-apply-role', item.apply_role || item.title || '');
          cta.textContent = item.cta_label || (cat === 'internship' ? 'Apply for Internship →' : 'Apply for Vacancy →');

          card.appendChild(head);
          card.appendChild(price);
          card.appendChild(blurb);
          card.appendChild(ul);
          card.appendChild(cta);
          vacancyBoard.appendChild(card);
        });

        var tagEl = document.querySelector('#vacancies .cy-head__tag');
        if (tagEl) tagEl.textContent = '[ ' + String(counts.all).padStart(2, '0') + ' openings ]';
        document.querySelectorAll('[data-cy-tabs="#vacancy-board"] .cy-tab').forEach(function (tab) {
          var f = tab.getAttribute('data-filter');
          var cntEl = tab.querySelector('.cy-tab__count');
          if (cntEl && counts[f] !== undefined) cntEl.textContent = String(counts[f]).padStart(2, '0');
          if (tab.classList.contains('is-active')) tab.click();
        });

        if (roleSelect) {
          roleSelect.innerHTML = '';
          items.forEach(function (item) {
            var val = item.apply_role || item.title || '';
            if (!val) return;
            var opt = document.createElement('option');
            opt.value = val;
            opt.textContent = val;
            roleSelect.appendChild(opt);
          });
          var mouOpt = document.createElement('option');
          mouOpt.value = 'Campus Placement / Institutional MoU Inquiry';
          mouOpt.textContent = 'Campus Placement / Institutional MoU Inquiry';
          roleSelect.appendChild(mouOpt);
        }
      });
    }

    var portfolioGrid = document.getElementById('portfolio-grid');
    if (portfolioGrid) {
      getWorksData().then(function (items) {
        if (!items) return;
        portfolioGrid.innerHTML = '';
        var counts = { all: items.length, platforms: 0, ai: 0 };

        items.forEach(function (item, i) {
          var cat = item.category === 'ai' ? 'ai' : 'platforms';
          counts[cat]++;

          var art = document.createElement('article');
          art.className = 'cy-work-tile';
          art.setAttribute('data-cat', cat);

          var media = document.createElement('div');
          media.className = 'cy-work-tile__media';
          var img = document.createElement('img');
          img.src = sanitizeUrl(item.image || '');
          img.alt = item.title || 'Project showcase';
          img.loading = 'lazy';
          media.appendChild(img);
          if (item.badge) {
            var badge = document.createElement('span');
            badge.className = 'cy-work-tile__badge';
            badge.textContent = item.badge;
            media.appendChild(badge);
          }

          var meta = document.createElement('div');
          meta.className = 'cy-work-tile__meta';

          var top = document.createElement('div');
          top.className = 'cy-work-tile__top';
          var code = document.createElement('span');
          code.className = 'cy-work-tile__code';
          code.textContent = item.code || ('P—' + String(i + 1).padStart(2, '0'));
          var catSpan = document.createElement('span');
          catSpan.className = 'cy-work-tile__cat';
          catSpan.textContent = item.cat_label || '';
          top.appendChild(code);
          top.appendChild(catSpan);

          var h2 = document.createElement('h2');
          h2.className = 'cy-work-tile__title';
          h2.textContent = item.title || '';

          var desc = document.createElement('p');
          desc.className = 'cy-work-tile__desc';
          desc.textContent = item.description || '';

          var tagsEl = document.createElement('div');
          tagsEl.className = 't-label';
          tagsEl.style.color = 'var(--dim)';
          tagsEl.textContent = item.tags || '';

          var foot = document.createElement('div');
          foot.className = 'cy-work-tile__foot';
          var metric = document.createElement('span');
          metric.textContent = item.metric || '';
          var link = document.createElement('a');
          link.href = sanitizeUrl(item.link_url || 'contact.html') || 'contact.html';
          link.className = 'cy-link-inline';
          if (/^https?:\/\//i.test(link.getAttribute('href') || '')) {
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
          }
          link.textContent = item.link_label || 'Inquire →';
          foot.appendChild(metric);
          foot.appendChild(link);

          meta.appendChild(top);
          meta.appendChild(h2);
          meta.appendChild(desc);
          meta.appendChild(tagsEl);
          meta.appendChild(foot);

          art.appendChild(media);
          art.appendChild(meta);
          portfolioGrid.appendChild(art);
        });

        var tagEl = document.querySelector('.cy-page-hero .cy-head__tag');
        if (tagEl) tagEl.textContent = '[ ' + String(counts.all).padStart(2, '0') + ' systems ]';
        document.querySelectorAll('[data-cy-tabs="#portfolio-grid"] .cy-tab').forEach(function (tab) {
          var f = tab.getAttribute('data-filter');
          var cntEl = tab.querySelector('.cy-tab__count');
          if (cntEl && counts[f] !== undefined) cntEl.textContent = String(counts[f]).padStart(2, '0');
          if (tab.classList.contains('is-active')) tab.click();
        });
      });
    }
  };

  initPublicOverlays();
  hydrateHiringsAndWorks();
})();
