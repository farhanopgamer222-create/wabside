#!/usr/bin/env python3
"""Frontend part 2: routes, discount codes, admin price/discount/free-plan panels."""
path = 'public/app.js'
text = open(path, encoding='utf-8').read()

# ---------------------------------------------------------------- 1. load VPS families
old_load = """async function loadGames() {"""
new_load = """async function loadVps() {
  try { const result=await api('/vps'); vpsFamilies=result.families||[]; }
  catch { vpsFamilies=[]; }
  window.__vps=vpsFamilies;
  return vpsFamilies;
}
async function loadGames() {"""
assert old_load in text
text = text.replace(old_load, new_load, 1)

# ---------------------------------------------------------------- 2. routes
old_routes = """  const games=await loadGames();
  if(path==='/pricing') app.innerHTML=renderPricing(products,games);"""
new_routes = """  const games=await loadGames();
  const families=await loadVps();
  if(path==='/vps') app.innerHTML=renderVpsOverview(families);
  else if(path.startsWith('/vps/')) {
    const slug=path.slice('/vps/'.length).replace(/\\/$/,'');
    const family=vpsFamily(slug);
    if(family) app.innerHTML=renderVpsFamily(family,families);
    else app.innerHTML=renderVpsOverview(families);
  }
  else if(path==='/rdp') {
    const rdp=familyFor(families,'rdp');
    app.innerHTML=rdp?renderVpsFamily(rdp,families):renderVpsOverview(families);
  }
  else if(path==='/pricing') app.innerHTML=renderPricing(products,games);"""
assert old_routes in text
text = text.replace(old_routes, new_routes, 1)

old_helper = "function vpsFamily(slug) { return vpsFamilies.find((family) => family.slug === slug) || null; }"
new_helper = """function vpsFamily(slug) { return vpsFamilies.find((family) => family.slug === slug) || null; }
function familyFor(families, slug) { return (families||[]).find((family) => family.slug === slug) || null; }"""
assert old_helper in text
text = text.replace(old_helper, new_helper, 1)

# ---------------------------------------------------------------- 3. game cards use real photos
old_card = """  return `<a class="game-card tilt-card" href="#/games/${escapeHtml(game.slug)}" style="--accent:${escapeHtml(game.accent)}" data-reveal>
    <div class="game-card-top"><span class="game-icon">${gameIcon(game)}</span><span class="game-genre">${escapeHtml(game.genre)}</span></div>
    <h3>${escapeHtml(game.name)}</h3>
    <p>${escapeHtml(game.tagline)}</p>"""
new_card = """  const art=game.image||`/img/games/${game.slug}.jpg`;
  return `<a class="game-card tilt-card" href="#/games/${escapeHtml(game.slug)}" style="--accent:${escapeHtml(game.accent)}" data-reveal>
    <div class="game-card-media"><img src="${escapeHtml(art)}" alt="${escapeHtml(game.name)}" loading="lazy"><span class="game-icon">${gameIcon(game)}</span></div>
    <div class="game-card-top"><span class="game-genre">${escapeHtml(game.genre)}</span></div>
    <h3>${escapeHtml(game.name)}</h3>
    <p>${escapeHtml(game.tagline)}</p>"""
assert old_card in text
text = text.replace(old_card, new_card, 1)

# ---------------------------------------------------------------- 4. game detail hero uses the real photo
old_hero = """      <div class="game-hero-visual"><div class="game-orb tilt-card" style="--accent:${escapeHtml(game.accent)}"><span class="orb-ring"></span><span class="orb-ring two"></span><span class="orb-core">${gameIcon(game,"orb-svg")}</span></div></div>"""
new_hero = """      <div class="game-hero-visual" data-parallax="0.05"><div class="game-hero-art"><img src="${escapeHtml(game.image||`/img/games/${game.slug}.jpg`)}" alt="${escapeHtml(game.name)}" loading="lazy"></div><div class="game-orb tilt-card" style="--accent:${escapeHtml(game.accent)}"><span class="orb-ring"></span><span class="orb-ring two"></span><span class="orb-core">${gameIcon(game,"orb-svg")}</span></div></div>"""
assert old_hero in text
text = text.replace(old_hero, new_hero, 1)

