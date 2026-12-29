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

def accepted_drop(row):
    # A negative or disputed report vetoes the same pair from every input.
    if row.get('downvoted') or row.get('disputed') or row.get('heavyDownvotes'):
        return False
    if 'score' in row:
        return type(row['score']) in (float, int) and row['score'] > 0
    return bool(row.get('confirmedPage'))

def reconcile_drops(pool, rows):
    catalog = unique(pool, 'id')
    accepted, rejected = set(), set()
    for row in rows:
        gid = row['id']
        if gid not in catalog or catalog[gid]['name'] != row['name'] or not row['mob'].strip():
            raise ValueError(f'Check drop identity: {row}')
        pair = (gid, row['mob'])
        (accepted if accepted_drop(row) else rejected).add(pair)
    approved = defaultdict(set)
    for gid, mob in accepted - rejected:
        approved[gid].add(mob)
    for i in pool:
        names = approved[i['id']].copy()
        values = set()
        for source in i['sources'] or []:
            if source.startswith('Drop: '):
                mob = source[6:].split(' (')[0]
                if mob not in names:
                    continue
                names.remove(mob)
            values.add(source)
        values.update('Drop: '+m for m in names)
        i['sources'] = sorted(values) or None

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
    review = dict(review)
    patch = read(ROOT/'data', 'hearth')
    for item in patch:
        if 'gid' in item:
            key = str(item['gid'])
            if key in review or key in extra:
                raise ValueError(f'Reconcile duplicate patch item {key}')
            review[key] = [item['name'], ['hearth']]
            extra[key] = ['hearth', item['source']]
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
        verified = sorted({value for key,value in candidates
                           if key in allowed or value.startswith(('Craft: ', 'Quest: '))})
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
    # Negative keys identify NiaDB records. Never join the shared gid 0.
    for item in patch:
        if 'nia' not in item:
            continue
        name = item['name']
        matches = [g for g in gear if g['name'].casefold() == name.casefold()]
        if len(matches) > 1 or any(g['gid'] or g['level'] != item['level'] for g in matches):
            raise ValueError(f'Review new upstream ID or ambiguous record for {name}')
        group = 'Armor' if item['category'] in ('Shield', 'Hat') else 'Weapon'
        result.append(dict(id=-item['nia'],name=name,level=item['level'],job=item['job'],
            group=group,category=item['category'],slots=item['slots'],sources=[item['source']]))
    if len(unique(result,'id')) != len(result) or len(unique(result,'name')) != len(result):
        raise ValueError('Duplicate item in the merged catalog')
    reconcile_drops(result, read(ROOT/'data', 'drops'))
    return result

if __name__ == '__main__':
    pool = convert(Path(sys.argv[1]),read(ROOT/'data','review'))
    missing = set(read(ROOT/'data','daily-v1') + read(ROOT/'data','daily-v2')) - {i['id'] for i in pool}
    if missing:
        sys.exit(f'Daily schedule would lose IDs {sorted(missing)}. Pool unchanged.')
    if len(pool)<68:
        sys.exit('Too few items. Pool unchanged.')
    (ROOT/'data/pool.json').write_text('[\n'+',\n'.join(json.dumps(i, separators=(',',':')) for i in pool)+'\n]\n')
    print(len(pool),Counter(i['group'] for i in pool),Counter(s.split(':')[0] for i in pool for s in i['sources'] or []))
    print('Known upgrade slots:',sum(i['slots'] is not None for i in pool))
