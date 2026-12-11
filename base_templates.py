import html
import json

ICONS = {
    "arrow_right": '<span aria-hidden="true">→</span>',
    "check": '<span aria-hidden="true">+</span>',
    "mail": '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>',
    "whatsapp": '<svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"/></svg>',
    "instagram": '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
    "linkedin": '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z"/></svg>',
}


def render_head(
    title,
    description,
    canonical_path="",
    og_type="website",
    noindex=False,
    page_keywords="",
    breadcrumbs=None,
    extra_schema=None,
    og_image="assets/images/og-image.png",
    page_type="WebPage",
):
    clean_canonical_path = canonical_path.lstrip("/")
    if clean_canonical_path in ["", "index.html"]:
        canonical_url = "https://jmvertextechnologies.com/"
    else:
        canonical_url = f"https://jmvertextechnologies.com/{clean_canonical_path}"

    if noindex:
        robots_tags = '  <meta name="robots" content="noindex, nofollow">\n  <meta name="googlebot" content="noindex, nofollow">'
    else:
        robots_tags = (
            '  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">\n'
            '  <meta name="googlebot" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">\n'
            '  <meta name="bingbot" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">'
        )

    core_keywords = "JM Vertex Technologies PVT LTD, product engineering, enterprise software development, SaaS platforms, cloud infrastructure, AI automation systems, Coimbatore software company, Joshua J, Madhav Adithya S, Tamil Nadu"
    full_keywords = f"{page_keywords}, {core_keywords}" if page_keywords else core_keywords

    schema_graph = [
        {
            "@type": ["Organization", "ProfessionalService"],
            "@id": "https://jmvertextechnologies.com/#organization",
            "name": "JM Vertex Technologies PVT LTD",
            "legalName": "JM Vertex Technologies PVT LTD",
            "alternateName": "JM Vertex Technologies",
            "url": "https://jmvertextechnologies.com/",
            "logo": {"@type": "ImageObject", "url": "https://jmvertextechnologies.com/assets/images/logo-mark.png"},
            "image": "https://jmvertextechnologies.com/assets/images/og-image.png",
            "description": "Enterprise digital products, cloud-native SaaS platforms, AI automation systems, and zero-trust software architectures.",
            "sameAs": [
                "https://www.linkedin.com/company/jm-vertex-technologies/",
                "https://www.instagram.com/jm_vertex_technologies?dmpr=d2Y0YmFnOGRmNjFi"
            ],
            "knowsAbout": [
                "Enterprise Software Engineering",
                "Cloud-Native SaaS Platforms",
                "AI & Machine Learning Systems",
                "Zero-Trust Cybersecurity",
                "Full Stack Web Development",
                "DevOps & AWS Infrastructure"
            ],
            "founder": [
                {"@type": "Person", "name": "Joshua J", "jobTitle": "Founder, Chief Executive Officer & Director"},
                {"@type": "Person", "name": "Madhav Adithya S", "jobTitle": "Founder, Chief Administrative Officer & Director"},
            ],
            "address": {
                "@type": "PostalAddress",
                "addressLocality": "Coimbatore",
                "addressRegion": "Tamil Nadu",
                "addressCountry": "IN",
            },
            "areaServed": "Worldwide",
            "contactPoint": [
                {
                    "@type": "ContactPoint",
                    "telephone": "+91-9092737477",
                    "email": "support@jmvertextechnologies.com",
                    "contactType": "customer service",
                    "areaServed": "Worldwide",
                    "availableLanguage": ["English", "Tamil"],
                },
                {
                    "@type": "ContactPoint",
                    "telephone": "+91-9345699376",
                    "email": "info@jmvertextechnologies.com",
                    "contactType": "sales",
                    "areaServed": "Worldwide",
                    "availableLanguage": ["English", "Tamil"],
                },
                {
                    "@type": "ContactPoint",
                    "email": "hirings@jmvertextechnologies.com",
                    "contactType": "human resources",
                    "areaServed": "IN",
                    "availableLanguage": ["English", "Tamil"],
                },
            ],
        },
        {
            "@type": "WebSite",
            "@id": "https://jmvertextechnologies.com/#website",
            "url": "https://jmvertextechnologies.com/",
            "name": "JM Vertex Technologies PVT LTD",
            "publisher": {"@id": "https://jmvertextechnologies.com/#organization"},
            "inLanguage": "en-IN",
        },
        {
            "@type": page_type,
            "@id": f"{canonical_url}#webpage",
            "url": canonical_url,
            "name": title,
            "description": description,
            "primaryImageOfPage": {"@type": "ImageObject", "url": f"https://jmvertextechnologies.com/{og_image}"},
            "isPartOf": {"@id": "https://jmvertextechnologies.com/#website"},
            "about": {"@id": "https://jmvertextechnologies.com/#organization"},
            "inLanguage": "en-IN",
        },
    ]

    if breadcrumbs:
        schema_graph.append({
            "@type": "BreadcrumbList",
            "itemListElement": [
                {
                    "@type": "ListItem",
                    "position": idx + 1,
                    "name": b_name,
                    "item": f"https://jmvertextechnologies.com/{b_url.lstrip('/')}" if b_url else "https://jmvertextechnologies.com/",
                }
                for idx, (b_name, b_url) in enumerate(breadcrumbs)
            ],
        })
    elif clean_canonical_path not in ["", "index.html"]:
        page_label = title.split("|")[0].split("—")[0].strip()
        schema_graph.append({
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://jmvertextechnologies.com/"},
                {"@type": "ListItem", "position": 2, "name": page_label, "item": canonical_url},
            ],
        })

    if extra_schema:
        if isinstance(extra_schema, list):
            schema_graph.extend(extra_schema)
        else:
            schema_graph.append(extra_schema)

    json_ld = json.dumps({"@context": "https://schema.org", "@graph": schema_graph}, indent=2)

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#0a0a0a">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <meta name="format-detection" content="telephone=no">
  <meta name="geo.region" content="IN-TN">
  <meta name="geo.placename" content="Coimbatore, Tamil Nadu, India">

  <title>{html.escape(title)}</title>
  <meta name="title" content="{html.escape(title)}">
  <meta name="description" content="{html.escape(description)}">
  <meta name="keywords" content="{html.escape(full_keywords)}">
  <meta name="author" content="JM Vertex Technologies PVT LTD">
  <link rel="canonical" href="{canonical_url}">
  <link rel="manifest" href="site.webmanifest">