# ---------------------------------------------------------------- 5. discount code in the order modal
old_modal = """  const modal=document.createElement('div');
  modal.className='modal-backdrop'; modal.id='orderModal'; modal.innerHTML=`<section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="orderTitle">"""
new_modal = """  const modal=document.createElement('div');
  modal.className='modal-backdrop'; modal.id='orderModal'; modal.innerHTML=`<section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="orderTitle">"""
assert old_modal in text

old_price_row = """<div class="modal-summary"><strong>${escapeHtml(product.name)}</strong><span>${money(product.priceMonthly)} USD / month</span></div>"""
new_price_row = """<div class="modal-summary"><div><strong>${escapeHtml(product.name)}</strong><small class="modal-price-note" data-base-price>${money(product.priceMonthly)} USD / month</small></div><span data-order-total>${money(product.priceMonthly)} USD / month</span></div>
    <div class="discount-row"><input name="discountCode" type="text" placeholder="Discount code" maxlength="24" autocomplete="off"><button class="btn btn-outline btn-sm" type="button" data-action="apply-discount">Apply</button><small data-discount-message></small></div>"""
assert old_price_row in text
text = text.replace(old_price_row, new_price_row, 1)

# ---------------------------------------------------------------- 6. discount apply handler + order payload
old_click = """  if(action==='open-order') { openOrderModal(target.dataset.productId||null); return; }"""
new_click = """  if(action==='open-order') { openOrderModal(target.dataset.productId||null); return; }
  if(action==='apply-discount') {
    const modal=document.getElementById('orderModal'); if(!modal)return;
    const input=modal.querySelector('[name="discountCode"]');
    const message=modal.querySelector('[data-discount-message]');
    const code=String(input?.value||'').trim();
    if(!code){ if(message){message.textContent='Enter a code first.';message.className='discount-error';} return; }
    if(message){ message.textContent='Checking…'; message.className=''; }
    try {
      const result=await api('/discount/validate',{method:'POST',body:JSON.stringify({code})});
      if(result.valid){
        modal.dataset.discountCode=result.code;
        modal.dataset.discountPercent=String(result.percent);
        const base=Number(modal.dataset.basePrice||0);
        const discounted=Math.round(base*(1-result.percent/100)*100)/100;
        modal.dataset.finalPrice=String(discounted);
        const total=modal.querySelector('[data-order-total]');
        if(total) total.textContent=`${money(discounted)} USD / month`;
        if(message){ message.textContent=result.message; message.className='discount-ok'; }
        showToast(`Discount ${result.code} applied — ${result.percent}% off.`);
      } else {
        delete modal.dataset.discountCode;
        if(message){ message.textContent=result.message; message.className='discount-error'; }
      }
    } catch(error){ if(message){ message.textContent=error.message; message.className='discount-error'; } }
    return;
  }"""
assert old_click in text
text = text.replace(old_click, new_click, 1)

old_submit = """    } else if(kind==='order') {
      const payload={...values,productId:form.dataset.productId};"""
new_submit = """    } else if(kind==='order') {
      const payload={...values,productId:form.dataset.productId};
      const modal=document.getElementById('orderModal');
      const appliedCode=modal?.dataset.discountCode;
      if(appliedCode) payload.discountCode=appliedCode;"""
assert old_submit in text
text = text.replace(old_submit, new_submit, 1)

# ---------------------------------------------------------------- 7. store the base price on the modal for discount maths
old_modal_build = """  app.appendChild(modal); document.body.style.overflow='hidden';"""
new_modal_build = """  modal.dataset.basePrice=String(Number(product.priceMonthly)||0);
  modal.dataset.finalPrice=String(Number(product.priceMonthly)||0);
  app.appendChild(modal); document.body.style.overflow='hidden';"""
assert old_modal_build in text
text = text.replace(old_modal_build, new_modal_build, 1)

open(path, 'w', encoding='utf-8').write(text)
print('app.js: routes, images, discount flow added')
