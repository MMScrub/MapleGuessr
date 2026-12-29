# Changelog

## Bag, hints and sharing · 2026-12-29

- The bag removes guesses and filters by level direction only. Use the five-level clue, class, category, upgrade slots and source to narrow the choices yourself.
- Combined acquisition clues into one source tile.
- Replaced the first-letter hint with an alphabetical split. After a miss with at least six items left, spend three coins and 150 points to keep the half containing the answer. You can buy it once per round, and at least three items remain immediately after purchase.
- The free name clue appears only after you guess an item with the same attributes as the answer.
- Added a spoiler-free results card with five rows of six squares and a bulb for each round where you bought a hint.

## Item artwork and source clues · 2026-12-29

- Added Classic World item icons for 377 of the 391 items. The other 14 show their names and details. A broken image no longer leaves an empty frame.
- Each acquisition method now has its own clue. Crafting recipes appear in yellow. The bag uses each source clue to narrow the remaining choices.
- Reviewed the equipment sources and refreshed saved clues without changing answers or guesses.

## Equipment and icons · 2026-12-28

- Added 17 pieces of Classic World gear, bringing the catalog to 391. Look for Manhole Cover, Kaiser, Firefly Earrings and the four Antennae variants.
- Added original pixel icons to the bag, search suggestions, guess history and answer reveal. Individual items can use a custom PNG matched by item ID.
- The new Daily rotation starts December 30, 2026 at 00:00 UTC. New Endless runs use the expanded catalog right away. Rounds already in progress keep their answers, guesses and clues.

## Expedition · 2026-12-28

### Added

- Five-round Daily and Endless runs. Narrow the bag with each guess and spend coins on a first-letter hint.
- Typo-tolerant search with keyboard selection and full item names on mobile.
- A custom mouse cursor that changes when you press the left button. The search field keeps its text cursor.

### Changed

- Rebuilt the equipment catalog with reviewed MapleStory Classic World weapons, armor and acquisition sources.
- Replaced tradability with upgrade slots. A check means the same count. Arrows tell you whether the answer has more or fewer slots.
- Daily answers follow a fixed list of equipment IDs and reset at midnight UTC.

### Fixed

- Completed rounds survive reloads and reject extra guesses. Invalid saves no longer block startup.
- Earlier Expedition saves keep their bags, guesses and purchased hints when switching to upgrade slots.
- Missing source information now shows a question mark and earns no match credit.
- Versioned the game scripts, styles and equipment data so returning players get matching files after an update.

## [0.3.2] – 2026-02-08
### Added
- Mobile-friendly table scaling with column clipping (ellipsis)
- Source badges as the initial hint (badge-only), with cumulative hint progression
- Wordle-style share output (last 6 guesses + total guess count)
- Multi-tag source badges with deterministic ordering and truncation

### Changed
- Search now matches category terms across all playable items
- Drop/source formatting prioritizes matching mobs
- Equipment title display and general UI polish for mobile layouts

### Fixed
- Yellow highlight for partial source tag overlap
- Search misses for Eye/Face accessory class types due to normalization issues

---

## [0.3.1] – 2026-02-06
### Added
- Equipment title display
- Cumulative hint behavior (hints no longer replace previous ones)
- Earlier Weapon/Armor/Accessory hint stage
- Category-aware search terms (e.g., "claw", "pendant")

### Changed
- Drop/source formatting improved (multi-tag handling, ordering, truncation)
- Drop/source column width capped with ellipsis and mobile scaling
- The item data sheet was fully overhauled for accuracy and future additions

### Fixed
- Exact source matches now consistently highlight green

---

## [0.3.0] – 2026-02-05
### Added
- Daily mode as default with Endless mode toggle
- Next Item control for Endless mode
- Settings modal with live updates
- Shareable results output
- Wordle-style share grid (6-row cap with summary line)
- Progressive multi-stage hint system with configurable settings
- Abbreviated class display toggle
- Expanded source badge logic including [Event] and [PQ]

### Changed
- Level comparison logic updated: ±20 range for yellow (near match)
- Drop source logic refactored for multi-tag badges and ordered lists
- Item data sheet fully overhauled for accuracy
- Cosmetic color and gender variants consolidated for fair gameplay

### Fixed
- Settings refresh inconsistencies
- Guess counter desynchronization issues

---

## [0.2.5] – 2026-02-03
### Changed
- Replaced **Stackable** column with **Classes**

### Fixed
- Item class comparison logic (exact / partial / none)
- Cleaned item pool to equipable items only
- Stability issues following category and filtering refactors
- UI and table alignment inconsistencies
- Items failing to appear in search results

---

## [0.2.4] – 2025-08-11
### Added
- Equip Level represented as ranges (min–max)
- Range-based feedback:
  - Green for overlapping ranges
  - Yellow for ranges within ±5
  - Red for distant ranges
- Visual indicators (✓ / ↑ / ↓) for level comparisons

### Changed
- Retained all v0.2.3 quality-of-life improvements

---

## [0.2.3] – 2025-08-10
### Added
- Mode indicator
- Guess counter
- Partial name match highlighting
- Colored source badges by drop type
- Collapsible “How to Play” section

### Changed
- Refined drop source color logic
- UI layout and spacing improvements

---

## [0.2.2] – 2025-08-10
### Added
- Source-type badges in Dropped By column ([Mob], [Gachapon], [PQ])
- Badge-aware color feedback for drop sources

### Changed
- Updated “How to Play” to document badge behavior
- Improved input auto-focus behavior after guesses

### Fixed
- Correct guess row highlighting
- Drop source feedback accuracy (mob vs gachapon vs incorrect)

---

## [0.2.0] – 2025-08-10
### Added
- Equip Level column with up/down indicators and ±5 yellow threshold
- Crimson Arcglaive as a post-v62/custom item
- Collapsible “How to Play” section

### Improved
- Input auto-focus after each guess
- Correct guess row highlighting
- Drop source feedback clarity