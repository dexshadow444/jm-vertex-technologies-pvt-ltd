import glob
import json
import os
import py_compile
import re
import subprocess
import tempfile
import unittest
import xml.etree.ElementTree as ET

from lxml import html as lxml_html

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


def all_html_files():
    return sorted(glob.glob(os.path.join(ROOT, "*.html")))


class TestSyntaxAndSchemas(unittest.TestCase):
    def test_python_scripts_compile_cleanly(self):
        py_files = [
            os.path.join(ROOT, "base_templates.py"),
            *sorted(glob.glob(os.path.join(ROOT, "scripts", "*.py"))),
        ]
        self.assertGreater(len(py_files), 0)
        for path in py_files:
            with self.subTest(file=os.path.relpath(path, ROOT)):
                py_compile.compile(path, doraise=True)

    def test_javascript_files_pass_node_syntax_check(self):
        js_files = sorted(glob.glob(os.path.join(ROOT, "assets", "js", "*.js")))
        self.assertGreater(len(js_files), 0)
        for path in js_files:
            with self.subTest(file=os.path.relpath(path, ROOT)):
                proc = subprocess.run(
                    ["node", "--check", path],
                    capture_output=True,
                    text=True,
                    check=False,
                )
                self.assertEqual(proc.returncode, 0, proc.stderr)

    def test_inline_html_scripts_pass_node_syntax_check(self):
        for page in all_html_files():
            doc = lxml_html.parse(page).getroot()
            for idx, script in enumerate(doc.xpath("//script[not(@src)]")):
                stype = (script.get("type") or "").strip().lower()
                if stype == "application/ld+json":
                    # Validate JSON-LD
                    data = json.loads((script.text_content() or "").strip())
                    self.assertIn("@context", data, f"{os.path.basename(page)} JSON-LD missing @context")
                    continue
                code = script.text_content() or ""
                if not code.strip():
                    continue
                with self.subTest(page=os.path.basename(page), script_index=idx):
                    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as tmp:
                        tmp.write(code)
                        tmp_path = tmp.name
                    try:
                        proc = subprocess.run(
                            ["node", "--check", tmp_path],
                            capture_output=True,
                            text=True,
                            check=False,
                        )
                        self.assertEqual(proc.returncode, 0, proc.stderr)
                    finally:
                        os.unlink(tmp_path)

    def test_json_and_xml_configs_valid(self):
        for rel in ["data/site-content.json", "site.webmanifest"]:
            with self.subTest(file=rel):
                with open(os.path.join(ROOT, rel), "r", encoding="utf-8") as f:
                    data = json.load(f)
                self.assertIsInstance(data, dict)

        tree = ET.parse(os.path.join(ROOT, "sitemap.xml"))
        root = tree.getroot()
        locs = root.findall("{http://www.sitemaps.org/schemas/sitemap/0.9}url/{http://www.sitemaps.org/schemas/sitemap/0.9}loc")
        self.assertGreaterEqual(len(locs), 10)
        for loc in locs:
            url = (loc.text or "").strip()
            self.assertTrue(url.startswith("https://jmvertextechnologies.com"))
            slug = url.replace("https://jmvertextechnologies.com", "").lstrip("/")
            if slug:
                self.assertTrue(os.path.exists(os.path.join(ROOT, slug)), f"Sitemap target missing: {slug}")


class TestSiteContentIntegrity(unittest.TestCase):
    def test_site_content_schema_and_local_media_exist(self):
        with open(os.path.join(ROOT, "data", "site-content.json"), "r", encoding="utf-8") as f:
            content = json.load(f)

        for key in ["posters", "studio", "hirings", "works", "cookie"]:
            self.assertIn(key, content)

        self.assertIsInstance(content["cookie"].get("enabled"), bool)
        self.assertTrue(content["cookie"].get("text"))

        # Check studio entries
        studio_ids = set()
        for item in content["studio"]:
            self.assertNotIn(item["id"], studio_ids)
            studio_ids.add(item["id"])
            self.assertIn(item["category"], {"web", "saas", "ai"})
            media = item.get("media_url", "")
            if media and not media.startswith("http"):
                self.assertTrue(os.path.exists(os.path.join(ROOT, media)), f"Missing studio media: {media}")

        # Check hirings entries
        hiring_ids = set()
        for item in content["hirings"]:
            self.assertNotIn(item["id"], hiring_ids)
            hiring_ids.add(item["id"])
            self.assertIn(item["category"], {"fulltime", "internship"})
            self.assertTrue(item.get("title"))
            self.assertTrue(item.get("description"))

        # Check works entries
        work_ids = set()
        for item in content["works"]:
            self.assertNotIn(item["id"], work_ids)
            work_ids.add(item["id"])
            self.assertIn(item["category"], {"platforms", "ai"})
            img = item.get("image", "")
            if img and not img.startswith("http"):
                self.assertTrue(os.path.exists(os.path.join(ROOT, img)), f"Missing work image: {img}")
            link = item.get("link_url", "")
            if link and not link.startswith("http"):
                self.assertTrue(os.path.exists(os.path.join(ROOT, link)), f"Missing work link_url: {link}")


