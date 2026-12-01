"""Run offline browser smoke checks. No HTTP navigation required in restricted CI.
Optional MODUL_CHROMIUM=/path/to/chromium uses an existing system browser.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'qa'; OUT.mkdir(exist_ok=True)
html=(ROOT/'dist'/'index.html').read_text(encoding='utf-8')
with sync_playwright() as p:
    opts={'headless':True}
    if os.environ.get('MODUL_CHROMIUM'): opts['executable_path']=os.environ['MODUL_CHROMIUM']
    browser=p.chromium.launch(**opts)
    for w,h in [(1440,1000),(390,844),(320,800)]:
        page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1,accept_downloads=True)
        errors=[]; page.on('pageerror',lambda e: errors.append(str(e)))
        page.set_content(html,wait_until='load');page.wait_for_timeout(350)
        assert page.locator('#fallback').is_hidden(), 'No renderer'
        renderer=page.locator('#scene').get_attribute('data-renderer')
        assert renderer in ['webgl','canvas3d']
        assert page.locator('#price').inner_text()=='$479'
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        initial=page.locator('#scene').screenshot()
        if w!=320: page.screenshot(path=str(OUT/f'initial-{w}.png'),full_page=True)
        page.locator('#materials [data-value=oak]').click();page.locator('#widths [data-value="160"]').click();page.locator('#frames [data-value=silver]').click();page.locator('#drawer').check();page.locator('#light').check()
        assert page.locator('#price').inner_text()=='$607'
        assert page.locator('#model-label').inner_text()=='160 × 70 cm / Oak'
        page.locator('[data-view=top]').click();page.wait_for_timeout(250);top=page.locator('#scene').screenshot();assert top!=initial
        page.locator('[data-view=angle]').click();page.wait_for_timeout(250);updated=page.locator('#scene').screenshot();assert updated!=initial
        if w==1440: page.screenshot(path=str(OUT/'configured-1440.png'),full_page=True)
        with page.expect_download(timeout=5000) as info: page.locator('#save').click()
        assert json.loads(Path(info.value.path()).read_text(encoding='utf-8'))['totalUSD']==607
        page.locator('#share').click();page.wait_for_timeout(100)
        assert page.locator('#feedback').inner_text()=='Configuration copied.' or '"totalUSD":607' in page.locator('#feedback input').input_value()
        page.locator('#reset').click();assert page.locator('#price').inner_text()=='$479'
        page.locator('#scene').focus();page.keyboard.press('ArrowRight');page.wait_for_timeout(250);assert page.locator('#scene').screenshot()!=initial
        assert not errors,errors
        print(f'PASS {w}x{h}: {renderer}, price, options, views, keyboard, JSON download, copy, reset, no overflow/errors')
        page.close()
    browser.close()
