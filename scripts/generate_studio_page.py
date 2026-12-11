import os
import sys

root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
if root_dir not in sys.path:
    sys.path.insert(0, root_dir)
os.chdir(root_dir)

from base_templates import render_head, render_header, render_footer, render_section_head


SHOWCASE_ITEMS = [
    {
        "code": "D—01",
        "cat": "web",
        "cat_label": "Web & Commerce UI",
        "badge": "LIVE PRODUCT UI",
        "img": "assets/images/site/work-01-pizzacrave.webp",
        "title": "Pizza Crave — Digital Storefront & Ordering UI",
        "caption": "High-contrast food commerce design featuring mobile-first menu browsing, instant cart state, and real-time kitchen routing.",
        "tags": "UI/UX Design · React 19 · Tailwind CSS · 98 PageSpeed",
    },
    {
        "code": "D—02",
        "cat": "saas",
        "cat_label": "SaaS & Dashboards",
        "badge": "FINTECH INTERFACE",
        "img": "assets/images/site/work-05-fintrack.webp",
        "title": "FinTrack Pro — Real-Time Financial Telemetry",
        "caption": "Dark-mode executive analytics dashboard designed for 60 FPS portfolio heatmaps, asset allocation, and cash-flow clarity.",
        "tags": "Dashboard Design · React · Chart.js · < 0.8s Load",
    },
    {
        "code": "D—03",
        "cat": "ai",
        "cat_label": "AI, Cloud & Systems",
        "badge": "ENTERPRISE AI UI",
        "img": "assets/images/site/work-02-secureshield.webp",
        "title": "SecureShield AI — Threat & Diagnostic Console",
        "caption": "Real-time anomaly detection visual interface surfacing clinical signals and enterprise network intrusion telemetry.",
        "tags": "AI Console · FastAPI · TensorFlow · Dark UI",
    },
    {
        "code": "D—04",
        "cat": "web",
        "cat_label": "Web & Commerce UI",
        "badge": "COMMERCE HUB",
        "img": "assets/images/site/work-03-ecommerce.webp",
        "title": "NextGen Commerce — Multi-Currency Storefront",
        "caption": "Conversion-focused digital catalog with dynamic attribute filters, crisp product cards, and Stripe checkout UX.",
        "tags": "E-Commerce UI · Next.js · Stripe · 10k+ SKUs",
    },
    {
        "code": "D—05",
        "cat": "saas",
        "cat_label": "SaaS & Dashboards",
        "badge": "ASSESSMENT SAAS",
        "img": "assets/images/site/work-06-talentops.webp",
        "title": "TalentOps Enterprise — Assessment Workspace",
        "caption": "Multi-tenant hiring and live coding evaluation interface built for candidate clarity and automated recruiter scoring.",
        "tags": "SaaS UX · MERN · Docker Sandbox · AWS",
    },
    {
        "code": "D—06",
        "cat": "ai",
        "cat_label": "AI, Cloud & Systems",
        "badge": "IOT TELEMETRY",
        "img": "assets/images/site/work-04-agrisense.webp",
        "title": "AgriSense IoT — Field & Sensor Monitoring",
        "caption": "Visual telemetry system mapping soil NPK metrics, moisture thresholds, and solar-actuated irrigation status.",
        "tags": "IoT Dashboard · MQTT · Python · AWS IoT",
    },
    {
        "code": "D—07",
        "cat": "saas",
        "cat_label": "SaaS & Dashboards",
        "badge": "ZERO-KNOWLEDGE VAULT",
        "img": "assets/images/site/work-07-vaultsync.webp",
        "title": "VaultSync — Encrypted Document Exchange",
        "caption": "Minimalist zero-trust file vault interface with granular link permissions, expiry controls, and immutable audit views.",
        "tags": "Security UI · AES-256 · React · PostgreSQL",
    },
    {
        "code": "D—08",
        "cat": "ai",
        "cat_label": "AI, Cloud & Systems",
        "badge": "PREDICTIVE ANALYTICS",
        "img": "assets/images/site/work-08-churniq.webp",
        "title": "ChurnIQ — Retention Intelligence View",
        "caption": "Predictive customer behavior visual console highlighting cohort health, retention curves, and early risk signals.",
        "tags": "Data Visualization · Python · Scikit-Learn",
    },
    {
        "code": "D—09",
        "cat": "web",
        "cat_label": "Web & Commerce UI",
        "badge": "PRODUCT ARCHITECTURE",
        "img": "assets/images/site/hero-06-product.webp",
        "title": "Cyclo Design System — Editorial Web Kit",
        "caption": "Custom dark-mode typography, grid discipline, and interactive motion primitives engineered for enterprise brand presence.",
        "tags": "Design System · Typography · Motion UI",
    },
    {
        "code": "D—10",
        "cat": "saas",
        "cat_label": "SaaS & Dashboards",
        "badge": "FULL-STACK PLATFORM",
        "img": "assets/images/site/hero-03-fullstack.webp",
        "title": "Enterprise Portal — Multi-Role Control Plane",
        "caption": "Clean operational interface bridging customer-facing workflows with internal administrative telemetry and billing.",
        "tags": "Product UI · TypeScript · Next.js",
    },
    {
        "code": "D—11",
        "cat": "ai",
        "cat_label": "AI, Cloud & Systems",
        "badge": "CLOUD TOPOLOGY",
        "img": "assets/images/site/hero-01-cloud.webp",
        "title": "Cloud & Edge Infrastructure — Visual Blueprint",
        "caption": "Production cloud deployment architecture uniting containerized services, edge CDN caching, and zero-downtime CI/CD.",
        "tags": "Cloud Visual · AWS · Docker · Nginx",
    },
    {
        "code": "D—12",
        "cat": "web",
        "cat_label": "Web & Commerce UI",
        "badge": "STUDIO SNAPSHOT",
        "img": "assets/images/site/studio-about.webp",
        "title": "JM Vertex Engineering Studio — Workspace",
        "caption": "Behind the build: our product design, architecture review, and engineering studio environment in Tamil Nadu, India.",
        "tags": "Studio Culture · Product Craft · Coimbatore",
    },
]


