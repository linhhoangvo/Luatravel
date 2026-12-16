/* Shared Lua navigation, footer links and media behaviour. Loaded on static GitHub Pages. */
(()=>{'use strict';
const eventsHref='weddings-private-events.html';
const eventsLabel='Weddings & Private Events';
const footerMarkup=`<div class="lua-footer-inner">
<div class="lua-footer-grid">
<div class="lua-footer-company"><a href="index.html" aria-label="Lúa Wellness Travel homepage"><img class="lua-footer-logo lua-footer-wellness-logo" src="assets/lua-wellness-wordmark.webp" alt="Lúa Wellness Travel"></a><p class="lua-footer-address">Group 10, Son Pho 1 Block, Hoi An Dong Ward,<br>Da Nang City, Vietnam</p><a href="mailto:info@luawellnesstravel.com">info@luawellnesstravel.com</a><a href="https://wa.me/84988849593" target="_blank" rel="noopener noreferrer">Phone / WhatsApp: +84 988 849 593</a></div>
<div><h4>Explore</h4><ul><li><a href="destinations.html">Destinations</a></li><li><a href="tours.html">Our Tours</a></li><li><a href="hotels.html">Hotels</a></li><li><a href="cruise.html">Cruise</a></li></ul></div>
<div><h4>Company</h4><ul><li><a href="about.html">About Lúa</a></li><li><a href="blogs">Travel Journal</a></li><li><a href="contact.html">Contact us</a></li><li><a href="${eventsHref}">Weddings &amp; Private Events</a></li></ul></div>
<div><h4>Support</h4><ul><li><a href="faq.html">Vietnam travel FAQ</a></li><li><a href="blogs#lua-practical-guides">Vietnam travel guides</a></li><li><a href="contact.html">Send an enquiry</a></li></ul></div></div>

<div class="lua-footer-base"><div class="lua-footer-social" aria-label="Follow Lúa Wellness Travel on social media">
<a href="https://www.facebook.com/LuaWellnessTravel" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z"/></svg></a>
<a href="https://www.instagram.com/lua_wellness_travel" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.8" r="1.2" fill="currentColor"/></svg></a>
<a href="https://www.linkedin.com/company/luatravel/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5.1 3a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2zM3.4 8.7h3.4V21H3.4zM9 8.7h3.25v1.68h.05c.46-.87 1.59-1.94 3.28-1.94 3.5 0 4.15 2.21 4.15 5.08V21h-3.4v-6.67c0-1.59-.03-3.63-2.21-3.63-2.22 0-2.56 1.73-2.56 3.52V21H9z"/></svg></a></div><span>© ${new Date().getFullYear()} Lúa Wellness Travel. All rights reserved.</span></div></div>`;
function standardizeTitles(){
  const selector='h1,h2,h3,h4,h5,h6,[role="heading"]';
  const applyTitleSize=title=>{
    if(title.closest('header, footer, nav, [data-custom-heading-sizes], body.journal-editorial main'))return;
    title.style.setProperty('font-size','22px','important');
  };
  document.querySelectorAll(selector).forEach(applyTitleSize);
  new MutationObserver(records=>{
    records.forEach(record=>{
      record.addedNodes.forEach(node=>{
        if(node.nodeType!==Node.ELEMENT_NODE)return;
        if(node.matches(selector))applyTitleSize(node);
        node.querySelectorAll(selector).forEach(applyTitleSize);
      });
    });
  }).observe(document.body,{childList:true,subtree:true});
}
function prepare(){
  standardizeTitles();
  const header=document.querySelector('header');
  const nav=header?.querySelector('nav.nav, nav.lj-nav, nav.lc-detail-nav, nav.hc-nav-group, nav#lua-page-nav');
  if(nav&&!nav.querySelector('a[href="weddings-private-events.html"]')){
    const link=document.createElement('a');link.href=eventsHref;link.textContent=eventsLabel;
    if(location.pathname.endsWith('/'+eventsHref))link.setAttribute('aria-current','page');
    const cta=nav.querySelector('.nav-cta,.hc-enquire,.lua-page-plan')||[...nav.querySelectorAll('a')].find(a=>/plan your trip|enquire/i.test(a.textContent));
    if(cta)nav.insertBefore(link,cta);else nav.append(link);
  }
  if(nav && !nav.querySelector('a[href="blogs"],a[href="blogs.html"]')){
    const journal=document.createElement('a');
    journal.href='blogs';
    journal.textContent='Travel Journal';
    journal.className='lua-journal-nav';
    const eventsLink=nav.querySelector('a[href="weddings-private-events.html"]');
    if(eventsLink)nav.insertBefore(journal,eventsLink);
    else nav.append(journal);
  }
  const cruiseLink=nav?.querySelector('a[href="cruise.html"]');
  const eventsLink=nav?.querySelector(`a[href="${eventsHref}"]`);
  if(cruiseLink && eventsLink)cruiseLink.after(eventsLink);
  // Keep navigation labels in title case, even on pages with legacy uppercase styles.
  if(nav){
    const labels={'destinations.html':'Destinations','tours.html':'Our Tours','hotels.html':'Hotels','cruise.html':'Cruise','about.html':'About Lúa','blogs':'Travel Journal','blogs.html':'Travel Journal',[eventsHref]:eventsLabel};
    nav.querySelectorAll('a').forEach(link=>{
      const label=labels[link.getAttribute('href')];
      if(label && link.childElementCount===0)link.textContent=label;
      if(link.childElementCount===0 && /plan your trip/i.test(link.textContent))link.textContent=link.textContent.replace(/plan your trip/i,'Plan Your Trip');
      link.style.setProperty('text-transform','none','important');
    });
  }
  const pageMenu=header?.querySelector('.lua-page-menu');
  if(pageMenu){
    pageMenu.hidden=false;
    pageMenu.addEventListener('click',()=>{
      pageMenu.setAttribute('aria-expanded',String(pageMenu.getAttribute('aria-expanded')!=='true'));
    });
    header.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&pageMenu.getAttribute('aria-expanded')==='true'){
        pageMenu.setAttribute('aria-expanded','false');
        pageMenu.focus();
      }
    });
  }
  const existingFooter=document.querySelector('footer.lua-site-footer') || document.querySelector('footer');
  const footer=document.createElement('footer');
  footer.id='lua-shared-footer';
  footer.innerHTML=footerMarkup;
  if(existingFooter)existingFooter.replaceWith(footer);
  else document.body.append(footer);
  const footerStyle=document.createElement('style');
  footerStyle.textContent=`
@font-face{font-family:Lua Footer Spectral;src:url("assets/fonts/spectral/Spectral-Regular.woff2") format("woff2");font-weight:400;font-display:swap}
html body footer#lua-shared-footer {
  box-sizing:border-box;display:block;width:100%;margin:0!important;border:0!important;text-align:left!important;
  background:#1d211e!important;color:#cfd4ca!important;
  padding:clamp(34px,4vw,58px) 0 16px!important;
}
html body #lua-shared-footer :is(div,p,a,li,h4,span) {
  font-family:"Lua Footer Spectral",Georgia,serif!important;font-weight:400!important;box-sizing:border-box;
}
html body #lua-shared-footer a {text-decoration:none;text-transform:none!important}
html body #lua-shared-footer a:focus-visible {outline:2px solid #e1e7dd;outline-offset:3px}
html body #lua-shared-footer .lua-footer-inner {
  width:min(1160px,calc(100% - 64px))!important;max-width:none!important;margin:0 auto!important;
}
html body #lua-shared-footer .lua-footer-grid {
  display:grid!important;grid-template-columns:1.5fr .85fr .95fr 1fr;
  gap:24px clamp(20px,4vw,64px)!important;padding:0 0 22px!important;
}
html body #lua-shared-footer .lua-footer-company {
  display:grid!important;grid-template-columns:38px minmax(0,1fr);align-content:start;align-items:center;
}
html body #lua-shared-footer .lua-footer-company>* {grid-column:1/-1}
html body #lua-shared-footer .lua-footer-company>a:first-child {grid-column:1/-1;margin:0!important}
html body #lua-shared-footer .lua-footer-logo.lua-footer-wellness-logo {
  display:block;width:142px!important;height:auto!important;max-width:100%;
  object-fit:contain;margin:0!important;padding:0!important;background:transparent!important;
  border-radius:0!important;filter:brightness(0) invert(1)!important;
}
html body #lua-shared-footer .lua-footer-grid h4 {
  margin:4px 0 12px!important;font-size:15px!important;line-height:1.5!important;
  text-transform:none!important;letter-spacing:.02em!important;color:#f2eee5!important;
}
html body #lua-shared-footer .lua-footer-grid ul {padding:0!important;margin:0!important;list-style:none}
html body #lua-shared-footer .lua-footer-grid li {padding:0!important;margin:0 0 6px!important}
html body #lua-shared-footer .lua-footer-grid a:not(:first-child), 
html body #lua-shared-footer .lua-footer-grid li a,
html body #lua-shared-footer .lua-footer-address {
  color:#cfd4ca!important;font-size:12px!important;line-height:1.65!important;letter-spacing:normal!important;
}
html body #lua-shared-footer .lua-footer-company>a:not(:first-child) {margin:0 0 3px!important}
html body #lua-shared-footer .lua-footer-address {margin:10px 0 6px!important}
html body #lua-shared-footer .lua-footer-base {
  display:flex!important;align-items:center;justify-content:space-between;gap:16px;
  margin:0!important;padding:12px 0 0!important;border-top:0!important;
  color:#cfd4ca!important;font-size:11px!important;
}
html body #lua-shared-footer .lua-footer-social {display:flex;gap:10px}
html body #lua-shared-footer .lua-footer-social a {
  display:grid;place-items:center;width:32px!important;height:32px!important;
  border:1px solid #ffffff66!important;border-radius:50%!important;
  background:transparent!important;color:#e1e7dd!important;
}
html body #lua-shared-footer .lua-footer-social svg {width:14px;height:14px}
html body #lua-shared-footer a:hover {text-decoration:underline}
@media(max-width:900px){
  html body #lua-shared-footer .lua-footer-grid {grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:600px){
  html body #lua-shared-footer .lua-footer-inner {width:calc(100% - 40px)!important}
  html body #lua-shared-footer .lua-footer-company {grid-column:1/-1}
}`;
  document.head.append(footerStyle);
  document.querySelectorAll('main img').forEach(img=>{
    if(!img.hasAttribute('decoding'))img.decoding='async';
    if(!img.hasAttribute('loading')&&img.fetchPriority!=='high'&&!img.closest('.hero,.lua-showcase-hero,.lt-hero'))img.loading='lazy';
    img.addEventListener('error',()=>{
      if(img.classList.contains('lua-image-error')||!img.parentElement)return;
      img.classList.add('lua-image-error');
      const placeholder=document.createElement('span');placeholder.className='lua-img-fallback';
      placeholder.setAttribute('role','img');placeholder.setAttribute('aria-label','Image unavailable');
      placeholder.textContent='Image currently unavailable';
      img.insertAdjacentElement('afterend',placeholder);
    });
  });
}