{robots_tags}

  <!-- Open Graph / Social Media -->
  <meta property="og:site_name" content="JM Vertex Technologies PVT LTD">
  <meta property="og:locale" content="en_IN">
  <meta property="og:title" content="{html.escape(title)}">
  <meta property="og:description" content="{html.escape(description)}">
  <meta property="og:url" content="{canonical_url}">
  <meta property="og:type" content="{og_type}">
  <meta property="og:image" content="https://jmvertextechnologies.com/{og_image}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="JM Vertex Technologies PVT LTD — Enterprise Software, SaaS &amp; Cloud Engineering">

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{html.escape(title)}">
  <meta name="twitter:description" content="{html.escape(description)}">
  <meta name="twitter:image" content="https://jmvertextechnologies.com/{og_image}">
  <meta name="twitter:image:alt" content="JM Vertex Technologies PVT LTD — Enterprise Software, SaaS &amp; Cloud Engineering">

  <!-- Favicon & Fonts Preconnect -->
  <link rel="icon" type="image/png" href="assets/images/logo-mark.png">
  <link rel="apple-touch-icon" href="assets/images/logo-mark.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>

  <!-- Cyclo Design System Stylesheet -->
  <link rel="stylesheet" href="assets/css/cyclo-theme.css">

  <!-- Schema.org Structured Data -->
  <script type="application/ld+json">
{json_ld}
  </script>
