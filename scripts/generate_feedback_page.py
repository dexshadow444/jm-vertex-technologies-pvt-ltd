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


def build_feedback():
    feedback_schema = {
        "@type": "WebPage",
        "@id": "https://jmvertextechnologies.com/feedback.html#reviews",
        "url": "https://jmvertextechnologies.com/feedback.html",
        "name": "Client Reviews & Verified Testimonials | JM Vertex Technologies PVT LTD",
        "description": "Verified testimonials, enterprise client reviews, and partnership feedback for JM Vertex Technologies PVT LTD.",
        "about": {"@id": "https://jmvertextechnologies.com/#organization"}
    }
    head = render_head(
        "Client Feedback & Verified Reviews | JM Vertex Technologies PVT LTD",
        "Submit your experience and read verified reviews from clients, partners, and engineering collaborators working with JM Vertex Technologies PVT LTD.",
        "feedback.html",
        page_keywords="client reviews, customer testimonials, software company ratings, verified feedback, JM Vertex Technologies PVT LTD reviews",
        extra_schema=feedback_schema
    )
    header = render_header("feedback")

    body = f"""  <main id="top">
    <section class="cy-wrap cy-page-hero">
{render_section_head("01", "Client Reviews", "Feedback")}
      <div style="display: flex; flex-direction: column; gap: 22px; max-width: 880px;">
        <h1 class="t-display">Client &amp; Community Feedback.</h1>
        <p class="t-body" style="max-width: 640px;">
          Share your experience working with JM Vertex Technologies PVT LTD on software platforms or engineering training tracks.
        </p>
        <div class="cy-actions">
          <a href="#submit-feedback" class="cy-btn">Submit Your Review →</a>
          <a href="#all-reviews" class="cy-link-inline">View Published Reviews</a>
        </div>
      </div>
    </section>

    <section class="cy-wrap cy-section" id="all-reviews">
{render_section_head("02", "Verified Stream", "Reviews")}
      <div id="reviews-grid" class="cy-grid-3">
        <div id="no-reviews-box" class="cy-cell" style="grid-column: 1 / -1; text-align: center; align-items: center; padding: 56px 24px;">
          <div class="t-label" style="color: var(--stone); letter-spacing: 0.3em;">★ ★ ★ ★ ★</div>
          <h2 class="t-card-title">No reviews published yet</h2>
          <p class="t-body-sm" style="max-width: 500px;">
            Have you partnered with JM Vertex Technologies PVT LTD on a software platform or training track? Share your direct experience below.
          </p>
          <a href="#submit-feedback" class="cy-btn cy-btn--ghost">Write the First Review →</a>
        </div>
      </div>
    </section>

    <section class="cy-wrap cy-section" id="submit-feedback">
{render_section_head("03", "Share Experience", "Submission")}
      <div style="max-width: 780px; border: 1px solid var(--line-strong); border-radius: 12px; padding: clamp(20px, 4vw, 48px); background: var(--surface);">
        <h2 class="t-title-md" style="margin-bottom: 10px;">Submit a Review.</h2>
        <p class="t-body-sm" style="margin-bottom: 28px;">Published locally in your session and formatted for direct verification.</p>

        <form id="feedback-page-form" class="cy-form">
          <div class="cy-form-row">
            <div class="cy-field">
              <label for="fb-name">Full Name *</label>
              <input type="text" id="fb-name" class="cy-input" placeholder="e.g. Aarav Nair" required>
            </div>
            <div class="cy-field">
              <label for="fb-entity">Company / College *</label>
              <input type="text" id="fb-entity" class="cy-input" placeholder="e.g. Acme Systems" required>
            </div>
          </div>

          <div class="cy-form-row">
            <div class="cy-field">
              <label for="fb-track">Engagement Type *</label>
              <select id="fb-track" class="cy-select" required>
                <option value="Enterprise Software / Web">Enterprise Software / Web</option>
                <option value="SaaS / AI Platform">SaaS / AI Platform</option>
                <option value="Engineering Internship Cohort">Engineering Internship Cohort</option>
              </select>
            </div>
            <div class="cy-field">
              <label for="fb-rating">Rating *</label>
              <select id="fb-rating" class="cy-select" required>
                <option value="5">5 / 5 — Exceptional</option>
                <option value="4">4 / 5 — Strong</option>
                <option value="3">3 / 5 — Good</option>
              </select>
            </div>
          </div>

          <div class="cy-field">
            <label for="fb-msg">Your Feedback *</label>
            <textarea id="fb-msg" rows="4" class="cy-textarea" placeholder="Describe the collaboration, engineering quality, or mentorship experience..." required></textarea>
          </div>

          <button type="submit" class="cy-btn" style="width: 100%;">Publish Review →</button>
        </form>
      </div>
    </section>

    <script>
      (function() {{
        const KEY = 'jm_vertex_reviews_v1';
        const grid = document.getElementById('reviews-grid');
        const empty = document.getElementById('no-reviews-box');
        const form = document.getElementById('feedback-page-form');

        function render() {{
          const items = JSON.parse(localStorage.getItem(KEY) || '[]');
          grid.querySelectorAll('.cy-review-card').forEach(n => n.remove());
          if (!items.length) {{
            if (empty) empty.style.display = '';
            return;
          }}
          if (empty) empty.style.display = 'none';
          items.forEach(r => {{
            const card = document.createElement('article');
            card.className = 'cy-cell cy-review-card';
            const stars = '★'.repeat(Number(r.rating) || 5);
            card.innerHTML = `
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="t-label" style="color:var(--stone);">${{stars}}</span>
                <span class="t-label">${{r.track}}</span>
              </div>
              <p class="t-body-sm" style="color:var(--stone);"></p>
              <div style="margin-top:auto;padding-top:14px;border-top:1px solid var(--line);">
                <div class="t-card-title" style="font-size:16px;"></div>
                <div class="t-label" style="margin-top:4px;"></div>
              </div>
            `;
            card.querySelector('p').textContent = '"' + r.msg + '"';
            card.querySelector('.t-card-title').textContent = r.name;
            card.querySelectorAll('.t-label')[2].textContent = r.entity;
            grid.appendChild(card);
          }});
        }}

        if (form) {{
          form.addEventListener('submit', e => {{
            e.preventDefault();
            const items = JSON.parse(localStorage.getItem(KEY) || '[]');
            items.unshift({{
              name: document.getElementById('fb-name').value.trim(),
              entity: document.getElementById('fb-entity').value.trim(),
              track: document.getElementById('fb-track').value,
              rating: document.getElementById('fb-rating').value,
              msg: document.getElementById('fb-msg').value.trim(),
            }});
            localStorage.setItem(KEY, JSON.stringify(items));
            form.reset();
            render();
            document.getElementById('all-reviews').scrollIntoView({{ behavior: 'smooth' }});
          }});
        }}
        render();
      }})();
    </script>
  </main>
"""
    write_page("feedback.html", head + header + body + render_footer())


if __name__ == "__main__":
    build_feedback()
