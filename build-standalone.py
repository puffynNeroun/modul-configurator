from pathlib import Path
import re
p=Path(__file__).resolve().parent
html=(p/'index.html').read_text()
css=(p/'styles.css').read_text()
js='\n'.join(re.sub(r'^import .*?;\s*','', (p/name).read_text(), flags=re.M).replace('export const ','const ').replace('export function ','function ') for name in ['config.js','scene.js','app.js'])
html=html.replace('<link rel="stylesheet" href="styles.css">','<style>'+css+'</style>').replace('<script type="module" src="app.js"></script>','<script type="module">'+js+'</script>')
(p/'MODUL.html').write_text(html)
