# Lex's Macro Library

Enable this module, open **Compendium Packs → Lex's Macros**, and drag an
entry to a hotbar. Each macro states its system and permission requirements.

Current entries:

- **PF2e HUD** (PF2e HUD required) opens the selected token's HUD directly.
  Select a token, close its actor sheet, and run the macro. Tokens already shown
  in the persistent HUD remain subject to PF2e HUD's normal eligibility rules.
  Tested with Foundry 14.371 and PF2e HUD 2.57.1. This uses PF2e HUD's internal
  diagnostic interface and may require an update after module changes. It
  restores the prior debug configuration and does not modify actor or token data.
- **Random Target Selector** chooses a random target from individually selected
  scene tokens, with shortcuts for all tokens or player characters.
- **Filtered Shop Restock** (GM, PF2e, LoboWerewolf Shop) previews filtered
  compendium stock changes, backs up the shop, and adds the selected quantity.
  Repeating a confirmed restock adds the quantity again. The optional,
  default-on ammunition multiplier adds ten times the selected quantity.
- **Populate Common Divine Spells** for PF2e prepared Divine spellcasters. It
  uses a selected character token when a GM runs it; otherwise it resolves an
  owned eligible character for the player running it.
- **Add Party to Scene** adds party Actors to the active Scene from their
  prototype tokens. In PF2e, it uses the Party actor; in D&D 5e, it uses
  character Actors from the `The Party` folder; in Delta Green, it places every Actor from the
  `Party` folder. In PF2e and D&D 5e, it offers extras from any Actor folder
  whose name includes Familiar or Companion. Newly placed tokens start in a
  bottom-center line, one grid square in from the scene edge; very wide
  groups wrap into rows above it.
- **WASD Movement Toggle** switches between Foundry's defaults and a movement
  layout using WASD, arrow keys, and the number pad.
- **Open Award Panel** opens the Lex's Variant Rules award panel for the GM.
- **Advanced Action Macro** lets a GM pick any supported token on the
  viewed scene, or lets a player pick one of their visible owned tokens, then
  opens PF2e Workbench's Basic Action Macros for it.
- **Lex's Recall Knowledge** opens Lex's Variant Rules' scene-aware subject and
  target picker, then runs PF2e Workbench's normal Recall Knowledge workflow.
