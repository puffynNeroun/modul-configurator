"""Offline check of the inline CSP script/style policy (not hosted HTTP headers)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from html import escape
import os
import json

root = Path(__file__).resolve().parents[1]
html = (root / 'dist/index.html').read_text(encoding='utf-8')
headers = (root / 'dist/_headers').read_text(encoding='utf-8')
policy = next(line.split(': ', 1)[1] for line in headers.splitlines()
              if line.strip().startswith('Content-Security-Policy:'))
# frame-ancestors is valid only in HTTP headers, not meta CSP.
policy = '; '.join(d for d in policy.split('; ') if not d.startswith('frame-ancestors'))
html = html.replace('<head>', '<head><meta http-equiv="Content-Security-Policy" content="' + escape(policy, quote=True) + '">', 1)
with sync_playwright() as p:
    opts = {'headless': True}
    if os.environ.get('MODUL_CHROMIUM'):
        opts['executable_path'] = os.environ['MODUL_CHROMIUM']
    browser = p.chromium.launch(**opts)
    page = browser.new_page(viewport={'width': 390, 'height': 844}, accept_downloads=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.set_content(html)
    page.locator('#materials [data-value=white]').click()
    page.locator('#widths [data-value="160"]').click()
    page.locator('#drawer').check()
    page.locator('#light').check()
    assert page.locator('#price').inner_text() == '$557'
    assert page.locator('#scene').get_attribute('data-renderer') in ('webgl', 'canvas3d')
    with page.expect_download(timeout=5000) as download:
        page.locator('#save').click()
    assert json.loads(Path(download.value.path()).read_text())['totalUSD'] == 557
    page.locator('#share').click()
    assert page.locator('#feedback').inner_text() == 'Configuration copied.' or '"totalUSD":557' in page.locator('#feedback input').input_value()
    assert not errors, errors
    browser.close()
print('PASS offline meta CSP, configuration, rendering, export and copy fallback')
