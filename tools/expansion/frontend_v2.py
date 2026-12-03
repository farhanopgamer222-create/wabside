#!/usr/bin/env python3
"""Frontend expansion: VPS pages, discount codes, admin tools, real images, 3D scroll."""
import re

path = 'public/app.js'
text = open(path, encoding='utf-8').read()

# ---------------------------------------------------------------- 1. remove demo credentials from the sign-in screen
old_hint = """${!register?`<div class="auth-demo-hint"><strong>Preview admin access</strong>Email: admin@taprocloud.site<br>Password: TaproDemo!2026<br><span style="color:#8c8585">Replace these demo credentials before any real deployment.</span></div>`:''}"""
new_hint = """${!register?`<div class="auth-demo-hint"><strong>Secure sign-in</strong>Your account email and password are the only credentials accepted here. Admin tools unlock automatically for the administrator account.</div>`:''}"""
assert old_hint in text
text = text.replace(old_hint, new_hint, 1)

# ---------------------------------------------------------------- 2. remove the 3D welcome overlay
old_intro_call = "route().then(()=>{ if(getRoute()==='/') showWelcomeIntro(); });"
new_intro_call = "route();"
assert old_intro_call in text
text = text.replace(old_intro_call, new_intro_call, 1)

# drop the overlay builder entirely
start = text.index('function showWelcomeIntro() {')
end = text.index('async function safeProducts()')
text = text[:start] + text[end:]

# ---------------------------------------------------------------- 3. navigation: add VPS + RDP + Status
old_links = """  const links = [['/services','Platform'],['/games','Games'],['/pricing','Pricing'],['/locations','Locations'],['/network','Network'],['/status','Status'],['/docs','Docs']];"""
new_links = """  const links = [['/vps','VPS'],['/games','Games'],['/rdp','Windows RDP'],['/pricing','Pricing'],['/locations','Locations'],['/network','Network'],['/status','Status'],['/docs','Docs']];"""
assert old_links in text
text = text.replace(old_links, new_links, 1)

old_footer = """<div class="footer-col"><strong>Platform</strong><a href="#/services">Services</a><a href="#/pricing">Pricing</a><a href="#/locations">Locations</a><a href="#/compare">Compare plans</a></div>"""
new_footer = """<div class="footer-col"><strong>Platform</strong><a href="#/vps">All VPS</a><a href="#/services">Services</a><a href="#/pricing">Pricing</a><a href="#/compare">Compare plans</a></div><div class="footer-col"><strong>VPS</strong><a href="#/vps/kvm">KVM VPS</a><a href="#/vps/lxc">LXC VPS</a><a href="#/vps/docker">Docker VPS</a><a href="#/vps/free">Free VPS</a><a href="#/rdp">Windows RDP</a></div>"""
assert old_footer in text
text = text.replace(old_footer, new_footer, 1)

