import os
import sys

root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
if root_dir not in sys.path:
    sys.path.insert(0, root_dir)
os.chdir(root_dir)

from base_templates import render_head, render_header, render_footer, render_section_head


def build_index():
    head = render_head(
        "JM Vertex Technologies PVT LTD — Enterprise Digital Products, SaaS & Cloud Platforms",
        "JM Vertex Technologies PVT LTD is a product engineering company building high-throughput enterprise software, cloud-native SaaS platforms, AI automation systems, and engineering training cohorts.",
        "",
        page_keywords="enterprise software engineering, cloud-native SaaS platforms, high-throughput web applications, AI automation systems, software company India, JM Vertex Technologies PVT LTD"
    )
    header = render_header("home", show_preloader=True)

    reel_items = [
        ("assets/images/site/hero-01-cloud.webp", "Cloud & Infrastructure"),
        ("assets/images/site/hero-02-ai.webp", "AI & Neural Systems"),
        ("assets/images/site/hero-03-fullstack.webp", "Full-Stack Platforms"),
        ("assets/images/site/hero-04-security.webp", "Zero-Trust Security"),
        ("assets/images/site/hero-06-product.webp", "Product Architecture"),
    ]
    slides_html = "\n          ".join(
        f'<div class="cy-reel__slide{" is-active" if i == 0 else ""}" data-label="{lbl}">'
        f'<img src="{src}" alt="{lbl}" loading="eager"></div>'
        for i, (src, lbl) in enumerate(reel_items)
    )
    dots_html = "\n          ".join(
        f'<button type="button" class="cy-reel__dot{" is-active" if i == 0 else ""}" aria-label="Slide {i+1}"></button>'
        for i in range(len(reel_items))
    )

    statement_tokens = [
        ("Most", False), ("agencies", False), ("stop", False), ("at", False),
        ("a", False), ("landing", False), ("page.", False),
        ("assets/images/site/hero-03-fullstack.webp", True),
        ("JM", False), ("Vertex", False), ("Technologies", False), ("PVT", False), ("LTD", False), ("engineers", False), ("the", False),
        ("production", False), ("system", False), ("behind", False), ("it.", False),
        ("assets/images/site/hero-01-cloud.webp", True),
        ("Cloud", False), ("APIs,", False), ("AI", False), ("pipelines,", False),
        ("telemetry,", False), ("and", False), ("scalable", False), ("web", False),
        ("platforms", False),
        ("assets/images/site/hero-02-ai.webp", True),
        ("—", False), ("software", False), ("built", False), ("to", False),
        ("run", False), ("in", False), ("production,", False),
        ("assets/images/site/hero-04-security.webp", True),
        ("not", False), ("just", False), ("sit", False), ("in", False), ("mockups.", False),
    ]
    stmt_parts = []
    for val, is_img in statement_tokens:
        if is_img:
            stmt_parts.append(f'<span class="cy-chip-img"><img src="{val}" alt="" loading="lazy"></span>')
        else:
            stmt_parts.append(f'<span class="cy-word">{val}</span>')
    statement_html = " ".join(stmt_parts)

    projects = [
        ("P—01", "platforms", "Web Development", "LIVE IN PRODUCTION", "assets/images/site/work-01-pizzacrave.webp",
         "Pizza Crave — Restaurant Commerce Platform",
         "High-speed digital storefront with instantaneous order dispatch, interactive cart customization, and sub-second load times.",
         "+40% DIRECT SALES · 98 PAGESPEED", "https://pizzacrave.in"),
        ("P—02", "ai", "AI / ML", "ENTERPRISE AI", "assets/images/site/work-02-secureshield.webp",
         "SecureShield AI — Diagnostic & Threat Telemetry",
         "Deep learning convolutional neural network diagnosing clinical indicators and enterprise network anomalies in real time.",
         "96.4% ACCURACY · FASTAPI + TENSORFLOW", "portfolio.html"),
        ("P—03", "platforms", "Full Stack", "ENTERPRISE COMMERCE", "assets/images/site/work-03-ecommerce.webp",
         "NextGen Commerce — Digital Storefront Hub",
         "End-to-end commerce suite with multi-currency checkout, dynamic variant filtering, and warehouse inventory sync.",
         "STRIPE CHECKOUT · 10K+ SKUS", "portfolio.html"),
        ("P—04", "ai", "IoT & Embedded", "IOT TELEMETRY", "assets/images/site/work-04-agrisense.webp",
         "AgriSense IoT — Environmental Telemetry",
         "Precision crop telemetry measuring soil NPK levels and moisture with automated solar irrigation and AWS IoT pipelines.",
         "40% WATER SAVED · REAL-TIME MQTT", "portfolio.html"),
        ("P—05", "platforms", "Frontend", "HIGH-FREQUENCY UI", "assets/images/site/work-05-fintrack.webp",
         "FinTrack Pro — Financial Analytics Dashboard",
         "High-frequency analytics interface visualizing asset allocations, cash flow heatmaps, and live portfolio metrics.",
         "60 FPS RENDER · < 0.8S LOAD", "portfolio.html"),
        ("P—06", "platforms", "Cloud & SaaS", "ENTERPRISE SAAS", "assets/images/site/work-06-talentops.webp",
         "TalentOps Enterprise — Assessment & Hiring SaaS",
         "Enterprise talent evaluation portal with sandboxed code execution, automated candidate ranking, and credential verification.",
         "10K+ EVALUATIONS · AWS + DOCKER", "portfolio.html"),
        ("P—07", "ai", "Cybersecurity", "ZERO-KNOWLEDGE VAULT", "assets/images/site/work-07-vaultsync.webp",
         "VaultSync — Encrypted File Sharing System",
         "End-to-end AES-256 encrypted digital asset repository engineered for enterprise compliance and automated audit logging.",
         "AES-256 ZERO-LEAK · AUDIT LOGS", "portfolio.html"),
        ("P—08", "ai", "Data Science", "PREDICTIVE ANALYTICS", "assets/images/site/work-08-churniq.webp",
         "ChurnIQ — Customer Retention Engine",
         "Predictive analytics pipeline analyzing user behavior and subscription cohorts to forecast churn risks accurately.",
         "89% PREDICTION ACCURACY · SCIKIT-LEARN", "portfolio.html"),
    ]
    work_cards_html = "\n        ".join(
        f"""<article class="cy-work-tile" data-cat="{cat}">
          <a href="{href}"{' target="_blank" rel="noopener noreferrer"' if href.startswith('http') else ''} style="display:flex;flex-direction:column;height:100%;">
            <div class="cy-work-tile__media">
              <img src="{img}" alt="{title}" loading="lazy">
              <span class="cy-work-tile__badge">{badge}</span>
            </div>
            <div class="cy-work-tile__meta">
              <div class="cy-work-tile__top">
                <span class="cy-work-tile__code">{code}</span>
                <span class="cy-work-tile__cat">{subcat}</span>
              </div>
              <h3 class="cy-work-tile__title">{title}</h3>
              <p class="cy-work-tile__desc">{desc}</p>
              <div class="cy-work-tile__foot">
                <span>{metric}</span>
                <span>Inspect →</span>
              </div>
            </div>
          </a>
        </article>"""
        for code, cat, subcat, badge, img, title, desc, metric, href in projects
    )

    body = f"""  <main id="top">
    <!-- HERO -->
    <section class="cy-wrap cy-hero">
      <div class="cy-hero__top">
        <div class="cy-hero__copy">
          <h1 class="t-display">The engineering studio your product never had to hire.</h1>
          <p class="t-body cy-hero__body">
            Enterprise web platforms, cloud-native SaaS systems, AI automation, and production engineering mentorship — built for reliability and scale from Tamil Nadu, India.
          </p>
          <div class="cy-actions">
            <a href="contact.html" class="cy-btn">Start a project →</a>
            <a href="portfolio.html" class="cy-link-inline">Selected work</a>
          </div>
        </div>

        <aside class="cy-reel" data-cy-reel aria-label="Engineering capability reel">
          <div class="cy-reel__media">
          {slides_html}
          </div>
          <div class="cy-reel__bar">
            <span class="cy-reel__counter">01 / 06</span>
            <span class="cy-reel__label">Cloud &amp; Infrastructure</span>
            <div class="cy-reel__dots">
              {dots_html}
            </div>
          </div>
        </aside>
      </div>

      <div class="cy-hero__bottom">
        <div class="cy-eyebrow-row">
          <div class="cy-eyebrow-left">
            <span class="t-label">01 / 06</span>
            <span class="cy-eyebrow-line" aria-hidden="true"></span>
            <span class="t-label">Product Engineering · Cloud · AI</span>
          </div>
          <span class="t-label">For startups &amp; enterprises</span>
        </div>
        <div class="cy-led">
          <div class="cy-led__text" data-cy-led>JM VERTEX TECHNOLOGIES PVT LTD</div>
        </div>
      </div>
    </section>

    <!-- 01 MANIFESTO -->
    <section class="cy-wrap cy-section" id="studio">
{render_section_head("01", "Why JM Vertex Technologies PVT LTD", "Manifesto")}
      <div class="cy-statement t-statement">
        {statement_html}
      </div>

      <div class="cy-manifesto-grid">
        <div class="cy-note">
          <span class="t-label">[ How we work ]</span>
          <p class="t-body">
            Built for founders and organizations that need direct technical execution. Senior architects work hands-on from discovery through deployment — zero intermediary layers, full IP ownership.
          </p>
          <div style="margin-top: 8px;">
            <a href="about.html" class="cy-link-inline">Explore our philosophy →</a>
          </div>
        </div>

        <div class="cy-steps">
          <div class="cy-step cy-reveal">
            <span class="cy-step__n">01</span>
            <span class="cy-step__title">Scope &amp; architect</span>
            <span class="cy-step__body">Define system architecture, database schemas, and clear milestone deliverables with our founding engineering desk.</span>
          </div>
          <div class="cy-step cy-reveal">
            <span class="cy-step__n">02</span>
            <span class="cy-step__title">Engineer in sprints</span>
            <span class="cy-step__body">Clean, modular React, Next.js, Node.js, and Python codebases built with continuous Git workflows and telemetry.</span>
          </div>
          <div class="cy-step cy-reveal">
            <span class="cy-step__n">03</span>
            <span class="cy-step__title">Harden &amp; verify</span>
            <span class="cy-step__body">90+ PageSpeed optimization, strict CSP security checks, responsive QA, and structured Schema.org SEO readiness.</span>
          </div>
          <div class="cy-step cy-reveal">
            <span class="cy-step__n">04</span>
            <span class="cy-step__title">Deploy with full IP</span>
            <span class="cy-step__body">Ship to global edge CDNs or AWS cloud infrastructure with complete source code sovereignty and documentation.</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 02 SELECTED WORK -->
    <section class="cy-wrap cy-section" id="work">
{render_section_head("02", "Selected Work", "08 systems")}
      <div class="cy-tabs" data-cy-tabs="#home-work-grid">
        <button type="button" class="cy-tab is-active" data-filter="all">
          <span>All Systems</span><span class="cy-tab__count">08</span>
        </button>
        <button type="button" class="cy-tab" data-filter="platforms">
          <span>Platforms &amp; SaaS</span><span class="cy-tab__count">04</span>
        </button>
        <button type="button" class="cy-tab" data-filter="ai">
          <span>AI, IoT &amp; Security</span><span class="cy-tab__count">04</span>
        </button>
      </div>

      <div class="cy-work-grid" id="home-work-grid">
        {work_cards_html}
      </div>
    </section>

    <!-- 03 WHAT WE BUILD -->
    <section class="cy-wrap cy-section" id="services">
{render_section_head("03", "What We Build", "Index")}
      <div class="cy-service-list">
        <a href="website-development.html" class="cy-service-row cy-reveal">
          <span class="cy-service-row__num">01</span>
          <span class="cy-service-row__title">Enterprise Web Platforms</span>
          <span class="cy-service-row__body">High-conversion React, Next.js, and Vite applications engineered for 90+ PageSpeed and instant order dispatch.</span>
          <span class="cy-service-row__arrow">→</span>
        </a>
        <a href="website-development.html" class="cy-service-row cy-reveal">
          <span class="cy-service-row__num">02</span>
          <span class="cy-service-row__title">Cloud-Native SaaS</span>
          <span class="cy-service-row__body">Multi-tenant backends, Node.js microservices, PostgreSQL/MongoDB pipelines, and Stripe or Razorpay billing.</span>
          <span class="cy-service-row__arrow">→</span>
        </a>
        <a href="portfolio.html" class="cy-service-row cy-reveal">
          <span class="cy-service-row__num">03</span>
          <span class="cy-service-row__title">AI &amp; ML Automation</span>
          <span class="cy-service-row__body">Computer vision inference, predictive retention analytics, and FastAPI neural services built with PyTorch &amp; TensorFlow.</span>
          <span class="cy-service-row__arrow">→</span>
        </a>
        <a href="portfolio.html" class="cy-service-row cy-reveal">
          <span class="cy-service-row__num">04</span>
          <span class="cy-service-row__title">Zero-Trust Cybersecurity</span>
          <span class="cy-service-row__body">AES-256 encrypted vaults, CSP hardening, audit logging, and real-time enterprise threat telemetry.</span>
          <span class="cy-service-row__arrow">→</span>
        </a>
        <a href="portfolio.html" class="cy-service-row cy-reveal">
          <span class="cy-service-row__num">05</span>
          <span class="cy-service-row__title">IoT &amp; Telemetry Hubs</span>
          <span class="cy-service-row__body">Embedded sensor pipelines over MQTT and AWS IoT Core for real-time industrial and agricultural monitoring.</span>
          <span class="cy-service-row__arrow">→</span>
        </a>
        <a href="internship-training.html" class="cy-service-row cy-reveal">
          <span class="cy-service-row__num">06</span>
          <span class="cy-service-row__title">Engineering Academy</span>
          <span class="cy-service-row__body">Production internships and cohort training across Full Stack, Python Data Science, Cloud DevOps, and AI.</span>
          <span class="cy-service-row__arrow">→</span>
        </a>
      </div>

      <div class="cy-marquee" style="margin-top: 56px;">
        <div class="cy-marquee__track">
          <span class="cy-marquee__item">Enterprise Web Platforms <span class="cy-marquee__dot"></span></span>
          <span class="cy-marquee__item">Cloud-Native SaaS <span class="cy-marquee__dot"></span></span>
          <span class="cy-marquee__item">AI &amp; ML Inference <span class="cy-marquee__dot"></span></span>
          <span class="cy-marquee__item">Zero-Trust Security <span class="cy-marquee__dot"></span></span>
          <span class="cy-marquee__item">IoT Telemetry <span class="cy-marquee__dot"></span></span>
          <span class="cy-marquee__item">Engineering Cohorts <span class="cy-marquee__dot"></span></span>
          <span class="cy-marquee__item">Enterprise Web Platforms <span class="cy-marquee__dot"></span></span>
          <span class="cy-marquee__item">Cloud-Native SaaS <span class="cy-marquee__dot"></span></span>
          <span class="cy-marquee__item">AI &amp; ML Inference <span class="cy-marquee__dot"></span></span>
          <span class="cy-marquee__item">Zero-Trust Security <span class="cy-marquee__dot"></span></span>
          <span class="cy-marquee__item">IoT Telemetry <span class="cy-marquee__dot"></span></span>
          <span class="cy-marquee__item">Engineering Cohorts <span class="cy-marquee__dot"></span></span>
        </div>
      </div>
    </section>

    <!-- 04 ENGAGEMENT & ACADEMY TIERS -->
    <section class="cy-wrap cy-section" id="plans">
{render_section_head("04", "Engagement Models", "3 tracks")}
      <p class="t-body" style="max-width: 620px; margin-bottom: 40px;">
        Choose the engineering or training track built for your stage — transparent scope, direct leadership execution, and full source ownership.
      </p>

      <div class="cy-plans-grid">
        <div class="cy-plan">
          <div class="cy-plan__head">
            <span class="cy-plan__n">01</span>
            <span class="cy-plan__name">Launch Web</span>
          </div>
          <div class="cy-plan__price">
            <span class="cy-plan__amount">Web &amp; MVP</span>
            <span class="cy-plan__per">/ fixed scope</span>
          </div>
          <p class="cy-plan__blurb">For businesses and founders launching fast, high-conversion websites and digital storefronts.</p>
          <ul class="cy-plan__features">
            <li><span class="cy-plan__mark">+</span><span>Custom React / Next.js UI</span></li>
            <li><span class="cy-plan__mark">+</span><span>90+ PageSpeed &amp; SEO Schema</span></li>
            <li><span class="cy-plan__mark">+</span><span>Automated Order / Lead Dispatch</span></li>
          </ul>
          <div class="cy-plan__meta">
            <span>Full source IP</span>
            <span>SSL + Edge CDN</span>
          </div>
          <a href="contact.html" class="cy-btn cy-btn--ghost" style="width: 100%;">Request Scope →</a>
        </div>

        <div class="cy-plan">
          <div class="cy-plan__head">
            <span class="cy-plan__n">02</span>
            <span class="cy-plan__name">Academy Cohort</span>
          </div>
          <div class="cy-plan__price">
            <span class="cy-plan__amount">1–3 Mo</span>
            <span class="cy-plan__per">/ mentorship</span>
          </div>
          <p class="cy-plan__blurb">For aspiring engineers and partner colleges seeking live production software experience.</p>
          <ul class="cy-plan__features">
            <li><span class="cy-plan__mark">+</span><span>Full Stack, Python AI &amp; AWS Cloud</span></li>
            <li><span class="cy-plan__mark">+</span><span>Git, Docker &amp; CI/CD Workflows</span></li>
            <li><span class="cy-plan__mark">+</span><span>1-on-1 Senior Code Reviews</span></li>
            <li><span class="cy-plan__mark">+</span><span>Verified Certificate &amp; LOR</span></li>
          </ul>
          <div class="cy-plan__meta">
            <span>100+ mentored</span>
            <span>15+ colleges</span>
          </div>
          <a href="internship-training.html" class="cy-btn cy-btn--ghost" style="width: 100%;">Explore Academy →</a>
        </div>

        <div class="cy-plan">
          <div class="cy-plan__head">
            <span class="cy-plan__n">03</span>
            <span class="cy-plan__name">Enterprise Studio</span>
            <span class="cy-plan__badge">Full service</span>
          </div>
          <div class="cy-plan__price">
            <span class="cy-plan__amount">SaaS &amp; AI</span>
            <span class="cy-plan__per">/ end-to-end</span>
          </div>
          <p class="cy-plan__blurb">For organizations commissioning scalable multi-tenant cloud platforms, AI inference, and custom systems.</p>
          <ul class="cy-plan__features">
            <li><span class="cy-plan__mark">+</span><span>Distributed Cloud &amp; Microservices</span></li>
            <li><span class="cy-plan__mark">+</span><span>AI / ML Pipelines &amp; FastAPI</span></li>
            <li><span class="cy-plan__mark">+</span><span>Zero-Trust Security &amp; Audit Logs</span></li>
            <li><span class="cy-plan__mark">+</span><span>Direct Director Architecture</span></li>
          </ul>
          <div class="cy-plan__meta">
            <span>99.9% uptime SLA</span>
            <span>Priority delivery</span>
          </div>
          <a href="contact.html" class="cy-btn cy-btn--ghost" style="width: 100%;">Start Enterprise Brief →</a>
        </div>
      </div>
    </section>

    <!-- 05 TERMS & FAQ -->
    <section class="cy-wrap cy-section" id="faq">
{render_section_head("05", "Terms &amp; Questions", "FAQ")}
      <div class="cy-faq-grid">
        <div class="cy-terms-box">
          <span class="t-label">Engagement standards</span>
          <div class="cy-term-item">
            <span class="t-label">Ownership</span>
            <p class="t-body-sm">Clients retain 100% intellectual property, source repositories, and technical documentation upon completion.</p>
          </div>
          <div class="cy-term-item">
            <span class="t-label">Leadership</span>
            <p class="t-body-sm">Direct architecture and delivery oversight by Joshua J (CEO) and Madhav Adithya S (CAO).</p>
          </div>
          <div class="cy-term-item">
            <span class="t-label">Channels</span>
            <p class="t-body-sm">support@jmvertextechnologies.com · +91 93456 99376 · +91 90927 37477 · Tamil Nadu, India.</p>
          </div>
        </div>

        <div class="cy-faq-list">
          <div class="cy-faq-item is-open">
            <button type="button" class="cy-faq-q" aria-expanded="true">
              <span class="cy-faq-q__n">01</span>
              <span class="cy-faq-q__text">Who leads each software engagement?</span>
              <span class="cy-faq-icon"><span></span><span></span></span>
            </button>
            <div class="cy-faq-a"><div class="cy-faq-a__inner">
              <p>You work directly with our founding engineering desk and senior developers — no middlemen, no account-manager telephone game. Every milestone is reviewed directly against your production requirements.</p>
            </div></div>
          </div>

          <div class="cy-faq-item">
            <button type="button" class="cy-faq-q" aria-expanded="false">
              <span class="cy-faq-q__n">02</span>
              <span class="cy-faq-q__text">Do we own the full source code and IP?</span>
              <span class="cy-faq-icon"><span></span><span></span></span>
            </button>
            <div class="cy-faq-a"><div class="cy-faq-a__inner">
              <p>Yes. Upon agreed milestone completion, clients receive full repository ownership, deployment configurations, database schemas, and documentation with zero vendor lock-in.</p>
            </div></div>
          </div>

          <div class="cy-faq-item">
            <button type="button" class="cy-faq-q" aria-expanded="false">
              <span class="cy-faq-q__n">03</span>
              <span class="cy-faq-q__text">What tech stacks do you build with?</span>
              <span class="cy-faq-icon"><span></span><span></span></span>
            </button>
            <div class="cy-faq-a"><div class="cy-faq-a__inner">
              <p>We standardize on React, Next.js, Vite, Node.js, Python, FastAPI, TensorFlow/PyTorch, PostgreSQL, MongoDB, Docker, and AWS cloud infrastructure.</p>
            </div></div>
          </div>

          <div class="cy-faq-item">
            <button type="button" class="cy-faq-q" aria-expanded="false">
              <span class="cy-faq-q__n">04</span>
              <span class="cy-faq-q__text">How do student internships and college cohorts work?</span>
              <span class="cy-faq-icon"><span></span><span></span></span>
            </button>
            <div class="cy-faq-a"><div class="cy-faq-a__inner">
              <p>Cohorts run 1 to 3 months (remote or hybrid in Tamil Nadu) with hands-on production modules, Git/CI workflows, direct engineering reviews, and verified certificates. Visit our Academy or Hiring page to apply.</p>
            </div></div>
          </div>

          <div class="cy-faq-item">
            <button type="button" class="cy-faq-q" aria-expanded="false">
              <span class="cy-faq-q__n">05</span>
              <span class="cy-faq-q__text">How can I apply for full-time roles or internships?</span>
              <span class="cy-faq-icon"><span></span><span></span></span>
            </button>
            <div class="cy-faq-a"><div class="cy-faq-a__inner">
              <p>Visit our <a href="hiring.html" class="cy-link-inline">Careers &amp; Hiring</a> page to view open engineering vacancies and 1–3 month internship tracks, or send your resume and GitHub/portfolio links directly to <a href="mailto:hirings@jmvertextechnologies.com" class="cy-link-inline">hirings@jmvertextechnologies.com</a>.</p>
            </div></div>
          </div>
        </div>
      </div>
    </section>

    <!-- 06 CONTACT -->
    <section class="cy-wrap cy-section" id="contact">
{render_section_head("06", "Contact", "Start")}
      <div style="display: flex; flex-direction: column; gap: 36px; align-items: flex-start;">
        <h2 class="t-display">Ready when your next release is.</h2>
        <div class="cy-actions">
          <a href="contact.html" class="cy-btn">Send a brief →</a>
          <a href="mailto:support@jmvertextechnologies.com" class="cy-btn cy-btn--ghost">support@jmvertextechnologies.com</a>
        </div>
        <div class="cy-contact-meta">
          <div class="cy-contact-meta__item">
            <span class="t-label">Email</span>
            <div class="cy-phone-list">
              <a href="mailto:support@jmvertextechnologies.com" class="t-body" style="color: var(--stone);">support@jmvertextechnologies.com</a>
              <a href="mailto:info@jmvertextechnologies.com" class="t-body" style="color: var(--stone);">info@jmvertextechnologies.com</a>
              <a href="mailto:hirings@jmvertextechnologies.com" class="t-body" style="color: var(--stone);">hirings@jmvertextechnologies.com</a>
            </div>
          </div>
          <div class="cy-contact-meta__item">
            <span class="t-label">Phone &amp; WhatsApp</span>
            <div class="cy-phone-list">
              <a href="tel:+919345699376" class="t-body" style="color: var(--stone);">+91 93456 99376</a>
              <a href="tel:+919092737477" class="t-body" style="color: var(--stone);">+91 90927 37477</a>
            </div>
          </div>
          <div class="cy-contact-meta__item">
            <span class="t-label">Headquarters</span>
            <span class="t-body" style="color: var(--stone);">Tamil Nadu, India · Worldwide Delivery</span>
          </div>
        </div>
      </div>
    </section>
  </main>
"""

    with open("index.html", "w", encoding="utf-8") as f:
        f.write(head + header + body + render_footer())
    print("Generated: index.html")


if __name__ == "__main__":
    build_index()
