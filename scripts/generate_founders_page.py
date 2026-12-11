import os
import sys

root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
if root_dir not in sys.path:
    sys.path.insert(0, root_dir)
os.chdir(root_dir)

from base_templates import render_head, render_header, render_footer, render_section_head


def build_founders():
    founders_schema = {
        "@type": "ProfilePage",
        "@id": "https://jmvertextechnologies.com/founders.html#profilepage",
        "url": "https://jmvertextechnologies.com/founders.html",
        "name": "Leadership & Founders — JM Vertex Technologies PVT LTD",
        "mainEntity": {
            "@type": "ItemList",
            "itemListElement": [
                {
                    "@type": "Person",
                    "position": 1,
                    "name": "Joshua J",
                    "jobTitle": "Founder, Chief Executive Officer & Director",
                    "worksFor": {"@id": "https://jmvertextechnologies.com/#organization"},
                    "sameAs": "https://www.linkedin.com/company/jm-vertex-technologies/"
                },
                {
                    "@type": "Person",
                    "position": 2,
                    "name": "Madhav Adithya S",
                    "jobTitle": "Founder, Chief Administrative Officer & Director",
                    "worksFor": {"@id": "https://jmvertextechnologies.com/#organization"},
                    "sameAs": "https://www.linkedin.com/company/jm-vertex-technologies/"
                }
            ]
        }
    }
    head = render_head(
        "Meet Our Founders — Leadership Desk | JM Vertex Technologies PVT LTD",
        "Meet the leadership behind JM Vertex Technologies PVT LTD — Joshua J (Founder, Chief Executive Officer & Director) and Madhav Adithya S (Founder, Chief Administrative Officer & Director).",
        "founders.html",
        page_keywords="Joshua J, Madhav Adithya S, founders JM Vertex Technologies PVT LTD, CEO JM Vertex Technologies PVT LTD, tech company founders Coimbatore, executive leadership",
        extra_schema=founders_schema
    )
    header = render_header("founders")

    body = f"""  <main id="top">
    <section class="cy-wrap cy-page-hero">
{render_section_head("01", "Leadership Desk", "Founders")}
      <div style="display: flex; flex-direction: column; gap: 22px; max-width: 920px;">
        <h1 class="t-display">Leadership &amp; Founders of JM Vertex Technologies PVT LTD.</h1>
        <p class="t-statement" style="font-size: clamp(18px, 2vw, 26px); color: var(--muted);">
          Two Leaders · Distinct Responsibilities · Shared Execution.
        </p>
        <p class="t-body" style="max-width: 720px;">
          At JM Vertex Technologies PVT LTD, leadership combines product strategy and technical architecture with structured operations and delivery discipline. Both directors work hands-on across enterprise software engagements and engineering mentorship cohorts.
        </p>
      </div>
    </section>

    <section class="cy-wrap cy-section">
{render_section_head("02", "Executive Profiles", "Directors")}
      <div class="cy-grid-2">
        <article class="cy-cell">
          <div style="display: flex; align-items: center; gap: 18px; padding-bottom: 20px; border-bottom: 1px solid var(--line);">
            <div style="width: 64px; height: 64px; border: 1px solid var(--stone); display: flex; align-items: center; justify-content: center; font-family: var(--font-display); font-size: 20px; color: var(--stone); flex-shrink: 0;">
              JJ
            </div>
            <div style="min-width: 0;">
              <h2 class="t-card-title">JOSHUA J</h2>
              <span class="t-label">Founder · Chief Executive Officer (CEO) · Director</span>
            </div>
          </div>

          <span class="t-label" style="color: var(--stone);">Product Strategy &amp; Software Architecture</span>
          <p class="t-body-sm">
            Joshua leads company direction, client architecture, and multi-tenant product engineering at JM Vertex Technologies PVT LTD. His focus covers scalable software design, AI automation workflows, and long-term technical delivery for commercial partners.
          </p>

          <ul class="cy-plan__features">
            <li><span class="cy-plan__mark">+</span><span>Corporate Strategy &amp; Product Architecture</span></li>
            <li><span class="cy-plan__mark">+</span><span>Artificial Intelligence &amp; Applied Automation</span></li>
            <li><span class="cy-plan__mark">+</span><span>Enterprise SaaS Engineering</span></li>
            <li><span class="cy-plan__mark">+</span><span>Client Consulting &amp; Delivery Standards</span></li>
            <li><span class="cy-plan__mark">+</span><span>Technology R&amp;D &amp; Platform Evolution</span></li>
          </ul>

          <div style="margin-top: auto; padding: 18px; border: 1px solid var(--line); background: var(--surface);">
            <span class="t-label" style="display: block; margin-bottom: 6px;">Leadership Principle</span>
            <p class="t-body" style="color: var(--stone); font-style: italic;">“Think beyond what exists. Build what comes next.”</p>
          </div>
          <a href="mailto:founder@jmvertextechnologies.com" class="cy-btn cy-btn--ghost" style="width: 100%;">Connect with Leadership →</a>
        </article>

        <article class="cy-cell cy-cell--surface">
          <div style="display: flex; align-items: center; gap: 18px; padding-bottom: 20px; border-bottom: 1px solid var(--line);">
            <div style="width: 64px; height: 64px; border: 1px solid var(--stone); display: flex; align-items: center; justify-content: center; font-family: var(--font-display); font-size: 20px; color: var(--stone); flex-shrink: 0;">
              MA
            </div>
            <div style="min-width: 0;">
              <h2 class="t-card-title">MADHAV ADITHYA S</h2>
              <span class="t-label">Founder · Chief Administrative Officer (CAO) · Director</span>
            </div>
          </div>

          <span class="t-label" style="color: var(--stone);">Operations &amp; Organizational Execution</span>
          <p class="t-body-sm">
            Madhav oversees organizational structure, operational governance, and engineering workflows across client deliveries and training initiatives. His leadership prioritizes structured processes, team coordination, and dependable execution across technical projects.
          </p>

          <ul class="cy-plan__features">
            <li><span class="cy-plan__mark">+</span><span>Corporate Administration &amp; Governance</span></li>
            <li><span class="cy-plan__mark">+</span><span>Organizational Development</span></li>
            <li><span class="cy-plan__mark">+</span><span>Engineering Operations &amp; Team Leadership</span></li>
            <li><span class="cy-plan__mark">+</span><span>Delivery Management &amp; Quality Assurance</span></li>
            <li><span class="cy-plan__mark">+</span><span>Institutional Relationships &amp; Business Coordination</span></li>
          </ul>

          <div style="margin-top: auto; padding: 18px; border: 1px solid var(--line); background: var(--bg);">
            <span class="t-label" style="display: block; margin-bottom: 6px;">Leadership Principle</span>
            <p class="t-body" style="color: var(--stone); font-style: italic;">“Strong foundations create extraordinary possibilities.”</p>
          </div>
          <a href="mailto:founder.cao@jmvertextechnologies.com" class="cy-btn cy-btn--ghost" style="width: 100%;">Connect with Operations →</a>
        </article>
      </div>
    </section>

    <section class="cy-wrap cy-section">
{render_section_head("03", "A Message From The Founders", "Executive Letter")}
      <div style="border: 1px solid var(--line-strong); border-radius: 12px; padding: clamp(20px, 4vw, 56px); background: var(--surface);">
        <div class="cy-legal-wrap" style="max-width: 880px; gap: 20px;">
          <p class="t-body" style="color: var(--stone);">Every successful organization begins with a purpose, a bold idea, and the determination to bring it to life. At JM Vertex Technologies PVT LTD, our purpose is to transform possibilities into practical innovations and create technology that delivers lasting value.</p>
          <p class="t-body">We established JM Vertex Technologies PVT LTD with a shared commitment to exploring new opportunities, embracing emerging technologies, and developing solutions that address the evolving needs of businesses and society.</p>
          <p class="t-body">We believe that building a successful technology organization requires more than technical expertise. It demands visionary leadership, strategic thinking, operational excellence, creativity, and a continuous commitment to improvement.</p>
          <p class="t-body">Through our complementary leadership strengths, we aim to create an environment where innovation thrives, talent is empowered, and ambitious ideas become meaningful solutions.</p>
          <p class="t-body">Our ambition is not simply to adapt to technological change, but to actively contribute to shaping what comes next. We are committed to building an organization that creates opportunities, empowers people, delivers impactful solutions, and establishes a lasting contribution to the technology industry.</p>
        </div>

        <div style="margin: 36px 0; padding: 24px; border: 1px solid var(--line-strong); background: var(--bg);">
          <h3 class="t-card-title" style="margin-bottom: 8px;">ONE ORGANIZATION — TWO LEADERSHIP PERSPECTIVES — ONE SHARED AMBITION</h3>
          <p class="t-body-sm">Different responsibilities. Complementary strengths. A common purpose — building an organization where ideas become innovations and technology becomes a force for positive change.</p>
        </div>

        <div class="cy-grid-2" style="background: transparent; border: none; gap: 24px; padding-top: 24px; border-top: 1px solid var(--line);">
          <div>
            <div class="t-card-title">JOSHUA J</div>
            <div class="t-label" style="margin-top: 4px;">Founder · Chief Executive Officer (CEO) · Director</div>
          </div>
          <div>
            <div class="t-card-title">MADHAV ADITHYA S</div>
            <div class="t-label" style="margin-top: 4px;">Founder · Chief Administrative Officer (CAO) · Director</div>
          </div>
        </div>
      </div>
    </section>
  </main>
"""
    with open("founders.html", "w", encoding="utf-8") as f:
        f.write(head + header + body + render_footer())
    print("Generated: founders.html")


if __name__ == "__main__":
    build_founders()
