// SPA bootstrap rendering from content/site.json
const state = { content: null, startTime: Date.now(), consent: { analytics: false } };

const q = (sel, el=document) => el.querySelector(sel);
const el = (tag, opts={}) => Object.assign(document.createElement(tag), opts);

let analytics = { provider: null };
function track(event, data = {}){
  // Simple analytics with optional provider forwarding
  console.log('[event]', event, data);
  if (analytics.provider === 'plausible' && window.plausible) {
    try { window.plausible(event, { props: data }); } catch(_){}
  }
  if (analytics.provider === 'ga4' && window.gtag) {
    try { window.gtag('event', event, data); } catch(_){}
  }
}

function smoothScrollToId(id){
  const target = document.getElementById(id.replace('#',''));
  if(!target) return;
  const header = q('#site-header');
  const offset = header?.offsetHeight || 0;
  const top = target.getBoundingClientRect().top + window.scrollY - (offset + 8);
  window.scrollTo({ top, behavior: 'smooth' });
}

function setupNav(){
  const toggle = q('.nav-toggle');
  const menu = q('#nav-menu');
  toggle?.addEventListener('click',()=>{
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    if(open){ menu.setAttribute('hidden',''); } else { menu.removeAttribute('hidden'); }
  });
  // Anchor scroll offset
  document.addEventListener('click', (e)=>{
    const a = e.target.closest('a[href^="#"]');
    if(a){
      const hash = a.getAttribute('href');
      if(hash && hash.startsWith('#')){
        e.preventDefault();
        smoothScrollToId(hash);
        if(a.dataset.track){ track('cta_click', { location: a.dataset.track, hash }); }
        history.replaceState(null, '', hash);
      }
    }
  });
}

function renderHero(c){
  const sec = q('#hero');
  const wrap = el('div',{className:'container inner'});
  const left = el('div');
  const h1 = el('h1'); h1.textContent = c.hero.headline;
  const sub = el('p',{className:'sub'}); sub.textContent = c.hero.subhead;
  const actions = el('div',{className:'actions'});
  const primary = el('a',{className:'btn cta', href: c.settings.primaryCtaAnchor || '#contact'}); primary.textContent = c.hero.primaryCtaText || 'Book a call'; primary.dataset.track = 'hero_cta';
  const secondary = c.hero.secondaryCtaText ? el('a',{className:'btn ghost', href:'#services'}) : null;
  if(secondary){ secondary.textContent = c.hero.secondaryCtaText; }
  actions.append(primary); if(secondary) actions.append(secondary);
  left.append(h1, sub, actions);
  const right = el('div');
  const art = el('div',{className:'art'});
  art.style.minHeight = '200px'; art.style.borderRadius = '16px'; art.style.background = 'radial-gradient(120px 120px at 20% 30%, rgba(76,201,240,.3), transparent 70%), linear-gradient(135deg, rgba(255,255,255,.08), rgba(255,255,255,.02))';
  right.append(art);
  wrap.append(left,right); sec.append(wrap);
}

function renderLogos(c){
  const sec = q('#logos');
  if(!c.logos || !c.logos.length){ sec.classList.add('hidden'); return; }
  const wrap = el('div',{className:'container'});
  const row = el('div',{className:'row'});
  c.logos.forEach((lg)=>{
    const badge = el('div',{className:'logo-badge'});
    if(lg.src){ const img = el('img',{alt:lg.alt||'', loading:'lazy'}); img.src = lg.src; badge.append(img); }
    else { badge.textContent = lg.alt || 'Client'; }
    row.append(badge);
  });
  wrap.append(row); sec.append(wrap);
}

function list(items){ const ul = el('ul'); items.forEach(t=>{ const li = el('li'); li.textContent = t; ul.append(li); }); return ul; }

function renderServices(c){
  const sec = q('#services'); const wrap = el('div',{className:'container'});
  const h2 = el('h2',{className:'section-title'}); h2.textContent = 'Services';
  const grid = el('div',{className:'grid'});
  c.services?.forEach(s=>{
    const card = el('article',{className:'service-card reveal'});
    const h3 = el('h3'); h3.textContent = s.title;
    const outcomesTitle = el('p',{className:'muted'}); outcomesTitle.textContent = 'Outcomes';
    const outcomes = list(s.outcomes||[]);
    const bulletsTitle = el('p',{className:'muted'}); bulletsTitle.textContent = 'What you get';
    const bullets = list(s.bullets||[]);
    const cta = el('a',{className:'btn secondary', href: state.content.settings.primaryCtaAnchor || '#contact'}); cta.textContent = 'Book a call'; cta.dataset.track = 'services_cta';
    card.append(h3, outcomesTitle, outcomes, bulletsTitle, bullets, cta); grid.append(card);
  });
  wrap.append(h2, grid); sec.append(wrap);
}

