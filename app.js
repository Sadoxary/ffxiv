const $ = s => document.querySelector(s);
const stage = $('#stage'), dialog = $('#modal'), content = $('#content');
const nav = $('#nav'), toggle = $('#toggle');
const invite = 'https://discord.gg/QdpbY6YZv';
const routes=['home','community','about','chronicles','gallery'];
let pictures=[];
const src=i=>'assets/unite-'+i+'.webp';
let chapter=0;
const t=ru=>ru;
const external = 'target="_blank" rel="noopener noreferrer"';
const discordIcon = `<svg viewBox="0 0 32 26" width="25" height="22" aria-hidden="true" fill="currentColor">
  <path d="M7 3Q10 1 13 1L14 3H18L19 1Q22 1 25 3Q30 10 30 20Q27 23 22 24L20 21L23 19Q16 22 9 19L12 21L10 24Q5 23 2 20Q2 10 7 3ZM12 10a2.6 3.1 0 1 0 0 6.2A2.6 3.1 0 1 0 12 10M20 10a2.6 3.1 0 1 0 0 6.2A2.6 3.1 0 1 0 20 10" fill-rule="evenodd"/></svg>`;
const join = () => `<a class="gold join" href="${safeLink(settings.discord)||invite}" ${external}>${discordIcon}${esc(settings.discordLabel||"Discord")}</a>`;


const dust = '<div class="dust" aria-hidden="true">' + Array.from({length:42},(_,i)=>
  `<i style="left:${i*71%100}%;width:${i%3+1}px;height:${i%3+1}px;animation-duration:${9+i%13}s;animation-delay:-${i*2.7}s"></i>`).join('') + '</div>';

