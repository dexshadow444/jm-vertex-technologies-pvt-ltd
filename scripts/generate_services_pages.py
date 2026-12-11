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


def build_webdev():
    service_schema = {
        "@type": "Service",
        "@id": "https://jmvertextechnologies.com/website-development.html#service",
        "name": "Software Engineering, Web, SaaS, Cloud & AI Solutions",
        "serviceType": "Full-Spectrum Software Engineering & Digital Product Services",
        "provider": {"@id": "https://jmvertextechnologies.com/#organization"},
        "description": "End-to-end technology services including custom websites, cloud-native SaaS platforms, e-commerce systems, AI/ML automation, DevOps infrastructure, zero-trust cybersecurity, APIs, IoT telemetry, and UI/UX design.",
        "areaServed": "Global"
    }
    head = render_head(
        "Solutions & Services — Web, SaaS, AI, Cloud & Cybersecurity | JM Vertex Technologies PVT LTD",
        "Explore all services provided by JM Vertex Technologies PVT LTD: custom websites, SaaS platforms, e-commerce, AI & ML automation, cloud DevOps, cybersecurity, APIs, IoT telemetry, and UI/UX systems.",
        "website-development.html",
        page_keywords="software development services, custom web apps, SaaS engineering, AI automation, cloud DevOps, cybersecurity services, e-commerce development, API integration, IoT telemetry",
        extra_schema=service_schema
    )
    header = render_header("webdev")

    body = f"""  <main id="top">
    <section class="cy-wrap cy-page-hero">
{render_section_head("01", "Solutions &amp; Services", "What We Provide")}
      <div class="cy-hero__top">
        <div class="cy-hero__copy">
          <h1 class="t-display">End-to-end engineering services built for scale.</h1>
          <p class="t-body cy-hero__body">
            Everything JM Vertex Technologies PVT LTD designs, engineers, and operates—from custom websites and multi-tenant SaaS platforms to AI automation, cloud DevOps, and zero-trust security systems.
          </p>
          <div class="cy-actions">
            <a href="contact.html" class="cy-btn">Request Technical Proposal →</a>
            <a href="studio.html" class="cy-link-inline">View Studio Showcase</a>
          </div>
        </div>
        <div class="cy-photo-frame" style="aspect-ratio: 4/4.2; width: 100%;">
          <img src="assets/images/site/hero-03-fullstack.webp" alt="Enterprise Full-Stack Web & Cloud Engineering">
        </div>
      </div>
    </section>

    <section class="cy-wrap cy-section" id="services-catalog">
{render_section_head("02", "Services We Provide", "09 capabilities")}
      <div class="cy-grid-3">
        <article class="cy-cell">
          <span class="t-label">01 · Web Platforms</span>
          <h2 class="t-card-title">Custom Websites &amp; Web Apps</h2>
          <p class="t-body-sm">High-speed corporate websites, landing pages, and single-page web applications engineered with React, Next.js, TypeScript, and Vite.</p>
          <ul class="cy-plan__features" style="margin-top: auto; padding-top: 8px;">
            <li><span class="cy-plan__mark">+</span><span>90+ Core Web Vitals &amp; technical SEO</span></li>
            <li><span class="cy-plan__mark">+</span><span>Mobile-first responsive interfaces</span></li>
            <li><span class="cy-plan__mark">+</span><span>Schema.org metadata &amp; edge caching</span></li>
          </ul>
        </article>

        <article class="cy-cell">
          <span class="t-label">02 · SaaS Engineering</span>
          <h2 class="t-card-title">Cloud-Native SaaS Platforms</h2>
          <p class="t-body-sm">Multi-tenant software products with role-based access control, custom admin portals, and scalable PostgreSQL or MongoDB backends.</p>
          <ul class="cy-plan__features" style="margin-top: auto; padding-top: 8px;">
            <li><span class="cy-plan__mark">+</span><span>Multi-tenant auth &amp; RBAC permissions</span></li>
            <li><span class="cy-plan__mark">+</span><span>Stripe &amp; Razorpay subscription billing</span></li>
            <li><span class="cy-plan__mark">+</span><span>Analytics consoles &amp; tenant isolation</span></li>
          </ul>
        </article>

        <article class="cy-cell">
          <span class="t-label">03 · Digital Commerce</span>
          <h2 class="t-card-title">E-Commerce &amp; Direct Ordering</h2>
          <p class="t-body-sm">Commission-free digital storefronts and restaurant/retail ordering systems with real-time kitchen or operations dispatch.</p>
          <ul class="cy-plan__features" style="margin-top: auto; padding-top: 8px;">
            <li><span class="cy-plan__mark">+</span><span>Custom cart, checkout &amp; SKU inventory sync</span></li>
            <li><span class="cy-plan__mark">+</span><span>Multi-currency &amp; payment webhooks</span></li>
            <li><span class="cy-plan__mark">+</span><span>Instant order routing &amp; status alerts</span></li>
          </ul>
        </article>

        <article class="cy-cell">
          <span class="t-label">04 · Artificial Intelligence</span>
          <h2 class="t-card-title">AI, ML &amp; Workflow Automation</h2>
          <p class="t-body-sm">Applied computer vision, NLP pipelines, predictive churn/analytics models, and automated business workflows built with Python and FastAPI.</p>
          <ul class="cy-plan__features" style="margin-top: auto; padding-top: 8px;">
            <li><span class="cy-plan__mark">+</span><span>PyTorch &amp; TensorFlow inference APIs</span></li>
            <li><span class="cy-plan__mark">+</span><span>Predictive scoring &amp; anomaly detection</span></li>
            <li><span class="cy-plan__mark">+</span><span>LLM &amp; operational process automation</span></li>
          </ul>
        </article>

        <article class="cy-cell">
          <span class="t-label">05 · Cloud &amp; DevOps</span>
          <h2 class="t-card-title">Cloud Infrastructure &amp; SRE</h2>
          <p class="t-body-sm">Production AWS and Linux hosting architecture, Docker containerization, Nginx reverse proxies, and automated CI/CD pipelines.</p>
          <ul class="cy-plan__features" style="margin-top: auto; padding-top: 8px;">
            <li><span class="cy-plan__mark">+</span><span>Zero-downtime CI/CD deployment workflows</span></li>
            <li><span class="cy-plan__mark">+</span><span>Dockerized microservices &amp; auto-scaling</span></li>
            <li><span class="cy-plan__mark">+</span><span>DNS, CDN routing &amp; uptime telemetry</span></li>
          </ul>
        </article>

        <article class="cy-cell">
          <span class="t-label">06 · Cybersecurity</span>
          <h2 class="t-card-title">Zero-Trust Security &amp; Hardening</h2>
          <p class="t-body-sm">Security-by-default engineering featuring AES-256 encrypted storage, strict Content Security Policies, and immutable audit trails.</p>
          <ul class="cy-plan__features" style="margin-top: auto; padding-top: 8px;">
            <li><span class="cy-plan__mark">+</span><span>AES-256 encrypted file &amp; data vaults</span></li>
            <li><span class="cy-plan__mark">+</span><span>SSL/TLS, CSP &amp; XSS vulnerability hardening</span></li>
            <li><span class="cy-plan__mark">+</span><span>Compliance-ready access &amp; audit logs</span></li>
          </ul>
        </article>

        <article class="cy-cell">
          <span class="t-label">07 · Backend &amp; Data</span>
          <h2 class="t-card-title">API Engineering &amp; Integrations</h2>
          <p class="t-body-sm">Resilient REST and GraphQL backends connecting payment gateways, CRM/ERP tools, WhatsApp/email triggers, and third-party services.</p>
          <ul class="cy-plan__features" style="margin-top: auto; padding-top: 8px;">
            <li><span class="cy-plan__mark">+</span><span>Node.js, Express &amp; FastAPI services</span></li>
            <li><span class="cy-plan__mark">+</span><span>Webhook orchestration &amp; rate limiting</span></li>
            <li><span class="cy-plan__mark">+</span><span>Database schema design &amp; migration</span></li>
          </ul>
        </article>

        <article class="cy-cell">
          <span class="t-label">08 · Connected Systems</span>
          <h2 class="t-card-title">IoT &amp; Real-Time Telemetry</h2>
          <p class="t-body-sm">Embedded hardware-to-cloud ingestion pipelines using MQTT and AWS IoT Core for real-time industrial, environmental, and field monitoring.</p>
          <ul class="cy-plan__features" style="margin-top: auto; padding-top: 8px;">
            <li><span class="cy-plan__mark">+</span><span>MQTT broker &amp; sensor stream processing</span></li>
            <li><span class="cy-plan__mark">+</span><span>Live telemetry dashboards &amp; threshold alerts</span></li>
            <li><span class="cy-plan__mark">+</span><span>Automated remote device actuation</span></li>
          </ul>
        </article>

        <article class="cy-cell">
          <span class="t-label">09 · Design &amp; Support</span>
          <h2 class="t-card-title">UI/UX Systems &amp; Retainers</h2>
          <p class="t-body-sm">Interactive product prototypes, scalable component design systems, architecture reviews, and SLA-backed post-launch support.</p>
          <ul class="cy-plan__features" style="margin-top: auto; padding-top: 8px;">
            <li><span class="cy-plan__mark">+</span><span>Wireframes &amp; accessible design systems</span></li>
            <li><span class="cy-plan__mark">+</span><span>Performance profiling &amp; code audits</span></li>
            <li><span class="cy-plan__mark">+</span><span>Monthly SLA maintenance &amp; feature velocity</span></li>
          </ul>
        </article>
      </div>
    </section>

    <section class="cy-wrap cy-section">
{render_section_head("03", "Delivery Lifecycle", "04 stages")}
      <div class="cy-steps">
        <div class="cy-step cy-reveal">
          <span class="cy-step__n">01</span>
          <span class="cy-step__title">Architecture &amp; Prototyping</span>
          <span class="cy-step__body">Requirements discovery, UI/UX wireframes, cloud topology, and database schemas validated before engineering begins.</span>
        </div>
        <div class="cy-step cy-reveal">
          <span class="cy-step__n">02</span>
          <span class="cy-step__title">Full-Stack Implementation</span>
          <span class="cy-step__body">Modular TypeScript, React, Next.js, Node.js, and Python codebases delivered through reviewed Git sprints.</span>
        </div>
        <div class="cy-step cy-reveal">
          <span class="cy-step__n">03</span>
          <span class="cy-step__title">QA, Security &amp; Profiling</span>
          <span class="cy-step__body">Cross-device verification, load benchmarking, vulnerability hardening, and structured technical SEO validation.</span>
        </div>
        <div class="cy-step cy-reveal">
          <span class="cy-step__n">04</span>
          <span class="cy-step__title">Deployment &amp; IP Handover</span>
          <span class="cy-step__body">Zero-downtime deployment to global edge CDNs or AWS infrastructure with SSL, runbooks, and 100% source code ownership.</span>
        </div>
      </div>

      <div style="margin-top: 48px;" class="cy-actions">
        <a href="contact.html" class="cy-btn">Schedule Architecture Review →</a>
        <a href="portfolio.html" class="cy-btn cy-btn--ghost">View Production Systems</a>
      </div>
    </section>
  </main>
"""
    write_page("website-development.html", head + header + body + render_footer())