function renderProcess(c){
  const sec = q('#process'); const wrap = el('div',{className:'container'});
  const h2 = el('h2',{className:'section-title'}); h2.textContent = 'Process';
  const steps = el('div',{className:'steps'});
  c.process?.forEach((p,i)=>{
    const row = el('div',{className:'step reveal'});
    const num = el('span',{className:'num'}); num.textContent = String(i+1);
    const body = el('div');
    const title = el('h3'); title.textContent = p.title;
    const sum = el('p',{className:'muted'}); sum.textContent = p.summary;
    row.append(num, el('div',{innerHTML:''})); row.children[1].append(title,sum);
    steps.append(row);
  });
  wrap.append(h2, steps); sec.append(wrap);
}

function renderProof(c){
  const sec = q('#proof'); const wrap = el('div',{className:'container'});
  const h2 = el('h2',{className:'section-title'}); h2.textContent = 'Proof';
  const testimonials = el('div',{className:'testimonials'});
  (c.testimonials||[]).forEach(t=>{
    const card = el('figure',{className:'testimonial reveal'});
    const quote = el('blockquote'); quote.textContent = '“'+t.quote+'”';
    const cap = el('figcaption',{className:'muted'}); cap.textContent = `${t.name}${t.title? ', '+t.title:''}`;
    card.append(quote,cap); testimonials.append(card);
  });
  const cases = el('div',{className:'case-grid'});
  (c.caseStudies||[]).forEach(cs=>{
    const card = el('article',{className:'case-card reveal'});
    const h4 = el('h4'); h4.textContent = cs.title;
    const dl = el('dl');
    const add = (dt,dd)=>{ const DT=el('dt'); DT.textContent=dt; const DD=el('dd'); DD.textContent=dd; dl.append(DT,DD); };
    add('Problem', cs.problem); add('Approach', cs.approach); add('Outcome', cs.outcome + (cs.metric? ' ('+cs.metric+')':''));
    card.append(h4, dl); cases.append(card);
  });
  wrap.append(h2, testimonials, cases); sec.append(wrap);
}

function renderAbout(c){
  const sec = q('#about'); const wrap = el('div',{className:'container inner'});
  const left = el('div');
  const img = el('img',{alt:'Consultant headshot', loading:'lazy'}); img.src = c.about.photo || '';
  left.append(img);
  const right = el('div');
  const h2 = el('h2',{className:'section-title'}); h2.textContent = 'About';
  const bio = el('p'); bio.textContent = c.about.bio;
  const credList = list(c.about.credibility||[]);
  right.append(h2,bio,credList); wrap.append(left,right); sec.append(wrap);
}

function renderFaqs(c){
  const sec = q('#faqs'); const wrap = el('div',{className:'container'});
  const h2 = el('h2',{className:'section-title'}); h2.textContent = 'FAQs';
  const items = el('div',{className:'items'});
  (c.faqs||[]).forEach((f,idx)=>{
    const item = el('article',{className:'faq'});
    const btn = el('button',{id:`faq-${idx}`, 'aria-expanded':'false', 'aria-controls':`faq-panel-${idx}`});
    btn.innerHTML = `<span>${f.q}</span><span aria-hidden="true">+</span>`;
    const panel = el('div',{className:'panel', id:`faq-panel-${idx}`, role:'region', 'aria-labelledby':`faq-${idx}`, hidden:true});
    panel.textContent = f.a;
    btn.addEventListener('click',()=>{
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      panel.hidden = open;
    });
    item.append(btn,panel); items.append(item);
  });
  wrap.append(h2, items); sec.append(wrap);
}