def build_studio():
    studio_schema = {
        "@type": "ImageGallery",
        "@id": "https://jmvertextechnologies.com/studio.html#gallery",
        "url": "https://jmvertextechnologies.com/studio.html",
        "name": "JM Vertex Technologies PVT LTD — Design & Completed Works Studio Showcase",
        "description": "Visual showcase of completed product designs, UI/UX interfaces, SaaS dashboards, and engineering snapshots by JM Vertex Technologies PVT LTD.",
        "creator": {"@id": "https://jmvertextechnologies.com/#organization"},
    }
    head = render_head(
        "Studio Showcase — Designs & Completed Works Gallery | JM Vertex Technologies PVT LTD",
        "Explore the visual showcase of JM Vertex Technologies PVT LTD — UI/UX designs, live product screenshots, SaaS dashboards, and completed engineering works.",
        "studio.html",
        page_keywords="UI UX design showcase, software company portfolio gallery, product screenshots, completed software designs, JM Vertex studio",
        extra_schema=studio_schema,
    )

    extra_styles = """  <style>
    .cy-studio-tile { cursor: pointer; }
    .cy-studio-tile__zoom {
      position: absolute;
      bottom: 14px;
      right: 14px;
      padding: 6px 11px;
      background: rgba(10, 11, 14, 0.88);
      border: 1px solid var(--line-strong);
      font-family: var(--font-tech);
      font-size: 10px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--stone);
      opacity: 0;
      transform: translateY(4px);
      transition: opacity 0.25s ease, transform 0.25s ease, border-color 0.25s ease;
    }
    .cy-studio-tile:hover .cy-studio-tile__zoom,
    .cy-studio-tile:focus-visible .cy-studio-tile__zoom {
      opacity: 1;
      transform: translateY(0);
      border-color: var(--accent);
    }
    .cy-lightbox {
      position: fixed;
      inset: 0;
      z-index: 9500;
      background: rgba(6, 7, 9, 0.94);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: clamp(16px, 4vw, 48px);
    }
    .cy-lightbox.is-open { display: flex; }
    .cy-lightbox__dialog {
      width: 100%;
      max-width: 1120px;
      background: var(--surface);
      border: 1px solid var(--line-strong);
      border-radius: 14px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      max-height: 92vh;
    }
    .cy-lightbox__media {
      position: relative;
      background: #050505;
      max-height: 64vh;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      border-bottom: 1px solid var(--line);
    }
    .cy-lightbox__media img {
      width: 100%;
      max-height: 64vh;
      object-fit: contain;
    }
    .cy-lightbox__body {
      padding: clamp(18px, 3vw, 28px);
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 18px;
    }
    .cy-lightbox__copy { max-width: 680px; display: flex; flex-direction: column; gap: 8px; }
    .cy-lightbox__controls { display: flex; align-items: center; gap: 10px; }
    .cy-lightbox__btn {
      padding: 9px 14px;
      border: 1px solid var(--line-strong);
      font-family: var(--font-tech);
      font-size: 11px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--stone);
      background: var(--bg);
      transition: border-color 0.2s, background 0.2s, color 0.2s;
    }
    .cy-lightbox__btn:hover {
      border-color: var(--accent);
      background: var(--accent);
      color: var(--bg);
    }
  </style>
"""
    head = head.replace("</head>", extra_styles + "</head>")
    header = render_header("studio")

    cards_html = []
    for item in SHOWCASE_ITEMS:
        cards_html.append(f"""        <article class="cy-work-tile cy-studio-tile" data-cat="{item['cat']}" data-studio-item tabindex="0" role="button" aria-label="Inspect {item['title']}">
          <div class="cy-work-tile__media">
            <img src="{item['img']}" alt="{item['title']}" loading="lazy">
            <span class="cy-work-tile__badge">{item['badge']}</span>
            <span class="cy-studio-tile__zoom">Inspect Design ↗</span>
          </div>
          <div class="cy-work-tile__meta">
            <div class="cy-work-tile__top">
              <span class="cy-work-tile__code">{item['code']}</span>
              <span class="cy-work-tile__cat">{item['cat_label']}</span>
            </div>
            <h2 class="cy-work-tile__title">{item['title']}</h2>
            <p class="cy-work-tile__desc">{item['caption']}</p>
            <div class="cy-work-tile__foot">
              <span>{item['tags']}</span>
            </div>
          </div>
        </article>""")

    cards_joined = "\n".join(cards_html)

    body = f"""  <main id="top">
    <section class="cy-wrap cy-page-hero">
{render_section_head("01", "Studio Showcase", "Visual Show-Off")}
      <div style="display: flex; flex-direction: column; gap: 22px; max-width: 920px;">
        <h1 class="t-display">Designs, interfaces &amp; shipped visual craft.</h1>
        <p class="t-body" style="max-width: 700px;">
          Our visual showcase highlighting UI/UX concepts, live product snapshots, SaaS dashboards, and completed engineering builds from JM Vertex Technologies PVT LTD. Click any visual to inspect it full-screen.
        </p>
        <div class="cy-actions">
          <a href="#showcase-gallery" class="cy-btn">Explore Visual Gallery ↓</a>
          <a href="contact.html" class="cy-link-inline">Commission a Build →</a>
        </div>
      </div>

      <div class="cy-grid-4" style="margin-top: 48px;">
        <div class="cy-cell"><span class="cy-stat-val">12</span><span class="t-label">Featured Visuals</span></div>
        <div class="cy-cell"><span class="cy-stat-val">08</span><span class="t-label">Shipped Product UIs</span></div>
        <div class="cy-cell"><span class="cy-stat-val">90+</span><span class="t-label">Core Web Vitals Craft</span></div>
        <div class="cy-cell"><span class="cy-stat-val">100%</span><span class="t-label">Custom Engineered UI</span></div>
      </div>
    </section>

    <section class="cy-wrap cy-section" id="showcase-gallery">
{render_section_head("02", "Completed Works &amp; Design Gallery", "12 snapshots")}
      <div class="cy-tabs" data-cy-tabs="#studio-gallery">
        <button type="button" class="cy-tab is-active" data-filter="all"><span>All Visuals</span><span class="cy-tab__count">12</span></button>
        <button type="button" class="cy-tab" data-filter="web"><span>Web &amp; Commerce UI</span><span class="cy-tab__count">04</span></button>
        <button type="button" class="cy-tab" data-filter="saas"><span>SaaS &amp; Dashboards</span><span class="cy-tab__count">04</span></button>
        <button type="button" class="cy-tab" data-filter="ai"><span>AI, Cloud &amp; Systems</span><span class="cy-tab__count">04</span></button>
      </div>

      <!-- HOW TO UPLOAD MORE DESIGNS / COMPLETED WORK PICTURES:
           1. Drop your image file into assets/images/site/ (or assets/images/studio/).
           2. Copy any <article class="cy-work-tile cy-studio-tile" ...> block below,
              set data-cat="web" (or "saas" or "ai"), and update the img src, title, caption, and tags. -->
      <div class="cy-work-grid cy-work-grid--3" id="studio-gallery">
{cards_joined}
      </div>
    </section>

    <section class="cy-wrap cy-section--compact">
      <div style="border: 1px solid var(--line-strong); border-radius: 12px; padding: clamp(22px, 4vw, 56px); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px; background: var(--surface);">
        <div>
          <span class="t-label" style="display: block; margin-bottom: 8px;">Design &amp; Engineering</span>
          <h2 class="t-title-md">Want us to design and build your next product?</h2>
        </div>
        <a href="contact.html" class="cy-btn">Start a Project →</a>
      </div>
    </section>
  </main>

  <!-- Full-Screen Visual Lightbox -->
  <div class="cy-lightbox" id="cy-studio-lightbox" aria-hidden="true" role="dialog" aria-label="Design preview">
    <div class="cy-lightbox__dialog">
      <div class="cy-lightbox__media">
        <img id="cy-lb-img" src="" alt="">
        <video id="cy-lb-video" controls playsinline style="display: none; width: 100%; max-height: 64vh; object-fit: contain;"></video>
      </div>
      <div class="cy-lightbox__body">
        <div class="cy-lightbox__copy">
          <div style="display: flex; gap: 14px; align-items: center; flex-wrap: wrap;">
            <span class="t-label" style="color: var(--accent);" id="cy-lb-code">D—01</span>
            <span class="t-label" id="cy-lb-cat">Web &amp; Commerce UI</span>
          </div>
          <h3 class="t-card-title" id="cy-lb-title">Design Title</h3>
          <p class="t-body-sm" id="cy-lb-desc"></p>
          <span class="t-label" style="color: var(--dim);" id="cy-lb-tags"></span>
        </div>
        <div class="cy-lightbox__controls">
          <a id="cy-lb-ext" href="#" target="_blank" rel="noopener noreferrer" class="cy-lightbox__btn" style="display: none;">Visit Link ↗</a>
          <button type="button" class="cy-lightbox__btn" id="cy-lb-prev" aria-label="Previous visual">← Prev</button>
          <button type="button" class="cy-lightbox__btn" id="cy-lb-next" aria-label="Next visual">Next →</button>
          <button type="button" class="cy-lightbox__btn" id="cy-lb-close" aria-label="Close preview">Close ✕</button>
        </div>
      </div>
    </div>
  </div>

  <script>
    (function () {{
      var gallery = document.getElementById('studio-gallery');
      var lb = document.getElementById('cy-studio-lightbox');
      if (!gallery || !lb) return;
      var lbImg = document.getElementById('cy-lb-img');
      var lbVideo = document.getElementById('cy-lb-video');
      var lbCode = document.getElementById('cy-lb-code');
      var lbCat = document.getElementById('cy-lb-cat');
      var lbTitle = document.getElementById('cy-lb-title');
      var lbDesc = document.getElementById('cy-lb-desc');
      var lbTags = document.getElementById('cy-lb-tags');
      var lbExt = document.getElementById('cy-lb-ext');
      var currentIdx = 0;

      var allItems = function () {{
        return Array.prototype.slice.call(gallery.querySelectorAll('[data-studio-item]'));
      }};
      var visibleItems = function () {{
        return allItems().filter(function (el) {{ return el.style.display !== 'none'; }});
      }};

      var showItem = function (el) {{
        var vid = el.querySelector('video');
        var img = el.querySelector('img');
        var code = el.querySelector('.cy-work-tile__code');
        var cat = el.querySelector('.cy-work-tile__cat');
        var title = el.querySelector('.cy-work-tile__title');
        var desc = el.querySelector('.cy-work-tile__desc');
        var tags = el.querySelector('.cy-work-tile__foot span');
        var extHref = el.getAttribute('data-ext-link') || '';

        if (vid) {{
          lbImg.style.display = 'none';
          lbImg.src = '';
          lbVideo.style.display = 'block';
          lbVideo.src = vid.getAttribute('src') || '';
          lbVideo.poster = vid.getAttribute('poster') || '';
          lbVideo.play().catch(function () {{}});
        }} else {{
          lbVideo.pause();
          lbVideo.style.display = 'none';
          lbVideo.src = '';
          lbImg.style.display = 'block';
          lbImg.src = img ? img.getAttribute('src') : '';
          lbImg.alt = img ? img.getAttribute('alt') : '';
        }}

        lbCode.textContent = code ? code.textContent : '';
        lbCat.textContent = cat ? cat.textContent : '';
        lbTitle.textContent = title ? title.textContent : '';
        lbDesc.textContent = desc ? desc.textContent : '';
        lbTags.textContent = tags ? tags.textContent : '';
        if (extHref) {{
          lbExt.href = extHref;
          lbExt.style.display = 'inline-flex';
        }} else {{
          lbExt.style.display = 'none';
          lbExt.href = '#';
        }}
        lb.classList.add('is-open');
        lb.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      }};

      var closeLb = function () {{
        lbVideo.pause();
        lb.classList.remove('is-open');
        lb.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      }};

      gallery.addEventListener('click', function (e) {{
        var el = e.target && e.target.closest ? e.target.closest('[data-studio-item]') : null;
        if (!el) return;
        var list = visibleItems();
        currentIdx = Math.max(0, list.indexOf(el));
        showItem(el);
      }});
      gallery.addEventListener('keydown', function (e) {{
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var el = e.target && e.target.closest ? e.target.closest('[data-studio-item]') : null;
        if (!el) return;
        e.preventDefault();
        var list = visibleItems();
        currentIdx = Math.max(0, list.indexOf(el));
        showItem(el);
      }});

      document.getElementById('cy-lb-prev').addEventListener('click', function () {{
        var list = visibleItems();
        if (!list.length) return;
        currentIdx = (currentIdx - 1 + list.length) % list.length;
        showItem(list[currentIdx]);
      }});
      document.getElementById('cy-lb-next').addEventListener('click', function () {{
        var list = visibleItems();
        if (!list.length) return;
        currentIdx = (currentIdx + 1) % list.length;
        showItem(list[currentIdx]);
      }});
      document.getElementById('cy-lb-close').addEventListener('click', closeLb);
      lb.addEventListener('click', function (e) {{
        if (e.target === lb) closeLb();
      }});
      document.addEventListener('keydown', function (e) {{
        if (!lb.classList.contains('is-open')) return;
        if (e.key === 'Escape') closeLb();
        if (e.key === 'ArrowLeft') document.getElementById('cy-lb-prev').click();
        if (e.key === 'ArrowRight') document.getElementById('cy-lb-next').click();
      }});

      var syncCounts = function () {{
        var list = allItems();
        var counts = {{ all: list.length, web: 0, saas: 0, ai: 0 }};
        list.forEach(function (tile) {{
          var c = tile.getAttribute('data-cat') || '';
          if (counts[c] !== undefined) counts[c]++;
        }});
        document.querySelectorAll('[data-cy-tabs="#studio-gallery"] .cy-tab').forEach(function (tab) {{
          var f = tab.getAttribute('data-filter');
          var cntEl = tab.querySelector('.cy-tab__count');
          if (cntEl && counts[f] !== undefined) {{
            cntEl.textContent = String(counts[f]).padStart(2, '0');
          }}
        }});
        var tagEl = document.querySelector('#showcase-gallery .cy-head__tag');
        if (tagEl) tagEl.textContent = '[ ' + counts.all + ' snapshots ]';
        var firstStat = document.querySelector('.cy-page-hero .cy-stat-val');
        if (firstStat) firstStat.textContent = String(counts.all).padStart(2, '0');
      }};

      var createDynamicTile = function (item) {{
        var article = document.createElement('article');
        article.className = 'cy-work-tile cy-studio-tile';
        article.setAttribute('data-cat', item.category || 'web');
        article.setAttribute('data-studio-item', '');
        article.setAttribute('data-dynamic-studio', '1');
        article.setAttribute('tabindex', '0');
        article.setAttribute('role', 'button');
        article.setAttribute('aria-label', 'Inspect ' + (item.heading || 'Studio item'));
        if (item.external_link && window.JM_PUBLIC_API) {{
          article.setAttribute('data-ext-link', window.JM_PUBLIC_API.sanitizeUrl(item.external_link));
        }}

        var mediaWrap = document.createElement('div');
        mediaWrap.className = 'cy-work-tile__media';
        if (item.media_type === 'video') {{
          var vid = document.createElement('video');
          vid.src = item.media_url;
          if (item.poster_url) vid.poster = item.poster_url;
          vid.muted = true;
          vid.loop = true;
          vid.autoplay = true;
          vid.playsInline = true;
          vid.setAttribute('playsinline', '');
          vid.preload = 'metadata';
          mediaWrap.appendChild(vid);
        }} else {{
          var img = document.createElement('img');
          img.src = item.media_url;
          img.alt = item.heading || 'Studio visual';
          img.loading = 'lazy';
          mediaWrap.appendChild(img);
        }}

        var badge = document.createElement('span');
        badge.className = 'cy-work-tile__badge';
        badge.textContent = item.badge || (item.media_type === 'video' ? 'VIDEO REEL' : 'STUDIO SHOWCASE');
        mediaWrap.appendChild(badge);

        var zoom = document.createElement('span');
        zoom.className = 'cy-studio-tile__zoom';
        zoom.textContent = item.media_type === 'video' ? 'Play Video ↗' : 'Inspect Design ↗';
        mediaWrap.appendChild(zoom);

        var meta = document.createElement('div');
        meta.className = 'cy-work-tile__meta';

        var top = document.createElement('div');
        top.className = 'cy-work-tile__top';
        var code = document.createElement('span');
        code.className = 'cy-work-tile__code';
        code.textContent = item.code || 'D—NEW';
        var cat = document.createElement('span');
        cat.className = 'cy-work-tile__cat';
        cat.textContent = item.cat_label || 'Studio Showcase';
        top.appendChild(code);
        top.appendChild(cat);

        var h2 = document.createElement('h2');
        h2.className = 'cy-work-tile__title';
        h2.textContent = item.heading || '';

        var p = document.createElement('p');
        p.className = 'cy-work-tile__desc';
        p.textContent = item.body || '';

        var foot = document.createElement('div');
        foot.className = 'cy-work-tile__foot';
        var tagsSpan = document.createElement('span');
        tagsSpan.textContent = item.tags || '';
        foot.appendChild(tagsSpan);

        meta.appendChild(top);
        meta.appendChild(h2);
        meta.appendChild(p);
        meta.appendChild(foot);

        article.appendChild(mediaWrap);
        article.appendChild(meta);
        return article;
      }};

      var hydrateStudio = function () {{
        if (!window.JM_PUBLIC_API) return;
        window.JM_PUBLIC_API.getStudioData().then(function (data) {{
          if (!data) return;
          if (Array.isArray(data.hiddenStatic) && data.hiddenStatic.length) {{
            allItems().forEach(function (el) {{
              var codeEl = el.querySelector('.cy-work-tile__code');
              var c = codeEl ? codeEl.textContent.trim() : '';
              if (c && data.hiddenStatic.indexOf(c) !== -1 && el.parentNode) {{
                el.parentNode.removeChild(el);
              }}
            }});
          }}
          if (Array.isArray(data.items) && data.items.length) {{
            var frag = document.createDocumentFragment();
            data.items.forEach(function (item) {{
              frag.appendChild(createDynamicTile(item));
            }});
            gallery.insertBefore(frag, gallery.firstChild);
          }}
          syncCounts();
        }});
      }};

      if (window.JM_PUBLIC_API) {{
        hydrateStudio();
      }} else {{
        window.addEventListener('DOMContentLoaded', hydrateStudio);
      }}
    }})();
  </script>
"""
    with open("studio.html", "w", encoding="utf-8") as f:
        f.write(head + header + body + render_footer())
    print("Generated: studio.html")


if __name__ == "__main__":
    build_studio()
