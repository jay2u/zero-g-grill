"""Turns the single-file game into the installable site for Cloudflare Pages."""
import hashlib,json,os,shutil
S='site/';os.makedirs(S,exist_ok=True);h=open('index.html').read()
def r(a,b):
    global h
    assert h.count(a)==1,(a[:80],h.count(a));h=h.replace(a,b)
faces='';fonts=[]
for f,n,ws in[('bungee','Bungee',[400]),('pixelify-sans','Pixelify Sans',[500,700]),('rubik','Rubik',[500,700,800])]:
    for w in ws:
        o=f'{f}-{w}.woff2';shutil.copy(f'node_modules/@fontsource/{f}/files/{f}-latin-{w}-normal.woff2',S+o);fonts.append(o)
        faces+=f"@font-face{{font-family:'{n}';font-weight:{w};font-display:swap;src:url({o}) format('woff2')}}\n"
shutil.copy('node_modules/three/build/three.min.js',S+'three-0.159.0.min.js')
# the fonts' licenses travel with the fonts
for f in('bungee','pixelify-sans','rubik'):shutil.copy(f'node_modules/@fontsource/{f}/LICENSE',S+f'OFL-{f}.txt')
i=h.index('<link rel="stylesheet" href="https://fonts.googleapis.com');j=h.index('>',i)+1
h=h[:i]+'''<meta name="description" content="Run a burger grill on a run-down space station. Build orders on a conveyor belt, grill, fry, pour and wash up.">
<meta name="theme-color" content="#86dcc6">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="favicon.png" type="image/png"><link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="apple-mobile-web-app-title" content="Zero-G Grill"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">
<style>
'''+faces+'''html,body{overscroll-behavior:none}body{padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
</style>'''+h[j:]
r('content="width=device-width,initial-scale=1"','content="width=device-width,initial-scale=1,viewport-fit=cover"')
r('https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.min.js','three-0.159.0.min.js')
# the install card, on the new game screen and in the Kitchen tab
r("'All on: each morning you pick three of the six for the counter.'][S.grill+S.fries+S.drinks+S.plates+S.oven+S.shake]}</p></div></div>`;","'All on: each morning you pick three of the six for the counter.'][S.grill+S.fries+S.drinks+S.plates+S.oven+S.shake]}</p></div></div>${appCard()}`;")
r('<button id="fresh">Start a new game</button>`;','${appCard()}<button id="fresh">Start a new game</button>`;')
r("\nconst faceOf=","""
/* ---------- installable app (only on the website) ---------- */
let askInstall=null;const asApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,ios=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const appCard=()=>asApp()?'':askInstall?'<div class="card"><p>Play full screen and offline.</p><button id="install" style="width:100%;margin-top:8px">Install the app</button></div>':ios()?'<div class="card"><b>Install as an app</b><p>Tap the Share button, then “Add to Home Screen”. It works offline too.</p></div>':'';
addEventListener('beforeinstallprompt',e=>{e.preventDefault();askInstall=e;if(S&&phase==='plan'&&(!S.begun||tab==='gear'))plan(1)});
addEventListener('appinstalled',()=>{askInstall=null;if(S&&phase==='plan')plan(1)});
if('serviceWorker'in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
/* ask the browser not to clear saved games when storage runs low */
if(asApp())navigator.storage?.persist?.().catch(()=>{});
const faceOf=""")
r(" else if(b.id==='preset')preset();"," else if(b.id==='install'){const q=askInstall;askInstall=null;q?.prompt();return plan(1)}\n else if(b.id==='preset')preset();")
open(S+'index.html','w').write(h)
open(S+'404.html','w').write('<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Not found</title><body style="font:700 20px system-ui;background:#171034;color:#fff6e4;display:grid;place-items:center;min-height:90vh;text-align:center"><p>Nothing on the belt here.<br><a style="color:#86dcc6" href="/">Back to the grill</a></p></body></html>')
json.dump({"id":"/","name":"Zero-G Grill","short_name":"Zero-G Grill","description":"Run a burger grill on a run-down space station.","start_url":"./","scope":"./","display":"standalone","orientation":"any","background_color":"#171034","theme_color":"#86dcc6","lang":"en","categories":["games"],
 "icons":[{"src":f"{k}-{s}.png","sizes":f"{s}x{s}","type":"image/png","purpose":p} for k,p in(("icon","any"),("maskable","maskable")) for s in(192,512)]},open(S+'manifest.webmanifest','w'),indent=1)
os.makedirs(S+'tunes',exist_ok=True);shutil.copy('tunes/sunday-in-the-marina.mp3',S+'tunes/')
files=['tunes/sunday-in-the-marina.mp3','manifest.webmanifest','three-0.159.0.min.js','icon-192.png','icon-512.png','apple-touch-icon.png','favicon.png']+fonts
v=hashlib.sha256(b''.join(open(S+f,'rb').read() for f in['index.html']+files)+open('sw.src.js','rb').read()).hexdigest()[:12]
open(S+'sw.js','w').write(open('sw.src.js').read().replace('__VERSION__',v).replace('__FILES__',json.dumps(['./']+files)))
left=[x for x in('googleapis','jsdelivr','gstatic') if x in h];print('version',v,'outside hosts left:',left)