def build_student_projects():
    content = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="robots" content="noindex, follow">
  <meta http-equiv="refresh" content="0; url=website-development.html">
  <title>Redirecting to Products &amp; Solutions | JM Vertex Technologies PVT LTD</title>
  <link rel="canonical" href="https://jmvertextechnologies.com/website-development.html">
  <script>window.location.replace("website-development.html");</script>
</head>
<body style="font-family:sans-serif;text-align:center;padding:4rem 1rem;background:#0a0a0a;color:#ecebe7;">
  <h2>Redirecting to Products &amp; Solutions...</h2>
  <p><a href="website-development.html" style="color:#ecebe7;">Click here if you are not redirected automatically.</a></p>
</body>
</html>"""
    write_page("student-projects.html", content)


def build_project_categories():
    content = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="robots" content="noindex, follow">
  <meta http-equiv="refresh" content="0; url=website-development.html">
  <title>Redirecting to Products &amp; Solutions | JM Vertex Technologies PVT LTD</title>
  <link rel="canonical" href="https://jmvertextechnologies.com/website-development.html">
  <script>window.location.replace("website-development.html");</script>
</head>
<body style="font-family:sans-serif;text-align:center;padding:4rem 1rem;background:#0a0a0a;color:#ecebe7;">
  <h2>Redirecting to Products &amp; Solutions...</h2>
  <p><a href="website-development.html" style="color:#ecebe7;">Click here if you are not redirected automatically.</a></p>
</body>
</html>"""
    write_page("project-categories.html", content)


if __name__ == "__main__":
    build_webdev()
    build_student_projects()
    build_project_categories()
