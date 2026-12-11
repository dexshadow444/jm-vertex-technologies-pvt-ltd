import os
import re

target_pages = [
    'index.html',
    'portfolio.html',
    'website-development.html',
    'studio.html',
    'founders.html',
    'hiring.html',
    'about.html',
    'contact.html',
    'feedback.html',
    'privacy-policy.html',
    'terms.html'
]

all_clean = True
for page in target_pages:
    with open(page, 'r', encoding='utf-8') as f:
        content = f.read()

    links = re.findall(r'href=[\'"]([^\'"#]+)', content)
    local_links = [
        l for l in links
        if not l.startswith('http')
        and not l.startswith('tel:')
        and not l.startswith('mailto:')
        and l.strip()
    ]

    missing = [l for l in set(local_links) if not os.path.exists(l)]
    print(f"{page}: checked {len(links)} hrefs, {len(set(local_links))} unique local. Missing: {missing}")
    if missing:
        all_clean = False

if all_clean:
    print("ALL LOCAL LINKS RESOLVE TO EXISTING FILES PERFECTLY!")
