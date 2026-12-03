#!/usr/bin/env python3
"""Frontend part 3: admin panels for VPS/game pricing, discounts, free VPS plans."""
path = 'public/app.js'
text = open(path, encoding='utf-8').read()

# ---------------------------------------------------------------- 1. admin nav
old_nav = """const ADMIN_NAV = [
  ['overview','Overview','grid','/admin'],['orders','Orders','cart','/admin/orders'],['customers','Customers','users','/admin/customers'],['games','Game catalog','bolt','/admin/games'],['monitoring','Monitoring','activity','/admin/monitoring'],['integrations','Integrations','link','/admin/integrations'],['catalog','Plan catalog','layers','/admin/catalog']
];"""
new_nav = """const ADMIN_NAV = [
  ['overview','Overview','grid','/admin'],['orders','Orders','cart','/admin/orders'],['customers','Customers','users','/admin/customers'],['games','Game pricing','bolt','/admin/games'],['vps','VPS pricing','server','/admin/vps'],['discounts','Discount codes','wallet','/admin/discounts'],['freeplans','Free VPS plans','plus','/admin/freeplans'],['monitoring','Monitoring','activity','/admin/monitoring'],['integrations','Integrations','link','/admin/integrations'],['catalog','Plan catalog','layers','/admin/catalog']
];"""
assert old_nav in text
text = text.replace(old_nav, new_nav, 1)

# ---------------------------------------------------------------- 2. client nav gets VPS
old_cnav = """const CLIENT_NAV = [
  ['overview','Overview','grid','/console'],['services','Services','server','/console/services'],['games','Game servers','bolt','/console/games'],['orders','Orders','cart','/console/orders'],['monitoring','Monitoring','activity','/console/monitoring'],['settings','Account settings','settings','/console/settings']
];"""
new_cnav = """const CLIENT_NAV = [
  ['overview','Overview','grid','/console'],['services','Services','server','/console/services'],['vps','My VPS','server','/console/vps'],['games','Game servers','bolt','/console/games'],['orders','Orders','cart','/console/orders'],['monitoring','Monitoring','activity','/console/monitoring'],['settings','Account settings','settings','/console/settings']
];"""
assert old_cnav in text
text = text.replace(old_cnav, new_cnav, 1)

# ---------------------------------------------------------------- 3. admin data fetch
old_fetch = """    else if(section==='games') data=await api('/games');"""
new_fetch = """    else if(section==='games') data=await api('/games');
    else if(section==='vps') data=await api('/vps');
    else if(section==='discounts') data=await api('/admin/discounts');
    else if(section==='freeplans') data=await api('/vps');"""
assert old_fetch in text
text = text.replace(old_fetch, new_fetch, 1)

# ---------------------------------------------------------------- 4. allowed admin sections
old_allowed = "    const allowed=['orders','customers','monitoring','integrations','catalog','games'];"
new_allowed = "    const allowed=['orders','customers','monitoring','integrations','catalog','games','vps','discounts','freeplans'];"
assert old_allowed in text
text = text.replace(old_allowed, new_allowed, 1)

old_callowed = "    const allowed=['services','games','orders','monitoring','settings'];"
new_callowed = "    const allowed=['services','vps','games','orders','monitoring','settings'];"
assert old_callowed in text
text = text.replace(old_callowed, new_callowed, 1)

# ---------------------------------------------------------------- 5. admin sections: games pricing, vps pricing, discounts, free plans
old_games_admin = """  } else if(section==='games') {
    const games=data.games||[];
    const activeGames=games.filter((game)=>game.plans.some((plan)=>plan.active)).length;
    body=`${consolePageHeader('Game catalogue','Review the '+games.length+' game pages and the pricing behind every tier.','<a class="btn btn-outline btn-sm" href="#/games">Public game pages '+icon('arrow')+'</a>')}<div class="console-note warning"><span>ⓘ</span><span>Prices edited here appear on the public game pages and in the customer console. Game servers are not provisioned until a provider is connected.</span></div><section class="panel"><div class="panel-head"><div><h3>All titles</h3><p>${activeGames} of ${games.length} titles listed</p></div></div><div class="table-wrap"><table class="data-table admin-game-table"><thead><tr><th>Game</th><th>Genre</th><th>Starter</th><th>Performance</th><th>Pro</th><th>Slots</th><th></th></tr></thead><tbody>${games.map((game)=>`<tr><td><strong>${escapeHtml(game.shortName)}</strong><span class="table-sub">${escapeHtml(game.edition)}</span></td><td>${escapeHtml(game.genre)}</td>${game.plans.map((plan)=>`<td><strong>${money(plan.priceMonthly)}</strong><span class="table-sub">${plan.memoryGb} GB · ${plan.diskGb} GB</span></td>`).join('')}<td>${game.plans[0].slots}–${game.plans[2].slots}</td><td><a class="btn btn-outline btn-sm" href="#/games/${escapeHtml(game.slug)}">Open ${icon('arrow')}</a></td></tr>`).join('')}</tbody></table></div></section>`;
  } else if(section==='integrations') {"""

