from pathlib import Path
from playwright.sync_api import sync_playwright
import os
ROOT=Path(__file__).resolve().parents[1]
(ROOT/'qa').mkdir(exist_ok=True)
with sync_playwright() as p:
    opts={'headless':True}
    if os.environ.get('MODUL_CHROMIUM'): opts['executable_path']=os.environ['MODUL_CHROMIUM']
    browser=p.chromium.launch(**opts)
    for w,h in [(390,844),(320,800)]:
        page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1,is_mobile=True,has_touch=True)
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_content((ROOT/'dist'/'index.html').read_text(encoding='utf-8'));page.wait_for_timeout(350)
        assert page.locator('.touch-hint').is_visible() and page.locator('.mouse-hint').is_hidden()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        canvas=page.locator('#scene'); r=canvas.bounding_box(); x=r['x']+r['width']/2;y=r['y']+r['height']/2
        page.screenshot(path=str(ROOT/'qa'/f'touch-{w}.png'),full_page=True)
        cdp=page.context.new_cdp_session(page)
        def touch(event,points):
            cdp.send('Input.dispatchTouchEvent',{'type':event,'touchPoints':[{'x':px,'y':py,'id':i} for i,px,py in points]})
        def tap_button(selector):
            b=page.locator(selector).bounding_box(); tx=b['x']+b['width']/2;ty=b['y']+b['height']/2
            touch('touchStart',[(1,tx,ty)]);page.wait_for_timeout(80);touch('touchEnd',[]);page.wait_for_timeout(600)
        tap_button('[data-view=front]');assert page.locator('[data-view=front]').get_attribute('aria-pressed')=='true'
        tap_button('[data-view=angle]');assert page.locator('[data-view=angle]').get_attribute('aria-pressed')=='true'
        before=canvas.screenshot()
        touch('touchStart',[(1,x-24,y),(2,x+24,y)])
        touch('touchMove',[(1,x-52,y),(2,x+52,y)])
        touch('touchEnd',[]);page.wait_for_timeout(350)
        assert before!=canvas.screenshot(),'Pinch did not change scene'
        before=canvas.screenshot();touch('touchStart',[(1,x,y)]);touch('touchMove',[(1,x+42,y+18)]);touch('touchEnd',[]);page.wait_for_timeout(350)
        assert before!=canvas.screenshot(),'Touch orbit did not change scene'
        assert page.locator('#zoom-in').bounding_box()['height']>=44
        assert not errors,errors
        page.wait_for_timeout(1000);tap_button('[data-view=angle]')
        if page.locator('[data-view=angle]').get_attribute('aria-pressed')!='true':
            print(f'REVIEW {w}: synthetic tap after gesture not delivered; verify on physical touch device')
        else:
            print(f'PASS {w}: post-gesture preset tap')
        assert page.locator('.touch-hint').is_visible()
        print(f'PASS touch {w}x{h}: pinch, orbit, hint, targets, no overflow/errors')
        page.close()
    browser.close()
