# MapleGuessr

Find five pieces of MapleStory Classic World gear. The bag starts with 12 possible answers and grows to 64. Pick from the bag or search the whole catalog to test a theory. Each guess removes candidates that would have given different clues.

Run `python -m http.server 8000` here and open http://localhost:8000. The site is plain HTML, CSS, and JavaScript. Run the tests with `node --test tests/game.test.mjs`.

## Playing

Enter submits the highlighted suggestion. Arrow keys change the selection. Clicking a suggestion fills the search box. Each round allows six different guesses.

- ✓ means an exact value or a shared acquisition source.
- ≈ means within five levels, at least one shared class, the same equipment family, or the same kind of source. Arrows point toward the answer's level.
- × means different. A question mark means one side is unknown.
- The first ✓ or ≈ in each column earns one coin per round. Three coins buy a first letter. Coins carry between rounds.
- A win pays 1,000 points minus 100 per miss and 150 for a hint. Six misses break the streak and pay zero.

Daily resets at midnight UTC. The day number selects five consecutive IDs in `data/daily-v1.json`. Keep that list fixed when importing gear. For a new rotation, publish a new version with an explicit UTC start date. Each browser saves a snapshot of the pool, bags and guesses. The old MapleLegends saves are left untouched and ignored. Endless uses separate progress.

## Updating the catalog

Use the [Classic database](https://github.com/Bromelda/maplestory-classic-database/tree/main/data) files from the same revision. Run `python tools/import.py ../maplestory-classic-database/data`, then review the diff and run the tests.

1. Match gear.json to items.json by unique positive gid. Check the name and equip level. The item's string id connects monsters.json and quests.json. Shops and recipes are on the item itself. Duplicate names or IDs require review.
2. Check availability against [NiaMeowDB equipment](https://meowdb.com/msclassic/item-db/equipment). Add the gid to `data/review.json` with its exact name, confirmed monster IDs, NPC IDs, quest IDs or craft disciplines, and optionally a verified pair of NiaDB page number and trade status. Only use the marker "released" with separate evidence of availability and no verified source. Missing trade or source information stays null.
3. Check [NPC stock](https://meowdb.com/msclassic/npc-shops) and [recipe unlocks](https://meowdb.com/msclassic/crafting). The current craft cap is 9. Counted drops require positive rates and kill counts. Event and unconfirmed quests are excluded. Reviewed rewards include Lucas's Reply, Biggs's Collection of Items and [John's quests](https://meowdb.com/msclassic/guides/jump-quests).
4. Record independently confirmed gaps in `data/supplement.json`. This covers [Forgotten Hollow](https://meowdb.com/msclassic/guides/forgotten-hollow-the-new-endgame-area) drops and Torin's stock, plus [Cromi from Malady](https://meowdb.com/msclassic/forum/guides/Grummash/cleric-meso-management-guide). Recheck those entries when the upstream tables change.

This is a verified subset. An omitted source is not evidence that an item cannot drop there. Armor includes shields and earrings. Different colors are separate IDs. No level ranges are inferred.

Catalog data adapted from Bromelda's MapleStory Classic Database, Club FM and [MapleClassic Wiki](https://mapleclassic.wiki), with availability checks from NiaMeowDB. The adapted data is shared under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). MapleStory belongs to Nexon.
