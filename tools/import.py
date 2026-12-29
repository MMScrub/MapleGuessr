"""python tools/import.py path/to/maplestory-classic-database/data"""
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
def read(folder, key):
    return json.loads((folder / (key + '.json')).read_text(encoding='utf8'))

def unique(rows, key):
    counts = Counter(r[key] for r in rows)
    return {r[key]: r for r in rows if r[key] and counts[r[key]] == 1}

def convert(folder, review):
    gear = read(folder, 'gear')
    items = read(folder, 'items')
    by_gid = unique(items, 'gid')
    by_id = unique(items, 'id')
    sources = defaultdict(list)
    for monster in read(folder, 'monsters'):
        for drop in monster['drops']:
            if (drop.get('kills') or 0) > 0 and (drop.get('rate') or 0) > 0:
                sources[drop['item']].append((monster['id'], 'Drop: '+monster['name']))
    for quest in read(folder, 'quests'):
        if quest.get('unconfirmed') or quest.get('event'):
            continue
        for reward in quest['rewards'] + quest['choice']:
            sources[reward['item']].append((quest['id'], 'Quest: '+quest['name']))
    result = []
    extra = read(ROOT/'data','supplement')
    names = Counter(g['name'].casefold() for g in gear)
    for gid, g in sorted(unique(gear,'gid').items()):
        row = review.get(str(gid))
        if not row:
            continue
        name, allowed, *_ = row
        i = by_gid.get(gid)
        if (not 1000000 <= gid < 2000000 or not i or i['type'] != 'Equip'
            or by_id.get(i['id']) is not i or names[name.casefold()] != 1
            or name != g['name'] or name != i['name']
            or 'elemental wand' in name.casefold() or not i['category']
            or g['job'] not in range(16) or not isinstance(g['level'], int)
            or i['level'] not in (None, g['level'])):
            print('Check identity or attributes:',gid,name,file=sys.stderr)
            continue
        candidates = sources[i['id']].copy()
        for shop in i['shops'] or []:
            candidates.append((shop['npc'],f"Shop: {shop['name']} ({shop['town']})"))
        for recipe in i['crafts'] or []:
            if 1 <= recipe['level'] <= 9:
                candidates.append((recipe['skill'],f"Craft: {recipe['skill']} Lv {recipe['level']}"))
        if str(gid) in extra:
            key,label = extra[str(gid)]
            candidates = [(k,v) for k,v in candidates if k != key] + [(key,label)]
        verified = sorted({value for key,value in candidates if key in allowed})
        if not verified and 'released' not in allowed:
            print('No current release evidence:',gid,name,file=sys.stderr)
            continue
        slots = (g.get('stats') or {}).get('SLOTS')
        if type(slots) is not int or slots < 0:
            slots = None
        result.append(dict(id=gid,name=name,level=g['level'],job=g['job'],
            group='Weapon' if g['slot']=='weapon' else 'Armor',
            category=i['category'],slots=slots,
            sources=verified or None))
    return result

if __name__ == '__main__':
    pool = convert(Path(sys.argv[1]),read(ROOT/'data','review'))
    missing = set(read(ROOT/'data','daily-v1')) - {i['id'] for i in pool}
    if missing:
        sys.exit(f'Daily schedule would lose IDs {sorted(missing)}. Pool unchanged.')
    if len(pool)<68:
        sys.exit('Too few items. Pool unchanged.')
    (ROOT/'data/pool.json').write_text('[\n'+',\n'.join(json.dumps(i, separators=(',',':')) for i in pool)+'\n]\n')
    print(len(pool),Counter(i['group'] for i in pool),Counter(s.split(':')[0] for i in pool for s in i['sources'] or []))
    print('Known upgrade slots:',sum(i['slots'] is not None for i in pool))
