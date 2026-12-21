# Changelog

## 0.1.13

- Added **PF2e HUD** to open the selected token's PF2e HUD directly. Tested with
  Foundry 14.371 and PF2e HUD 2.57.1. Uses the module's internal diagnostic
  interface, which may change in future module releases.

## 0.1.12

- Added Random Target Selector with a custom hotbar icon.

## 0.1.11

- Added Filtered Shop Restock for PF2e shops using LoboWerewolf Shop.
- Added an optional tenfold ammunition quantity for restocks.

## 0.1.10

- Updated **Add Party to Scene** to arrange newly placed party tokens in a
  bottom-center line, one grid square in from the scene edge. Extra-wide
  parties wrap into additional rows above it.

## 0.1.9

- Made **Advanced Action Macro** executable by players from hotbar copies.
- Upgrades existing matching world macros to player-observer ownership when a
  GM loads the module.

## 0.1.8

- Renamed **Recall Knowledge** to **Lex's Recall Knowledge** and added a
  purpose-built hotbar icon.

## 0.1.7

- **Advanced Action Macro** is now available to players, limited to
  visible scene tokens they own. GMs can continue to choose any supported
  token.

## 0.1.6

- Fixed **Add Party to Scene** in D&D 5e: it now adds character Actors from
  `Actors → The Party` rather than every player-owned character in the world.
  Familiar and companion extras continue to be discovered from any matching
  Actor folder, including `Familiars/Companions`.

## 0.1.5

- Added **Recall Knowledge**, which opens Lex's Variant Rules' scene-aware
  Recall Knowledge picker before running PF2e Workbench's normal Recall
  Knowledge workflow.

## 0.1.4

- Added **Open Award Panel** and **Basic Actions for a Token** with custom
  hotbar icons. Open Award Panel is GM-only.

## 0.1.3

- Updated **Add Party to Scene** for Delta Green: it now places Actors from the
  `Party` folder and omits the PF2e familiar/companion picker.

## 0.1.2

- Added purpose-built SVG icons for Add Party to Scene, Populate Common Divine
  Spells, and WASD Movement Toggle.

## 0.1.1

- Replaced **Add Party to Scene** with the tested Season of Ghosts version. It uses the PF2e Party actor when available, offers individual familiar/companion selections, remembers those selections per user and world, and places prototype tokens safely within scene bounds.

## 0.1.0

- Initial release with the prepared Divine spell helper, Add Party to Scene,
  and WASD Movement Toggle macros.