const back = (i,image) => `<img fetchpriority="high" class="backdrop " alt="" src="${validPhoto({title:true,image})?escapeText(image):src(i)}"><div class="shade"></div>${dust}`;
function home(){
  return `<section class="screen home">${back(0,settings.image)}
    <div class="hero">
      <h1><img alt="" src="${esc(mediaURL(site.logo)||"assets/unite-evercold.png")}"><small>${esc(settings.top||"FFXIV")}</small><span>${esc(settings.bottom||"Unite")}</span></h1>
      <p class="motto">${escapeText(settings.subtitle)}<br>${escapeText(settings.game)}</p>
      <div class="actions">${join()}<a class="social" href="${safeLink(settings.vk)||'https://vk.ru/ffxivunite'}" ${external}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5h4c.5 4 2.7 7.4 4.5 7.8V5h3.8v4.6C16.2 9.2 18 7 19 5h4c-.7 2.6-2.7 5.3-5.3 7 2.6 1.5 4.6 4.2 5.8 7h-4.4c-1.1-2.4-3-4.7-4.8-5.2V19C6.5 19 3 12.6 2 5Z"/></svg>${esc(settings.vkLabel||'ВКонтакте')}</a><a class="social" href="${safeLink(settings.youtube)||'https://www.youtube.com/@FFXIVUnite_RU'}" ${external}><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M1 12Q1 5 4 5Q12 4 20 5Q23 5 23 12Q23 19 20 19Q12 20 4 19Q1 19 1 12M10 8.5v7l6-3.5Z"/></svg>${esc(settings.youtubeLabel||'YouTube')}</a></div>
    ${news()}</div>
  </section>`;
}
let settings={},sections=[],questions=[];
function safeLink(value){
 return typeof value==='string' && /^(https:\/\/|#)/i.test(value)?escapeText(value):'';
}
function about(key){
  const rows=group(key);
  chapter=Math.max(0,rows.findIndex((_,i)=>routeFor(key,i)===(["#guide","#faq"].includes(location.hash)?"#about/faq":location.hash.startsWith("#community/projects/")?"#community/projects":location.hash.replace(/^(#about\/5)\/\d+$/, "$1"))));
  if(!rows.length)return '<section class="screen inner"><h2>Об игре</h2></section>';
  const row=rows[chapter];
  const activities=row.kind==='activities'&&community.activities?.length;
  const panels=activities?community.activities.map((item,i)=>({
    ...item,tab:item.tab||item.title,first:item.body,second:item.second,
    image:item.image||row.image
  })):row.projects;
  const tabs=`<div class="tabs">${rows.map((entry,k)=>`<button data-do="chapter" data-i="${k}" aria-pressed="${chapter===k}">${escapeText(entry.tab)}</button>`).join('')}</div>`;
  if(row.faq)return faq(tabs);
  if(row.kind==="jobs")return `<section class="about professions">${tabs}<iframe src="jobs/index.html?v=cms3" title="Профессии FFXIV"></iframe></section>`;
  const [title,first,second,label,action]=[row.title,row.first,row.second,row.label,row.action].map(escapeText);
  const primary=action&&safeLink(row.primary),href=label&&safeLink(row.href);
  return `<section class="screen inner about${key==="about"?" gamePage":""}${activities?" projects activities":row.projects?" projects":""}">${back(4,panels?.[0]?.image||row.image)}${tabs}
    <div class="copy">
      <span class="label">${esc(key==="about"?site.gameLabel:site.label)}</span>
      
      <div aria-live="polite"><h2>${title}</h2>${(activities?[]:[first,second]).filter(Boolean).map(s=>"<p>"+s+"</p>").join("")}${row.key==="evercold"?countdown():""}${entries(row.entries)}${panels?panelList(panels,activities):""}${row.people?.map(author).join("")||""}</div>
      <div class="actions" ${activities?"hidden":""}>
        ${!primary&&!href&&!panels&&!row.people?join():""}${primary?`<a class="gold" href="${primary}" ${primary.startsWith("#")?"":external}>${action}</a>`:""}
        ${href?`<a class="more" href="${href}" ${href.startsWith('#')?'':external}>${label}</a>`:""}
      </div>
    </div>
  </section>`;
}
function faq(tabs){
 const items=questions.map(row=>{
   const url=safeLink(row.link),label=String(row.label||''),answer=String(row.answer||'');
   const parts=answer.split(label);
   let body=escapeText(answer);
   if(url&&label){
     const link='<a href="'+url+'" '+external+'>'+escapeText(label)+'</a>';
     body=parts.length>1?escapeText(parts.shift())+link+escapeText(parts.join(label)):body+' '+link;
   }
   return [escapeText(row.question),body];
 });
 return '<section class="screen inner questions about gamePage">' +tabs+back(5,ui.faqImage)+'<div><span class="label">'+esc(site.label)+'</span><h2>'+esc(ui.faqTitle)+'</h2>'+items.map(([q,r])=>'<details name="faq"><summary>'+q+'</summary><p>'+r+'</p></details>').join('')+'</div></section>';
}
const escapeText=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let community={},events=[],site={},ui={},projectsPage={},creatorPage={};
const mediaURL=value=>validPhoto({title:true,image:value})?value:'';
const cssImage=url=>'url("'+encodeURI(url).replaceAll('"','%22')+'")';
const esc=escapeText;
function countdown(){
 if(!community.enabled||!Number.isFinite(Date.parse(community.release)))return '';
 return '<span class="clock" data-clock></span>';
}
function updateClock(){
 const clock=$('[data-clock]');
 if(!clock)return;
 const left=Math.ceil((Date.parse(community.release)-Date.now())/1000);
 const d=Math.floor(left/86400);
 const time=[Math.floor(left/3600)%24,Math.floor(left/60)%60,left%60].map(v=>String(v).padStart(2,'0')).join(':');
 const date=new Date(community.release).toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long',year:'numeric'});
 clock.title='Дата выхода '+community.name+' · '+date+' (МСК)';
 clock.textContent=left>0?($('.home')?community.name:date)+' · '+d+' дн. '+time:community.name+' · '+date;
}
setInterval(updateClock,1000);
function eventCurrent(event,now=Date.now()){
 if(event.status==='auto'){
  // The chosen calendar day is inclusive in Moscow (UTC+3).
  const end=Date.parse(event.endDate+'T00:00:00+03:00');
  return !Number.isFinite(end)||now<end+86400000;
 }
 return event.status?event.status==='current':event.announcement===true;
}
function watchEvents(){
 const scheduled=events.filter(e=>e.status==='auto');
 if(!scheduled.length)return;
 let active=scheduled.filter(e=>eventCurrent(e)).length;
 function refresh(){
  const count=scheduled.filter(e=>eventCurrent(e)).length;
  if(count===active)return;
  active=count;
  const bulletin=$('.home .bulletin');
  if(bulletin){bulletin.outerHTML=news();updateClock()}
  if(location.hash==='#chronicles'&&$('.folders'))folders($('.folders'),events.filter(validPhoto));
  const event=scheduled.find(e=>eventPath(e.title)===location.hash.replace(/\/grid$/,''));
  if(event&&$('.eventInfo'))$('.eventInfo').outerHTML=eventInfo(event);
 }
 setInterval(refresh,1000);
 document.addEventListener('visibilitychange',refresh);
}
function news(){
 const event=events.find(e=>eventCurrent(e)&&validPhoto(e));
 return '<div class="bulletin">'+(countdown()?'<a href="#about/evercold">'+countdown()+'</a>':'')+
 (event?'<a href="'+esc(eventPath(event.title))+'">' +esc(ui.announcement)+' · '+esc(event.title)+' ↗</a>':'')+'</div>';
}
function author(p){
 const url=safeLink(p.href);
 return '<div class="person">'+(validPhoto(p)?'<img alt="" src="'+esc(p.image)+'">':'')+'<div><strong>'+(url?'<a href="'+url+'" '+external+'>'+esc(p.title)+' ↗</a>':esc(p.title))+'</strong> '+esc(p.role)+'<div>'+esc(p.body)+'</div></div></div>';
}
function eventInfo(e){
 const url=safeLink(e.join);
 return '<div class="eventInfo">'+(eventCurrent(e)?'<img class="poster" src="'+esc(e.image)+'" alt="">':'')+
 '<div>'+esc(e.dates)+credit(e)+(eventCurrent(e)&&url?'<a class="gold" href="'+url+'" '+external+'>'+esc(e.joinLabel||ui.join)+'</a>':'')+
 (e.participants?.length?'<h3>'+esc(ui.participants)+'</h3>'+e.participants.map(author).join(''):'')+'</div></div>';
}
function entries(rows=[]){
 return rows.map(p=>{
 const url=safeLink(p.href);
 const video=String(p.video||'').match(/^https:\/\/(?:youtu\.be\/|(?:www\.)?youtube\.com\/(?:watch\?v=|embed\/))([\w-]{11})(?:[?&#]|$)/);
 return '<details><summary>'+esc(p.title)+'</summary><div class="story">'+esc(p.body)+'</div>'+(mediaURL(p.image)?'<img class="entryArt" loading="lazy" alt="" src="'+esc(p.image)+'">':'')+
 (video?'<iframe loading="lazy" title="'+esc(p.title)+'" src="https://www.youtube-nocookie.com/embed/'+video[1]+'" allowfullscreen></iframe>':'')+
 (p.author?'<p>'+esc(p.author)+'</p>':'')+(url?'<a class="more" href="'+url+'" '+external+'>'+esc(p.label||'Открыть')+' ↗</a>':'')+'</details>'
 }).join('');
}
const motifs=[
 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1',
 'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0m-7 7v4m-4 0h8',
 'M2 5h12M8 2v3M5 8q2 5 6 7m1-10Q10 13 2 17m10 4 5-13 5 13m-8-4h6'
];
const activityIcons=[
 'M3 21V10a9 9 0 0 1 18 0v11H3Zm5 0V10a4 4 0 0 1 8 0v11M3 13h5m8 0h5M12 1v5',
 'M3 3l4 1 12 13-2 2L4 7ZM14 20l6-6m-2 4 4 4M14 8l4-4 3-1-1 4-4 4M9 14l-4 4m-2-4 7 7m-5-3-3 4',
 'M5 18C7 8 9 3 21 3c-1 9-5 14-16 15Zm-3 4L16 8m-6 6 6-1',
 'M2 11l10-9 10 9M5 9v12h14V9M12 17l-3-3a2 2 0 0 1 3-3 2 2 0 0 1 3 3Z'
];
function mountArticles(panel,rows){
 const q=s=>panel.querySelector(s);
 const mobileNames={'География мира':'География','Основы эфирологии':'Эфир','Бозжа и хротгары':'Бозжа','История Уль’ды':'Уль’да','История Гридании':'Гридания','История Лимсы Ломинсы':'Лимса','«Покуда море не поглотит нас»':'Море'};
 const focus=[50,49,32,68,68,32,69,82,32,40,36,35,75,46,76];
 panel.innerHTML='<div class="books"></div><div class="pag"><button class="contents" popovertarget="bookIndex"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9l4 1m6 0 4-1M5 13l4 1m6 0 4-1"/></svg>Оглавление</button><div popover id="bookIndex"><input type="search" aria-label="Поиск по статьям" placeholder="Поиск по статьям" autofocus><div class="bookResults"></div></div><button aria-label="Предыдущая статья">‹</button><output></output><button aria-label="Следующая статья">›</button></div>';
 const books=q('.books'),toc=q('#bookIndex'),pad=n=>String(n).padStart(2,'0');
 rows=rows.map(a=>({...a,label:a.label||a.title||'',image:mediaURL(a.image)}));

 const search=toc.querySelector('input'),results=q('.bookResults');
 function roman(n){
  let s='';
  for(const [v,c] of [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]){
   while(n>=v){s+=c;n-=v}
  }
  return s;
 }
 function filterBooks(){
  results.replaceChildren();
  const term=search.value.trim().toLowerCase();
  rows.forEach((a,i)=>{
   if(![a.label,a.title].join(' ').toLowerCase().includes(term))return;
   const b=document.createElement('button');
   b.textContent=roman(i+1)+' · '+a.label;
   b.setAttribute('aria-current',i===index);
   b.onclick=()=>{toc.hidePopover();choose(i);q('.contents').focus({preventScroll:true})};
   results.append(b);
  });
  if(!results.childElementCount)results.textContent='Статей не найдено';
 }
 search.oninput=filterBooks;
 search.onkeydown=e=>{if(e.key==='Enter')results.firstElementChild?.click()};
 toc.ontoggle=e=>{
  if(e.newState!=='open')return;
  search.value='';filterBooks();search.focus();
  const rect=q('.contents').getBoundingClientRect();
  toc.style.left=Math.max(8,Math.min(rect.left,innerWidth-toc.offsetWidth-8))+'px';
  toc.style.bottom=Math.max(8,Math.min(innerHeight-rect.top+6,innerHeight-toc.offsetHeight-8))+'px';
  const current=results.querySelector('[aria-current=true]');
  if(current)results.scrollTop=current.offsetTop-results.offsetTop;
 };
 const storageKey='unite.lore.position';
 let saved={};
 try{saved=JSON.parse(localStorage.getItem(storageKey))||{}}catch{}
 const initial=rows.findIndex(a=>(a.href||a.title)===saved.article);
 let index=0;
 function savePosition(){
  try{localStorage.setItem(storageKey,JSON.stringify(saved))}catch{}
 }
 books.addEventListener('scroll',()=>{
  if(!books.clientWidth||!panel.isConnected)return;
  const range=books.scrollWidth-books.clientWidth;
  if(range>0){
   saved.progress=Math.max(0,Math.min(1,books.scrollLeft/range));
   savePosition();
  }
 },{passive:true});
 const volumes=rows.map((row,j)=>{
    const el=document.createElement('div'),btn=document.createElement('button');
    el.className='book';
    if(row.image){
     const img=new Image();
     img.loading="lazy";img.src=row.image;img.alt='';img.draggable=false;
     img.classList.toggle('race',!!row.portrait);
     el.append(img);
     const custom=mediaURL(row.spineImage);
     const spine=custom?new Image():img;
     if(custom){
      spine.loading='lazy';spine.alt='';spine.draggable=false;
      spine.className='spineOnly';
      spine.onerror=()=>{img.classList.remove('coverOnly');spine.remove()};
      img.classList.add('coverOnly');
      spine.src=custom;el.append(spine);
     }
     const id=(custom||row.image).match(/lore-(\d+)\.webp$/);
     const bounded=(n,min,max,base)=>n==null||n===''||!Number.isFinite(+n)?base:Math.max(min,Math.min(max,+n));
     const x=bounded(row.spineX,0,100,(id&&focus[id[1]])||50);
     const y=bounded(row.spineY,0,100,50);
     el.style.setProperty('--focus',x+'%');
     el.style.setProperty('--focus-y',y+'%');
     if(row.spineZoom!=null&&row.spineZoom!=='')el.style.setProperty('--zoom',bounded(row.spineZoom,100,300,100)/100);
     if(row.spineY!=null&&row.spineY!=='')el.style.setProperty('--origin-y',y+'%');
    }
    btn.onclick=()=>choose(j);
    el.append(btn);
    return el;
 });
 books.append(...volumes);
 function choose(n,restore=false){
  const mobile=matchMedia('(max-width:700px)').matches,k=Math.min(rows.length,innerWidth<=950?5:7);
  if(restore)volumes.forEach(el=>el.style.transition="none");
  const old=volumes[index];
  index=(n+rows.length)%rows.length;
  // Keep the open cover outside the native touch scroller.
  if(old.parentNode!==books)books.insertBefore(old,volumes[volumes.indexOf(old)+1]||null);
  if(mobile)books.before(volumes[index]);
  books.style.setProperty('--expanded',(books.clientWidth-(k-1)*(books.clientWidth*(innerWidth<=950?.08:.0715)+6))+'px');
  volumes.forEach((el,i)=>{
   const a=rows[i],on=i===index,btn=el.querySelector('button');
   el.classList.toggle('active',on);el.querySelector('.synopsis')?.remove();
   btn.hidden=on;
   btn.title=a.label;
   btn.setAttribute('aria-label',btn.title);
   btn.innerHTML=on?'':'<b></b><small>'+roman(i+1)+'</small>';
   if(!on){
    const short=mobile?mobileNames[a.label]||a.label:a.label;
    const limit=mobile?11:24;
    btn.firstChild.textContent=short.length>limit?short.slice(0,limit).trim()+'…':short;
    return;
   }
   const d=document.createElement('div');d.className='synopsis';
   d.innerHTML='<h3></h3><div class="blurb"></div>';
   d.children[0].textContent=a.title;d.children[1].textContent=a.body||'';
   const url=safeLink(a.href);
   if(url){const link=document.createElement('a');link.className='gold';link.href=url;link.target='_blank';link.rel='noopener';link.textContent='Читать статью ↗';d.append(link)}
   el.append(d);
  });
  if(restore){
   // Measure the fully expanded book before restoring the scroll fraction.
   void books.scrollWidth;
   volumes.forEach(el=>el.style.removeProperty("transition"));
  }
  if(!restore){
   saved={article:rows[index].href||rows[index].title};
   savePosition();
  }
  if(restore&&Number.isFinite(saved.progress)){
   books.scrollTo({left:saved.progress*(books.scrollWidth-books.clientWidth),behavior:'instant'});
  }else if(mobile){
   const spine=books.children[Math.min(index,books.childElementCount-1)];
   if(spine){
    const left=spine.offsetLeft-books.clientWidth/2+spine.offsetWidth/2;
    books.scrollTo({left:Math.max(0,left),behavior:motion()});
   }
  }else{
   const pitch=books.clientWidth*(innerWidth<=950?.08:.0715)+6;
   const left=Math.max(0,Math.min(rows.length-k,index-Math.floor((k-1)/2)))*pitch;
   books.scrollTo({left,behavior:motion()});
  }
  q('.pag output').textContent=pad(index+1)+' / '+rows.length;
 }

 function motion(){return matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}
 let target=0,last=0;
 let drag=null,blockClick=false;
 books.onpointerdown=e=>{
  blockClick=false;
  if(e.pointerType!=='mouse'||e.button!==0||innerWidth<=700||e.target.closest('a,input'))return;
  drag={id:e.pointerId,x:e.clientX,left:books.scrollLeft};
 };
 books.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId||!(e.buttons&1))return;
  const dx=e.clientX-drag.x;
  if(!blockClick){
   if(Math.abs(dx)<6||books.scrollWidth<=books.clientWidth+1)return;
   books.setPointerCapture(e.pointerId);
   books.classList.add('dragging');
   blockClick=true;
   last=0;
  }
  books.scrollTo({left:drag.left-dx,behavior:'instant'});
 };
 books.onlostpointercapture=books.onpointerup=books.onpointercancel=()=>{
  drag=null;
  books.classList.remove('dragging');
 };
 books.addEventListener('click',e=>{
  if(blockClick&&e.detail){e.preventDefault();e.stopPropagation()}
  blockClick=false;
 },true);

 panel.closest('.screen').addEventListener('wheel',e=>{
  if(!panel.offsetWidth||dialog.open||toc.matches(':popover-open')||e.ctrlKey||e.metaKey||!e.deltaY||innerWidth<=700||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  if(document.documentElement.scrollHeight>innerHeight+1)return;
  const text=e.target.closest('.synopsis');
  if(text&&text.scrollHeight>text.clientHeight+1&&(e.deltaY<0?text.scrollTop>0:text.scrollTop+text.clientHeight<text.scrollHeight-1))return;
  e.preventDefault();
  const now=performance.now();
  if(now-last>250)target=books.scrollLeft;
  last=now;
  const delta=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?books.clientWidth:1);
  target=Math.max(0,Math.min(books.scrollWidth-books.clientWidth,target+delta));
  books.scrollTo({left:target,behavior:motion()});
 },{passive:false});
 panel.step=dir=>choose(index+dir);
 q('.pag > button[aria-label="Предыдущая статья"]').onclick=()=>panel.step(-1);
 q('.pag > button:last-child').onclick=()=>panel.step(1);
 let previousWidth=0;
 const observer=new ResizeObserver(()=>{
  if(!panel.isConnected)observer.disconnect();
  else if(books.clientWidth&&books.clientWidth!==previousWidth){previousWidth=books.clientWidth;choose(index,true)}
 });
 observer.observe(books);
 if(initial<0)saved={};
 choose(Math.max(0,initial),true);
 saved.article=rows[index].href||rows[index].title;
}
function mountMovies(box,row){
 const movies=row.movies.filter(m=>m.title);
 if(!movies.length)return;
 box.innerHTML='<div class="movieFeature"><div class="voicePlayer"></div><div class="movieStrip"></div></div><div class="movieNotes"></div>';
 const [feature,notes]=box.children,[film,strip]=feature.children;
 function select(movie,index){
  [...strip.children].forEach((el,k)=>el.setAttribute('aria-pressed',k===index));
  const id=String(movie.video||'').match(/^https:\/\/(?:youtu\.be\/|(?:www\.)?youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})(?:[?&#]|$)/)?.[1];
  film.replaceChildren();
  film.style.backgroundImage=cssImage(mediaURL(movie.image)||mediaURL(row.image));
  notes.innerHTML=(movie.subtitle?'<small>'+esc(movie.subtitle)+'</small>':'')+'<h3>'+esc(movie.title)+'</h3><p>'+esc(movie.body)+'</p>';
  if(!id)return;
  notes.innerHTML+='<a href="'+safeLink(movie.video)+'" '+external+'>'+esc(movie.label||'Смотреть на YouTube')+' ↗</a>';
  film.innerHTML='<button aria-label="Смотреть трейлер '+esc(movie.title)+'"><svg aria-hidden="true" width="32" height="36" viewBox="0 0 32 36"><path fill="currentColor" d="M4 3Q4 1 6 2L30 17Q32 18 30 19L6 34Q4 35 4 33Z"/></svg></button>';
  film.firstChild.onclick=()=>{
   film.innerHTML='<iframe title="'+esc(movie.title)+'" allow="autoplay; fullscreen" allowfullscreen src="https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1"></iframe>';
  };
 }
 movies.forEach((m,i)=>{
  const b=document.createElement('button');
  b.innerHTML=esc(m.title)+(m.status?'<small>'+esc(m.status)+'</small>':'');
  b.style.setProperty('--art',cssImage(mediaURL(m.image)||mediaURL(row.image)));
  b.onclick=()=>select(m,i);
  strip.append(b);
 });
 strip.firstChild.click();
}

function mountExamples(box,row){
 const slides=row.slides.filter(validPhoto),href=safeLink(row.href);
 box.innerHTML='<div class="movieFeature"><div class="voicePlayer primaFrame"><button class="primaZoom"><img alt=""></button></div></div>'+
  '<div class="movieNotes">'+(row.subtitle?'<small>'+esc(row.subtitle)+'</small>':'')+'<h3>'+esc(row.title)+'</h3>'+
  [row.first,row.second].filter(Boolean).map(s=>'<p>'+esc(s)+'</p>').join('')+
  '<p class="slideText" aria-live="polite"></p>'+
  (href?'<a href="'+href+'" '+external+'>'+esc(row.label||row.title)+' ↗</a>':'')+'</div>';
 const frame=box.querySelector('.primaFrame'),zoom=frame.firstChild,img=zoom.firstChild;
 const caption=box.querySelector('.slideText'),strip=document.createElement('div');
 let current=0;
 function select(index){
  current=(index+slides.length)%slides.length;
  const slide=slides[current];
  img.src=slide.image;
  img.alt=slide.title;
  zoom.setAttribute('aria-label','Увеличить — '+slide.title);
  caption.textContent=slide.body||'';
  caption.hidden=!slide.body;
  [...strip.children].forEach((el,k)=>el.setAttribute('aria-pressed',k===current));
  const thumb=strip.children[current];
  if(thumb)strip.scrollLeft=thumb.offsetLeft-(strip.clientWidth-thumb.offsetWidth)/2;
 }
 zoom.onclick=()=>viewer(current,slides,zoom);
 if(slides.length>1){
  strip.className='movieStrip primaStrip';
  frame.after(strip);
  slides.forEach((slide,i)=>{
   const thumb=document.createElement('button');
   thumb.style.setProperty('--art',cssImage(slide.image));
   thumb.textContent=slide.title;
   thumb.onclick=()=>select(i);
   strip.append(thumb);
  });
  for(const dir of [-1,1]){
   const arrow=document.createElement('button');
   arrow.className='primaArrow';
   arrow.textContent=dir<0?'‹':'›';
   arrow.setAttribute('aria-label',dir<0?'Предыдущий кадр':'Следующий кадр');
   arrow.onclick=()=>select(current+dir);
   frame.append(arrow);
  }
  let start;
  zoom.ontouchstart=e=>start=e.touches.length===1?e.touches[0]:null;
  zoom.ontouchend=e=>{
   if(!start)return;
   const end=e.changedTouches[0],dx=end.clientX-start.clientX;
   if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(end.clientY-start.clientY)){
    if(e.cancelable)e.preventDefault();
    select(current-Math.sign(dx));
   }
  };
  box.onkeydown=e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.stopPropagation();
    e.preventDefault();
    select(current+(e.key==='ArrowLeft'?-1:1));
    if(strip.contains(e.target))strip.children[current].focus({preventScroll:true});
   }
  };
 }
 select(0);
}
function trailer(row){
 const id=String(row.video||'').match(/^https:\/\/(?:youtu\.be\/|(?:www\.)?youtube\.com\/(?:watch\?v=|embed\/))([\w-]{11})(?:[?&#]|$)/);
 return id?'<a class="trailer" href="'+safeLink(row.video)+'" '+external+'><img loading="lazy" alt="" src="https://i.ytimg.com/vi/'+id[1]+'/hqdefault.jpg"><span>▶ '+esc(row.label||'YouTube')+'</span></a>':'';
}
function panelList(rows,activities){
 const items=rows.map((row,i)=>{
  const icon=activities?activityIcons[i%4]:motifs[['Лор','Озвучка','Русификатор'].indexOf(row.tab)]||motifs[0];
  return `<button role="tab" id="project-${i}" aria-controls="panel-${i}" aria-selected="${i===0}" tabindex="${i?-1:0}" data-do="project" data-i="${i}">${mediaURL(row.icon)?'<img class="tabIcon" src="'+esc(row.icon)+'" alt="">':'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icon+'"/></svg>'}${esc(row.tab)}</button>`;
 });
 const panels=rows.map((row,i)=>{
  const url=safeLink(row.href);
  const articles=!activities&&row.articles?.length;
  const video=!activities&&trailer(row);
  const layout=!activities&&(row.movies?.length?'movieShow':row.slides?.some(validPhoto)?'primaShow':'');
  return `<div role="tabpanel" tabindex="0" id="panel-${i}" aria-labelledby="project-${i}" ${i?'hidden':''}>${articles?'<div class="lore shelf"></div>':layout?'<div class="'+layout+'"></div>':`<h3>${esc(row.title)}</h3>${[row.first,row.second].filter(Boolean).map(s=>'<p>'+esc(s)+'</p>').join('')}${video||""}${entries(row.entries)}${(activities||video)&&!url?"":`<div class="actions">${url?'<a class="gold" href="'+url+'" '+external+'>'+esc(row.label||'Открыть')+' ↗</a>':join()}</div>`}`}</div>`;
 });
 return '<div class="projectBar" role="tablist" aria-label="'+(activities?"Активности":"Проекты UNITE")+'">'+items.join('')+'</div>'+panels.join('');
}
function selectPanel(i){
 const buttons=document.querySelectorAll('.projectBar button');
 if(!buttons[i])return;
 buttons.forEach((button,k)=>{
  button.setAttribute('aria-selected',k===i);
  button.tabIndex=k===i?0:-1;
  const panel=$('#panel-'+k);
  panel.hidden=k!==i;
  if(panel.hidden&&panel.querySelector('.voicePlayer iframe'))panel.querySelector('.movieStrip [aria-pressed=true]').click();
 });
 const activity=!!$('.activities');
 const image=activity?community.activities[i].image||sections[chapter].image:community.projects[i].image;
 $('.backdrop').src=mediaURL(image)||src(4);
 history.replaceState(null,'',(activity?routeFor('about',chapter):'#community/projects')+(i?'/'+i:''));
 rememberSection();
}
function group(key){
 if(key==='about')return sections;
 const projects=community.projects||[];
 const people=community.creators?.filter(p=>p.body?.trim())||[];
 return [...(community.pages||[]),...(projects.length?[{tab:projectsPage.tab||"Проекты",title:projectsPage.title||"Проекты UNITE",projects,image:projects[0].image}]:[]),...(people.length?[{tab:creatorPage.tab||'От создателей',title:creatorPage.title||'От создателей',image:creatorPage.image,people}]:[])];
}
function routeFor(key,i){
 const row=group(key)[i];
 if(row.projects)return '#community/projects';
 return '#'+key+(i?'/'+(row.faq?'faq':row.key==='evercold'?'evercold':key==='about'&&i>=3?i+1:i):'');
}

function credit(row){
 return (row.author?'<strong class="credit">'+escapeText(row.author)+'</strong>':'')+
   (row.recipient?'<span class="giftRecipient">Для '+esc(row.recipient)+'</span>':'')+
   (row.description?'<p class="description">'+escapeText(row.description)+'</p>':'');
}
let request=0;
const validPhoto=row=>row?.title && /^\/ffxiv\/media\/[^?#]+\.(png|jpe?g|avif|webp)$/i.test(row.image)&&!row.image.includes('..');
function eventPath(title){
 return '#chronicles/'+encodeURIComponent(title);
}
function publicationParts(event){
 const mode=event.publication||(event.stories?.length?'article':'gallery');
 return {
  stories:mode==='gallery'?[]:event.stories||[],
  works:mode==='article'?[]:(event.works||[]).filter(validPhoto)
 };
}
function folders(box,events){
 box.classList.add('folders');
 const cards=list=>list.map(event=>{
   const {stories,works}=publicationParts(event);
   const count=works.length;
   const archiveLabel=[stories.length?esc(ui.story):'',count?esc(ui.works)+' · '+count:''].filter(Boolean).join(' · ');
   return `<a class="folder${eventCurrent(event)?' featured':''}" href="${escapeText(eventPath(event.title))}">
     <img loading="lazy" src="${escapeText(event.image)}" alt="">
     <div><small class="label">${eventCurrent(event)?esc(event.dates||ui.upcoming):archiveLabel||esc(event.dates||'Завершено')}</small>
     <h3>${escapeText(event.title)}</h3>${credit(event)}${eventCurrent(event)?'<span class="gold">'+esc(ui.details)+'</span>':''}</div></a>`;
 }).join('');
 const live=events.filter(e=>eventCurrent(e)),past=events.filter(e=>!eventCurrent(e));
 box.innerHTML=(live.length?cards(live):'')+(past.length?'<h3>'+esc(ui.past)+'</h3>'+cards(past):'')||'<p>Событий пока нет.</p>';
}
let reel=null;
function mountReel(box,items,index=0){
 const n=items.length;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let timer,paused=reduced.matches,busy=false,start,dragged=false;
 const page=box.closest('.album');
 page.classList.add('exhibition');
 const skies=[new Image(),new Image()];
 let current=-1;
 for(const sky of skies){
  sky.alt='';
  sky.className='reelSky';
  page.append(sky);
 }
 function background(i){
  if(current>=0&&skies[current].getAttribute('src')===items[i].image)return;
  current=(current+1)%2;
  const sky=skies[current];
  sky.src=items[i].image;
  skies[1-current].classList.remove('active');
  sky.classList.add('active');
 }
 box.className='reel';
 box.setAttribute('role','region');
 box.setAttribute('aria-label','Работы участников');
 box.innerHTML=`<div class="railWindow"><div class="film"></div><div class="reelNav sideSteps" ${n<2?'hidden':''}> <button aria-label="Предыдущая работа" data-step="-1"><svg aria-hidden="true" viewBox="0 0 24 44"><path d="M22 1 5 22l17 21L1 22Z"/></svg></button> <button aria-label="Следующая работа" data-step="1"><svg aria-hidden="true" viewBox="0 0 24 44"><path d="M22 1 5 22l17 21L1 22Z"/></svg></button></div></div>
 <div class="workBar"><div class="workText"></div>
 <div class="reelNav" ${n<2?'hidden':''}>
 <output></output>
 <button class="playReel"></button></div></div>`;
 const film=box.querySelector('.film'),play=box.querySelector('.playReel');
 const wrap=i=>(i%n+n)%n;
 function card(i){
  const item=items[wrap(i)],el=document.createElement('button');
  el.className='work';
  el.innerHTML='<img draggable="false" alt="" src="'+esc(item.image)+'">';
  el.setAttribute('aria-label',item.title);
  const img=el.firstElementChild;
  const fit=()=>img.style.setProperty('--ratio',img.naturalWidth/img.naturalHeight);
  if(img.naturalWidth)fit();
  else img.onload=fit;
  return el;
 }
 for(let i=n>1?-2:0;i<=(n>1?2:0);i++)film.append(card(index+i));
 function schedule(){
  clearTimeout(timer);
  if(!paused&&n>1&&box.isConnected)timer=setTimeout(()=>{
   if(document.hidden||dialog.open||start||film.matches(':has(:focus-visible)'))schedule();
   else step(1);
  },6500);
 }
 function paint(){
  const item=items[index];
  background(index);
  [...film.children].forEach((el,k)=>{
   const offset=n===1?0:k-2;
   el.dataset.offset=offset;
   el.tabIndex=offset? -1:0;
   el.setAttribute('aria-hidden',!!offset);
  });

  box.querySelector('.workText').innerHTML='<h3>'+esc(item.title)+'</h3>'+credit(item);
  box.querySelector('output').textContent=String(index+1).padStart(2,'0')+' / '+String(n).padStart(2,'0');
  play.setAttribute('aria-label',paused?'Включить автопрокрутку':'Приостановить автопрокрутку');
  play.title=play.getAttribute('aria-label');
  play.innerHTML='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="currentColor">'+
   (paused?'<path d="M5 2.5 18 10 5 17.5Z"/>':'<rect x="4" y="3" width="4" height="14" rx="1"/><rect x="12" y="3" width="4" height="14" rx="1"/>')+'</svg>';
  schedule();
 }
 async function step(dir){
  if(busy||n<2)return;
  clearTimeout(timer);
  busy=true;
  const focused=film.contains(document.activeElement);
  background(wrap(index+dir));
  const x=dir>0?'-20%':'20%';
  film.children[2].classList.add('leaving');
  film.children[2+dir].classList.add('entering');
  if(!reduced.matches)await film.animate([{transform:'translateX(0)'},{transform:'translateX('+x+')'}],{duration:480,easing:'cubic-bezier(.25,.7,.25,1)'}).finished;
  if(!box.isConnected)return;
  index=wrap(index+dir);
  if(dir>0){film.firstChild.remove();film.append(card(index+2))}
  else{film.lastChild.remove();film.prepend(card(index-2))}
  for(const el of film.children)el.classList.remove('leaving','entering');
  paint();
  if(focused)film.children[2].focus({preventScroll:true});
  busy=false;
 }
 play.onclick=()=>{paused=!paused;paint()};
 box.querySelectorAll('[data-step]').forEach(el=>el.onclick=()=>step(+el.dataset.step));
 film.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  start=[e.clientX,e.clientY];dragged=false;
  e.target.setPointerCapture(e.pointerId);
 };
 film.onpointercancel=()=>{start=null};
 film.onpointerup=e=>{
  if(!start)return;
  const dx=e.clientX-start[0],dy=e.clientY-start[1];
  start=null;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){dragged=true;step(dx<0?1:-1)}
 };
 film.onclick=e=>{
  const button=e.target.closest('.work');
  if(!button||busy||dragged&&e.detail)return;
  const offset=+button.dataset.offset;
  if(offset)return step(Math.sign(offset));
  if(e.detail){
    const r=button.firstElementChild.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom)return;
  }
  viewer(index,items,button);
 };
 let last=-Infinity;
 box.onwheel=e=>{
  if(e.ctrlKey||n<2)return;
  const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY);
  if(!horizontal&&document.documentElement.scrollHeight>innerHeight+2&&!e.shiftKey)return;
  const delta=horizontal?e.deltaX:e.deltaY;
  if(!delta)return;
  e.preventDefault();
  if(performance.now()-last>550){step(Math.sign(delta));last=performance.now()}
 };
 reel={step,get index(){return index},stop:()=>clearTimeout(timer)};

 paint();
}
function renderMoments(box,stories){
 box.className='moments';
 box.replaceChildren();
 for(const entry of stories){
   const date=new Date(entry.date+'T00:00:00Z');
   const label=isNaN(date)?entry.date:date.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).replace(/ г\.$/,' года');
   const icon=validPhoto({title:true,image:entry.achievementIcon})
     ?'<img loading="lazy" alt="" src="'+esc(entry.achievementIcon)+'">':'<span aria-hidden="true">🏆</span>';
   const photos=(entry.works||[]).map(p=>({...p,title:p.title||entry.title})).filter(validPhoto);
   const item=document.createElement('section');
   item.className='moment';
   item.innerHTML='<article><small class="label">'+esc(label)+'</small><h3>'+esc(entry.title)+'</h3>'+
     '<p>'+esc(entry.body)+'</p>'+(entry.achievement?'<div class="earned">'+icon+'<div><small class="label">'+esc(ui.achievement)+'</small><strong>'+esc(entry.achievement)+'</strong></div></div>':'')+'</article>';
   if(photos.length){
     const images=document.createElement('div');
     images.className='evidence';
     photos.forEach((p,i)=>{
       const button=document.createElement('button');
       button.innerHTML='<img loading="lazy" src="'+esc(p.image)+'" alt=""><span>'+esc(p.title)+'</span>';
       button.onclick=()=>viewer(i,photos,button);
       images.append(button);
     });
     item.append(images);
   }
   box.append(item);
 }
}

function album(history){
 const base=location.hash.replace(/\/grid$/,'');
 const grid=history?location.hash!==base:location.hash!=='#gallery/carousel';
 const modes='<div class="galleryModes" role="group" aria-label="Вид галереи"><a href="'+(history?esc(base):'#gallery/carousel')+'" aria-current="'+(!grid)+'"><svg viewBox="0 0 20 16" aria-hidden="true"><path d="M4 1h12v14H4zM1 4v8M19 4v8"/></svg>Карусель</a><a href="'+(history?esc(base)+'/grid':'#gallery')+'" aria-current="'+grid+'"><svg viewBox="0 0 20 16" aria-hidden="true"><path d="M2 1h6v5H2zM12 1h6v5h-6zM2 10h6v5H2zM12 10h6v5h-6z"/></svg>Сетка</a></div>';
 const key=history?'chronicles':'gallery';
 const token=++request;
 pictures=[];
 (history&&events.length?Promise.resolve(events):fetch(key+'.json',{cache:'no-cache'}).then(response=>{
   if(!response.ok)throw Error();
   return response.json();
 })).then(rows=>{
   const box=$('.shots');
   if(token!==request||!box)return;
   if(history){
     const events=rows.filter(validPhoto);
     if(!location.hash.startsWith('#chronicles/'))return folders(box,events);
     const event=events.find(e=>eventPath(e.title)===base);
     const heading=box.previousElementSibling;
     heading.previousElementSibling.innerHTML='<a href="#chronicles">← '+esc(ui.back)+'</a>';
     heading.textContent=event?.title||'Альбом не найден';
     const {stories,works}=publicationParts(event||{});
     if(stories.length&&!works.length&&!eventCurrent(event))return renderMoments(box,stories);
     if(stories.length){
       const article=document.createElement('div');
       box.before(article);
       renderMoments(article,stories);
       if(works.length)box.closest('.album').classList.add('combined');
     }
     if(event)heading.insertAdjacentHTML('afterend','<div class="summary">'+eventInfo(event)+'</div>');
     rows=works;
   }
   pictures=rows.filter(validPhoto);
   if(history&&pictures.length){
     box.closest('.album').classList.add('exhibition');
     const title=document.createElement('div');
     title.className='albumTitle';
     box.parentElement.querySelector('h2').before(title);
     title.append(box.parentElement.querySelector('h2'),box.parentElement.querySelector('.summary'));
     box.insertAdjacentHTML('beforebegin',modes);
   }
   let index=0;
   function display(box,grid){
     if(!grid&&pictures.length)return mountReel(box,pictures,index);
   box.innerHTML=pictures.map((row,i)=>{
     const thumb=row.image.replace(/^\/ffxiv\/media\/unite-(\d+)\.webp$/, 'assets/thumb-$1.webp');
     return '<article><button data-do="photo" data-i="'+i+'"><img loading="lazy" src="'+escapeText(thumb)+'" alt=""><span>'+escapeText(row.title)+'</span></button>'+credit(row)+'</article>';
   }).join('')||(history?'':'<p>Публикаций пока нет.</p>');
   }
   display(box,grid);
   const modesBar=box.parentElement.querySelector('.galleryModes');
   if(modesBar&&pictures.length)modesBar.switchView=()=>{
     const old=modesBar.nextElementSibling;
     const next=document.createElement('div');
     next.className='shots';
     const links=modesBar.querySelectorAll('a');
     links.forEach(link=>link.setAttribute('aria-current',String(link.hash===location.hash)));
     if(reel){index=reel.index;reel.stop();reel=null}
     modesBar.closest('.album').querySelectorAll('.reelSky').forEach(el=>el.remove());
     old.replaceWith(next);
     display(next,links[1].hash===location.hash);
     if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
       next.animate([{opacity:.25},{opacity:1}],{duration:240,easing:'ease-out'});
   };
 }).catch(()=>{if(token===request&&$('.shots'))$('.shots').textContent='Не удалось загрузить публикации. Обновите страницу.'});
 return '<section class="screen album'+(history?'':' exhibition')+'"><div><span class="label">'+esc(site.label)+'</span><h2>'+esc(history?ui.chroniclesTitle:ui.galleryTitle)+'</h2>'+(history?'':modes)+'<div class="shots">Загрузка…</div></div></section>';
}
function menu(open){
  toggle.setAttribute('aria-expanded',open);
  nav.classList.toggle('open',open);
}
const bird=$('#bird')
let birdReady=false,upper=!location.hash.slice(1).includes('/')
function placeBird(anim){
 const top=document.querySelector('#nav [aria-current]'),lower=document.querySelector('.about>.tabs button[aria-pressed=true]')
 const up=(!lower||upper)&&top?.offsetWidth&&!nav.classList.contains("open")
 const target=up?top:lower
 document.body.classList.toggle('flyDown',!!lower&&!up)
 if(!target){bird.style.visibility='hidden';birdReady=false;return}
 const r=target.getBoundingClientRect(),cur=bird.getBoundingClientRect()
 bird.style.position=up?'fixed':'absolute'
 const x=r.left+r.width/2-bird.offsetWidth*.74+scrollX,y=r.bottom-bird.offsetHeight*.68+(up?0:scrollY)
 const sx=cur.left+scrollX,sy=cur.top+(up?0:scrollY)
 const dx=x-sx,dy=y-sy
 bird.getAnimations().forEach(a=>a.cancel())
 const pos=(u,v)=>'translate('+u+'px,'+v+'px)'
 bird.style.transform=pos(x,y);bird.style.visibility='visible'
 const start=birdReady;birdReady=true
 if(!start||!anim||matchMedia('(prefers-reduced-motion: reduce)').matches||Math.hypot(dx,dy)<1)return
 bird.querySelector('svg').style.transform='scaleX('+(dx<0?-1:1)+')'
 const duration=Math.min(980,360+Math.hypot(dx,dy)*.85)
 const frames=Array.from({length:41},(_,i)=>{
 const t=i/40,cross=Math.abs(dy)>1
 const ax=cross?(up?1-(1-t)**2:t*t):t,ay=cross?(up?t*t:1-(1-t)**2):t
 return {transform:pos(sx+dx*ax,sy+dy*ay)}
 })
 bird.animate(frames,{duration,easing:'cubic-bezier(.36,.04,.2,1)'})
 const beats=Math.round(duration/255)
 $('#wing').getAnimations().forEach(a=>a.cancel())
 $('#wing').animate([{transform:'scaleY(1)'},{transform:'scaleY(-.46)'},{transform:'scaleY(1)'}],{duration:duration/beats,iterations:beats,easing:'ease-in-out'})
}
window.addEventListener('resize',()=>placeBird(false))
document.fonts.ready.then(()=>placeBird(false))

const sectionMemory=new Map();
function rememberSection(){
 const hash=location.hash;
 if(!/^#(community|about|chronicles|gallery)(\/|$)/.test(hash))return;
 sectionMemory.set(hash.split('/')[0],hash);
 const parent=hash.match(/^#(?:community\/projects|about\/5)(?=\/|$)/)?.[0];
 if(parent)sectionMemory.set(parent,hash);
 try{sessionStorage.setItem('unite.sections',JSON.stringify([...sectionMemory]))}catch{}
}
try{
 for(const [key,value] of JSON.parse(sessionStorage.getItem('unite.sections')||'[]')){
  if(typeof value==='string'&&value.startsWith(key+'/' )&&/^#[a-z]+\/[\w%/-]+$/i.test(value))sectionMemory.set(key,value);
 }
}catch{}
function render(){
  requestAnimationFrame(()=>placeBird(true));
  reel?.stop();reel=null;
  const old=location.hash.match(/^#projects(?:\/(\d+))?$/);
  const selected=location.hash==='#about/3'?2:Number(old?.[1]||location.hash.match(/^#(?:community\/projects|about\/5)\/(\d+)$/)?.[1]||0);
  if(old||location.hash==='#about/3')history.replaceState(null,'',old&&selected===3?'#community/2':'#community/projects');
  rememberSection();
  const labels=routes.map(key=>site[key]);
  const hash=(['#guide','#faq'].includes(location.hash)?'about/faq':location.hash.slice(1));
  const page = Math.max(0,routes.indexOf(hash.split('/')[0]));
  $('.brand small').textContent=site.subtitle;
  $('.brand span').firstChild.textContent=site.brand||'FFXIV Unite';
  $('.brand').setAttribute('aria-label',site.brand);
  if(mediaURL(site.logo))$('.brand img').src=site.logo;
  menu(false);
  document.title=labels[page]+' · '+site.brand;
  nav.innerHTML=routes.map((r,i)=>`<a href="${esc(i===page?"#"+r:sectionMemory.get("#"+r)||"#"+r)}" ${i===page?'aria-current="page"':''}>${esc(labels[i])}</a>`).join('');


  toggle.setAttribute('aria-label',t('Меню','Menu'));
  $('#close').setAttribute('aria-label',t('Закрыть','Close'));
  stage.innerHTML=[home,about,about,()=>album(true),()=>album(false)][page](routes[page]);
  stage.querySelectorAll('.projectBar button').forEach((button,i)=>{
    const panel=$('#panel-'+i+' .lore');
    if(panel)mountArticles(panel,community.projects[i].articles);
    const movie=$('#panel-'+i+' .movieShow'),examples=$('#panel-'+i+' .primaShow');
    if(movie)mountMovies(movie,community.projects[i]);
    if(examples)mountExamples(examples,community.projects[i]);
  });
  const bg=mediaURL(page===3?ui.chroniclesImage:ui.galleryImage);
  if(bg&&$('.album'))$('.album').style.background='linear-gradient(#061126bc,#061126ee),'+cssImage(bg)+' center/cover fixed';
  if(selected)selectPanel(selected);
  updateClock();
}
function show(type,html){
  dialog.className=type;
  content.innerHTML=html;
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
}
function viewer(i,source=pictures,trigger){
  const origin=trigger?.querySelector('img')?.getBoundingClientRect();
  const item=source[i];
  show('viewer',`<div class="zoomStage"><img draggable="false" id="modal-heading" src="${escapeText(item.image)}" alt="${escapeText(item.title)}"></div>
    <div class="zoomTools"><button aria-label="Уменьшить" data-zoom="-1"></button><button aria-label="Увеличить" data-zoom="1"></button></div>`);
  const area=content.querySelector('.zoomStage'),img=area.firstChild;
  const [minus,plus]=content.querySelectorAll('[data-zoom]');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const timing={duration:380,easing:'cubic-bezier(.2,.7,.25,1)'};
    dialog.animate([{opacity:0},{opacity:1}],timing);
    const thumbnailTransform=()=>{
      if(!img.naturalWidth)return 'scale(.9)';
      const w=area.clientWidth,h=area.clientHeight;
      const fit=Math.min(w/img.naturalWidth,h/img.naturalHeight);
      return origin?.width
        ? 'translate('+(origin.x+(origin.width-w)/2)+'px,'+(origin.y+(origin.height-h)/2)+'px) scale('+Math.min(1,origin.width/(img.naturalWidth*fit),origin.height/(img.naturalHeight*fit))+')'
        : 'scale(.9)';
    };
    let closing=false;
    const dismiss=()=>{
      if(closing)return;
      closing=true;
      const exit={duration:280,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'};
      img.animate([{offset:1,transform:thumbnailTransform(),opacity:.35}],exit);
      const fade=dialog.animate([{offset:1,opacity:0}],exit);
      fade.onfinish=()=>{
        if(img.isConnected&&dialog.open)dialog.close();
        fade.cancel();
      };
      dialog.addEventListener('close',()=>fade.cancel(),{once:true});
    };
    dialog.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();dismiss()}};
    dialog.oncancel=e=>{e.preventDefault();dismiss()};
    $('#close').onclick=dismiss;
    dialog.addEventListener('close',()=>{
      dialog.onkeydown=dialog.oncancel=null;
      $('#close').onclick=()=>dialog.close();
    },{once:true});
    const enter=()=>{
      if(closing||!img.isConnected||!dialog.open)return;
      const start=thumbnailTransform();
      const opening=img.animate([{transform:start,opacity:.35},{transform:'none',opacity:1}],timing);
      for(const type of ['wheel','pointerdown'])area.addEventListener(type,()=>opening.cancel(),{once:true,signal:controller.signal});
      opening.finished.catch(()=>{}).finally(()=>controller.abort());
    };
    const controller=new AbortController();
    if(img.naturalWidth)enter();else img.addEventListener('load',enter,{once:true});
  }
  let zoom=1,x=0,y=0;
  function paint(){
    if(!img.naturalWidth)return;
    const w=area.clientWidth,h=area.clientHeight;
    const scale=Math.min(w/img.naturalWidth,h/img.naturalHeight)*zoom;
    const bound=(v,max)=>Math.max(-max,Math.min(max,v));
    x=bound(x,Math.max(0,(img.naturalWidth*scale-w)/2));
    y=bound(y,Math.max(0,(img.naturalHeight*scale-h)/2));
    img.style.transform='translate('+x+'px,'+y+'px) scale('+zoom+')';
    area.classList.toggle('magnified',zoom>1);
    minus.disabled=zoom===1;
    plus.disabled=zoom===1.5**4;
  }
  function zoomBy(factor,cx=0,cy=0,dx=0,dy=0){
    const next=Math.max(1,Math.min(1.5**4,zoom*factor));
    const ratio=next/zoom;
    x=cx+(x-cx)*ratio+dx;
    y=cy+(y-cy)*ratio+dy;
    zoom=next;
    paint();
  }
  minus.onclick=()=>zoomBy(1/1.5);
  plus.onclick=()=>zoomBy(1.5);
  area.addEventListener('wheel',e=>{
    e.preventDefault();
    const rect=area.getBoundingClientRect();
    const unit=e.deltaMode===1?16:e.deltaMode===2?rect.height:1;
    zoomBy(Math.exp(-e.deltaY*unit*.0025),e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2);
  },{passive:false});
  const pointers=new Map();
  let press=null,lastTap=null;
  const distanceBetween=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  area.onpointerdown=e=>{
    if(e.button!==0||pointers.size>=2)return;
    press=pointers.size===0?e:null;
    if(!press)lastTap=null;
    area.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,e);
  };
  area.onpointermove=e=>{
    const prev=pointers.get(e.pointerId);
    if(!prev)return;
    if(press&&distanceBetween(press,e)>10)press=lastTap=null;
    const dx=e.clientX-prev.clientX,dy=e.clientY-prev.clientY;
    pointers.set(e.pointerId,e);
    if(pointers.size===1){
      if(zoom>1){x+=dx;y+=dy;paint()}
      return;
    }
    const other=[...pointers.values()].find(p=>p.pointerId!==e.pointerId);
    const distance=p=>Math.max(1,Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY));
    const rect=area.getBoundingClientRect();
    // Keep the image point under the midpoint as both fingers move.
    zoomBy(distance(e)/distance(prev),
      (prev.clientX+other.clientX-rect.width)/2-rect.left,
      (prev.clientY+other.clientY-rect.height)/2-rect.top,dx/2,dy/2);
  };
  area.onpointerup=e=>{
    if(!pointers.delete(e.pointerId))return;
    if(press&&e.timeStamp-press.timeStamp<350&&distanceBetween(press,e)<=10){
      if(lastTap&&lastTap.pointerType===e.pointerType&&e.timeStamp-lastTap.timeStamp<400&&distanceBetween(lastTap,e)<28){
        zoom=1;
        x=y=0;
        paint();
        lastTap=null;
      }else lastTap=e;
    }else lastTap=null;
    press=null;
  };
  area.onpointercancel=area.onlostpointercapture=e=>{
    if(pointers.delete(e.pointerId))press=lastTap=null;
  };
  img.onload=paint;
  minus.disabled=true;
  const observer=new ResizeObserver(paint);
  observer.observe(area);
  dialog.addEventListener('close',()=>observer.disconnect(),{once:true});
  paint();
}
function pick(key,i){
 const route=nav.querySelector("[aria-current]").hash.slice(1);
 upper=false;
 const base=routeFor(route,i);
 const next=i===0?base:sectionMemory.get(base)||base;
 if(location.hash===next)placeBird(true);
 else location.hash=next;
}
const actions={
  project:selectPanel,photo:viewer
};
document.addEventListener('click',event=>{
  const mainLink=event.target.closest('header a[href^="#"]');
  if(mainLink){
    upper=true;
    if(mainLink.hash===location.hash)requestAnimationFrame(()=>placeBird(true));
  }
  const button=event.target.closest('[data-do]');
  if(button){
    const key=button.dataset.do, i=Number(button.dataset.i);
    if(key==='chapter')pick(key,i);
    else if(key==='photo')viewer(i,pictures,button);
    else actions[key](i);
  }
  if(event.target.closest('a[href^="#"]')){
    menu(false);
    if(dialog.open)dialog.close();
  }
  if(event.target===dialog){
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
  }
});
dialog.addEventListener('close',()=>{content.innerHTML=''});
$('#close').onclick=()=>dialog.close();

toggle.onclick=()=>menu(!nav.classList.contains('open'));
window.addEventListener('hashchange',event=>{
  const bar=$('.galleryModes');
  if(bar?.switchView&&[...bar.querySelectorAll('a')].some(a=>a.hash===location.hash)){
    if(dialog.open)dialog.close();
    rememberSection();
    bar.switchView();
    return;
  }
  if(dialog.open)dialog.close();
  if(location.hash.includes("/"))upper=false;
  render();window.scrollTo(0,0);stage.focus({preventScroll:true});

});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')menu(false);
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('form'))return;
  if(e.target.closest('.projectBar')&&['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){
    e.preventDefault();
    const tabs=document.querySelectorAll('.projectBar button');
    const i=e.key==='Home'?0:e.key==='End'?tabs.length-1:(Number(e.target.dataset.i)+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
    selectPanel(i);tabs[i].focus();return;
  }
  if(dialog.open){
    if(dialog.classList.contains('viewer')&&!e.ctrlKey&&!e.metaKey&&['+','=','-'].includes(e.key)){
      e.preventDefault();
      content.querySelector(e.key==='-'?'[data-zoom="-1"]':'[data-zoom="1"]').click();
    }
    return;
  }
  const dir=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
  if(!dir)return;
  const shelf=$('[role=tabpanel]:not([hidden]) .shelf');
  if(shelf){
   if(e.target.closest('#bookIndex')||shelf.querySelector(':popover-open'))return;
   e.preventDefault();shelf.step(dir);return;
  }
  if(reel){e.preventDefault();reel.step(dir)}
  else if($('.about')){const n=document.querySelectorAll('.tabs button').length;if(n)pick('chapter',(chapter+dir+n)%n)}
});
async function start(){
 async function load(name,fallback){
   try{
     const response=await fetch(name+'.json',{cache:'no-cache'});
     if(response.ok)return await response.json();
   }catch{}
   return fallback;
 }
 const defaults={"brand": "FFXIV Unite", "subtitle": "СНГ сообщество", "home": "Главная", "community": "О нас", "about": "Об игре", "chronicles": "Хроники UNITE", "gallery": "Галерея", "label": "FFXIV ✦ UNITE", "gameLabel": "Final Fantasy XIV Online"};
 const captions={"faq": "Частые вопросы", "faqTitle": "Частые вопросы", "faqImage": "/ffxiv/media/unite-5.webp", "jobs": "Профессии", "galleryTitle": "Галерея", "chroniclesTitle": "Хроники UNITE", "announcement": "Анонс", "upcoming": "Анонс UNITE", "past": "Прошедшие события", "details": "Подробнее", "participants": "Участники", "join": "Принять участие", "back": "Все события", "achievement": "Достижение получено", "download": "Скачать", "story": "История", "works": "Галерея", "soon": "Альбом готовится"};
 let activities,timer;
 [settings,sections,questions,community,events,site,ui,activities,projectsPage,creatorPage,timer]=await Promise.all([
   load('home',{subtitle:'СНГ сообщество',game:'Final Fantasy XIV'}),
   load('about',[]),load('faq',[]),load('community',{}),load('chronicles',[]),
   load('site',{}),load('labels',{}),load('activities',{}),load('projects',{}),load('creators',{}),load('timer',{})
 ]);
 site={...defaults,...site};
 for(const key in defaults)if(!site[key])site[key]=defaults[key];
 ui={...captions,...ui};
 community={...community,...timer,name:timer.name||'Evercold',activities:activities.items||[],projects:projectsPage.items||[],creators:creatorPage.items||[]};
 watchEvents();
 sections.splice(1,0,{tab:ui.faq,faq:true});
 sections.splice(3,0,{kind:'jobs',tab:ui.jobs},{kind:'activities',tab:activities.tab||'Активности',title:activities.title||'Чем заняться вместе'});
 render();
}
start();