new_games_admin = """  } else if(section==='games') {
    const games=data.games||[];
    const activeGames=games.filter((game)=>game.plans.some((plan)=>plan.active)).length;
    body=`${consolePageHeader('Game pricing','Change the price of every tier on every one of the '+games.length+' game pages.','<a class="btn btn-outline btn-sm" href="#/games">Public game pages '+icon('arrow')+'</a>')}<div class="console-note warning"><span>ⓘ</span><span>Prices edited here appear on the public game pages, the comparison table and the customer console. Game servers are not provisioned until a provider is connected.</span></div><section class="panel"><div class="panel-head"><div><h3>All titles and tiers</h3><p>${activeGames} of ${games.length} titles listed</p></div></div><div class="price-editor-list">${games.map((game)=>`<div class="price-editor"><div class="price-editor-head"><div><strong>${escapeHtml(game.shortName)}</strong><span>${escapeHtml(game.genre)} · ${escapeHtml(game.edition)}</span></div><a class="btn btn-outline btn-sm" href="#/games/${escapeHtml(game.slug)}">Open page ${icon('arrow')}</a></div><div class="price-editor-grid">${game.plans.map((plan)=>`<form data-form="product-price" data-product-id="${escapeHtml(plan.productId)}" class="price-editor-item"><label>${escapeHtml(plan.label)}<small>${plan.slots} slots · ${plan.memoryGb} GB</small></label><div class="price-editor-input"><span>$</span><input name="priceMonthly" type="number" step="0.01" min="0" value="${Number(plan.priceMonthly).toFixed(2)}" required></div><button class="btn btn-outline btn-sm" type="submit">Save</button><div class="form-error span-all" role="alert"></div></form>`).join('')}</div></div>`).join('')}</div></section>`;
  } else if(section==='vps') {
    const families=data.families||[];
    const allPlans=families.flatMap((family)=>family.plans.map((plan)=>({ ...plan, familyName:family.name })));
    body=`${consolePageHeader('VPS pricing','Change the price of every KVM, LXC, Docker, bare metal, storage and Windows RDP plan.','<a class="btn btn-outline btn-sm" href="#/vps">Public VPS pages '+icon('arrow')+'</a>')}<div class="console-note warning"><span>ⓘ</span><span>Free-tier plans stay at $0.00. Price edits affect new preview orders only.</span></div>${families.map((family)=>`<section class="panel" style="margin-top:15px"><div class="panel-head"><div><h3>${escapeHtml(family.name)}</h3><p>${family.plans.length} plan${family.plans.length===1?'':'s'} · ${escapeHtml(family.tagline)}</p></div><a class="btn btn-outline btn-sm" href="#/vps/${escapeHtml(family.slug)}">Public page ${icon('arrow')}</a></div><div class="price-editor-list padded">${family.plans.map((plan)=>`<form data-form="product-price" data-product-id="${escapeHtml(plan.id)}" class="price-editor-item horizontal"><label>${escapeHtml(plan.name)}<small>${plan.vcpu} vCPU · ${plan.memoryGb} GB · ${plan.diskGb} GB</small></label><div class="price-editor-input"><span>$</span><input name="priceMonthly" type="number" step="0.01" min="0" value="${Number(plan.priceMonthly).toFixed(2)}" ${plan.freeTier?'disabled':''}></div><button class="btn btn-outline btn-sm" type="submit" ${plan.freeTier?'disabled':''}>${plan.freeTier?'Free tier':'Save'}</button><div class="form-error span-all" role="alert"></div></form>`).join('')}</div></section>`).join('')}`;
  } else if(section==='discounts') {
    const discounts=data.discounts||[];
    body=`${consolePageHeader('Discount codes','Create codes that customers apply in the order dialog.','<a class="btn btn-outline btn-sm" href="#/pricing">Pricing page '+icon('arrow')+'</a>')}<div class="console-note warning"><span>ⓘ</span><span>Discount codes reduce the monthly price of a new order. No payment is processed in this preview.</span></div><section class="panel"><div class="panel-head"><div><h3>Create a discount code</h3><p>Percentage off the monthly plan price</p></div></div><div style="padding:0 17px 17px"><form data-form="discount-create" class="inline-form two-col"><div class="form-field"><label for="discountCode">Code</label><input id="discountCode" name="code" type="text" placeholder="WELCOME10" required minlength="3" maxlength="24" style="text-transform:uppercase"></div><div class="form-field"><label for="discountPercent">Percent off</label><input id="discountPercent" name="percent" type="number" min="1" max="100" step="1" value="10" required></div><div class="form-field"><label for="discountUses">Max uses (0 = unlimited)</label><input id="discountUses" name="maxUses" type="number" min="0" step="1" value="0"></div><div class="form-field"><label for="discountExpiry">Expires (optional)</label><input id="discountExpiry" name="expiresAt" type="date"></div><div class="span-all"><button class="btn btn-dark btn-sm" type="submit">Create discount ${icon('plus')}</button></div><div class="form-error span-all" role="alert"></div></form></div></section><section class="panel" style="margin-top:15px"><div class="panel-head"><div><h3>Active codes</h3><p>${discounts.length} code${discounts.length===1?'':'s'}</p></div></div>${discounts.length?`<div class="table-wrap"><table class="data-table"><thead><tr><th>Code</th><th>Discount</th><th>Used</th><th>Limit</th><th>Expires</th><th>Status</th><th></th></tr></thead><tbody>${discounts.map((item)=>`<tr><td><strong>${escapeHtml(item.code)}</strong></td><td><strong>${item.percent}% off</strong></td><td>${item.used||0}</td><td>${item.maxUses?item.maxUses:'∞'}</td><td>${item.expiresAt?prettyDate(item.expiresAt):'Never'}</td><td>${statusText(item.active?'up':'not_checked')}</td><td><div class="table-actions"><button class="btn btn-outline btn-sm" type="button" data-action="toggle-discount" data-code="${escapeHtml(item.code)}" data-active="${item.active}">${item.active?'Pause':'Activate'}</button><button class="btn btn-outline btn-sm" type="button" data-action="delete-discount" data-code="${escapeHtml(item.code)}">Delete</button></div></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty-state"><strong>No discount codes yet</strong>Create one above and it becomes available in the order dialog.</div>'}</section>`;
  } else if(section==='freeplans') {
    const families=data.families||[];
    const freeFamily=familyFor(families,'free');
    const freePlans=freeFamily?freeFamily.plans:[];
    body=`${consolePageHeader('Free VPS plans','Add free-tier instances that appear on the public Free VPS page.','<a class="btn btn-outline btn-sm" href="#/vps/free">Public Free VPS page '+icon('arrow')+'</a>')}<div class="console-note warning"><span>ⓘ</span><span>Free plans are always listed at $0.00 and are limited to one active instance per customer account.</span></div><section class="panel"><div class="panel-head"><div><h3>Add a free plan</h3><p>It appears instantly on the Free VPS page</p></div></div><div style="padding:0 17px 17px"><form data-form="free-plan" class="inline-form two-col"><div class="form-field"><label for="freeName">Plan name</label><input id="freeName" name="name" type="text" placeholder="Free Community" required minlength="2" maxlength="60"></div><div class="form-field"><label for="freeVcpu">vCPU cores</label><input id="freeVcpu" name="vcpu" type="number" min="1" max="32" step="1" value="1" required></div><div class="form-field"><label for="freeMemory">Memory (GB)</label><input id="freeMemory" name="memoryGb" type="number" min="0.25" max="64" step="0.25" value="1" required></div><div class="form-field"><label for="freeDisk">NVMe disk (GB)</label><input id="freeDisk" name="diskGb" type="number" min="5" max="2000" step="5" value="25" required></div><div class="form-field"><label for="freeBandwidth">Transfer (TB)</label><input id="freeBandwidth" name="bandwidthTb" type="number" min="0.05" max="10" step="0.05" value="0.25" required></div><div class="form-field"><label for="freeRegion">Region</label><select id="freeRegion" name="region"><option>Auto · nearest node</option><option>Asia Pacific</option><option>Europe</option><option>North America</option></select></div><div class="span-all"><button class="btn btn-dark btn-sm" type="submit">Publish free plan ${icon('plus')}</button></div><div class="form-error span-all" role="alert"></div></form></div></section><section class="panel" style="margin-top:15px"><div class="panel-head"><div><h3>Live free plans</h3><p>${freePlans.length} published</p></div></div>${freePlans.length?`<div class="table-wrap"><table class="data-table"><thead><tr><th>Plan</th><th>vCPU</th><th>Memory</th><th>Disk</th><th>Transfer</th><th>Price</th><th></th></tr></thead><tbody>${freePlans.map((plan)=>`<tr><td><strong>${escapeHtml(plan.name)}</strong><span class="table-sub">${escapeHtml(plan.badge||'')}</span></td><td>${plan.vcpu}</td><td>${plan.memoryGb} GB</td><td>${plan.diskGb} GB</td><td>${plan.bandwidthTb} TB</td><td><strong>Free</strong></td><td><button class="btn btn-outline btn-sm" type="button" data-action="toggle-product" data-product-id="${escapeHtml(plan.id)}" data-active="${plan.active}">${plan.active?'Pause':'List'}</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty-state"><strong>No free plans published</strong>Add one above.</div>'}</section>`;
  } else if(section==='integrations') {"""
assert old_games_admin in text
text = text.replace(old_games_admin, new_games_admin, 1)

open(path, 'w', encoding='utf-8').write(text)
print('app.js: admin pricing/discount/free-plan panels added')
