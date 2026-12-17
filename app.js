const $ = s => document.querySelector(s);
const stage = $('#stage'), dialog = $('#modal'), content = $('#content');
const nav = $('#nav'), toggle = $('#toggle');
const invite = 'https://discord.gg/QdpbY6YZv';
const routes=['home','about','chronicles','gallery','faq'];
let pictures=[];
const src=i=>'assets/unite-'+i+'.webp';
let photo=0,chapter=0;
const t=ru=>ru;
const external = 'target="_blank" rel="noopener noreferrer"';
const discordIcon = `<svg viewBox="0 0 32 26" width="25" height="22" aria-hidden="true" fill="currentColor">
  <path d="M7 3Q10 1 13 1L14 3H18L19 1Q22 1 25 3Q30 10 30 20Q27 23 22 24L20 21L23 19Q16 22 9 19L12 21L10 24Q5 23 2 20Q2 10 7 3ZM12 10a2.6 3.1 0 1 0 0 6.2A2.6 3.1 0 1 0 12 10M20 10a2.6 3.1 0 1 0 0 6.2A2.6 3.1 0 1 0 20 10" fill-rule="evenodd"/></svg>`;
const join = () => `<a class="gold join" href="${invite}" ${external}>${discordIcon}Discord</a>`;

const filigree = `<svg viewBox="0 0 300 48" class="filigree" fill="none" stroke="currentColor" aria-hidden="true">
<path d="M1 34H114L130 28 150 36 170 28 186 34H299M52 30H103L110 34M248 30H197L190 34M111 34Q150 -7 189 34M126 34Q150 1 174 34" stroke-width=".8"/>
<path d="M150 0L154 22 169 27 154 30 150 47 146 30 131 27 146 22Z M95 30L100 34 95 38 90 34Z M205 30L210 34 205 38 200 34Z" fill="currentColor"/>
<circle cx="150" cy="27" r="13"/><circle cx="119" cy="17" r="1.5"/><circle cx="181" cy="17" r="1.5"/></svg>`;
const dust = '<div class="dust" aria-hidden="true">' + Array.from({length:42},(_,i)=>
  `<i style="left:${i*71%100}%;width:${i%3+1}px;height:${i%3+1}px;animation-duration:${9+i%13}s;animation-delay:-${i*2.7}s"></i>`).join('') + '</div>';

