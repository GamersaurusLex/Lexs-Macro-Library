const token = canvas.tokens?.controlled[0];
if (!token) return ui.notifications.warn("Select a token first.");
if (!game.modules.get("pf2e-hud")?.active) {
  return ui.notifications.warn("PF2e HUD is not enabled in this world.");
}

// PF2e HUD 2.57.1 internal diagnostic interface; may change in future releases.
const debugKey = "pf2e-hud";
const hadDebugSetting = Object.hasOwn(CONFIG.debug, debugKey);
const previousDebug = CONFIG.debug[debugKey];
try {
  CONFIG.debug[debugKey] = true;
  const hud = game.hud?.debug?.huds?.token;
  if (typeof hud?.setToken !== "function") {
    return ui.notifications.error("This PF2e HUD version does not expose the expected token HUD interface.");
  }
  if (!hud.isValidToken(token)) {
    return ui.notifications.warn("PF2e HUD cannot display this token. Close its actor sheet and check whether it is already shown in the persistent HUD.");
  }
  hud.setToken(token);
} catch (error) {
  console.error("PF2e HUD macro:", error);
  ui.notifications.error("Could not open PF2e HUD. See the browser console for details.");
} finally {
  if (hadDebugSetting) CONFIG.debug[debugKey] = previousDebug;
  else delete CONFIG.debug[debugKey];
}
