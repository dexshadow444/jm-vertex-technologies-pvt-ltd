import os
import sys

root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
if root_dir not in sys.path:
    sys.path.insert(0, root_dir)
os.chdir(root_dir)

from base_templates import render_head, render_header, render_footer, render_section_head


def write_page(filename, content):
    with open(filename, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"Generated: {filename}")


def build_portfolio():
    portfolio_schema = {
        "@type": "CollectionPage",
        "@id": "https://jmvertextechnologies.com/portfolio.html#portfolio",
        "url": "https://jmvertextechnologies.com/portfolio.html",
        "name": "Enterprise Software Engineering Portfolio & Case Studies",
        "description": "Custom web applications, AI models, mobile apps, and secure systems engineered by JM Vertex Technologies PVT LTD.",
        "creator": {"@id": "https://jmvertextechnologies.com/#organization"}
    }
    head = render_head(
        "Portfolio & Production Showcases | JM Vertex Technologies PVT LTD",
        "Explore custom web applications, AI models, mobile apps, and secure systems engineered by JM Vertex Technologies PVT LTD for businesses and engineering researchers.",
        "portfolio.html",
        page_keywords="software portfolio, case studies, web development showcase, live React apps, custom software projects",
        extra_schema=portfolio_schema
    )
    header = render_header("portfolio")

    projects = [
        ("P—01", "platforms", "Web Development", "LIVE IN PRODUCTION", "assets/images/site/work-01-pizzacrave.webp",
         "Pizza Crave — Restaurant Commerce Platform", "https://pizzacrave.in", True,
         ["React 19", "Vite", "Tailwind CSS", "Order Engine"],
         "Custom, high-speed digital storefront with instantaneous order dispatch, interactive cart customization, and sub-second load times.",
         "+40% DIRECT SALES · 98 PAGESPEED"),
        ("P—02", "ai", "AI / ML", "ENTERPRISE AI PLATFORM", "assets/images/site/work-02-secureshield.webp",
         "SecureShield AI — Diagnostic & Threat Telemetry", "contact.html", False,
         ["Python", "TensorFlow", "FastAPI", "React", "Docker"],
         "Deep learning convolutional neural network architecture diagnosing patient symptoms and enterprise cybersecurity anomalies in real time.",
         "96.4% ACCURACY · REAL-TIME INFERENCE"),
        ("P—03", "platforms", "Full Stack", "ENTERPRISE COMMERCE", "assets/images/site/work-03-ecommerce.webp",
         "NextGen Commerce — Digital Storefront Hub", "contact.html", False,
         ["React 19", "Node.js", "MongoDB", "Stripe", "Redux"],
         "End-to-end commerce suite with custom checkout funnel, multi-currency processing, dynamic variant filtering, and warehouse sync.",
         "STRIPE CHECKOUT · 10K+ SKU INVENTORY SYNC"),
        ("P—04", "ai", "IoT & Embedded", "IOT CLOUD PLATFORM", "assets/images/site/work-04-agrisense.webp",
         "AgriSense IoT — Environmental Telemetry", "contact.html", False,
         ["IoT Sensors", "MQTT", "Python", "AWS Cloud", "Node.js"],
         "Precision crop telemetry measuring soil NPK levels, moisture, and ambient weather with automated solar irrigation and AWS pipelines.",
         "40% WATER CONSERVATION · REAL-TIME MQTT"),
        ("P—05", "platforms", "Frontend", "HIGH-FREQUENCY UI", "assets/images/site/work-05-fintrack.webp",
         "FinTrack Pro — Financial Analytics Dashboard", "contact.html", False,
         ["React", "Redux Toolkit", "Chart.js", "Tailwind CSS"],
         "High-frequency analytics dashboard for tracking personal finance, visualizing asset allocations, and cash flow heatmaps.",
         "60 FPS RENDERING · < 0.8S DATA RENDER"),
        ("P—06", "platforms", "Cloud & SaaS", "ENTERPRISE SAAS", "assets/images/site/work-06-talentops.webp",
         "TalentOps Enterprise — Assessment & Hiring SaaS", "contact.html", False,
         ["MERN Stack", "Docker", "AWS EC2", "PostgreSQL"],
         "Enterprise talent evaluation portal featuring in-browser code execution sandbox, automated candidate ranking, and credential verification.",
         "10K+ EVALUATIONS · AUTOMATED SANDBOX"),
        ("P—07", "ai", "Cybersecurity", "ZERO-KNOWLEDGE VAULT", "assets/images/site/work-07-vaultsync.webp",
         "VaultSync — Encrypted File Sharing System", "contact.html", False,
         ["Node.js", "AES-256 Crypto", "React", "PostgreSQL"],
         "End-to-end encrypted file sharing and digital asset repository engineered for enterprise compliance and automated audit logging.",
         "AES-256 ZERO-LEAK · AUDIT LOGGING"),
        ("P—08", "ai", "Data Science", "PREDICTIVE ANALYTICS", "assets/images/site/work-08-churniq.webp",
         "ChurnIQ — Customer Predictive Engine", "contact.html", False,
         ["Python", "Pandas", "Scikit-Learn", "Flask"],
         "Enterprise analytics model analyzing user interactions, subscription patterns, and support tickets to forecast customer retention risks.",
         "89% RETENTION PREDICTION ACCURACY"),
    ]

    cards_html = "\n        ".join(
        f"""<article class="cy-work-tile" data-cat="{cat}">
          <div class="cy-work-tile__media">
            <img src="{img}" alt="{html.escape(title)}" loading="lazy">
            <span class="cy-work-tile__badge">{badge}</span>
          </div>
          <div class="cy-work-tile__meta">
            <div class="cy-work-tile__top">
              <span class="cy-work-tile__code">{code}</span>
              <span class="cy-work-tile__cat">{subcat}</span>
            </div>
            <h2 class="cy-work-tile__title">{html.escape(title)}</h2>
            <p class="cy-work-tile__desc">{html.escape(desc)}</p>
            <div class="t-label" style="color: var(--dim);">{' · '.join(tech)}</div>
            <div class="cy-work-tile__foot">
              <span>{metric}</span>
              <a href="{link}"{' target="_blank" rel="noopener noreferrer"' if ext else ''} class="cy-link-inline">{'Visit Live' if ext else 'Inquire'} →</a>
            </div>
          </div>
        </article>"""
        for code, cat, subcat, badge, img, title, link, ext, tech, desc, metric in projects
    )

    body = f"""  <main id="top">
    <section class="cy-wrap cy-page-hero">
{render_section_head("01", "Selected Work", "08 systems")}
      <div style="display: flex; flex-direction: column; gap: 22px; max-width: 900px;">
        <h1 class="t-display">Production Portfolio &amp; Case Studies.</h1>
        <p class="t-body" style="max-width: 680px;">
          Commercial web platforms, enterprise cloud architectures, AI telemetry, and secure systems engineered by JM Vertex Technologies PVT LTD.
        </p>
      </div>

      <div class="cy-grid-4" style="margin-top: 48px;">
        <div class="cy-cell"><span class="cy-stat-val">99.9%</span><span class="t-label">Platform Reliability</span></div>
        <div class="cy-cell"><span class="cy-stat-val">35+</span><span class="t-label">Production Deployments</span></div>
        <div class="cy-cell"><span class="cy-stat-val">30+</span><span class="t-label">Digital Platforms</span></div>
        <div class="cy-cell"><span class="cy-stat-val">10k+</span><span class="t-label">Active Users Powered</span></div>
      </div>
    </section>

    <section class="cy-wrap cy-section">
      <div class="cy-tabs" data-cy-tabs="#portfolio-grid">
        <button type="button" class="cy-tab is-active" data-filter="all"><span>All Systems</span><span class="cy-tab__count">08</span></button>
        <button type="button" class="cy-tab" data-filter="platforms"><span>Platforms &amp; SaaS</span><span class="cy-tab__count">04</span></button>
        <button type="button" class="cy-tab" data-filter="ai"><span>AI, IoT &amp; Security</span><span class="cy-tab__count">04</span></button>
      </div>

      <div class="cy-work-grid" id="portfolio-grid">
        {cards_html}
      </div>
    </section>

    <section class="cy-wrap cy-section--compact">
      <div style="border: 1px solid var(--line-strong); border-radius: 12px; padding: clamp(22px, 4vw, 56px); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px; background: var(--surface);">
        <div>
          <span class="t-label" style="display: block; margin-bottom: 8px;">Custom Engineering</span>
          <h2 class="t-title-md">Have a custom product in mind?</h2>
        </div>
        <a href="contact.html" class="cy-btn">Start a Conversation →</a>
      </div>
    </section>
  </main>
"""
    write_page("portfolio.html", head + header + body + render_footer())


if __name__ == "__main__":
    build_portfolio()
