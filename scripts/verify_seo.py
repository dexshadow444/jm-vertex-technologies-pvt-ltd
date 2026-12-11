import os
import glob
import re
import json
import xml.etree.ElementTree as ET

print("=" * 60)
print("RUNNING COMPREHENSIVE SEO VALIDATION AUDIT")
print("=" * 60)

issues = []

# 1. Check robots.txt
if not os.path.exists("robots.txt"):
    issues.append("Missing robots.txt")
else:
    with open("robots.txt", "r", encoding="utf-8") as f:
        r_text = f.read()
    if "Sitemap: https://jmvertextechnologies.com/sitemap.xml" not in r_text:
        issues.append("robots.txt missing Sitemap link")
    print("[PASS] robots.txt is present and configured.")

# 2. Check sitemap.xml
if not os.path.exists("sitemap.xml"):
    issues.append("Missing sitemap.xml")
else:
    try:
        tree = ET.parse("sitemap.xml")
        root = tree.getroot()
        urls = [elem.text for elem in root.findall("{http://www.sitemaps.org/schemas/sitemap/0.9}url/{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
        print(f"[PASS] sitemap.xml is valid XML with {len(urls)} indexed URLs.")
    except Exception as e:
        issues.append(f"sitemap.xml parsing error: {e}")

# 3. Check site.webmanifest
if not os.path.exists("site.webmanifest"):
    issues.append("Missing site.webmanifest")
else:
    try:
        with open("site.webmanifest", "r", encoding="utf-8") as f:
            manifest = json.load(f)
        if "name" not in manifest or "icons" not in manifest:
            issues.append("site.webmanifest incomplete")
        print("[PASS] site.webmanifest is valid JSON.")
    except Exception as e:
        issues.append(f"site.webmanifest parsing error: {e}")

# 4. Check og-image.png
og_img = os.path.join("assets", "images", "og-image.png")
if not os.path.exists(og_img) or os.path.getsize(og_img) < 1000:
    issues.append(f"Missing or invalid {og_img}")
else:
    print(f"[PASS] {og_img} exists ({os.path.getsize(og_img)} bytes).")

# 5. Check all main HTML files
core_pages = [
    "index.html",
    "about.html",
    "website-development.html",
    "studio.html",
    "founders.html",
    "portfolio.html",
    "hiring.html",
    "feedback.html",
    "contact.html",
    "privacy-policy.html",
    "terms.html"
]

utility_pages = ["404.html", "500.html", "offline.html"]

for page in core_pages:
    if not os.path.exists(page):
        issues.append(f"Core page missing: {page}")
        continue
    with open(page, "r", encoding="utf-8") as f:
        html = f.read()

    # Title check
    title_match = re.search(r'<title>(.*?)</title>', html)
    if not title_match or not title_match.group(1).strip():
        issues.append(f"{page}: Missing or empty <title>")
    
    # Meta description
    desc_match = re.search(r'<meta name="description" content="(.*?)"', html)
    if not desc_match or not desc_match.group(1).strip():
        issues.append(f"{page}: Missing or empty <meta name=\"description\">")

    # Canonical
    canon_match = re.search(r'<link rel="canonical" href="(.*?)"', html)
    if not canon_match or not canon_match.group(1).startswith("https://jmvertextechnologies.com"):
        issues.append(f"{page}: Missing or invalid canonical URL: {canon_match.group(1) if canon_match else 'None'}")

    # Robots index
    robots_match = re.search(r'<meta name="robots" content="(.*?)"', html)
    if not robots_match or "index" not in robots_match.group(1):
        issues.append(f"{page}: Expected indexable robots meta, got: {robots_match.group(1) if robots_match else 'None'}")

    # OpenGraph & Twitter
    if 'property="og:title"' not in html or 'property="og:image"' not in html:
        issues.append(f"{page}: Missing OpenGraph tags")
    if 'name="twitter:card"' not in html or 'name="twitter:image"' not in html:
        issues.append(f"{page}: Missing Twitter card tags")

    # Favicon & manifest
    if 'rel="manifest"' not in html:
        issues.append(f"{page}: Missing manifest link")

    # Schema.org JSON-LD check
    schema_matches = re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.DOTALL)
    if not schema_matches:
        issues.append(f"{page}: Missing Schema.org JSON-LD")
    else:
        for s in schema_matches:
            try:
                parsed_schema = json.loads(s.strip())
                if "@context" not in parsed_schema or "@graph" not in parsed_schema:
                    issues.append(f"{page}: Schema.org JSON-LD missing @context or @graph")
            except Exception as e:
                issues.append(f"{page}: Schema.org JSON-LD parse error: {e}")

# Check utility pages have noindex
for page in utility_pages:
    if os.path.exists(page):
        with open(page, "r", encoding="utf-8") as f:
            html = f.read()
        if 'content="noindex' not in html:
            issues.append(f"{page}: Expected noindex directive on utility page")

print("-" * 60)
if issues:
    print(f"FAILED: Found {len(issues)} SEO issues:")
    for i in issues:
        print("  [FAIL]", i)
else:
    print("ALL CHECKS PASSED PERFECTLY!")
    print(f"Verified {len(core_pages)} core pages + {len(utility_pages)} utility pages for complete SEO readiness.")
print("=" * 60)
