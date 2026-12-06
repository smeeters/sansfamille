"""Hub assets: icon 400x400 + 3 screenshots of the English UI (real render, mocked sandbox, sample data)."""
import base64, io, json, subprocess, sys, time, threading, http.server, socketserver, functools, os
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

# --- icon 400x400
ic = Image.open('public/icon.png').convert('RGBA')
bg = Image.new('RGBA', (400, 400), (0x16, 0x14, 0x1D, 255))
g = ic.resize((288, 288), Image.NEAREST)
bg.alpha_composite(g, (56, 56))
bg.convert('RGB').save('hub/icon-400.png')

# --- sample before/after images (generic button, invented)
def btn(label, fill, txt):
    im = Image.new('RGB', (220, 90), (0xF4, 0xF4, 0xF6)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((20, 22, 200, 68), 10, fill=fill); d.text((110, 45), label, fill=txt, anchor='mm')
    b = io.BytesIO(); im.save(b, 'PNG'); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
BEFORE, AFTER = btn('Save changes', (0x9A, 0x9A, 0xA3), (255, 255, 255)), btn('Save changes', (0x3B, 0x5B, 0xDB), (255, 255, 255))

MOCK = """
(() => {
  const BEFORE = %(b)s, AFTER = %(a)s;
  const rows = [
    {id:'r1', name:'Button / Primary', status:'MATCH_UNIQUE', componentId:'c1', library:'Core UI', variantInfo:null, candidates:[]},
    {id:'r2', name:'Button / Primary', status:'MATCH_UNIQUE', componentId:'c1', library:'Core UI', variantInfo:null, candidates:[]},
    {id:'r3', name:'Card / Product', status:'SOURCE_PROBABLE', componentId:null, library:null, variantInfo:null,
     candidates:[{compId:'c9', name:'Card / Product tile', library:'Core UI', score:88, confidence:'medium', nodes:7, orphanNodes:7}]},
    {id:'r4', name:'Icon / Legacy', status:'AUCUN_MATCH', componentId:null, library:null, variantInfo:null, candidates:[]},
  ];
  const reply = (m) => setTimeout(() => window.postMessage(m, '*'), 30);
  window.addEventListener('message', (e) => {
    const m = e.data; if (!m || !m.cmd) return;
    if (m.cmd === 'scan') reply({type:'scan', summary:{page:'Checkout', scope:m.scope, instances:128, orphanRoots:4, orphanNodes:31, inScope:4, probable:1, ready:2}, rows});
    if (m.cmd === 'preview') reply({type:'preview', id:m.id, before:BEFORE, after:AFTER, problems:[], lines:[
      {code:'kept_text', text:'Save changes'}, {code:'kept_icon', name:'icon / check'}, {code:'kept_fill', layer:'label', token:true}, {code:'kept_visibility', layer:'badge', hidden:true}]});
    if (m.cmd === 'save') reply({type:'save', ok:true});
    if (m.cmd === 'undoBegin') reply({type:'undoBegin', ok:true});
    if (m.cmd === 'undoEnd') reply({type:'undoEnd', ok:true});
    if (m.cmd === 'harvestAll') reply({type:'harvestAll', data:{}});
    if (m.cmd === 'swap') reply({type:'swap', id:m.id, swapped:true, ok:true, appliedCount:4, idChanged:false, orderMatches:true, sizeOk:true});
  });
})();
"""

Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory='docs')
Handler.log_message = lambda *a, **k: None
srv = socketserver.TCPServer(('127.0.0.1', 0), Handler); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()

with sync_playwright() as p:
    br = p.chromium.launch()
    ctx = br.new_context(viewport={'width': 480, 'height': 760}, device_scale_factor=2, locale='en-US')
    pg = ctx.new_page()
    pg.add_init_script(MOCK % {'b': json.dumps(BEFORE), 'a': json.dumps(AFTER)})
    pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(600)
    pg.screenshot(path='hub/screenshot-1-start.png')
    pg.click('#scan'); pg.wait_for_timeout(500)
    pg.screenshot(path='hub/screenshot-2-orphans.png')
    pg.click('[data-a=preview] >> nth=0'); pg.wait_for_timeout(600)
    pg.locator('#row-r1').scroll_into_view_if_needed(); pg.evaluate("window.scrollTo(0, document.querySelector('#row-r1').offsetTop - 80)")
    pg.wait_for_timeout(200)
    pg.screenshot(path='hub/screenshot-3-preview.png')
    errs = []
    br.close()
srv.shutdown()
print('ok')
