# Generate clean redirects for legacy language pages to Products & Solutions

def write_page(filename, content):
    with open(filename, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"Generated: {filename}")

def build_german():
    content = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="robots" content="noindex, follow">
  <meta http-equiv="refresh" content="0; url=website-development.html">
  <title>Redirecting to Products & Solutions | JM Vertex Technologies PVT LTD</title>
  <link rel="canonical" href="https://jmvertextechnologies.com/website-development.html">
  <script>window.location.replace("website-development.html");</script>
</head>
<body style="font-family:sans-serif; text-align:center; padding: 4rem 1rem; background:#FAF9F6; color:#111827;">
  <h2>Redirecting to Products &amp; Solutions...</h2>
  <p><a href="website-development.html" style="color:#165B33;">Click here if you are not redirected automatically.</a></p>
</body>
</html>"""
    write_page("german-language-course.html", content)

def build_japanese():
    content = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="robots" content="noindex, follow">
  <meta http-equiv="refresh" content="0; url=website-development.html">
  <title>Redirecting to Products & Solutions | JM Vertex Technologies PVT LTD</title>
  <link rel="canonical" href="https://jmvertextechnologies.com/website-development.html">
  <script>window.location.replace("website-development.html");</script>
</head>
<body style="font-family:sans-serif; text-align:center; padding: 4rem 1rem; background:#FAF9F6; color:#111827;">
  <h2>Redirecting to Products &amp; Solutions...</h2>
  <p><a href="website-development.html" style="color:#165B33;">Click here if you are not redirected automatically.</a></p>
</body>
</html>"""
    write_page("japanese-language-course.html", content)

if __name__ == "__main__":
    build_german()
    build_japanese()
