#!/usr/bin/env python3
"""Frontend part 4: form handlers, customer VPS console, home starter plans."""
path = 'public/app.js'
text = open(path, encoding='utf-8').read()

# ---------------------------------------------------------------- 1. new form handlers
old_forms = """    } else if(kind==='product-price') {
      const id=form.dataset.productId;await api(`/admin/catalog/${encodeURIComponent(id)}`,{method:'PATCH',body:JSON.stringify({priceMonthly:Number(values.priceMonthly)})});showToast('Plan price updated.');await route();
    }"""
new_forms = """    } else if(kind==='product-price') {
      const id=form.dataset.productId;await api(`/admin/catalog/${encodeURIComponent(id)}`,{method:'PATCH',body:JSON.stringify({priceMonthly:Number(values.priceMonthly)})});showToast('Plan price updated.');await route();
    } else if(kind==='discount-create') {
      const result=await api('/admin/discounts',{method:'POST',body:JSON.stringify({code:values.code,percent:Number(values.percent),maxUses:Number(values.maxUses)||0,expiresAt:values.expiresAt?new Date(values.expiresAt).toISOString():null})});
      showToast(`Discount ${result.discount.code} created (${result.discount.percent}% off).`);await route();
    } else if(kind==='free-plan') {
      const result=await api('/admin/free-plans',{method:'POST',body:JSON.stringify(values)});
      showToast(`Free plan "${result.product.name}" published.`);await route();
    }"""
assert old_forms in text
text = text.replace(old_forms, new_forms, 1)

# ---------------------------------------------------------------- 2. discount toggle/delete actions
old_actions = """  if(action==='check-monitor') {"""
new_actions = """  if(action==='toggle-discount') {
    const code=target.dataset.code;const active=target.dataset.active!=='true';target.disabled=true;
    try{await api(`/admin/discounts/${encodeURIComponent(code)}`,{method:'PATCH',body:JSON.stringify({active})});showToast(active?'Discount activated.':'Discount paused.');await route();}
    catch(error){showToast(error.message,'error');target.disabled=false;}return;
  }
  if(action==='delete-discount') {
    const code=target.dataset.code;
    if(!window.confirm(`Delete the discount code ${code}?`))return;
    try{await api(`/admin/discounts/${encodeURIComponent(code)}`,{method:'DELETE'});showToast('Discount deleted.');await route();}
    catch(error){showToast(error.message,'error');}return;
  }
  if(action==='check-monitor') {"""
assert old_actions in text
text = text.replace(old_actions, new_actions, 1)

# ---------------------------------------------------------------- 3. customer console: VPS section
old_customer = """  } else if(section==='games') {
    const games=await loadGames();
    const gameOrders=orders.filter((order)=>order.game);"""
new_customer = """  } else if(section==='vps') {
    const families=await loadVps();
    const vpsOrders=orders.filter((order)=>order.category&&/VPS|Bare Metal|RDP|Container/.test(order.category));
    const body=`${consolePageHeader('My VPS','Track your server requests and browse every VPS family available to you.','<button class="btn btn-primary" type="button" data-action="open-order">New server request '+icon('plus')+'</button>')}${noteDemo(true)}<section class="panel"><div class="panel-head"><div><h3>Your server requests</h3><p>${vpsOrders.length} request${vpsOrders.length===1?'':'s'}</p></div></div>${orderTable(vpsOrders,false)}</section><div class="section-head" style="margin:32px 0 16px"><div><div class="section-tag">VPS families</div><h2 style="font-size:24px">Pick the right server type.</h2></div><a href="#/vps" class="btn btn-outline btn-sm">All VPS ${icon('arrow')}</a></div><div class="family-grid console-family-grid">${families.map((family)=>`<a class="family-card tilt-card" data-tilt="8" href="#/vps/${escapeHtml(family.slug)}" style="--accent:${escapeHtml(family.accent)}" data-reveal><div class="family-card-media"><img src="${escapeHtml(family.image)}" alt="${escapeHtml(family.name)}" loading="lazy"></div><div class="family-card-body"><h3>${escapeHtml(family.name)}</h3><p>${escapeHtml(family.tagline)}</p><div class="family-card-foot"><span>${family.plans.length} plans</span><strong>${family.plans.length?money(Math.min(...family.plans.map((p)=>p.priceMonthly))):'—'}${family.plans.some((p)=>p.priceMonthly===0)?' · free':''} <em>/mo</em></strong></div></div></a>`).join('')}</div>`;
    app.innerHTML=consoleShell(user,false,section,body,awaiting); processPendingOrder();
  } else if(section==='games') {
    const games=await loadGames();
    const gameOrders=orders.filter((order)=>order.game);"""
