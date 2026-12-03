// Select a random token from a GM-chosen set on the viewed scene.
if (!canvas.ready) return ui.notifications.warn("Open a scene first.");
const tokens = canvas.tokens.placeables
  .filter(token => token.actor && (game.user.isGM || token.isVisible))
  .sort((a, b) => a.name.localeCompare(b.name));
if (!tokens.length) return ui.notifications.warn("There are no eligible tokens on this scene.");
const escape = foundry.utils.escapeHTML;
const selected = await foundry.applications.api.DialogV2.wait({
  window: { title: "Random Target" },
  content: `<p>Choose the tokens that can be randomly targeted.</p>
    <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:.5rem">
      <button type="button" data-select="all">Select All Tokens</button>
      <button type="button" data-select="pcs">Select PCs</button>
      <button type="button" data-select="none">Clear Selection</button>
    </div>
    <div style="max-height:45vh;overflow-y:auto">
      ${tokens.map(token => `<label style="display:flex;align-items:center;gap:.5rem;padding:.25rem 0"><input type="checkbox" name="token" value="${escape(token.id)}" checked><img src="${escape(token.document.texture.src || '')}" width="32" height="32" style="object-fit:contain"><span>${escape(token.name)}</span></label>`).join('')}
    </div>`,
  buttons: [{ action: "roll", label: "Choose Random Target", default: true,
    callback: (_event, button) => [...button.form.querySelectorAll('input[name="token"]:checked')].map(input => input.value)
  }, { action: "cancel", label: "Cancel", callback: () => null }],
  rejectClose: false,
  render: (_event, dialog) => {
    const root = dialog.element;
    root.querySelectorAll('[data-select]').forEach(button => button.addEventListener('click', () => {
      root.querySelectorAll('input[name="token"]').forEach(input => {
        const token = tokens.find(candidate => candidate.id === input.value);
        input.checked = button.dataset.select === 'all' || (button.dataset.select === 'pcs' && token?.actor?.type === 'character');
      });
    }));
  }
});
if (!Array.isArray(selected)) return;
const choices = tokens.filter(token => selected.includes(token.id) && token.document.parent === canvas.scene);
if (!choices.length) return ui.notifications.warn("Select at least one token on the current scene.");
const roll = await new Roll(`1d${choices.length}`).evaluate();
const pick = choices[roll.total - 1];
pick.setTarget(true, { releaseOthers: true });
const list = choices.map((token, i) => `<li>${i === roll.total - 1 ? `<strong>${escape(token.name)}</strong>` : escape(token.name)}</li>`).join('');
await roll.toMessage({ flavor: `<strong>Random target:</strong> ${escape(pick.name)}<ol>${list}</ol>` });