const back = (i,image) => `<img class="backdrop " alt="" src="${validPhoto({title:true,image})?escapeText(image):src(i)}"><div class="shade"></div>${dust}`;
function home(){
  return `<section class="screen home">${back(0,settings.image)}
    <div class="hero">${filigree}
      <h1 aria-label="FFXIV ✦ Unite"><span>FFXIV</span><small>Unite</small></h1>
      <p class="motto">${escapeText(settings.subtitle)}<br>${escapeText(settings.game)}</p>
      <div class="actions">${join()}<a class="social" href="https://vk.ru/ffxivunite" ${external}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5h4c.5 4 2.7 7.4 4.5 7.8V5h3.8v4.6C16.2 9.2 18 7 19 5h4c-.7 2.6-2.7 5.3-5.3 7 2.6 1.5 4.6 4.2 5.8 7h-4.4c-1.1-2.4-3-4.7-4.8-5.2V19C6.5 19 3 12.6 2 5Z"/></svg>ВКонтакте</a><a class="social" href="https://www.youtube.com/@FFXIVUnite_RU" ${external}><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M1 12Q1 5 4 5Q12 4 20 5Q23 5 23 12Q23 19 20 19Q12 20 4 19Q1 19 1 12M10 8.5v7l6-3.5Z"/></svg>YouTube</a></div>
    </div>
  </section>`;
}
let settings={},sections=[],questions=[];
function safeLink(value){
 return typeof value==='string' && /^(https:\/\/|#)/i.test(value)?escapeText(value):'';
}
function about(){
  if(!sections.length)return '<section class="screen inner"><h2>Об игре</h2></section>';
  const row=sections[chapter];
  if(row.tab==="Профессии")return `<section class="about professions"><div class="tabs">${sections.map((entry,k)=>`<button data-do="chapter" data-i="${k}" aria-pressed="${chapter===k}">${escapeText(entry.tab)}</button>`).join('')}</div><iframe src="jobs/index.html" title="Профессии FFXIV"></iframe></section>`;
  const [title,first,second,label,action]=[row.title,row.first,row.second,row.label,row.action].map(escapeText);
  const primary=action&&safeLink(row.primary),href=label&&safeLink(row.href);
  return `<section class="screen inner about">${back(4,row.image)}
    <div class="copy">
      <span class="label">Final Fantasy XIV Online</span>
      <div class="tabs">${sections.map((entry,k)=>`<button data-do="chapter" data-i="${k}" aria-pressed="${chapter===k}">${escapeText(entry.tab)}</button>`).join('')}</div>
      <div aria-live="polite"><h2>${title}</h2><p>${first}</p><p>${second}</p></div>
      <div class="actions">
        ${primary?`<a class="gold" href="${primary}" ${primary.startsWith("#")?"":external}>${action}</a>`:""}
        ${href?`<a class="more" href="${href}" ${href.startsWith('#')?'':external}>${label}</a>`:""}
      </div>
    </div>
  </section>`;
}
function faq(){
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
 return '<section class="screen inner questions">'+back(5)+'<div><span class="label">FFXIV ✦ UNITE</span><h2>Частые вопросы</h2>'+items.map(([q,r])=>'<details name="faq"><summary>'+q+'</summary><p>'+r+'</p></details>').join('')+'</div></section>';
}
const escapeText=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function credit(row){
 return (row.author?'<strong class="credit">'+escapeText(row.author)+'</strong>':'')+
   (row.description?'<p class="description">'+escapeText(row.description)+'</p>':'');
}
let request=0;
const validPhoto=row=>row?.title && /^\/ffxiv\/media\/[^?#]+\.(png|jpe?g|avif|webp)$/i.test(row.image)&&!row.image.includes('..');
function eventPath(title){
 return '#chronicles/'+encodeURIComponent(title);
}
function folders(box,events){
 box.classList.add('folders');
 box.innerHTML=events.map(event=>{
   const count=event.works?.filter(validPhoto).length||0;
   return `<a class="folder" href="${escapeText(eventPath(event.title))}">
     <img loading="lazy" src="${escapeText(event.image)}" alt="">
     <div><small class="label">${count?'Работ · '+count:'Альбом готовится'}</small>
     <h3>${escapeText(event.title)}</h3>${credit(event)}</div></a>`;
 }).join('')||'<p>Событий пока нет.</p>';
}
function album(history){
 const key=history?'chronicles':'gallery';
 const token=++request;
 pictures=[];
 fetch(key+'.json',{cache:'no-cache'}).then(response=>{
   if(!response.ok)throw Error();
   return response.json();
 }).then(rows=>{
   const box=$('.shots');
   if(token!==request||!box)return;
   if(history){
     const events=rows.filter(validPhoto);
     if(!location.hash.startsWith('#chronicles/'))return folders(box,events);
     const event=events.find(e=>eventPath(e.title)===location.hash);
     const heading=box.previousElementSibling;
     heading.previousElementSibling.innerHTML='<a href="#chronicles">← Все события</a>';
     heading.textContent=event?.title||'Альбом не найден';
     if(event)heading.insertAdjacentHTML('afterend','<div class="summary">'+credit(event)+'</div>');
     rows=event?.works||[];
   }
   pictures=rows.filter(validPhoto);
   box.innerHTML=pictures.map((row,i)=>{
     const thumb=row.image.replace(/^\/ffxiv\/media\/unite-(\d+)\.webp$/, 'assets/thumb-$1.webp');
     return '<article><button data-do="photo" data-i="'+i+'"><img loading="lazy" src="'+escapeText(thumb)+'" alt=""><span>'+escapeText(row.title)+'</span></button>'+credit(row)+'</article>';
   }).join('')||'<p>Публикаций пока нет.</p>';
 }).catch(()=>{if(token===request&&$('.shots'))$('.shots').textContent='Не удалось загрузить публикации. Обновите страницу.'});
 return '<section class="screen album"><div><span class="label">FFXIV ✦ UNITE</span><h2>'+(history?'Хроники UNITE':'Галерея')+'</h2><div class="shots">Загрузка…</div></div></section>';
}
function menu(open){
  toggle.setAttribute('aria-expanded',open);
  nav.classList.toggle('open',open);
}
function render(){
  const labels=['Главная','Об игре','Хроники UNITE','Галерея','Частые вопросы'];
  const hash=(location.hash==='#guide'?'faq':location.hash.slice(1));
  const page = Math.max(0,routes.indexOf(hash.split('/')[0]));
  $('.brand small').textContent=t('СНГ сообщество','CIS community');
  menu(false);
  document.title=labels[page]+' · FFXIV ✦ Unite';
  nav.innerHTML=routes.map((r,i)=>`<a href="#${r}" ${i===page?'aria-current="page"':''}>${labels[i]}</a>`).join('');


  toggle.setAttribute('aria-label',t('Меню','Menu'));
  $('#close').setAttribute('aria-label',t('Закрыть','Close'));
  stage.innerHTML=[home,about,()=>album(true),()=>album(false),faq][page]();
}
function show(type,html){
  dialog.className=type;
  content.innerHTML=html;
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
}
let swipeStart;
dialog.addEventListener('touchstart',event=>{
 swipeStart=event.touches.length===1 && event.target.closest('.full') ? event.touches[0] : null;
},{passive:true});
dialog.addEventListener('touchend',event=>{
 const from=swipeStart, to=event.changedTouches[0];
 swipeStart=null;
 if(!from || !to || !dialog.open)return;
 const dx=to.clientX-from.clientX;
 if(Math.abs(dx)>48 && Math.abs(dx)>1.6*Math.abs(to.clientY-from.clientY)) viewer(photo+(dx<0?1:-1));
});
function viewer(i){
  photo=(i+pictures.length)%pictures.length;
  show('viewer',`<div class="frame"><img class="full" src="${escapeText(pictures[photo].image)}" alt="${escapeText(pictures[photo].title)}">
    <button class="arrow" data-do="prev" aria-label="Предыдущий снимок"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg></button>
    <button class="arrow" data-do="next" aria-label="Следующий снимок"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg></button>
    </div><div class="pager">
    <div class="caption"><h2 id="modal-heading">${escapeText(pictures[photo].title)}</h2>
${credit(pictures[photo])}<span>${photo+1} / ${pictures.length}</span></div>
    <a download href="${escapeText(pictures[photo].image)}">${t('Скачать','Download')}</a></div>`);
}
function pick(key,i){
 chapter=i;
 render();
 document.querySelector('[data-do="chapter"][data-i="'+i+'"]').focus({preventScroll:true});
}
const actions={
  photo:viewer,next:()=>viewer(photo+1),prev:()=>viewer(photo-1)
};
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-do]');
  if(button){
    const key=button.dataset.do, i=Number(button.dataset.i);
    if(key==='chapter')pick(key,i);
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
window.addEventListener('hashchange',()=>{
  if(dialog.open)dialog.close();
  render();window.scrollTo(0,0);stage.focus({preventScroll:true});
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')menu(false);
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('form'))return;
  const dir=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
  if(!dir)return;
  if(dialog.open){
    if(dialog.classList.contains('viewer'))viewer(photo+dir);
  }
  else if($('.about')&&sections.length)pick('chapter',(chapter+dir+sections.length)%sections.length);
});
async function start(){
 try{
   [settings,sections,questions]=await Promise.all(['home','about','faq'].map(async name=>{
     const response=await fetch(name+'.json',{cache:'no-cache'});
     if(!response.ok)throw Error();
     return response.json();
   }));
 }catch{
   settings={subtitle:'СНГ сообщество',game:'Final Fantasy XIV'};
 }
 render();
}
start();