# ---------------------------------------------------------------- 4. VPS page renderers
vps_code = '''
/* ---------- VPS families ---------- */
let vpsFamilies=[];
function vpsFamily(slug) { return vpsFamilies.find((family) => family.slug === slug) || null; }
function vpsPlanCard(plan) {
  return `<article class="plan-card tilt-card vps-plan" data-tilt="6" data-reveal>
    <span class="plan-badge">${escapeHtml(plan.badge||'')}</span>
    <h3>${escapeHtml(plan.name)}</h3>
    <div class="plan-category">${escapeHtml(plan.category)}</div>
    <div class="price-line"><strong>${plan.priceMonthly>0?money(plan.priceMonthly):'Free'}</strong><span>${plan.priceMonthly>0?'USD / mo':'forever'}</span></div>
    <div class="billing-note">${plan.freeTier?escapeHtml(plan.limits||'Fair use only'):'Indicative preview pricing · billed monthly after integration'}</div>
    <ul class="plan-specs"><li><span>vCPU</span><strong>${plan.vcpu} cores</strong></li><li><span>Memory</span><strong>${plan.memoryGb} GB</strong></li><li><span>NVMe disk</span><strong>${plan.diskGb} GB</strong></li><li><span>Included transfer</span><strong>${plan.bandwidthTb} TB</strong></li></ul>
    <button class="btn btn-outline btn-wide" type="button" data-action="open-order" data-product-id="${escapeHtml(plan.id)}">${plan.freeTier?'Claim free plan':'Configure plan'} ${icon('arrow')}</button>
  </article>`;
}
function familyHero(family) {
  return `<section class="page-hero vps-hero" style="--accent:${escapeHtml(family.accent)}">
    <div class="page-hero-inner vps-hero-inner">
      <div class="page-title"><div class="eyebrow light">${escapeHtml(family.category)}</div><h1>${escapeHtml(family.name)}</h1><p>${escapeHtml(family.description)}</p>
        <ul class="feature-list vps-feature-list">${family.features.map((feature)=>`<li>${icon('check')}<span>${escapeHtml(feature)}</span></li>`).join('')}</ul>
        <div class="hero-buttons"><a class="btn btn-primary" href="#plans">See plans ${icon('arrow')}</a><a class="btn btn-ghost" href="#/vps">All VPS families</a></div>
      </div>
      <div class="vps-hero-media" data-parallax="0.06"><img src="${escapeHtml(family.image)}" alt="${escapeHtml(family.name)} servers" loading="lazy"></div>
    </div>
  </section>`;
}
function renderVpsOverview(families) {
  return `${siteHeader('/vps')}<main>
    ${familyHero({ slug:'all', name:'Virtual Private Servers', category:'VPS', tagline:'Every kind of server, one clear catalogue.', description:'KVM for full isolation, LXC for speed, Docker for containers, bare metal when nothing else fits — and a genuinely free tier to start on.', accent:'#ff4d4d', image:'/img/vps/kvm.jpg', features:['Dedicated vCPU allocation','NVMe storage on every plan','Hourly-friendly upgrades','Free tier available','Root access','Snapshot friendly'] })}
    <section class="section" id="plans"><div class="section-inner">
      <div class="section-head" data-reveal><div><div class="section-tag">VPS families</div><h2>Pick the server that fits.</h2></div><p>Each family has its own page, its own spec sheet, and its own pricing.</p></div>
      <div class="family-grid">${families.map((family)=>`<a class="family-card tilt-card" data-tilt="9" href="#/vps/${escapeHtml(family.slug)}" style="--accent:${escapeHtml(family.accent)}" data-reveal>
        <div class="family-card-media"><img src="${escapeHtml(family.image)}" alt="${escapeHtml(family.name)}" loading="lazy"></div>
        <div class="family-card-body"><h3>${escapeHtml(family.name)}</h3><p>${escapeHtml(family.tagline)}</p>
          <div class="family-card-foot"><span>${family.plans.length} plan${family.plans.length===1?'':'s'}</span><strong>${family.plans.length?money(Math.min(...family.plans.map((p)=>p.priceMonthly))):'—'}${family.plans.some((p)=>p.priceMonthly===0)?' · free tier':''} <em>/mo</em></strong></div>
        </div>
      </a>`).join('')}</div>
    </div></section>
    <section class="section" style="background:#fff"><div class="section-inner content-grid">
      <div class="info-card"><div class="section-tag">Not sure yet?</div><h3 style="margin-top:9px">Compare every plan side by side.</h3><p>The comparison table puts all cloud and VPS plans on one page, including every game tier.</p><a class="btn btn-dark btn-sm" href="#/compare">Open comparison ${icon('arrow')}</a></div>
      <div class="info-card"><div class="section-tag">Free tier</div><h3 style="margin-top:9px">Start at zero cost.</h3><p>The free tier is a real instance, not a countdown trial. Claim it, learn the console, and upgrade when your project grows.</p><a class="btn btn-outline btn-sm" href="#/vps/free">Free VPS ${icon('arrow')}</a></div>
    </div></section>
  </main>${siteFooter()}`;
}
function renderVpsFamily(family, families) {
  const others=families.filter((entry)=>entry.slug!==family.slug);
  return `${siteHeader('/vps')}<main>
    ${familyHero(family)}
    <section class="section" id="plans"><div class="section-inner">
      <div class="section-head" data-reveal><div><div class="section-tag">${escapeHtml(family.category)} plans</div><h2>Choose your configuration.</h2></div><p>Prices are editable from the admin catalogue. Nothing is provisioned until a provider is connected.</p></div>
      <div class="plan-grid">${family.plans.map(vpsPlanCard).join('')||'<div class="empty-state">No plans listed for this family yet.</div>'}</div>
      <div class="console-note warning" style="margin-top:22px"><span>ⓘ</span><span><strong>Preview pricing only.</strong> These are indicative monthly prices in USD and no server is created by ordering.</span></div>
    </div></section>
    <section class="section" style="background:#fff"><div class="section-inner content-grid">
      <div class="info-card"><div class="section-tag">Specification</div><h3 style="margin-top:9px">How ${escapeHtml(family.shortName)} differs.</h3><div class="table-wrap" style="margin-top:14px"><table class="data-table"><tbody>${family.compare.map((row)=>`<tr><td><strong>${escapeHtml(row[0])}</strong></td><td>${escapeHtml(row[1])}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="info-card"><div class="section-tag">Included</div><h3 style="margin-top:9px">Every plan ships with.</h3><ul class="feature-list" style="margin-top:18px">${family.features.map((feature)=>`<div class="feature-item"><span class="feature-item-icon">${icon('check')}</span><div><strong>${escapeHtml(feature)}</strong><p>Included as standard on every ${escapeHtml(family.shortName)} instance.</p></div></div>`).join('')}</ul></div>
    </div></section>
    <section class="section"><div class="section-inner"><div class="section-head" data-reveal><div><div class="section-tag">Other families</div><h2>Compare the rest.</h2></div><a class="btn btn-outline btn-sm" href="#/vps">All VPS ${icon('arrow')}</a></div><div class="family-grid">${others.slice(0,4).map((entry)=>`<a class="family-card tilt-card" data-tilt="9" href="#/vps/${escapeHtml(entry.slug)}" style="--accent:${escapeHtml(entry.accent)}" data-reveal><div class="family-card-media"><img src="${escapeHtml(entry.image)}" alt="${escapeHtml(entry.name)}" loading="lazy"></div><div class="family-card-body"><h3>${escapeHtml(entry.name)}</h3><p>${escapeHtml(entry.tagline)}</p></div></a>`).join('')}</div></div></section>
  </main>${siteFooter()}`;
}
'''
anchor = "function gameCard(game) {"
assert anchor in text
text = text.replace(anchor, vps_code + "\n" + anchor, 1)

open(path, 'w', encoding='utf-8').write(text)
print('app.js: VPS renderers added, demo hint removed, welcome overlay removed')
