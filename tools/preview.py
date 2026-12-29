"""Build an offline preview using the local catalog and uploaded PNGs."""
import base64
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
def read(path):
    return (root/path).read_text(encoding='utf8')
def inline(path, mime):
    return 'data:'+mime+';base64,'+base64.b64encode((root/path).read_bytes()).decode()

css = read('css/style.css')
for file in ['valley.svg','cursor.png','pressed.png']:
    css = css.replace('url('+file+')','url('+inline('css/'+file,'image/svg+xml' if file.endswith('svg') else 'image/png')+')')
game = read('js/game.mjs').replace('export ', '')
icons = read('js/icons.mjs').replace('export ', '')
main = read('js/main.js').split("from './game.mjs?",1)[1].split('\n',1)[1]
data = ','.join(read('data/'+name+'.json') for name in ('pool','daily-v1','daily-v2'))
main = main[:main.index('async function load(name)')]+'Promise.resolve(['+data+'])'+main[main.index('\n  .then((data)'):]
html = re.sub(r'<link rel="stylesheet" [^>]+>',lambda m:'<style>'+css+'</style>',read('index.html'))
html = html.replace('<script src="js/item-pngs.js"></script>', '<script>'+read('js/item-pngs.js')+'</script>')
html = re.sub(r'<script type="module" src="[^"]+"></script>',lambda m:'<script type="module">'+game+'\n'+icons+'\n'+main+'</script>',html)
html = html.replace('src="chest.svg"', 'src="'+inline('chest.svg','image/svg+xml')+'"')
(root.parent/'MapleGuessr-PNG.html').write_text(html,encoding='utf8')
