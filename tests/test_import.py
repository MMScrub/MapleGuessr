import json
from io import BytesIO
from pathlib import Path
from runpy import run_path
from unittest import TestCase
from zipfile import ZipFile

root = Path(__file__).resolve().parents[1]
collect = run_path(str(root/'tools/icons.py'))['collect']
reconcile = run_path(str(root/'tools/import.py'))['reconcile_drops']

class SourceImport(TestCase):
    def test_negative_report_overrides_confirmed_and_unknown_stays_null(self):
        for veto in [{'score':-0.25}, {'score':0}, {'heavyDownvotes':True,'score':1}, {'disputed':True}]:
            pool = [dict(id=1,name='A',sources=['Drop: Bat'])]
            row = dict(id=1,name='A',mob='Bat')
            reconcile(pool,[dict(row,confirmedPage='bat'),dict(row,**veto)])
            self.assertIsNone(pool[0]['sources'])

    def test_sources_are_additive_and_unique(self):
        pool = [dict(id=1,name='A',sources=['Shop: B','Craft: C','Drop: Bat'])]
        rows = [dict(id=1,name='A',mob=m,score=2) for m in ('Bat','Dog','Dog')]
        reconcile(pool,rows)
        self.assertEqual(pool[0]['sources'], ['Craft: C','Drop: Bat','Drop: Dog','Shop: B'])

    def test_wrong_name_rejected(self):
        with self.assertRaises(ValueError):
            reconcile([dict(id=1,name='A')],[dict(id=1,name='B',mob='Bat')])

    def test_icon_mapping(self):
        import base64
        png = (root/'css/cursor.png').read_bytes()
        with ZipFile(BytesIO(),'w') as archive:
            gear = [dict(gid=i,name='A') for i in (1,2,2,3,4,5,0,-8)]
            archive.writestr('db/data/gear.json',json.dumps(gear))
            for i in [1,2,3,4,0,-8]:
                archive.writestr(f'db/assets/item/{i}.png',png if i!=4 else b'bad')
            items = [dict(id=i,name='A' if i!=3 else 'B') for i in [1,2,3,4,5,0,-8]]
            result = collect(archive,items)
            self.assertEqual(list(result),['1'])
            self.assertEqual(base64.b64decode(result['1'].split(',')[1]),png)