assert old_customer in text
text = text.replace(old_customer, new_customer, 1)

# ---------------------------------------------------------------- 4. home page starter plans for VPS + games
old_home = """    <section class="section pricing-preview"><div class="section-inner"><div class="section-head" data-reveal><div><div class="section-tag">Simple monthly plans</div><h2>Find your starting point.</h2></div><p>Preview pricing is editable from the admin catalog. Final availability and billing should come from your connected provider.</p></div><div class="plan-grid">${preview.length?preview.map(productPlanCard).join(''):'<div class="empty-state">No plans are available right now.</div>'}</div><div style="display:flex;justify-content:center;margin-top:24px"><a class="btn btn-outline" href="#/compare">Compare all plans ${icon('arrow')}</a></div></div></section>"""

new_home = """    <section class="section starter-plans"><div class="section-inner">
      <div class="section-head" data-reveal><div><div class="section-tag">Starter plans</div><h2>Start small, scale when it works.</h2></div><p>Entry VPS plans and the cheapest tier of every game, so you can begin without a big commitment.</p></div>
      <div class="starter-tabs" id="starterTabs"><button class="filter-chip active" type="button" data-starter="vps">VPS starters</button><button class="filter-chip" type="button" data-starter="games">Game starters</button><button class="filter-chip" type="button" data-starter="free">Free tier</button></div>
      <div class="plan-grid" id="starterGrid"></div>
      <div style="display:flex;justify-content:center;margin-top:24px"><a class="btn btn-outline" href="#/compare">Compare all plans ${icon('arrow')}</a></div>
    </div></section>
    <section class="section pricing-preview"><div class="section-inner"><div class="section-head" data-reveal><div><div class="section-tag">Simple monthly plans</div><h2>Find your starting point.</h2></div><p>Preview pricing is editable from the admin catalog. Final availability and billing should come from your connected provider.</p></div><div class="plan-grid">${preview.length?preview.map(productPlanCard).join(''):'<div class="empty-state">No plans are available right now.</div>'}</div></section>"""
assert old_home in text
text = text.replace(old_home, new_home, 1)

# ---------------------------------------------------------------- 5. starter grid renderer + tab wiring
old_render_home_end = """  else { app.innerHTML=renderHome(products,games); initGlobe(); startPingLoop(4200); }"""
new_render_home_end = """  else { app.innerHTML=renderHome(products,games,families); initGlobe(); startPingLoop(4200); initStarterTabs(); }"""
assert old_render_home_end in text
text = text.replace(old_render_home_end, new_render_home_end, 1)

old_sig = "function renderHome(products, games=[]) {"
new_sig = "function renderHome(products, games=[], families=[]) {"
assert old_sig in text
text = text.replace(old_sig, new_sig, 1)