function addRelatedCovers(){
  const cards=[...document.querySelectorAll('.related .rel-grid a.rel-card')];
  if(!cards.length)return;
  const archiveUrl=new URL('assets/blog-archive.js?v=editorial-review-1',document.baseURI);
  const articlePath=value=>new URL(value,document.baseURI).pathname.replace(/(?:\.html|\/)+$/g,'');
  const showCovers=()=>{
    const articles=new Map((window.LUA_BLOG_ARCHIVE||[]).filter(post=>post.url)
      .map(post=>[articlePath(post.url),post]));
    const sentences=new Intl.Segmenter('en-GB',{granularity:'sentence'});
    for(const card of cards){
      const post=articles.get(articlePath(card.href));
      if(!post)continue;
      if(post.image&&!card.querySelector('.rel-card-cover')){
        const image=document.createElement('img');
        image.className='rel-card-cover';
        image.alt='';
        image.loading='lazy';
        image.decoding='async';
        image.addEventListener('error',()=>image.remove(),{once:true});
        image.src=new URL(post.image,document.baseURI).href;
        card.prepend(image);
      }
      if(document.body.classList.contains('journal-editorial')&&post.excerpt&&!card.querySelector('.rel-card-description')){
        const title=card.querySelector('strong');
        if(!title)continue;
        const description=document.createElement('p');
        description.className='rel-card-description';
        description.textContent=sentences.segment(post.excerpt).containing(0)?.segment.trim()||post.excerpt;
        title.after(description);
      }
    }
  };
  if(window.LUA_BLOG_ARCHIVE){showCovers();return;}
  const script=document.createElement('script');
  script.src=archiveUrl.href;
  script.addEventListener('load',showCovers,{once:true});
  document.head.append(script);
}
function prepareJournal(){
  if(!document.body.classList.contains('journal-editorial'))return;
  const enquiry=document.querySelector('[data-journal-enquiry]');
  const mobileSlot=document.querySelector('.journal-mobile-enquiry');
  const readingLayout=document.querySelector('[data-journal-reading]');
  if(enquiry&&mobileSlot&&readingLayout){
    const mobile=matchMedia('(max-width: 900px)');
    const placeEnquiry=()=>{
      const parent=mobile.matches?mobileSlot:readingLayout;
      if(enquiry.parentElement!==parent)parent.append(enquiry);
    };
    placeEnquiry();
    mobile.addEventListener('change',placeEnquiry);
  }
  for(const link of document.querySelectorAll('main a[href]')){
    if(!/[↗→]/.test(link.textContent))continue;
    const target=new URL(link.href,location.href);
    const arrow=target.origin===location.origin?'→':'↗';
    const textNodes=document.createTreeWalker(link,NodeFilter.SHOW_TEXT);
    while(textNodes.nextNode()){
      const text=textNodes.currentNode;
      if(/[↗→]/.test(text.data))text.data=text.data.replace(/[↗→]/g,arrow);
    }
  }
}
function initialize(){prepare();prepareJournal();addRelatedCovers();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initialize,{once:true});else initialize();
})();
