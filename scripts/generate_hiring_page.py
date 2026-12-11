import os
import sys

root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
if root_dir not in sys.path:
    sys.path.insert(0, root_dir)
os.chdir(root_dir)

from base_templates import render_head, render_header, render_footer, render_section_head


def build_hiring():
    hiring_schema = {
        "@type": "WebPage",
        "@id": "https://jmvertextechnologies.com/hiring.html#careers",
        "url": "https://jmvertextechnologies.com/hiring.html",
        "name": "Careers, Job Openings & Internships | JM Vertex Technologies PVT LTD",
        "description": "Tech careers, software engineering internships, campus partnerships, and developer opportunities at JM Vertex Technologies PVT LTD.",
        "provider": {"@id": "https://jmvertextechnologies.com/#organization"}
    }
    head = render_head(
        "Hiring, Open Vacancies & Internships | JM Vertex Technologies PVT LTD",
        "Explore open job vacancies, software engineering internships, hiring process details, and campus collaborations at JM Vertex Technologies PVT LTD.",
        "hiring.html",
        page_keywords="job vacancies Coimbatore, software engineer hiring Tamil Nadu, tech internships, full stack developer jobs, backend engineer openings, campus recruitment",
        extra_schema=hiring_schema
    )
    header = render_header("hiring")

    body = f"""  <main id="top">
    <section class="cy-wrap cy-page-hero">
{render_section_head("01", "Careers &amp; Open Vacancies", "Hiring Desk")}
      <div class="cy-hero__top">
        <div class="cy-hero__copy">
          <h1 class="t-display">Open vacancies &amp; engineering careers.</h1>
          <p class="t-body cy-hero__body">
            The official hiring portal of JM Vertex Technologies PVT LTD. Browse current job vacancies, engineering internship tracks, our selection process, and submit your application directly.
          </p>
          <div class="cy-actions">
            <a href="#vacancies" class="cy-btn">View Open Vacancies ↓</a>
            <a href="#apply" class="cy-link-inline">Apply Online →</a>
          </div>
        </div>
        <div class="cy-photo-frame" style="aspect-ratio: 4/4.2; width: 100%;">
          <img src="assets/images/site/hiring-team.webp" alt="Engineering Team Collaboration">
        </div>
      </div>

      <div class="cy-grid-4" style="margin-top: 56px;">
        <div class="cy-cell">
          <span class="cy-stat-val">06</span>
          <span class="t-label">Active Open Roles &amp; Tracks</span>
        </div>
        <div class="cy-cell">
          <span class="cy-stat-val">100+</span>
          <span class="t-label">Interns &amp; Engineers Mentored</span>
        </div>
        <div class="cy-cell">
          <span class="cy-stat-val">15+</span>
          <span class="t-label">Partner Colleges &amp; Institutes</span>
        </div>
        <div class="cy-cell">
          <span class="cy-stat-val">100%</span>
          <span class="t-label">Hands-On Production Work</span>
        </div>
      </div>
    </section>

    <section class="cy-wrap cy-section" id="vacancies">
{render_section_head("02", "Current Vacancies &amp; Internship Tracks", "07 openings")}
      <div class="cy-tabs" data-cy-tabs="#vacancy-board">
        <button type="button" class="cy-tab is-active" data-filter="all"><span>All Openings</span><span class="cy-tab__count">07</span></button>
        <button type="button" class="cy-tab" data-filter="fulltime"><span>Full-Time Vacancies</span><span class="cy-tab__count">04</span></button>
        <button type="button" class="cy-tab" data-filter="internship"><span>Internships</span><span class="cy-tab__count">03</span></button>
      </div>

      <!-- HOW TO POST A NEW VACANCY:
           Copy any <div class="cy-plan" data-cat="fulltime"> (or "internship") card below,
           update the role number, title, location/mode, description, requirements, and data-role value. -->
      <div class="cy-plans-grid" id="vacancy-board">
        <div class="cy-plan" data-cat="fulltime">
          <div class="cy-plan__head">
            <span class="cy-plan__n">01</span>
            <span class="cy-plan__name">Software Engineer (Full Stack)</span>
            <span class="cy-plan__badge">Open</span>
          </div>
          <div class="cy-plan__price">
            <span class="cy-plan__amount">Full-Time</span>
            <span class="cy-plan__per">/ Coimbatore · hybrid</span>
          </div>
          <p class="cy-plan__blurb">Own end-to-end delivery of enterprise web platforms and SaaS applications using TypeScript, React, Next.js, Node.js, and PostgreSQL.</p>
          <ul class="cy-plan__features">
            <li><span class="cy-plan__mark">+</span><span>1+ yrs experience or strong shipped portfolio</span></li>
            <li><span class="cy-plan__mark">+</span><span>REST/GraphQL APIs, SQL &amp; Git workflows</span></li>
            <li><span class="cy-plan__mark">+</span><span>Direct collaboration with founding architects</span></li>
          </ul>
          <a href="#apply" data-apply-role="Full-Time Software Engineer Role" class="cy-btn cy-btn--ghost" style="width: 100%; margin-top: auto;">Apply for Vacancy →</a>
        </div>

        <div class="cy-plan" data-cat="fulltime">
          <div class="cy-plan__head">
            <span class="cy-plan__n">02</span>
            <span class="cy-plan__name">Frontend Developer</span>
            <span class="cy-plan__badge">Open</span>
          </div>
          <div class="cy-plan__price">
            <span class="cy-plan__amount">Full-Time</span>
            <span class="cy-plan__per">/ hybrid · remote</span>
          </div>
          <p class="cy-plan__blurb">Craft high-speed, accessible UI systems, interactive product interfaces, and 90+ PageSpeed React/Next.js frontends.</p>
          <ul class="cy-plan__features">
            <li><span class="cy-plan__mark">+</span><span>Strong React, TypeScript &amp; modern CSS</span></li>
            <li><span class="cy-plan__mark">+</span><span>Responsive layout &amp; motion precision</span></li>
            <li><span class="cy-plan__mark">+</span><span>Core Web Vitals &amp; SEO best practices</span></li>
          </ul>
          <a href="#apply" data-apply-role="Frontend Developer Role" class="cy-btn cy-btn--ghost" style="width: 100%; margin-top: auto;">Apply for Vacancy →</a>
        </div>

        <div class="cy-plan" data-cat="fulltime">
          <div class="cy-plan__head">
            <span class="cy-plan__n">03</span>
            <span class="cy-plan__name">Backend Engineer</span>
            <span class="cy-plan__badge">Open</span>
          </div>
          <div class="cy-plan__price">
            <span class="cy-plan__amount">Full-Time</span>
            <span class="cy-plan__per">/ remote · hybrid</span>
          </div>
          <p class="cy-plan__blurb">Architect scalable REST/GraphQL APIs, database schemas, and high-throughput microservices with Node.js or Python FastAPI.</p>
          <ul class="cy-plan__features">
            <li><span class="cy-plan__mark">+</span><span>Node.js / FastAPI, PostgreSQL &amp; MongoDB</span></li>
            <li><span class="cy-plan__mark">+</span><span>Authentication, RBAC &amp; webhook design</span></li>
            <li><span class="cy-plan__mark">+</span><span>Performance tuning &amp; API observability</span></li>
          </ul>
          <a href="#apply" data-apply-role="Backend Engineer Role" class="cy-btn cy-btn--ghost" style="width: 100%; margin-top: auto;">Apply for Vacancy →</a>
        </div>

        <div class="cy-plan" data-cat="fulltime">
          <div class="cy-plan__head">
            <span class="cy-plan__n">04</span>
            <span class="cy-plan__name">Cloud Engineer</span>
            <span class="cy-plan__badge">Open</span>
          </div>
          <div class="cy-plan__price">
            <span class="cy-plan__amount">Full-Time</span>
            <span class="cy-plan__per">/ remote · hybrid</span>
          </div>
          <p class="cy-plan__blurb">Design, automate, and harden AWS/Linux cloud infrastructure, containerized deployments, and zero-downtime CI/CD pipelines.</p>
          <ul class="cy-plan__features">
            <li><span class="cy-plan__mark">+</span><span>AWS, Docker, Kubernetes &amp; Linux administration</span></li>
            <li><span class="cy-plan__mark">+</span><span>Nginx reverse proxy, SSL &amp; IaC automation</span></li>
            <li><span class="cy-plan__mark">+</span><span>Monitoring, backups &amp; reliability SLA</span></li>
          </ul>
          <a href="#apply" data-apply-role="Cloud Engineer Role" class="cy-btn cy-btn--ghost" style="width: 100%; margin-top: auto;">Apply for Vacancy →</a>
        </div>

        <div class="cy-plan" data-cat="internship">
          <div class="cy-plan__head">
            <span class="cy-plan__n">05</span>
            <span class="cy-plan__name">Full Stack Intern</span>
          </div>
          <div class="cy-plan__price">
            <span class="cy-plan__amount">1–3 Mo</span>
            <span class="cy-plan__per">/ hybrid · onsite</span>
          </div>
          <p class="cy-plan__blurb">Build responsive interfaces with React.js, Node.js, Express, and PostgreSQL/MongoDB and deploy production REST APIs.</p>
          <ul class="cy-plan__features">
            <li><span class="cy-plan__mark">+</span><span>Live client-facing web modules</span></li>
            <li><span class="cy-plan__mark">+</span><span>Industry Git &amp; CI/CD workflows</span></li>
            <li><span class="cy-plan__mark">+</span><span>Official Certificate &amp; LOR</span></li>
          </ul>
          <a href="#apply" data-apply-role="Software Engineering Internship (Full Stack)" class="cy-btn cy-btn--ghost" style="width: 100%; margin-top: auto;">Apply for Internship →</a>
        </div>

        <div class="cy-plan" data-cat="internship">
          <div class="cy-plan__head">
            <span class="cy-plan__n">06</span>
            <span class="cy-plan__name">Python &amp; AI Intern</span>
          </div>
          <div class="cy-plan__price">
            <span class="cy-plan__amount">1–3 Mo</span>
            <span class="cy-plan__per">/ remote · hybrid</span>
          </div>
          <p class="cy-plan__blurb">Develop machine learning models, computer vision pipelines, and NLP services with PyTorch, TensorFlow, and FastAPI.</p>
          <ul class="cy-plan__features">
            <li><span class="cy-plan__mark">+</span><span>Dataset curation &amp; fine-tuning</span></li>
            <li><span class="cy-plan__mark">+</span><span>High-speed inference API deployment</span></li>
            <li><span class="cy-plan__mark">+</span><span>Production evaluation methodology</span></li>
          </ul>
          <a href="#apply" data-apply-role="Software Engineering Internship (Python / AI)" class="cy-btn cy-btn--ghost" style="width: 100%; margin-top: auto;">Apply for Internship →</a>
        </div>

        <div class="cy-plan" data-cat="internship">
          <div class="cy-plan__head">
            <span class="cy-plan__n">07</span>
            <span class="cy-plan__name">Cloud &amp; DevOps Intern</span>
            <span class="cy-plan__badge">Active</span>
          </div>
          <div class="cy-plan__price">
            <span class="cy-plan__amount">1–2 Mo</span>
            <span class="cy-plan__per">/ remote · hybrid</span>
          </div>
          <p class="cy-plan__blurb">Configure AWS cloud environments, Linux servers, Docker containers, and automated CI/CD pipelines.</p>
          <ul class="cy-plan__features">
            <li><span class="cy-plan__mark">+</span><span>Cloud server &amp; DNS provisioning</span></li>
            <li><span class="cy-plan__mark">+</span><span>Docker &amp; Nginx reverse proxy</span></li>
            <li><span class="cy-plan__mark">+</span><span>Verified Internship Certificate</span></li>
          </ul>
          <a href="#apply" data-apply-role="Software Engineering Internship (Cloud / DevOps)" class="cy-btn cy-btn--ghost" style="width: 100%; margin-top: auto;">Apply for Internship →</a>
        </div>
      </div>
    </section>

    <section class="cy-wrap cy-section" id="hiring-process">
{render_section_head("03", "Hiring Process", "04 steps")}
      <div class="cy-steps">
        <div class="cy-step cy-reveal">
          <span class="cy-step__n">01</span>
          <span class="cy-step__title">Application &amp; Portfolio Review</span>
          <span class="cy-step__body">We review your GitHub repositories, live projects, and technical background directly—no automated keyword filters.</span>
        </div>
        <div class="cy-step cy-reveal">
          <span class="cy-step__n">02</span>
          <span class="cy-step__title">Technical Discussion</span>
          <span class="cy-step__body">A focused conversation with our engineering leads covering system fundamentals, architecture choices, and past builds.</span>
        </div>
        <div class="cy-step cy-reveal">
          <span class="cy-step__n">03</span>
          <span class="cy-step__title">Practical Build Evaluation</span>
          <span class="cy-step__body">A concise real-world coding or debugging exercise reflective of day-to-day product engineering work.</span>
        </div>
        <div class="cy-step cy-reveal">
          <span class="cy-step__n">04</span>
          <span class="cy-step__title">Offer &amp; Onboarding</span>
          <span class="cy-step__body">Direct onboarding into active repositories with clear mentorship, milestone expectations, and growth tracks.</span>
        </div>
      </div>
    </section>

    <section class="cy-wrap cy-section" id="colleges">
{render_section_head("04", "Partner Colleges &amp; Institutes", "Campus outreach")}
      <div class="cy-grid-3">
        <div class="cy-cell">
          <span class="cy-stat-val">15+</span>
          <h3 class="t-card-title">Colleges Collaborated</h3>
          <p class="t-body-sm">Across Coimbatore, Erode, Salem, Tirupur, and Chennai.</p>
        </div>
        <div class="cy-cell">
          <span class="cy-stat-val">25+</span>
          <h3 class="t-card-title">On-Campus Workshops</h3>
          <p class="t-body-sm">Hands-on technical seminars in AI, Cloud, and Full Stack.</p>
        </div>
        <div class="cy-cell">
          <span class="cy-stat-val">100+</span>
          <h3 class="t-card-title">Students Guided</h3>
          <p class="t-body-sm">Trained on production workflows and software delivery.</p>
        </div>
      </div>
      <div style="margin-top: 28px;">
        <a href="mailto:support@jmvertextechnologies.com?subject=Institutional%20Partnership%20Proposal" class="cy-link-inline">Contact Institutional Office →</a>
      </div>
    </section>

    <section class="cy-wrap cy-section" id="apply">
{render_section_head("05", "Apply Online", "Application")}
      <div class="cy-apply-card" style="max-width: 780px; padding: clamp(20px, 4vw, 48px);">
        <h2 class="t-title-md" style="margin-bottom: 10px;">Apply for Vacancies &amp; Internships.</h2>
        <p class="t-body-sm" style="margin-bottom: 28px;">Submit your details, GitHub/portfolio link, and preferred role directly to our hiring desk.</p>

        <form action="https://api.web3forms.com/submit" method="POST" data-cy-email-form data-subject-prefix="Careers Application" class="cy-form">
          <input type="hidden" name="access_key" value="7586d20e-9907-440b-9f58-1bbc2e3b27c4">
          <input type="hidden" name="from_name" value="JM Vertex Technologies Website">
          <input type="hidden" name="cc" value="founder.cao@jmvertextechnologies.com">
          <input type="checkbox" name="botcheck" style="display: none;" tabindex="-1" autocomplete="off">
          <div class="cy-form-row">
            <div class="cy-field">
              <label for="hire-name">Full Name *</label>
              <input id="hire-name" type="text" name="name" class="cy-input" required placeholder="Your full name">
            </div>
            <div class="cy-field">
              <label for="hire-email">Email Address *</label>
              <input id="hire-email" type="email" name="email" class="cy-input" required placeholder="you@example.com">
            </div>
          </div>

          <div class="cy-form-row">
            <div class="cy-field">
              <label for="hire-phone">Phone Number *</label>
              <input id="hire-phone" type="tel" name="phone" class="cy-input" required placeholder="+91 98765 43210">
            </div>
            <div class="cy-field">
              <label for="hire-college">College / Current Organization</label>
              <input id="hire-college" type="text" name="college" class="cy-input" placeholder="e.g. B.E. CSE / Software Developer">
            </div>
          </div>

          <div class="cy-field">
            <label for="hire-role">Role / Vacancy of Interest *</label>
            <select id="hire-role" name="subject" class="cy-select" required>
              <option value="Full-Time Software Engineer Role">Full-Time Software Engineer Role</option>
              <option value="Frontend Developer Role">Frontend Developer Role</option>
              <option value="Backend Engineer Role">Backend Engineer Role</option>
              <option value="Cloud Engineer Role">Cloud Engineer Role</option>
              <option value="Software Engineering Internship (Full Stack)">Software Engineering Internship — Full Stack</option>
              <option value="Software Engineering Internship (Python / AI)">Software Engineering Internship — Python &amp; AI</option>
              <option value="Software Engineering Internship (Cloud / DevOps)">Software Engineering Internship — Cloud &amp; DevOps</option>
              <option value="Campus Placement / Institutional MoU Inquiry">Campus Placement / Institutional MoU Inquiry</option>
            </select>
          </div>

          <div class="cy-field">
            <label for="hire-msg">Experience, GitHub &amp; Portfolio Links *</label>
            <textarea id="hire-msg" name="body" rows="4" class="cy-textarea" required placeholder="Share your key skills, GitHub/LinkedIn/portfolio URL, notice period or availability..."></textarea>
          </div>

          <button type="submit" class="cy-btn" style="width: 100%;">Submit Application →</button>
        </form>
      </div>
    </section>
  </main>
  <script>
    (function () {{
      var roleSelect = document.getElementById('hire-role');
      if (!roleSelect) return;
      document.querySelectorAll('[data-apply-role]').forEach(function (btn) {{
        btn.addEventListener('click', function () {{
          var val = btn.getAttribute('data-apply-role');
          if (val) roleSelect.value = val;
        }});
      }});
    }})();
  </script>
"""
    with open("hiring.html", "w", encoding="utf-8") as f:
        f.write(head + header + body + render_footer())
    print("Generated: hiring.html")


if __name__ == "__main__":
    build_hiring()
