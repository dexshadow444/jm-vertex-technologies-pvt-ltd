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


def build_contact():
    contact_schema = {
        "@type": "ContactPage",
        "@id": "https://jmvertextechnologies.com/contact.html#contactpage",
        "url": "https://jmvertextechnologies.com/contact.html",
        "name": "Contact JM Vertex Technologies PVT LTD",
        "description": "Get in touch with JM Vertex Technologies PVT LTD for enterprise web development, cloud SaaS platforms, AI integrations, and software engineering partnerships.",
        "mainEntity": {"@type": "Corporation", "name": "JM Vertex Technologies PVT LTD", "email": "support@jmvertextechnologies.com"}
    }
    head = render_head(
        "Contact Us — Commercial Software & Product Inquiries | JM Vertex Technologies PVT LTD",
        "Get in touch with JM Vertex Technologies PVT LTD for enterprise web development, cloud SaaS platforms, AI integrations, and software engineering partnerships.",
        "contact.html",
        page_keywords="contact software company, hire software engineers Coimbatore, enterprise consulting inquiry, JM Vertex Technologies PVT LTD contact",
        extra_schema=contact_schema
    )
    header = render_header("contact")

    body = f"""  <main id="top">
    <section class="cy-wrap cy-page-hero">
{render_section_head("01", "Contact", "Start")}
      <div style="display: flex; flex-direction: column; gap: 22px; max-width: 880px;">
        <h1 class="t-display">Let's Engineer Your Next Product Release.</h1>
        <p class="t-body" style="max-width: 640px;">
          Discuss custom enterprise software, cloud SaaS architecture, AI integrations, or engineering internships directly with our leadership team.
        </p>
      </div>
    </section>

    <section class="cy-wrap cy-section">
      <div class="cy-grid-2">
        <div class="cy-cell">
          <span class="t-label">01 · Direct Channels</span>
          <h2 class="t-title-md">Corporate Desk.</h2>

          <div class="cy-term-item">
            <span class="t-label">Email</span>
            <div class="cy-phone-list">
              <a href="mailto:support@jmvertextechnologies.com" class="t-body" style="color: var(--stone);">support@jmvertextechnologies.com</a>
              <a href="mailto:info@jmvertextechnologies.com" class="t-body" style="color: var(--stone);">info@jmvertextechnologies.com</a>
              <a href="mailto:hirings@jmvertextechnologies.com" class="t-body" style="color: var(--stone);">hirings@jmvertextechnologies.com</a>
            </div>
          </div>
          <div class="cy-term-item">
            <span class="t-label">Phone &amp; WhatsApp</span>
            <div class="cy-phone-list">
              <a href="tel:+919345699376" class="t-body" style="color: var(--stone);">+91 93456 99376</a>
              <a href="tel:+919092737477" class="t-body" style="color: var(--stone);">+91 90927 37477</a>
            </div>
          </div>
          <div class="cy-term-item">
            <span class="t-label">Executive Leadership</span>
            <p class="t-body-sm">Joshua J (CEO) &amp; Madhav Adithya S (CAO)</p>
            <a href="founders.html" class="cy-link-inline" style="width: fit-content; margin-top: 6px;">Meet Our Founders →</a>
          </div>
          <div class="cy-term-item">
            <span class="t-label">Location</span>
            <p class="t-body-sm">JM Vertex Technologies PVT LTD · Tamil Nadu, India</p>
          </div>
        </div>

        <div class="cy-cell cy-cell--surface">
          <span class="t-label">02 · Project Brief</span>
          <h2 class="t-title-md">Send an Inquiry.</h2>

          <form action="https://api.web3forms.com/submit" method="POST" data-cy-email-form data-subject-prefix="Project Inquiry" class="cy-form" style="margin-top: 12px;">
            <input type="hidden" name="access_key" value="18aa1f27-e406-45a0-970c-8e6c6440ea82">
            <input type="hidden" name="from_name" value="JM Vertex Technologies Website">
            <input type="hidden" name="cc" value="founder.cao@jmvertextechnologies.com">
            <input type="checkbox" name="botcheck" style="display: none;" tabindex="-1" autocomplete="off">
            <div class="cy-form-row">
              <div class="cy-field">
                <label for="c-name">Full Name *</label>
                <input id="c-name" type="text" name="name" class="cy-input" placeholder="Your Name" required>
              </div>
              <div class="cy-field">
                <label for="c-email">Email Address *</label>
                <input id="c-email" type="email" name="email" class="cy-input" placeholder="you@company.com" required>
              </div>
            </div>

            <div class="cy-field">
              <label for="c-subj">Engagement Type *</label>
              <select id="c-subj" name="subject" class="cy-select" required>
                <option value="Enterprise Web / SaaS Platform">Enterprise Web / SaaS Platform</option>
                <option value="AI & ML Automation System">AI &amp; ML Automation System</option>
                <option value="Cloud &amp; DevOps Infrastructure">Cloud &amp; DevOps Infrastructure</option>
                <option value="Custom API &amp; System Integration">Custom API &amp; System Integration</option>
                <option value="Full-Time Hiring / Careers">Full-Time Hiring / Careers</option>
                <option value="Internship Inquiry">Internship Inquiry</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div class="cy-field">
              <label for="c-body">Scope &amp; Requirements *</label>
              <textarea id="c-body" name="body" rows="4" class="cy-textarea" placeholder="Outline your goals, timeline, and technical requirements..." required></textarea>
            </div>

            <button type="submit" class="cy-btn" style="width: 100%;">Send Message →</button>
          </form>
        </div>
      </div>
    </section>
  </main>
"""
    write_page("contact.html", head + header + body + render_footer())