starter_code = '''
/* ---------- home starter plans ---------- */
function starterCards(kind) {
  if(kind==='games') {
    return (window.__games||[]).slice(0,6).map((game)=>{
      const plan=game.plans[0];
      return `<article class="plan-card tilt-card" data-tilt="6" data-reveal>
        <span class="plan-badge">${escapeHtml(game.genre)}</span>
        <h3>${escapeHtml(game.shortName)}</h3>
        <div class="plan-category">Starter tier · ${plan.slots} player slots</div>
        <div class="price-line"><strong>${money(plan.priceMonthly)}</strong><span>USD / mo</span></div>
        <div class="billing-note">${escapeHtml(game.edition)}</div>
        <ul class="plan-specs"><li><span>Memory</span><strong>${plan.memoryGb} GB</strong></li><li><span>NVMe disk</span><strong>${plan.diskGb} GB</strong></li><li><span>Player slots</span><strong>${plan.slots}</strong></li></ul>
        <button class="btn btn-outline btn-wide" type="button" data-action="open-order" data-product-id="${escapeHtml(plan.productId)}">Deploy starter ${icon('arrow')}</button>
      </article>`;
    });
  }
  const families=window.__vps||[];
  if(kind==='free') {
    const free=familyFor(families,'free');
    return (free?free.plans:[]).map((plan)=>`<article class="plan-card tilt-card" data-tilt="6" data-reveal>
      <span class="plan-badge">${escapeHtml(plan.badge||'Free')}</span>
      <h3>${escapeHtml(plan.name)}</h3>
      <div class="plan-category">Free tier · no card required</div>
      <div class="price-line"><strong>Free</strong><span>forever</span></div>
      <div class="billing-note">${escapeHtml(plan.limits||'Fair use only')}</div>
      <ul class="plan-specs"><li><span>vCPU</span><strong>${plan.vcpu} cores</strong></li><li><span>Memory</span><strong>${plan.memoryGb} GB</strong></li><li><span>NVMe disk</span><strong>${plan.diskGb} GB</strong></li></ul>
      <button class="btn btn-primary btn-wide" type="button" data-action="open-order" data-product-id="${escapeHtml(plan.id)}">Claim free plan ${icon('arrow')}</button>
    </article>`);
  }
  const starters=families.filter((family)=>family.slug!=='free').flatMap((family)=>family.plans.map((plan)=>({ ...plan, familyName:family.name, accent:family.accent })));
  const cheapest=new Map();
  for(const plan of starters){ const key=plan.familyName; const current=cheapest.get(key); if(!current||plan.priceMonthly<current.priceMonthly) cheapest.set(key,plan); }
  return [...cheapest.values()].slice(0,6).map((plan)=>`<article class="plan-card tilt-card" data-tilt="6" data-reveal>
    <span class="plan-badge">${escapeHtml(plan.badge||'')}</span>
    <h3>${escapeHtml(plan.name)}</h3>
    <div class="plan-category">${escapeHtml(plan.familyName)}</div>
    <div class="price-line"><strong>${money(plan.priceMonthly)}</strong><span>USD / mo</span></div>
    <div class="billing-note">Indicative preview pricing · billed monthly after integration</div>
    <ul class="plan-specs"><li><span>vCPU</span><strong>${plan.vcpu} cores</strong></li><li><span>Memory</span><strong>${plan.memoryGb} GB</strong></li><li><span>NVMe disk</span><strong>${plan.diskGb} GB</strong></li></ul>
    <button class="btn btn-outline btn-wide" type="button" data-action="open-order" data-product-id="${escapeHtml(plan.id)}">Configure plan ${icon('arrow')}</button>
  </article>`);
}
function initStarterTabs() {
  const tabs=document.getElementById('starterTabs');
  const grid=document.getElementById('starterGrid');
  if(!tabs||!grid)return;
  const draw=(kind)=>{ grid.innerHTML=starterCards(kind).join('')||'<div class="empty-state">No plans in this group yet.</div>'; observeReveals(grid); initTilt(); initButtonFx(); };
  tabs.addEventListener('click',(event)=>{
    const button=event.target.closest('[data-starter]'); if(!button)return;
    tabs.querySelectorAll('.filter-chip').forEach((item)=>item.classList.toggle('active',item===button));
    draw(button.dataset.starter);
  });
  draw('vps');
}
'''
anchor2 = "function initGameFilters() {"
assert anchor2 in text
text = text.replace(anchor2, starter_code + "\n" + anchor2, 1)

open(path, 'w', encoding='utf-8').write(text)
print('app.js: handlers, customer VPS console, home starter plans added')
