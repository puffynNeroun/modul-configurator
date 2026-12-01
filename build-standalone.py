"""Build the standalone static app. No network or external dependencies."""
import base64
import hashlib
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent

def read(name):
    return (ROOT / name).read_text(encoding='utf-8')

def main():
    html, css = read('index.html'), read('styles.css')
    js = '\n'.join(re.sub(r'^import .*?;\s*', '', read(name), flags=re.M)
                   .replace('export const ', 'const ')
                   .replace('export function ', 'function ')
                   for name in ('config.js', 'scene.js', 'app.js'))
    style_tag = '<link rel="stylesheet" href="styles.css">'
    script_tag = '<script type="module" src="app.js"></script>'
    if html.count(style_tag) != 1 or html.count(script_tag) != 1:
        raise ValueError('Unexpected HTML entry point')
    if '</script' in js.lower() or '</style' in css.lower():
        raise ValueError('Unexpected inline closing tag')
    result = html.replace(style_tag, '<style>' + css + '</style>').replace(
        script_tag, '<script type="module">' + js + '</script>')
    out = ROOT / 'dist'
    out.mkdir(exist_ok=True)
    (out / 'index.html').write_bytes(result.encode('utf-8'))
    script_hash = base64.b64encode(hashlib.sha256(js.encode('utf-8')).digest()).decode('ascii')
    headers = (
        '/*\n'
        "  Content-Security-Policy: default-src 'none'; script-src 'sha256-" + script_hash + "'; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'\n"
        '  X-Content-Type-Options: nosniff\n'
        '  X-Frame-Options: DENY\n'
        '  Referrer-Policy: no-referrer\n'
        '  Permissions-Policy: camera=(), microphone=(), geolocation=()\n'
    )
    (out / '_headers').write_bytes(headers.encode('utf-8'))
    print('Built dist/index.html SHA-256:', hashlib.sha256(result.encode('utf-8')).hexdigest())

if __name__ == '__main__':
    main()