def build_privacy_policy():
    head = render_head(
        "Privacy Policy | Data Protection & Security | JM Vertex Technologies PVT LTD",
        "Official privacy policy of JM Vertex Technologies PVT LTD detailing user data protection, confidentiality standards, GDPR alignment, and enterprise security measures.",
        "privacy-policy.html",
        page_keywords="privacy policy, data security, enterprise confidentiality, GDPR compliance"
    )
    header = render_header("")

    sections = [
        ("01", "Our Commitment to Privacy", [
            'At JM Vertex Technologies PVT LTD ("we", "us", "our", or the "Company"), we are committed to protecting the privacy and security of personal information. This policy explains how we collect, use, store and protect information when you visit our website, use our products or services, or communicate with us.'
        ]),
        ("02", "Information We Collect", [
            "We may collect information such as your name, email address, phone number, company or institution details, project requirements and other information voluntarily submitted through our website, inquiry forms or recruitment applications.",
            "We may also collect basic technical information, such as browser type, device information and website usage data."
        ]),
        ("03", "How We Use Information", [
            "We use collected information to respond to inquiries and service requests, deliver and maintain our products and services, manage client, business and recruitment communications, improve website functionality and security, and meet applicable legal obligations."
        ]),
        ("04", "Data Sharing & Confidentiality", [
            "We do not sell or rent personal information to third-party advertisers. Information may be shared with trusted service providers when necessary for business operations, subject to appropriate safeguards and applicable laws.",
            "Client information, proprietary software, source code and confidential project data are handled with appropriate confidentiality measures."
        ]),
        ("05", "Data Security & Cookies", [
            "We implement reasonable technical and organizational safeguards to protect information against unauthorized access, loss, misuse or disclosure.",
            "Our website may use essential cookies for functionality, security and user preferences."
        ]),
        ("06", "Data Retention & User Rights", [
            "We retain personal information only as long as necessary for legitimate business, operational or legal purposes.",
            "Subject to applicable laws, individuals may request access, correction or deletion of their personal information and withdraw consent where applicable."
        ]),
        ("07", "Third-Party Links", [
            "Our website may contain links to external websites or services. JM Vertex Technologies PVT LTD is not responsible for the privacy practices of third-party platforms."
        ]),
        ("08", "Policy Updates", [
            "We may update this policy from time to time to reflect changes in our business operations, technology or applicable legal requirements. Updated versions will be published on this page."
        ]),
        ("09", "Contact Us", [
            "For privacy-related questions, concerns or data deletion requests, contact JM Vertex Technologies PVT LTD at support@jmvertextechnologies.com."
        ]),
    ]

    blocks_html = "\n        ".join(
        f"""<div class="cy-legal-block cy-reveal">
          <div class="cy-legal-block__head">
            <span class="t-label">{num}</span>
            <h2 class="t-card-title">{title}</h2>
          </div>
          {''.join(f'<p>{p}</p>' for p in paras)}
        </div>"""
        for num, title, paras in sections
    )

    body = f"""  <main id="top">
    <section class="cy-wrap cy-page-hero" style="border-bottom: none;">
{render_section_head("01", "Legal", "Privacy")}
      <div class="cy-legal-wrap">
        <div>
          <h1 class="t-display" style="margin-bottom: 16px;">Privacy policy</h1>
          <span class="t-label">Last updated — 2026</span>
        </div>
        <div class="cy-legal-note">
          This policy explains what information JM Vertex Technologies PVT LTD collects when you visit this site or engage us, and how we protect it.
        </div>
        {blocks_html}
      </div>
    </section>
  </main>
"""
    write_page("privacy-policy.html", head + header + body + render_footer())


