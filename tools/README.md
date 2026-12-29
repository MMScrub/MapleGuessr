# Running MapleGuessr locally

From the repository root, run `python -m http.server 8000` and open http://localhost:8000. The site is plain HTML, CSS, and JavaScript. Run the tests with `node --test tests/game.test.mjs`.

## Daily schedule and saves

Daily resets at midnight UTC. The day number selects five consecutive IDs in `data/daily-v1.json`. Keep that list fixed when importing gear. For a new rotation, publish a new version with an explicit UTC start date. Each browser saves a snapshot of the pool, bags and guesses. The old MapleLegends saves are left untouched and ignored. Endless uses separate progress. Version 1 expedition saves keep their boards and guesses when they move to version 2. The game looks up upgrade slots by equipment ID and grants enough credit to cover any hints already purchased.

## Updating the catalog

Use the [Classic database](https://github.com/Bromelda/maplestory-classic-database/tree/main/data) files from the same revision. Run `python tools/import.py ../maplestory-classic-database/data`, then review the diff and run the tests.

1. Match gear.json to items.json by unique positive gid. Check the name and equip level. The item's string id connects monsters.json and quests.json. Shops and recipes are on the item itself. Duplicate names or IDs require review. Upgrade slots come from `gear.json` → `stats.SLOTS`. The importer accepts nonnegative integers, including zero.
2. Check availability against [NiaMeowDB equipment](https://meowdb.com/msclassic/item-db/equipment). Add the gid to `data/review.json` with its exact name, confirmed monster IDs, NPC IDs, quest IDs or craft disciplines. Only use the marker "released" with separate evidence of availability and no verified source. Missing slot counts or source information stay null.
3. Check [NPC stock](https://meowdb.com/msclassic/npc-shops) and [recipe unlocks](https://meowdb.com/msclassic/crafting). The current craft cap is 9. Counted drops require positive rates and kill counts. All drops must also pass the review below. Event and unconfirmed quests are excluded. Reviewed rewards include Lucas's Reply, Biggs's Collection of Items and [John's quests](https://meowdb.com/msclassic/guides/jump-quests).
4. Record independently confirmed gaps in `data/supplement.json`. This covers [Forgotten Hollow](https://meowdb.com/msclassic/guides/forgotten-hollow-the-new-endgame-area) drops and Torin's stock, plus [Cromi from Malady](https://meowdb.com/msclassic/forum/guides/Grummash/cleric-meso-management-guide). Recheck those entries when the upstream tables change.

The catalog covers a verified subset of Classic gear. Items may have additional sources. The importer leaves the current pool in place if a daily ID is missing or fewer than 68 items pass review. Armor includes shields and earrings. Different colors are separate IDs. No level ranges are inferred.

## Attribution

Catalog data adapted from Bromelda's MapleStory Classic Database, Club FM and [MapleClassic Wiki](https://mapleclassic.wiki), with availability checks from NiaMeowDB. The adapted data is shared under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). MapleStory belongs to Nexon.

## Hearth and Hollow

[Nexon’s December notes](https://www.nexon.com/maplestory/news/update/49578/december-update-hearth-and-hollow-patch-notes) and [NiaDB’s summary](https://meowdb.com/msclassic/news/december-update-hearth-and-hollow-patch-notes) are the release references for `data/hearth.json`. The seven new weapons/shield records lack positive IDs in Bromelda. They use the negative of the NiaDB item page number as a local key, as does the seasonal hat. These are never game IDs. For example, -5701 means [Manhole Cover](https://meowdb.com/msclassic/item-db/5701). The import stops if a later release supplies an upstream ID so the saved key can be preserved deliberately.

Monster sources were checked against the community-confirmed NiaDB listings reported by MapleStory Classic for [Manhole Cover](https://maplestory-classic.com/items/manhole-cover), [Kaiser](https://maplestory-classic.com/items/kaiser), [Iron Truncheon](https://maplestory-classic.com/items/iron-truncheon), [Bardiche](https://maplestory-classic.com/items/bardiche), [Spiked Mace](https://maplestory-classic.com/items/spiked-mace), [Heavenpiercer](https://maplestory-classic.com/items/heavenpiercer) and [Drake](https://maplestory-classic.com/monsters/drake). The party quest rewards and the level 6 and 8 crafting recipes come from Nexon's notes. Rudolph's Horn is permanent gear from a seasonal quest.

The second fixed schedule starts 2026-12-30 at 00:00 UTC. Keep both daily JSON files immutable. New items become searchable on reload, while existing boards retain their original targets and guesses. Save version 3 refreshes source clues by ID once, preserving purchased hints.

## Source audit

Use the uploaded database ZIP as one snapshot. After extracting it, pass its data directory to the importer. Only released gear in the reviewed catalog is eligible. Published recipes at levels 1–9, normal confirmed quest rewards and choices, and reviewed shops are combined with the patch supplement. Duplicate entries are removed. Source coverage is partial. An item without a listed drop has no verified monster in this build.

The checked item–monster pairs in data/drops.json use item IDs and exact names. The community-confirmed records were cross-checked using the [Classic monster index](https://maplestory-classic.com/monsters), whose drop lists credit [NiaDB](https://meowdb.com/msclassic). The confirmedPage field is the last component of the monster page URL. Directly checked NiaDB entries use nia for the item page number and score for the visible score. These are snapshots, not a live vote feed. A nonpositive score, downvoted, disputed, or heavyDownvotes flag vetoes that pair across all inputs. Do not infer votes from missing fields. Recheck each future addition and omit unsupported reports. The importer will stop on a changed name or missing item ID.

## Item artwork

Run `python tools/icons.py path/to/uploaded.zip` and then `python tools/preview.py` to make a single-file preview in the parent folder. The local game reads js/item-pngs.js. Its keys must match unique positive gear IDs and exact names. Items with missing or broken PNGs show only their names and equipment details. Run `python -m unittest discover tests` for importer tests.

The uploaded archive's item artwork is attributed to NEXON, MapleStory. The data license does not establish permission for the PNGs. Reuse rights are unconfirmed. Review [Nexon’s guide](https://m.nexon.com/terms/1037) and [NiaDB’s reuse terms](https://meowdb.com/reuse) before distribution.