function renderContact(c){
  const sec = q('#contact'); const wrap = el('div',{className:'container'});
  const h2 = el('h2',{className:'section-title'}); h2.textContent = 'Contact';
  const grid = el('div',{className:'grid'});
  // Form
  const form = el('form',{noValidate:true});
  form.innerHTML = `
    <div class="row">
      <div>
        <label for="name">Name *</label>
        <input id="name" name="name" required autocomplete="name" />
        <div class="error-text hidden" data-for="name"></div>
      </div>
      <div>
        <label for="email">Work email *</label>
        <input id="email" name="email" type="email" required autocomplete="email" />
        <div class="error-text hidden" data-for="email"></div>
      </div>
      <div>
        <label for="company">Company</label>
        <input id="company" name="company" autocomplete="organization" />
      </div>
      <div>
        <label for="message">Message *</label>
        <textarea id="message" name="message" rows="5" required></textarea>
        <div class="error-text hidden" data-for="message"></div>
      </div>
      <div class="hidden" aria-hidden="true">
        <label for="website">Website</label>
        <input id="website" name="website" tabindex="-1" autocomplete="off" />
      </div>
      <div>
        <label><input id="consent" type="checkbox" required /> I consent to being contacted about my inquiry.</label>
        <div class="error-text hidden" data-for="consent"></div>
      </div>
      <div>
        <button class="btn" type="submit">Send message</button>
        <span id="form-status" class="muted" role="status" aria-live="polite"></span>
      </div>
    </div>`;

  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form).entries());
    // basic validation
    let ok=true; const show=(id,msg)=>{const f=q(`[data-for="${id}"]`,form);const inp=q(`#${id}`,form);f.textContent=msg;f.classList.toggle('hidden',!msg);inp.classList.toggle('input-error',!!msg)};
    show('name',''); show('email',''); show('message',''); show('consent','');
    if(!d.name){ ok=false; show('name','Please enter your name.'); }
    if(!d.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)){ ok=false; show('email','Please enter a valid email.'); }
    if(!d.message){ ok=false; show('message','Please enter a message.'); }
    if(!q('#consent',form).checked){ ok=false; show('consent','Please provide consent.'); }
    if(d.website){ ok=false; }
    const elapsed = (Date.now()-state.startTime)/1000; if(elapsed < 3){ ok=false; }
    if(!ok){ q('#form-status',form).textContent = 'Please fix the errors above.'; track('form_error',{}); return; }

    q('#form-status',form).textContent = 'Sending…';
    // Send via configured provider
    try{
      const settings = state.content.settings || {};
      let sent=false; let respText='';
      if(settings.email?.provider === 'formspree' && settings.email.endpoint){
        const resp = await fetch(settings.email.endpoint, { method:'POST', headers:{'Accept':'application/json'}, body:new FormData(form) });
        sent = resp.ok; respText = resp.ok ? 'Thanks! I\'ll be in touch shortly.' : 'There was an issue sending your message.';
      } else {
        // Demo fallback: simulate success
        await new Promise(r=>setTimeout(r, 600)); sent=true; respText='Thanks! I\'ll be in touch within 1 business day.';
      }
      if(sent){ form.replaceWith(el('div',{className:'success', textContent: c.contact.successMessage || respText })); track('form_submit',{ ok:true }); }
      else { q('#form-status',form).textContent = c.contact.failureMessage || respText; track('form_submit',{ ok:false }); }
    }catch(err){ q('#form-status',form).textContent = c.contact.failureMessage || 'Send failed. Please try again.'; track('form_submit',{ ok:false, error:String(err) }); }
  });

  const formWrap = el('div');
  const copy = el('p',{className:'muted'}); copy.textContent = c.contact.copy;
  formWrap.append(copy, form);

  // Calendar (optional)
  const calWrap = el('div');
  if(c.settings.calendarProvider && c.settings.calendarUrl){
    const btn = el('button',{className:'btn secondary'}); btn.textContent = 'Open calendar';
    btn.addEventListener('click',()=>{
      btn.remove();
      const iframe = el('iframe',{title:'Schedule a call', loading:'lazy', style:'width:100%;min-height:540px;border:0;border-radius:12px;background:#fff'});
      if(c.settings.calendarProvider === 'calendly') iframe.src = `https://calendly.com/${c.settings.calendarUrl.split('calendly.com/')[1]}` || c.settings.calendarUrl;
      else iframe.src = c.settings.calendarUrl;
      calWrap.append(iframe);
      track('calendar_open',{});
    });
    calWrap.append(btn);
  }

  grid.append(formWrap, calWrap);
  wrap.append(h2, grid); sec.append(wrap);
}

function inViewReveal(){
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(prefersReduced) return; // avoid motion
  const ro = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('revealed'); ro.unobserve(e.target); } });
  },{threshold:.15});
  document.querySelectorAll('.reveal').forEach(el=>ro.observe(el));
}

function loadAnalytics(){
  const s = state.content?.settings?.analytics;
  if(!s || !s.provider || !s.id) return;
  analytics.provider = s.provider;
  if(s.provider === 'plausible'){
    const scr = document.createElement('script');
    scr.defer = true; scr.setAttribute('data-domain', s.id);
    scr.src = 'https://plausible.io/js/script.js';
    document.head.appendChild(scr);
  } else if(s.provider === 'ga4'){
    const gtag = document.createElement('script');
    gtag.async = true; gtag.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(s.id)}`;
    document.head.appendChild(gtag);
    const inline = document.createElement('script');
    inline.text = `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${s.id}');`;
    document.head.appendChild(inline);
  }
}

async function load(){
  try{
    const res = await fetch('content/site.json');
    state.content = await res.json();
    loadAnalytics();
    q('#year').textContent = new Date().getFullYear();
    // Render sections
    renderHero(state.content);
    renderLogos(state.content);
    renderServices(state.content);
    renderProcess(state.content);
    renderProof(state.content);
    renderAbout(state.content);
    renderFaqs(state.content);
    renderContact(state.content);
    setupNav();
    inViewReveal();
    // Update JSON-LD with values
    const ld = q('#jsonld-seo');
    if(ld){ const data = JSON.parse(ld.textContent); data.name = state.content?.brand?.name || data.name; ld.textContent = JSON.stringify(data); }
  } catch(err){
    console.error('Failed to load content/site.json', err);
    q('#main').append(el('div',{className:'container'}, {textContent:'Failed to load content.'}));
  }
}

load();
