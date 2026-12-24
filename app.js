const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const nav=$('#nav'),menu=$('#menu'),langBtn=$('#langbtn'),choices=$('#choices'),detail=$('#detail'),viewer=$('#viewer'),pick=$('#pick');
const links=['home','services','work','faq','contact'];
const whatsapp=msg=>'https://wa.me/972534959298?text='+encodeURIComponent(msg);
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
let language='he',t,heroIndex=0,shot=0,serviceIndex=0;
try{language=localStorage.getItem('detailands-language')||language}catch{}
const query=new URLSearchParams(location.search).get('lang');
if(query)language=query;
function translate(lang){
  if(!['he','en','ru'].includes(lang))lang='he';
  language=lang;t={...languages[lang], ...policies[lang]};
  document.documentElement.lang=lang;
  document.documentElement.dir=lang==='he'?'rtl':'ltr';
  document.title=t.title;
  $('meta[name="description"]').content=t.intro;
  $$('[data-t]').forEach(el=>el.textContent=t[el.dataset.t]);
  $$('[data-label]').forEach(el=>el.setAttribute('aria-label',t[el.dataset.label]));
  $('.call').setAttribute('aria-label','053-495-9298');
  langBtn.setAttribute('aria-label',t.language);
  $('#langbtn span').textContent=lang.toUpperCase();
  $$('#choices button').forEach(b=>b.setAttribute('aria-pressed',b.lang===lang));
  nav.dir=document.documentElement.dir;
  nav.innerHTML=links.map((id,i)=>'<a href="#'+id+'">'+t.nav[i]+'</a>').join('');
  menu.setAttribute('aria-label',t.menu);
  $('h1').innerHTML=t.headline[0]+'<br>'+t.headline[1]+'<em>'+t.headline[2]+'</em>';
  nav.setAttribute('aria-label',t.menuHint);
  $('#slideDesc').textContent=t.images[heroIndex];
  renderPolicies();
  $('#stored').textContent='';
  $$('a[target="_blank"]').forEach(el=>el.title=t.newWindow);
  $('#langbtn').setAttribute('aria-label',t.language+' '+lang.toUpperCase());
  $$('.steps button').forEach((b,i)=>b.setAttribute('aria-label',t.images[i]));
  $('.catalog').innerHTML=t.list.map(([name],i)=>'<button class="treatment" aria-haspopup="dialog"><img loading="lazy" src="service'+i+'.webp" alt=""><strong>'+name+'</strong>'+icon('plus')+'</button>').join('');
  $$('.treatment').forEach((b,i)=>b.onclick=()=>{
    serviceIndex=i;
    $('#detail img').src='service'+i+'.webp';
    $('#detail-title').textContent=t.list[i][0];
    $('#detail p').textContent=t.list[i][1];detail.showModal();
  });
  $('.gallery').innerHTML=t.shots.map((name,i)=>'<button aria-haspopup="dialog"><img loading="lazy" src="work'+i+'.webp" alt="'+name+'"></button>').join('');
  $$('.gallery button').forEach((b,i)=>b.onclick=()=>{showPhoto(i);viewer.showModal()});
  const expanded=$$('.questions details').map(e=>e.open);
  $('.questions').innerHTML=t.qa.map(([q,a],i)=>'<details '+(expanded[i]?'open':'')+'><summary>'+q+icon('plus')+'</summary><p>'+a+'</p></details>').join('');
  const previous=pick.selectedIndex;
  pick.replaceChildren(...[t.unsure,...t.list.map(row=>row[0])].map((v,i)=>new Option(v,i)));
  pick.selectedIndex=Math.max(0,previous);
  $('#car').placeholder=t.example;$('#note').placeholder=t.optional;
  active();
}
function toggleNav(open){
  nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);
  menu.innerHTML=icon(open?'plus':'hamb');
}
function toggleLang(open){choices.hidden=!open;langBtn.setAttribute('aria-expanded',open)}
langBtn.onclick=()=>{toggleLang(choices.hidden);toggleNav(false)};
menu.onclick=()=>{
  const open=!nav.classList.contains('open');
  toggleNav(open);toggleLang(false);
  if(open)nav.querySelector('a').focus({preventScroll:true});
};
document.addEventListener('focusin',e=>{
  if(!choices.parentElement.contains(e.target))toggleLang(false);
  if(!nav.contains(e.target)&&!menu.contains(e.target))toggleNav(false);
});
document.addEventListener('click',e=>{
  if(!e.composedPath().includes(choices.parentElement))toggleLang(false);
  if(!e.composedPath().includes(menu))toggleNav(false);
});
$$('#choices button').forEach(b=>b.onclick=()=>{
  translate(b.lang);toggleLang(false);langBtn.focus({preventScroll:true});
  try{localStorage.setItem('detailands-language',b.lang)}catch{}
  const url=new URL(location.href);url.searchParams.set('lang',b.lang);history.replaceState(null,'',url);
});
function active(){
  const section=links.filter(id=>$('#'+id).getBoundingClientRect().top<=innerHeight*.32).pop()||'home';
  $$('#nav a').forEach(a=>{
    const current=a.hash==='#'+section;
    a.classList.toggle('active',current);
    if(current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',active,{passive:true});
function slide(n){
  heroIndex=(n+3)%3;
  $('#slideDesc').textContent=t.images[heroIndex];
  $$('.scenes img').forEach((el,i)=>el.classList.toggle('on',i===heroIndex));
  $$('.steps button').forEach((b,i)=>b.setAttribute('aria-pressed',i===heroIndex));
}
function showPhoto(i){
  shot=(i+6)%6;
  $('#viewer img').src='work'+shot+'.webp';
  $('#viewer img').alt=$('#caption').textContent=t.shots[shot];
}
$('.controls .prev').onclick=()=>slide(heroIndex-1);
$('.controls .next').onclick=()=>slide(heroIndex+1);
$$('.steps button').forEach((b,i)=>b.onclick=()=>slide(i));
$('#viewer .prev').onclick=()=>showPhoto(shot-1);
$('#viewer .next').onclick=()=>showPhoto(shot+1);
for(const el of [viewer,$('#home')]){
  let start;
  el.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
  el.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=start.clientX-e.changedTouches[0].clientX,dy=start.clientY-e.changedTouches[0].clientY;
    start=null;
    if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5){
      if(el===viewer)showPhoto(shot+Math.sign(dx));else slide(heroIndex+Math.sign(dx));
    }
  },{passive:true});
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(!choices.hidden)langBtn.focus();
    if(nav.classList.contains('open'))menu.focus();
    toggleLang(false);toggleNav(false);
  }
  if(viewer.open&&['ArrowLeft','ArrowRight'].includes(e.key))showPhoto(shot+(e.key==='ArrowRight'?1:-1));
});
$$('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.onclick=e=>{if(e.target===d)d.close()};
});
$('#detail .btn').onclick=()=>{
  pick.selectedIndex=serviceIndex+1;detail.close();
  if(location.hash!=='#contact')history.pushState(null,'','#contact');
  $('#quote').scrollIntoView({block:'center'});pick.focus({preventScroll:true});
};
$('#google').href=$('.maps').href;
function renderPolicies(){
  for(const [id,parts] of Object.entries(t.topics)){
    const box=$('#'+id+' .policy');
    box.replaceChildren();
    const add=(tag,value,css='')=>{
      const node=document.createElement(tag);
      node.textContent=value;node.className=css;box.append(node);return node;
    };
    add('p',t.updated,'date');
    for(const [heading,copy] of parts){
      add('h3',heading);
      const par=add('p','');
      for(const part of copy.split(/(053-495-9298|detailands@gmail\.com)/)){
        if(part.includes('@')||part==='053-495-9298'){
          const item=document.createElement('bdi');item.dir='ltr';item.textContent=part;par.append(item);
        }else par.append(part);
      }
    }
    add('h3',t.contactInfo);
    add('p','DETAILANDS · '+t.registration+' · '+t.address);
    const row=add('div','','methods');
    function contact(label,href,dir='ltr'){
      const a=document.createElement('a');a.href=href;a.textContent=label;a.dir=dir;row.append(a);return a;
    }
    contact('053-495-9298','tel:+972534959298');
    contact('detailands@gmail.com','mailto:detailands@gmail.com');
    const wa=contact('WhatsApp','https://wa.me/972534959298');wa.target='_blank';wa.rel='noopener noreferrer';
    if(id==='terms'){
      contact(t.cancel,'mailto:detailands@gmail.com?subject='+encodeURIComponent(t.cancel),document.documentElement.dir).className='cancel';
    }
  }
}
$('#forget').onclick=()=>{
  try{localStorage.removeItem('detailands-language');$('#stored').textContent=t.cleared}
  catch{$('#stored').textContent=t.storageOff}
};
const review=$('#review');
function previewMessage(message,fromForm){
  $('#draft').textContent=message;
  $('#edit').hidden=!fromForm;
  $('#quick-info').hidden=fromForm;
  $('#continue').href=whatsapp(message);
  review.showModal();
}
$('.quick').onclick=()=>previewMessage(t.start,false);
$('#quote').onsubmit=e=>{
  e.preventDefault();
  const message=[t.hello,pick.selectedOptions[0].text,$('#car').value.trim(),$('#note').value.trim()].filter(Boolean).join('\n');
  previewMessage(message,true);
};
$('#edit').onclick=()=>review.close();
review.onclose=()=>{$('#continue').removeAttribute('href');$('#draft').textContent=''};
function goTo(hash){
  const section=document.getElementById(hash.slice(1));
  if(!section)return;
  let focus=section;
  if(section.matches('.policies details')){
    section.open=true;
    focus=section.querySelector('summary');
  }else if(section.tagName==='SECTION'||section.tagName==='MAIN'){
    section.tabIndex=-1;
  }else return;
  focus.focus({preventScroll:true});
  section.scrollIntoView({block:'start'});
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  if(!document.getElementById(a.hash.slice(1)))return;
  if(review.open)review.close();
  e.preventDefault();
  if(location.hash!==a.hash)history.pushState(null,'',a.hash);
  goTo(a.hash);
});
window.addEventListener('hashchange',()=>goTo(location.hash));
translate(language);slide(0);
if(location.hash)goTo(location.hash);
