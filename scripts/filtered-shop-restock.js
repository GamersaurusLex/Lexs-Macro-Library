// Foundry v14 / PF2e. Shop API verified with LoboWerewolf Shop 2.3.3.
// References compendium items; existing stock metadata is preserved.
try {
  if (!game.user.isGM) throw new Error("Only a GM can restock shops.");
  if (game.system.id !== "pf2e") throw new Error("This macro requires PF2e.");
  const store = game.modules.get("shop")?.api?.data?.shops;
  const packs = [...game.packs.values()].filter(p => p.documentName === "Item" && p.visible).sort((a, b) => a.metadata.label.localeCompare(b.metadata.label));
  if (!store?.update || !packs.length) throw new Error("Enable Shop and an Item compendium first.");
  const {DialogV2} = foundry.applications.api;
  const escape = value => String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);
  const dialogId = "lex-filtered-shop-restock";
  const open = foundry.applications.instances.get(dialogId);
  if (open) { open.bringToFront(); return; }
  const shops = (await store.list()).sort((a, b) => a.name.localeCompare(b.name));
  if (!shops.length) throw new Error("Create a shop first.");
  const manager = [...foundry.applications.instances.values()].find(a => a.title === "Shop Manager");
  const selected = manager?.selectedShopId ?? shops[0].id;
  const types = {equipment: "General equipment", weapon: "Weapons", armor: "Armor", shield: "Shields", consumable: "Consumables", ammo: "Ammunition", backpack: "Containers", treasure: "Treasure"};
  const rarities = {common: "Common", uncommon: "Uncommon", rare: "Rare", unique: "Unique"};
  const checks = (options, prefix, initial) => Object.entries(options).map(([key, label]) => `<label><input type="checkbox" name="${prefix}_${key}" ${key === initial ? "checked" : ""}> ${label}</label>`).join(" ");
  const input = await DialogV2.input({
    id: dialogId, window: {title: "Filtered Shop Restock"}, position: {width: 620}, rejectClose: false,
    content: `<p>Choose a source and filters. Every selected type and rarity is included.</p>
      <div class="form-group"><label for="lex-shop">Shop</label><div class="form-fields">
      <select id="lex-shop" name="shop">${shops.map(s => `<option value="${escape(s.id)}" ${s.id === selected ? "selected" : ""}>${escape(s.name)}</option>`).join("")}</select></div></div>
      <div class="form-group"><label for="lex-pack">Compendium</label><div class="form-fields"><select id="lex-pack" name="pack">${packs.map(p => `<option value="${escape(p.collection)}" ${p.collection === "pf2e.equipment-srd" ? "selected" : ""}>${escape(p.metadata.label)} (${escape(p.collection)})</option>`).join("")}</select></div></div>
      <fieldset><legend>Item types</legend><div style="display:grid;grid-template-columns:1fr 1fr">${checks(types, "type", "equipment")}</div></fieldset>
      <fieldset><legend>Rarities</legend><div style="display:grid;grid-template-columns:1fr 1fr">${checks(rarities, "rarity", "common")}</div></fieldset>
      <div class="form-group"><label for="lex-magic">Magical status</label><div class="form-fields"><select id="lex-magic" name="magic"><option value="none" selected>Nonmagical only</option><option value="only">Magical only</option><option value="any">Both magical and nonmagical</option></select></div></div>
      <div class="form-group"><label for="lex-min-level">Minimum item level</label><div class="form-fields"><input id="lex-min-level" name="minLevel" type="number" min="0" max="30" step="1" value="0" required></div></div>
      <div class="form-group"><label for="lex-level">Maximum item level</label><div class="form-fields"><input id="lex-level" name="level" type="number" min="0" max="30" step="1" value="5" required></div></div>
      <div class="form-group"><label for="lex-quantity">Quantity to add per item</label><div class="form-fields"><input id="lex-quantity" name="quantity" type="number" min="1" max="9999" step="1" value="3" required></div></div>
      <div class="form-group"><label for="lex-ammo-ten">Add 10 times the quantity for ammunition</label><div class="form-fields"><input id="lex-ammo-ten" name="ammoTen" type="checkbox" checked></div><p class="hint">For example, quantity 3 adds 30 of each ammunition item.</p></div>
      <p>New items start at this quantity. Existing items gain this quantity. Infinite stock stays infinite. Prices and custom descriptions are preserved.</p>`,
    ok: {label: "Preview stock changes"}
  });
  if (!input) return;
  const quantity = Number(input.quantity), level = Number(input.level), minLevel = Number(input.minLevel);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 9999
    || !Number.isInteger(level) || level < 0 || level > 30 || !Number.isInteger(minLevel) || minLevel < 0 || minLevel > level) throw new Error("Enter whole-number levels (0–30), minimum no greater than maximum, and quantity (1–9999).");
  const selectedTypes = Object.keys(types).filter(key => input[`type_${key}`] === true);
  const selectedRarities = Object.keys(rarities).filter(key => input[`rarity_${key}`] === true);
  const pack = packs.find(p => p.collection === input.pack);
  if (!pack || !selectedTypes.length || !selectedRarities.length || !["none", "only", "any"].includes(input.magic)) throw new Error("Choose a compendium, at least one item type, at least one rarity, and magical status.");
  const original = await store.getById(input.shop);
  if (!original || !Array.isArray(original.stock)) throw new Error("The selected shop is unavailable.");
  const snapshot = JSON.stringify(original);
  const magicalTraits = new Set(["magical", "arcane", "divine", "occult", "primal"]);
  const eligible = item => selectedTypes.includes(item.type)
    && selectedRarities.includes(item.system?.traits?.rarity)
    && Number.isInteger(item.system?.level?.value)
    && item.system.level.value >= minLevel && item.system.level.value <= level
    && Array.isArray(item.system.traits.value);
  const index = await pack.getIndex({fields: ["type", "system.level.value", "system.traits.rarity", "system.traits.value"]});
  const candidates = index.filter(eligible);
  if (!candidates.length) { ui.notifications.info("No items match these filters."); return; }
  const documents = await pack.getDocuments({_id__in: candidates.map(i => i._id)});
  if (documents.length !== candidates.length) throw new Error("Some candidate items could not be loaded. Stock was not changed.");
  const items = documents.filter(d => {
    const magical = d.isMagical ?? d.system.traits.value.some(t => magicalTraits.has(t));
    return eligible(d) && (input.magic === "any" || magical === (input.magic === "only"));
  }).sort((a, b) => a.name.localeCompare(b.name));
  if (!items.length) { ui.notifications.info("No items match these filters."); return; }
  const stock = structuredClone(original.stock), changes = [];
  for (const item of items) {
    const itemQuantity = item.type === "ammo" && input.ammoTen === true ? quantity * 10 : quantity;
    const matches = stock.filter(s => s.itemUuid === item.uuid);
    if (matches.length > 1) { changes.push({name: item.name,action: "Skip duplicate stock rows",before: "—",after: "—"}); continue; }
    const existing = matches[0];
    if (existing?.isInfinite) { changes.push({name: item.name,action: "Keep infinite",before: "∞",after: "∞"}); continue; }
    if (existing) {
      const before = Number(existing.quantity);
      if (!Number.isSafeInteger(before) || before < 0 || !Number.isSafeInteger(before + itemQuantity)) throw new Error(`Invalid quantity for ${item.name}; fix it in Shops first.`);
      existing.quantity = before + itemQuantity;
      changes.push({name: item.name,action: "Add quantity",before,after: existing.quantity});
    } else {
      const coins = item.system.price.value;
      const price = coins.pp * 10 + coins.gp + coins.sp / 10 + coins.cp / 100;
      if (!Number.isFinite(price) || price < 0) throw new Error(`Cannot read the price for ${item.name}.`);
      stock.push({id: foundry.utils.randomID(),itemUuid: item.uuid,itemName: item.name,itemImg: item.img,
        itemType: item.type,quantity: itemQuantity,isInfinite: false,enabled: true,price,priceUnit: "gp",priceFromSystem: true});
      changes.push({name: item.name,action: "New item",before: "—",after: itemQuantity});
    }
  }
  const added = changes.filter(c => c.action === "New item").length;
  const increased = changes.filter(c => c.action === "Add quantity").length;
  const skipped = changes.length - added - increased;
  const confirmed = await DialogV2.confirm({
    id: dialogId,window: {title: `Restock Preview — ${original.name}`},position: {width: 700},rejectClose: false,
    content: `<p><strong>${escape(original.name)}</strong> · ${escape(pack.metadata.label)} (${escape(pack.collection)})</p>
      <p>${selectedTypes.map(t => escape(types[t])).join(", ")} · ${selectedRarities.map(r => escape(rarities[r])).join(", ")} · ${escape({none: "Nonmagical only", only: "Magical only", any: "Any magical status"}[input.magic])} · Levels ${minLevel}–${level} · Quantity +${quantity}${input.ammoTen && selectedTypes.includes("ammo") ? ` · Ammunition +${quantity * 10}` : ""}</p>
      <p><strong>${added} new items · ${increased} quantity increases · ${skipped} unchanged</strong></p>
      <div style="max-height:380px;overflow:auto"><table><thead><tr><th>Item</th><th>Change</th><th>Before</th><th>After</th></tr></thead>
      <tbody>${changes.map(c => `<tr><td>${escape(c.name)}</td><td>${escape(c.action)}</td><td>${escape(c.before)}</td><td>${escape(c.after)}</td></tr>`).join("")}</tbody></table></div>
      <p>Confirming downloads a backup of this shop, then saves these stock changes. Running this macro again adds the quantity again.</p>`,
    yes: {label: "Back up and apply restock"}, no: {label: "Cancel"}, defaultYes: false
  });
  if (!confirmed || !(added + increased)) return;
  const current = await store.getById(original.id);
  if (JSON.stringify(current) !== snapshot) throw new Error("This shop changed while the preview was open. Run the macro again for a fresh preview.");
  foundry.utils.saveDataToFile(JSON.stringify({world: game.world.id,shopModuleVersion: game.modules.get("shop").version,
    savedAt: new Date().toISOString(),shop: original}, null, 2), "application/json", `shop-backup-${original.id}-${Date.now()}.json`);
  if (!await store.update(original.id, {stock})) throw new Error("Shop reported a save failure. Check stock before retrying.");
  const saved = await store.getById(original.id);
  if (JSON.stringify(saved?.stock) !== JSON.stringify(stock)) throw new Error("Saved stock differs from the preview. Check the shop before retrying.");
  if (manager?.rendered) await manager.render({force: true});
  ui.notifications.info(`Restocked ${original.name}: ${added} new items, ${increased} quantity increases, ${skipped} unchanged.`);
} catch (error) {
  console.error("Filtered Shop Restock", error);
  ui.notifications.error(error.message);
}