</head>
<body>
"""


def render_section_head(num, title, tag):
    return f"""      <div class="cy-head cy-reveal">
        <span class="cy-head__num">{num}</span>
        <span class="cy-head__title">{title}</span>
        <span class="cy-head__rule" aria-hidden="true"></span>
        <span class="cy-head__tag">[ {tag} ]</span>
      </div>"""


def render_header(active_page="", show_preloader=True):
    preloader_html = ""
    if show_preloader:
        preloader_html = """  <div class="cy-preloader" id="cy-preloader" aria-hidden="true">
    <div class="cy-preloader__top">
      <img src="assets/images/logo.png" alt="JM Vertex Technologies PVT LTD" class="cy-preloader__logo">
      <span>Initializing platform</span>
    </div>
    <div class="cy-preloader__mid">
      <div class="cy-preloader__brand">JM VERTEX TECHNOLOGIES <span class="cy-pvt">PVT LTD</span></div>
      <div class="cy-preloader__pct">000</div>
    </div>
    <div class="cy-preloader__bar"><span class="cy-preloader__bar-fill"></span></div>
  </div>
"""

    nav_items = [
        ("index.html", "Home", active_page == "home"),
        ("portfolio.html", "Work", active_page == "portfolio"),
        ("website-development.html", "Solutions", active_page in ["webdev", "products", "services"]),
        ("studio.html", "Studio", active_page == "studio"),
        ("founders.html", "Founders", active_page == "founders"),
        ("hiring.html", "Hiring", active_page == "hiring"),
        ("about.html", "About", active_page == "about"),
    ]
    links_html = "\n      ".join(
        f'<a href="{href}" class="cy-nav__link{" is-active" if is_act else ""}">{label}</a>'
        for href, label, is_act in nav_items
    )

    return f"""{preloader_html}  <!-- Custom Right-Edge Scrollbar -->
  <div class="cy-scrollbar" aria-hidden="true">
    <span class="cy-scrollbar__track"></span>
    <span class="cy-scrollbar__thumb"></span>
    <span class="cy-scrollbar__readout">000</span>
  </div>

  <!-- Fixed Minimal Navigation -->
  <header class="cy-nav">
    <a href="index.html" class="cy-nav__brand" aria-label="JM Vertex Technologies PVT LTD — Home">
      <img src="assets/images/logo-mark.png" alt="" class="cy-nav__logo">
      <span>JM VERTEX TECHNOLOGIES <span class="cy-pvt">PVT LTD</span></span>
    </a>

    <nav class="cy-nav__links" aria-label="Primary">
      {links_html}
    </nav>

    <div class="cy-nav__right">
      <div class="cy-clock" aria-label="Local studio time">
        <span class="cy-clock__city">Coimbatore</span>
        <span class="cy-clock__time" data-cy-clock>--:--:--</span>
      </div>
      <a href="contact.html" class="cy-nav__cta">Contact</a>
      <button class="cy-burger" type="button" aria-expanded="false" aria-controls="cy-mobile-menu" aria-label="Toggle Menu">
        <span></span><span></span><span></span>
      </button>
    </div>
  </header>

  <!-- Mobile Navigation Drawer -->
  <div class="cy-mobile-menu" id="cy-mobile-menu">
    <ol class="cy-mobile-menu__list">
      <li><a href="index.html"><span>Home</span><small>00</small></a></li>
      <li><a href="portfolio.html"><span>Selected Work</span><small>01</small></a></li>
      <li><a href="website-development.html"><span>Solutions</span><small>02</small></a></li>
      <li><a href="studio.html"><span>Studio</span><small>03</small></a></li>
      <li><a href="founders.html"><span>Founders</span><small>04</small></a></li>
      <li><a href="hiring.html"><span>Hiring</span><small>05</small></a></li>
      <li><a href="about.html"><span>About</span><small>06</small></a></li>
      <li><a href="feedback.html"><span>Reviews</span><small>07</small></a></li>
      <li><a href="contact.html"><span>Contact</span><small>08</small></a></li>
    </ol>
    <div style="padding-top: 24px; display: flex; flex-direction: column; gap: 12px;">
      <a href="contact.html" class="cy-btn" style="width: 100%;">Start a Project →</a>
      <span class="t-label">support@jmvertextechnologies.com · Tamil Nadu, India</span>
    </div>
  </div>
