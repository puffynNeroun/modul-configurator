"""Regression: every material/width combination keeps toolbar and label rows fixed."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
ROOT=Path(__file__).resolve().parents[1]
html=(ROOT/'dist'/'index.html').read_text(encoding='utf-8')
(ROOT/'qa').mkdir(exist_ok=True)
with sync_playwright() as p:
    opts={'headless':True}
    if os.environ.get('MODUL_CHROMIUM'): opts['executable_path']=os.environ['MODUL_CHROMIUM']
    browser=p.chromium.launch(**opts)
    for touch in ((True,) if os.environ.get("MODUL_TOUCH_ONLY") else (False,True)):
        for w in tuple(map(int,os.environ.get("MODUL_LAYOUT_WIDTHS","320,360,375,390,414,430,700,701,768,900,901,1024,1050,1051,1440").split(","))):
            page=browser.new_page(viewport={'width':w,'height':900},device_scale_factor=1,is_mobile=touch,has_touch=touch)
            page.set_content(html)
            def geometry():
                return page.evaluate('''() => {
                    const q=s=>document.querySelector(s).getBoundingClientRect();
                    const st=q('.stage'), b=q('.view-controls'), l=q('.model-label'),h=q('.drag-hint');
                    return {x:b.x-st.x,y:b.y-st.y,w:b.width,h:b.height,labelY:l.y-st.y,labelHeight:l.height, contained:b.left>=st.left&&b.right<=st.right&&b.bottom<=h.top&&l.left>=st.left&&l.right<=st.right, overlap:l.right>b.left&&l.left<b.right&&l.top<b.bottom&&l.bottom>b.top, overflow:document.documentElement.scrollWidth>innerWidth};
                }''')
            baseline=geometry()
            assert baseline['contained'] and not baseline['overlap'] and not baseline['overflow'],(w,touch,baseline)
            for mat in ('walnut','oak','white'):
                for width in (120,140,160):
                    page.locator(f'#materials [data-value={mat}]').evaluate('(b)=>b.click()')
                    page.locator(f'#widths [data-value="{width}"]').evaluate('(b)=>b.click()')
                    assert geometry()==baseline,(w,touch,mat,width,baseline,geometry())
            if touch and w in (320,390):
                page.screenshot(path=str(ROOT/'qa'/f'layout-{w}.png'),full_page=True)
            print(f'PASS width={w} touch={touch} 9 combinations',flush=True)
            page.close()
    browser.close()
