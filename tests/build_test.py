"""Check deterministic output and match the CSP script hash to the actual HTML."""
import base64
import hashlib
import re
import subprocess
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
out = root / 'dist'
first = (out / 'index.html').read_bytes()
headers = (out / '_headers').read_text(encoding='utf-8')
script = re.search(rb'<script type="module">(.*?)</script>', first, re.S)
assert script, 'Missing bundled script'
sha = base64.b64encode(hashlib.sha256(script.group(1)).digest()).decode('ascii')
assert f"'sha256-{sha}'" in headers, 'CSP does not match script'
assert b'<script type="module" src=' not in first
assert b'<link rel="stylesheet" href=' not in first
assert {p.name for p in out.iterdir()} == {'index.html', '_headers'}
subprocess.run([sys.executable, str(root / 'build-standalone.py')], check=True)
assert first == (out / 'index.html').read_bytes()
assert headers == (out / '_headers').read_text(encoding='utf-8')
print('PASS deterministic standalone build, output allowlist and CSP hash')