class TestAllHtmlPagesIntegrityAccessibilitySecurity(unittest.TestCase):
    def test_all_html_local_assets_and_links_exist(self):
        for page in all_html_files():
            name = os.path.basename(page)
            doc = lxml_html.parse(page).getroot()
            with self.subTest(page=name):
                # Title present
                title_els = doc.xpath("//title")
                self.assertTrue(title_els and (title_els[0].text_content() or "").strip(), f"{name}: missing <title>")

                # Unique IDs
                ids = [el.get("id") for el in doc.xpath("//*[@id]")]
                dupes = {i for i in ids if ids.count(i) > 1}
                self.assertEqual(dupes, set(), f"{name}: duplicate IDs {dupes}")

                # Local href/src/poster exist
                refs = []
                for el in doc.xpath("//*[@href]"):
                    refs.append(("href", el.get("href")))
                for el in doc.xpath("//*[@src]"):
                    refs.append(("src", el.get("src")))
                for el in doc.xpath("//*[@poster]"):
                    refs.append(("poster", el.get("poster")))
                for el in doc.xpath("//*[@data-src]"):
                    refs.append(("data-src", el.get("data-src")))

                for attr, val in refs:
                    if not val:
                        continue
                    v = val.strip()
                    if (
                        not v
                        or v.startswith("#")
                        or v.startswith("http://")
                        or v.startswith("https://")
                        or v.startswith("mailto:")
                        or v.startswith("tel:")
                        or v.startswith("data:")
                        or v.startswith("javascript:")
                    ):
                        continue
                    clean = v.split("#")[0].split("?")[0].lstrip("/")
                    if not clean:
                        continue
                    self.assertTrue(
                        os.path.exists(os.path.join(ROOT, clean)),
                        f"{name}: broken local {attr}='{val}'",
                    )

                # Every <img> has alt attribute
                for img in doc.xpath("//img"):
                    self.assertIsNotNone(img.get("alt"), f"{name}: <img> missing alt attribute ({img.get('src')})")

                # Security: external target="_blank" has rel="noopener"
                for a in doc.xpath('//a[@target="_blank"]'):
                    href = (a.get("href") or "").strip()
                    if href.startswith("http"):
                        rel = (a.get("rel") or "").lower()
                        self.assertIn("noopener", rel, f"{name}: external target=_blank missing rel=noopener ({href})")

                # No insecure http:// asset URLs
                for el in doc.xpath("//*[@src or @href]"):
                    for attr in ("src", "href"):
                        val = (el.get(attr) or "").strip()
                        if val.startswith("http://"):
                            self.fail(f"{name}: insecure http:// URL in {attr}='{val}'")


class TestWeb3FormsAndGeneratorParity(unittest.TestCase):
    CONTACT_KEY = "18aa1f27-e406-45a0-970c-8e6c6440ea82"
    HIRING_KEY = "7586d20e-9907-440b-9f58-1bbc2e3b27c4"

    def test_contact_html_and_generator_have_exact_key(self):
        with open(os.path.join(ROOT, "contact.html"), "r", encoding="utf-8") as f:
            c_html = f.read()
        with open(os.path.join(ROOT, "scripts", "generate_contact_system_pages.py"), "r", encoding="utf-8") as f:
            c_py = f.read()

        expected = f'<input type="hidden" name="access_key" value="{self.CONTACT_KEY}">'
        self.assertIn(expected, c_html)
        self.assertIn(expected, c_py)

    def test_hiring_html_and_generator_have_exact_key(self):
        with open(os.path.join(ROOT, "hiring.html"), "r", encoding="utf-8") as f:
            h_html = f.read()
        with open(os.path.join(ROOT, "scripts", "generate_hiring_page.py"), "r", encoding="utf-8") as f:
            h_py = f.read()

        expected = f'<input type="hidden" name="access_key" value="{self.HIRING_KEY}">'
        self.assertIn(expected, h_html)
        self.assertIn(expected, h_py)


class TestPhpApiAndApacheSecurityContracts(unittest.TestCase):
    def test_cms_php_security_and_action_contracts(self):
        with open(os.path.join(ROOT, "api", "cms.php"), "r", encoding="utf-8") as f:
            php_code = f.read()
        with open(os.path.join(ROOT, "assets", "js", "admin-dashboard.js"), "r", encoding="utf-8") as f:
            admin_js = f.read()

        # Security primitives in cms.php
        for token in [
            "requireAdmin();",
            "password_hash(",
            "password_verify(",
            "FILTER_VALIDATE_EMAIL",
            "session_regenerate_id(true)",
            "LOCK_EX",
            "X-Content-Type-Options: nosniff",
            "15 * 1024 * 1024",
            "['png', 'jpg', 'jpeg', 'webp', 'gif', 'mp4', 'webm']",
        ]:
            self.assertIn(token, php_code, f"cms.php missing security primitive: {token}")

        # Contract parity: every action requested by admin-dashboard.js exists in cms.php
        js_actions = set(re.findall(r"apiRequest\(\s*['\"]([a-z_]+)['\"]", admin_js))
        self.assertGreater(len(js_actions), 0)
        for act in js_actions:
            self.assertIn(f"$action === '{act}'", php_code, f"cms.php missing handler for action '{act}'")

    def test_htaccess_protects_sensitive_files(self):
        with open(os.path.join(ROOT, ".htaccess"), "r", encoding="utf-8") as f:
            root_ht = f.read()
        with open(os.path.join(ROOT, "data", ".htaccess"), "r", encoding="utf-8") as f:
            data_ht = f.read()

        self.assertIn(r'\.(py|pyc|sql|md)$', root_ht)
        self.assertIn("Require all denied", root_ht)
        self.assertIn("X-Frame-Options", root_ht)
        self.assertIn('<Files "admin-auth.json">', data_ht)
        self.assertIn("Require all denied", data_ht)


if __name__ == "__main__":
    unittest.main()