"""


def render_footer():
    return f"""  <!-- Editorial Footer -->
  <footer class="cy-footer">
    <div class="cy-footer__inner">
      <div class="cy-footer__top">
        <div class="cy-footer__col">
          <span class="t-label">Navigation</span>
          <ul class="cy-footer__links">
            <li><a href="portfolio.html">Work</a></li>
            <li><a href="website-development.html">Solutions</a></li>
            <li><a href="studio.html">Studio</a></li>
            <li><a href="founders.html">Founders</a></li>
            <li><a href="hiring.html">Hiring</a></li>
            <li><a href="about.html">About</a></li>
          </ul>
        </div>

        <div class="cy-footer__col">
          <span class="t-label">Capabilities</span>
          <ul class="cy-footer__links">
            <li><a href="website-development.html">Web &amp; SaaS Platforms</a></li>
            <li><a href="portfolio.html">AI &amp; ML Systems</a></li>
            <li><a href="website-development.html">Cloud &amp; DevOps</a></li>
            <li><a href="portfolio.html">Zero-Trust Security</a></li>
            <li><a href="studio.html">Design &amp; UI Showcase</a></li>
            <li><a href="feedback.html">Client Reviews</a></li>
          </ul>
        </div>

        <div class="cy-footer__col">
          <span class="t-label">Engagement Tiers</span>
          <div class="cy-footer__row"><span>Launch Web &amp; MVP</span></div>
          <div class="cy-footer__row"><span>Cloud &amp; DevOps SLA</span></div>
          <div class="cy-footer__row"><span>Enterprise Studio</span></div>
        </div>

        <div class="cy-footer__col">
          <span class="t-label">Contact</span>
          <a href="mailto:support@jmvertextechnologies.com" class="t-body" style="color: var(--stone); word-break: break-all;">support@jmvertextechnologies.com</a>
          <div class="cy-footer__phones">
            <a href="tel:+919345699376" class="t-body-sm">+91 93456 99376</a>
            <a href="tel:+919092737477" class="t-body-sm">+91 90927 37477</a>
          </div>
          <span class="t-body-sm">Tamil Nadu, India</span>
          <div class="cy-footer__top-link">
            <a href="#top" onclick="window.scrollTo({{top:0,behavior:'smooth'}});return false;" class="cy-link-inline">Back to top ↑</a>
          </div>
          <div class="cy-footer__social">
            <span class="t-label">Social media</span>
            <div class="cy-footer__social-links">
              <a href="https://www.instagram.com/jm_vertex_technologies?dmpr=d2Y0YmFnOGRmNjFi" target="_blank" rel="noopener noreferrer" class="cy-footer__social-btn" aria-label="Instagram">
                {ICONS['instagram']}
              </a>
              <a href="https://www.linkedin.com/company/jm-vertex-technologies/" target="_blank" rel="noopener noreferrer" class="cy-footer__social-btn" aria-label="LinkedIn">
                {ICONS['linkedin']}
              </a>
            </div>
          </div>
        </div>
      </div>

      <div class="cy-footer__bottom">
        <span>© 2026 JM Vertex Technologies PVT LTD · Enterprise Software &amp; Cloud Engineering</span>
        <span>Coimbatore · Tamil Nadu, India</span>
        <div class="cy-footer__legal">
          <a href="privacy-policy.html">Privacy</a>
          <a href="terms.html">Terms</a>
        </div>
        <a href="index.html" class="cy-footer__brand" aria-label="JM Vertex Technologies PVT LTD">
          <img src="assets/images/logo-mark.png" alt="" class="cy-footer__brand-logo">
          <span>JM VERTEX TECHNOLOGIES <span class="cy-pvt">PVT LTD</span></span>
        </a>
      </div>
    </div>
  </footer>

  <!-- Direct WhatsApp Pill -->
  <a href="https://wa.me/919092737477?text=Hi%20JM%20Vertex%20Technologies%20PVT%20LTD,%20I%20would%20like%20to%20discuss%20a%20project." target="_blank" rel="noopener noreferrer" class="cy-wa-pill" aria-label="Chat on WhatsApp">
    {ICONS['whatsapp']}
    <span>WhatsApp</span>
  </a>

  <script defer src="assets/js/supabase-config.js"></script>
  <script defer src="assets/js/cyclo-engine.js"></script>
</body>
</html>
"""
