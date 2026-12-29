"""Build the local PNG dictionary from a user-supplied database ZIP."""
from base64 import b64encode
from collections import Counter
from pathlib import Path
import json
import sys
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]

def collect(archive, pool):
    paths = Counter(archive.namelist())
    roots = [s[:-len('data/gear.json')] for s in paths if s.endswith('data/gear.json')]
    if len(roots) != 1 or paths[roots[0]+'data/gear.json'] != 1:
        raise ValueError('Expected one gear catalog')
    root = roots[0]
    gear = json.loads(archive.read(root+'data/gear.json'))
    counts = Counter(g['gid'] for g in gear)
    names = {g['gid']:g['name'] for g in gear}
    result = {}
    for item in pool:
        gid = item['id']
        path = f'{root}assets/item/{gid}.png'
        if gid <= 0 or counts[gid] != 1 or names[gid] != item['name'] or paths[path] != 1:
            continue
        if archive.getinfo(path).file_size > 1000000:
            continue
        png = archive.read(path)
        if png.startswith(b'\x89PNG\r\n\x1a\n') and png.endswith(b'IEND\xaeB\x60\x82'):
            result[str(gid)] = 'data:image/png;base64,' + b64encode(png).decode('ascii')
    return result

if __name__ == '__main__':
    pool = json.loads((ROOT/'data/pool.json').read_text())
    with ZipFile(sys.argv[1]) as archive:
        icons = collect(archive,pool)
    (ROOT/'js/item-pngs.js').write_text('globalThis.mapleIcons = '+json.dumps(icons)+';\n')
    print(f'{len(icons)}/{len(pool)} icons')
    print('Text only:', ', '.join(i['name'] for i in pool if str(i['id']) not in icons))