def build_terms():
    head = render_head(
        "Terms of Service & Engagement Policies | JM Vertex Technologies PVT LTD",
        "Terms of service, engineering conditions, intellectual property rights, and engagement policies of JM Vertex Technologies PVT LTD.",
        "terms.html",
        page_keywords="terms of service, legal agreements, intellectual property terms, software contracts"
    )
    header = render_header("")

    sections = [
        ("01", "Service Engagement & Scope", [
            'By engaging JM Vertex Technologies PVT LTD (the "Company") for software development, web applications, mobile applications, AI solutions or other technology services, clients agree to the project scope, specifications, timelines and deliverables mutually approved in the project agreement or Statement of Work (SOW).'
        ]),
        ("02", "Intellectual Property & Confidentiality", [
            "All proprietary technologies, frameworks, internal tools and pre-existing intellectual property of JM Vertex Technologies PVT LTD remain the property of the Company. Client information, business logic and confidential project materials will be handled with appropriate confidentiality."
        ]),
        ("03", "Deliverables & Source Code Ownership", [
            "Ownership and licensing rights for custom-developed software, source code, databases and documentation will be governed by the relevant client agreement. Unless otherwise agreed, ownership transfer of eligible custom deliverables will take place upon completion of agreed payments."
        ]),
        ("04", "Payments & Project Cancellation", [
            "Clients agree to make payments according to the mutually agreed pricing, milestones and payment schedule. Additional features, scope changes or extended requirements may involve additional charges."
        ]),
        ("05", "Acceptable Use & Code of Conduct", [
            "Clients and users must not misuse our services for illegal activities, unauthorized access, malicious software distribution, security violations or activities that infringe the rights of others."
        ]),
        ("06", "Third-Party Services", [
            "Certain solutions may depend on third-party APIs, cloud hosting providers, software libraries or external platforms. JM Vertex Technologies PVT LTD is not responsible for disruptions originating beyond its reasonable control."
        ]),
        ("07", "Limitation of Liability", [
            "JM Vertex Technologies PVT LTD will take reasonable measures to deliver reliable services and maintain technical quality. To the extent permitted by applicable law, the Company shall not be responsible for indirect or consequential losses arising from service interruptions or third-party failures."
        ]),
        ("08", "Governing Law & Contact", [
            "These terms shall be governed by the applicable laws of India. For questions regarding these Terms of Service, contact support@jmvertextechnologies.com."
        ]),
    ]

    blocks_html = "\n        ".join(
        f"""<div class="cy-legal-block cy-reveal">
          <div class="cy-legal-block__head">
            <span class="t-label">{num}</span>
            <h2 class="t-card-title">{title}</h2>
          </div>
          {''.join(f'<p>{p}</p>' for p in paras)}
        </div>"""
        for num, title, paras in sections
    )

    body = f"""  <main id="top">
    <section class="cy-wrap cy-page-hero" style="border-bottom: none;">
{render_section_head("01", "Legal", "Terms")}
      <div class="cy-legal-wrap">
        <div>
          <h1 class="t-display" style="margin-bottom: 16px;">Terms of service</h1>
          <span class="t-label">Last updated — 2026</span>
        </div>
        <div class="cy-legal-note">
          These terms govern commercial software engineering engagements, deliverables, and intellectual property with JM Vertex Technologies PVT LTD.
        </div>
        {blocks_html}
      </div>
    </section>
  </main>
"""
    write_page("terms.html", head + header + body + render_footer())


def build_system_page(filename, code, title, heading, msg, noindex=True):
    head = render_head(f"{title} | JM Vertex Technologies PVT LTD", msg, filename, noindex=noindex)
    header = render_header("")
    body = f"""  <main id="top">
    <section class="cy-wrap cy-hero" style="justify-content: center;">
      <div class="cy-hero__copy">
        <span class="t-label">[ SYSTEM · {code} ]</span>
        <h1 class="t-display">{heading}</h1>
        <p class="t-body cy-hero__body">{msg}</p>
        <div class="cy-actions">
          <a href="index.html" class="cy-btn">Return Home →</a>
          <a href="contact.html" class="cy-link-inline">Contact Support</a>
        </div>
      </div>
    </section>
  </main>
"""
    write_page(filename, head + header + body + render_footer())


if __name__ == "__main__":
    build_contact()
    build_privacy_policy()
    build_terms()
    build_system_page("404.html", "404", "404 - Page Not Found", "Page Not Found.", "The route you requested does not exist or has been relocated.")
    build_system_page("500.html", "500", "500 - Server Diagnostic Error", "Server Maintenance.", "An unexpected system state occurred. Return to the primary portal or contact support.")
    build_system_page("offline.html", "OFFLINE", "Network Disconnected", "Connection Lost.", "Your browser appears offline. Reconnect to sync live resources.")
