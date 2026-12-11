import os
import sys

root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
if root_dir not in sys.path:
    sys.path.insert(0, root_dir)
os.chdir(root_dir)

from base_templates import render_head, render_header, render_footer, render_section_head


def build_about():
    about_schema = {
        "@type": "AboutPage",
        "@id": "https://jmvertextechnologies.com/about.html#aboutpage",
        "url": "https://jmvertextechnologies.com/about.html",
        "name": "About JM Vertex Technologies PVT LTD",
        "description": "Corporate mission, vision, engineering culture, and commitment to building world-class enterprise software and digital products.",
        "mainEntity": {"@id": "https://jmvertextechnologies.com/#organization"}
    }
    head = render_head(
        "About Us — Mission, Vision & Engineering Philosophy | JM Vertex Technologies PVT LTD",
        "Learn about JM Vertex Technologies PVT LTD — our corporate mission, vision, engineering culture, and commitment to building world-class enterprise software and digital products.",
        "about.html",
        page_keywords="about JM Vertex Technologies PVT LTD, enterprise product engineering company, software company mission, engineering culture, Coimbatore tech company",
        extra_schema=about_schema
    )
    header = render_header("about")

    body = f"""  <main id="top">
    <section class="cy-wrap cy-page-hero">
{render_section_head("01", "Company Profile", "About Us")}
      <div class="cy-hero__top">
        <div class="cy-hero__copy">
          <h1 class="t-display">Who we are &amp; what drives our engineering.</h1>
          <p class="t-body cy-hero__body">
            JM Vertex Technologies PVT LTD is a Tamil Nadu–based software and product engineering company building reliable SaaS platforms, custom enterprise applications, and intelligent automation for global teams.
          </p>
          <div class="cy-actions">
            <a href="#mission" class="cy-btn">Mission &amp; Vision →</a>
            <a href="founders.html" class="cy-link-inline">Meet the Founders</a>
          </div>
        </div>
        <div class="cy-photo-frame" style="aspect-ratio: 4/4.4; width: 100%;">
          <img src="assets/images/site/studio-about.webp" alt="JM Vertex Technologies PVT LTD Company Profile">
        </div>
      </div>
    </section>

    <section class="cy-wrap cy-section">
{render_section_head("02", "Identity &amp; Practice", "Ethos")}
      <div class="cy-manifesto-grid" style="padding-top: 0;">
        <div class="cy-note">
          <h2 class="t-title-md">Built on Technical Competence &amp; Practical Purpose.</h2>
          <p class="t-body">
            JM Vertex Technologies PVT LTD operates as a focused product engineering organization committed to clean, maintainable software architecture.
          </p>
          <p class="t-body">
            From early product launches to multi-tenant cloud systems, our team combines architectural discipline with direct implementation experience to simplify operations and improve reliability. Headquartered in Tamil Nadu, India, we collaborate with commercial clients globally while mentoring regional engineers through practical production cohorts.
          </p>
        </div>

        <div class="cy-steps">
          <div class="cy-step cy-reveal">
            <span class="cy-step__n">01</span>
            <span class="cy-step__title">Direct Leadership Engagement</span>
            <span class="cy-step__body">Clients consult and build directly alongside senior technical leaders with clear ownership and zero intermediary layers.</span>
          </div>
          <div class="cy-step cy-reveal">
            <span class="cy-step__n">02</span>
            <span class="cy-step__title">Full IP &amp; Code Sovereignty</span>
            <span class="cy-step__body">Clients retain complete intellectual property, full source repositories, and structured technical documentation upon deployment.</span>
          </div>
          <div class="cy-step cy-reveal">
            <span class="cy-step__n">03</span>
            <span class="cy-step__title">End-to-End Modern Stacks</span>
            <span class="cy-step__body">Production React, Next.js, Python, Node.js, and containerized cloud architectures built for consistent operational uptime.</span>
          </div>
        </div>
      </div>
    </section>

    <section class="cy-wrap cy-section" id="mission">
{render_section_head("03", "Direction", "Mission &amp; Vision")}
      <div class="cy-plans-grid cy-plans-grid--2">
        <div class="cy-plan">
          <div class="cy-plan__head">
            <span class="cy-plan__n">01</span>
            <span class="cy-plan__name">To Engineer Reliable Progress</span>
          </div>
          <p class="cy-plan__blurb">
            Transform complex operational challenges into clean, dependable software systems that empower businesses, teams, and communities to scale with clarity.
          </p>
          <div class="cy-plan__meta"><span>Mission</span><span>Practical Reliability</span></div>
        </div>
        <div class="cy-plan">
          <div class="cy-plan__head">
            <span class="cy-plan__n">02</span>
            <span class="cy-plan__name">To Shape What Comes Next</span>
            <span class="cy-plan__badge">Vision</span>
          </div>
          <p class="cy-plan__blurb">
            Establish JM Vertex Technologies PVT LTD as a trusted global engineering partner known for architectural integrity, enduring digital products, and technical talent development.
          </p>
          <div class="cy-plan__meta"><span>Building Innovation</span><span>Creating Impact</span></div>
        </div>
      </div>
    </section>

    <section class="cy-wrap cy-section">
{render_section_head("04", "The Core Values We Stand By", "Values")}
      <div class="cy-grid-4">
        <div class="cy-cell">
          <span class="t-label">01</span>
          <h3 class="t-card-title">Architectural Clarity</h3>
          <p class="t-body-sm">Clean modular systems built for maintainability long after launch day.</p>
        </div>
        <div class="cy-cell">
          <span class="t-label">02</span>
          <h3 class="t-card-title">Security by Default</h3>
          <p class="t-body-sm">Strict encryption, zero-trust practices, and disciplined auditability.</p>
        </div>
        <div class="cy-cell">
          <span class="t-label">03</span>
          <h3 class="t-card-title">Direct Accountability</h3>
          <p class="t-body-sm">Founding engineers directly own quality, timelines, and production readiness.</p>
        </div>
        <div class="cy-cell">
          <span class="t-label">04</span>
          <h3 class="t-card-title">Talent Empowerment</h3>
          <p class="t-body-sm">Bridging academia and industry through hands-on engineering cohorts.</p>
        </div>
      </div>
    </section>
  </main>
"""
    with open("about.html", "w", encoding="utf-8") as f:
        f.write(head + header + body + render_footer())
    print("Generated: about.html")


if __name__ == "__main__":
    build_about()
