'use strict';
(()=>{
const $=id=>document.getElementById(id), E=(tag,cls,text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text!==undefined)a.textContent=text;return a}, clone=x=>JSON.parse(JSON.stringify(x));
const server=window.FLOX_SERVER===true, seed=clone(window.SHOP), STORE='flox-unified-demo-v1';
let storedVersion=null, readOnly=false, recoveryNotice="", detailEntry=null, detailId=null, lastDetailHash="", modalOrigin=null;
let P=clone(seed), baseline=JSON.stringify(P), authenticated=false, configured=false, csrf=null, revision=0, editing=false, category='Все', sort='recommended', modal=null, busy=false, loadingPhoto=0, toastTimer;
const textKeys=['brand','headline','sub','story','phone','address','hours','city','heroButton','heroContactButton','catalogTitle','catalogSubtitle','catalogEyebrow','catalogBannerTitle','catalogBannerText','worksTitle','worksSubtitle','worksEyebrow','storyTitle','storyEyebrow','storyPhotoLabel','storyButton','storyContactButton','contactTitle','contactSubtitle','contactEyebrow','contactButton','mapButton','reviewsTitle','reviewsEyebrow','footerText','orderButton'];
const href=v=>{if(typeof v!=='string'||/[\s\\<>"']/.test(v)||!v.startsWith('https://'))return null;try{const u=new URL(String(v));if(u.protocol==='https:'&&!u.username&&!u.password)return u.href}catch{}return null};
const safePhoto=v=>typeof v==='string'&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)?v:typeof v==='string'&&/^(?:assets\/)?[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp|svg)$/i.test(v)?(v.startsWith('assets/')?v:'assets/'+v)+'?v=5':'assets/placeholder.svg';
const tel=v=>{const val=String(v).trim(),s=val.replace(/[() .-]/g,'');return /^\+?[0-9() .-]+$/.test(val)&&/^\+?\d{7,15}$/.test(s)?'tel:'+s:'#contacts'};
const widget=v=>{const a=href(v);if(!a)return null;const u=new URL(a);return ['yandex.ru','yandex.by','yandex.com'].includes(u.hostname)&&/^\/maps-reviews-widget\/\d+\/?$/.test(u.pathname)?a:null};
function rememberView(trigger){return {trigger:trigger||document.activeElement,x:window.scrollX,y:window.scrollY}}
function restoreView(v){if(!v)return;const {trigger,x,y}=v;if(trigger?.isConnected)trigger.focus({preventScroll:true});window.scrollTo({left:x,top:y,behavior:'instant'})}
function ensureNotice(){let el=$('serviceNotice');if(!el){el=E('p','service-notice');el.id='serviceNotice';el.setAttribute('role','status');$('editBar').after(el)}el.hidden=!recoveryNotice;el.textContent=recoveryNotice}
function acceptFlags(ans){if(!('readOnly' in ans)&&!('notice' in ans))return;readOnly=!!ans.readOnly;recoveryNotice=String(ans.notice||(readOnly?'Каталог в режиме чтения. Уточните цену и наличие в магазине.':''));ensureNotice()}

const money=p=>p.price==null||p.price===''?'Цена по запросу':new Intl.NumberFormat('ru-BY',{maximumFractionDigits:2}).format(Number(p.price))+' BYN';
const isWork=p=>p.id.startsWith('work-');
const productDesc=p=>String(p.description||'').replace(/\s*Источник:.*$/,'').replace(/\s*Публичная фотография из галереи магазина\.?$/,'');
const dirty=()=>JSON.stringify(P)!==baseline;
const newPositionId=()=>{if(typeof crypto.randomUUID==='function')return crypto.randomUUID();return Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')};
const button=(text,action,cls='')=>{const b=E('button','edit-btn '+cls,text);b.type='button';b.onclick=e=>{if(!busy)return action(e)};return b};
const status=t=>{$('saveStatus').textContent=t};
function toast(t){const ds=$('detailStatus');if($('detail').open&&ds){ds.textContent=t;return}const e=$('editorToast');e.textContent=t;e.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.hidden=true,3500)}
function link(id,value,hide=false){const a=$(id);if(!a)return;const u=href(value);if(u)a.href=u;else a.removeAttribute('href');if(hide)a.hidden=!u}
function text(id,value){const a=$(id);if(a)a.textContent=value??''}
function image(src,alt,kind=''){const a=E('img'),url=safePhoto(src);a.alt=alt||'';a.loading='lazy';a.decoding='async';if(window.applyFloxCardResponsive&&window.applyFloxCardResponsive(a,url,kind))return a;a.onerror=()=>{a.onerror=null;a.src='assets/placeholder.svg'};a.src=url;return a}
function initialDemo(){try{storedVersion=localStorage.getItem(STORE);const x=JSON.parse(storedVersion||'null');if(x&&typeof x.brand==='string'&&Array.isArray(x.catalog)){P={...clone(seed),...x};for(const [k,v] of Object.entries({catalogSubtitle:'Фотографии букетов из Instagram Флокс. Найдите идею для вашего повода.',catalogBannerTitle:'Букеты из Instagram магазина',catalogBannerText:'Фотографии реальных работ. Наличие, состав и стоимость уточняйте в магазине.',orderButton:'Уточнить в магазине'})){if(P[k]===v)P[k]=seed[k]}const teacher=P.catalog.find(p=>p.id==='ig-Dd6n48uDSkX');if(teacher&&teacher.name==='Красно-белый букет')teacher.name='Букет любимому учителю';if(x.catalogRevision!==seed.catalogRevision){try{if(!localStorage.getItem(STORE+'-before-bouquets'))localStorage.setItem(STORE+'-before-bouquets',JSON.stringify(x))}catch{}const rejected=new Set(["ig-DfPyfqOxMxs", "ig-DgPO9M8xMn4", "ig-DgnYQPss40_", "work-02", "work-04", "work-06", "work-07", "work-08"]);const oldKnown=new Set(x.catalogRevision==='ig-2026-12-30-bouquets'?["ig-DbTG0X6DRIV", "ig-DbaBi6SDTy6", "ig-DcONMvaNtco", "ig-DciuoKwDWCb", "ig-DecWJpaxFoQ", "ig-DecgoDpR1dt", "ig-DejyHCRMsaA", "ig-DezGBSptWrq", "ig-DfM2tBoEXS-", "ig-Dfms7OzRhFn", "ig-DgPKT8fxbA8", "ig-DgcaktfxB8u", "ig-DgzTFnAAG3q", "ig-DhI7f1RERjH", "work-01", "work-03", "work-05"]:["ig-DezGBSptWrq", "ig-DfM2tBoEXS-", "ig-DfPyfqOxMxs", "ig-Dfms7OzRhFn", "ig-DgPKT8fxbA8", "ig-DgPO9M8xMn4", "ig-DgcaktfxB8u", "ig-DgnYQPss40_", "ig-DgzTFnAAG3q", "ig-DhI7f1RERjH", "ig-DhQxSxQREc3", "ig-DhhqAgtAELg", "work-01", "work-02", "work-03", "work-04", "work-05", "work-06", "work-07", "work-08"]);P.catalog=x.catalog.filter(p=>!rejected.has(p.id));const activeIds=new Set(P.catalog.map(p=>p.id));for(const p of seed.catalog){if(!oldKnown.has(p.id)&&!activeIds.has(p.id))P.catalog.push(clone(p))}const replaced={"ig-DezGBSptWrq.webp": "ig-DezGBSptWrq.jpg", "ig-DgzTFnAAG3q.webp": "ig-DgzTFnAAG3q.jpg", "ig-DhI7f1RERjH.webp": "ig-DhI7f1RERjH.jpg", "ig-DbTG0X6DRIV.webp": "ig-DbTG0X6DRIV.jpg", "ig-DecgoDpR1dt.webp": "ig-DecgoDpR1dt.jpg", "ig-DejyHCRMsaA.webp": "ig-DejyHCRMsaA.jpg", "ig-DfM2tBoEXS-.webp": "ig-DfM2tBoEXS-.jpg", "ig-Dfms7OzRhFn.webp": "ig-Dfms7OzRhFn.jpg", "ig-DgPKT8fxbA8.webp": "ig-DgPKT8fxbA8.jpg", "ig-DbFuJJatuNI.webp": "ig-DbFuJJatuNI.jpg", "ig-Dd6n48uDSkX.webp": "ig-Dd6n48uDSkX.jpg", "ig-DhQxSxQREc3.webp": "ig-DhQxSxQREc3.jpg"};P.catalog.forEach(p=>{if(replaced[p.image])p.image=replaced[p.image]});for(const key of ['hero','heroPhoto','storyPhoto'])if(replaced[P[key]])P[key]=replaced[P[key]];P.catalogRevision=seed.catalogRevision;P.order=seed.order}}}catch{}baseline=JSON.stringify(P)}
function updateBar(){
 $('editBar').hidden=server&&!authenticated;
 $('editBarTitle').textContent=server?'Панель владельца магазина':'Демо для владельца магазина';
 $('editBarHint').textContent=server?'Изменения попадут на сайт после сохранения.':'Тестовый проект: заказы не принимаются. Изменения только в вашем браузере.';
 $('editMode').hidden=editing;$('clientMode').hidden=!editing;$('saveSite').hidden=!editing;
 $('resetSite').hidden=!editing;
 $('saveSite').disabled=!dirty()||busy||readOnly;$('resetSite').disabled=!dirty()||busy;
 for(const id of ['editMode','clientMode','openCustomizeFoot','tryCatalog','demoRestore']){const el=$(id);if(el)el.disabled=busy||(readOnly&&['editMode','tryCatalog'].includes(id))}
 document.querySelectorAll('.section-edit-tools,.editor-card-tools,.card-media,.view,#worksGrid .work>button').forEach(el=>{el.inert=busy||(editing&&readOnly)});
 $('editBar').setAttribute('aria-busy',String(busy));
 $('openCustomizeFoot').textContent=server?(authenticated?'Выйти из админки':'Войти в админку'):'Редактировать сайт';
 status(busy?'Сохраняем изменения…':editing?(dirty()?'Есть несохранённые изменения':'Все изменения сохранены'):'');
}
function setMode(m,focus=false){if(busy||(readOnly&&m))return;if(server&&!authenticated&&m){login();return}editing=m;document.body.classList.toggle('editor-active',editing);if(!editing)category='Все';render();updateBar();if(focus)$(editing?'clientMode':'editMode').focus({preventScroll:true})}
function group(target,entries,prepend=false){if(!editing)return;const parent=document.querySelector(target);if(!parent)return;const g=E('div','section-edit-tools');for(const entry of entries)g.append(button(entry[0],entry[1],entry[2]||''));if(prepend)parent.prepend(g);else parent.append(g)}
function draw(){
 document.querySelectorAll('.section-edit-tools').forEach(x=>x.remove());document.documentElement.style.setProperty('--accent',/^#[0-9a-f]{6}$/i.test(P.accent)?P.accent:seed.accent);document.documentElement.style.setProperty('--tint',/^#[0-9a-f]{6}$/i.test(P.tint)?P.tint:seed.tint);
 document.title=P.brand+' · Цветы и букеты в Гомеле';
 for(const key of textKeys)text(key,P[key]);
 for(const id of ['brand','contactBrand','footerBrand'])text(id,P.brand);
 text('storyText',P.story);text('ratingTop',P.rating);text('hoursTop',P.hours);text('storyCall',P.storyButton);text('contactCall',P.contactButton);text('contactMap',P.mapButton);
 for(const id of ['navCall','storyCall','contactCall','phone','detailCall','mobileCall'])$(id).href=tel(P.phone);
 const hero=$('heroImg');hero.src=safePhoto(P.heroPhoto||P.hero);hero.alt=P.heroTitle||'Цветочная композиция';const heroSource=href(P.heroSource)||href(P.gallery);if(heroSource)$('heroLink').href=heroSource;else $('heroLink').removeAttribute('href');
 $('heroLink').onclick=e=>{if(editing){e.preventDefault();section('heroPhoto')}};
 const logo=$('brandLogo');logo.hidden=!P.logoUrl;if(P.logoUrl)logo.src=safePhoto(P.logoUrl);
 $('storyImg').src=safePhoto(P.storyPhoto);$('storyImg').alt=P.storyPhotoLabel||'Фото магазина';
 for(const [id,val] of [['contactMap',P.map],['sourceMap',P.map],['galleryLink',P.gallery],['reviewLink',P.review]])link(id,val);
 link('contactInsta',P.instagram,true);link('navInsta',P.instagram,true);
 const review=widget(P.reviewWidget);if(review&&$('liveReviewFrame').getAttribute('src')!==review)$('liveReviewFrame').src=review;
 if(!review)$('liveReviewFrame').removeAttribute('src');$('liveReviewFrame').hidden=!review;
 $('share').href='https://t.me/share/url?url='+encodeURIComponent(location.origin+location.pathname)+'&text='+encodeURIComponent(P.brand);
 $('tryCatalog').hidden=!editing;
 group('.hero-text',[['Изменить первый экран',()=>section('hero')],['Название и стиль',()=>section('brand')]]);
 group('.hero-image',[['Заменить фото',()=>section('heroPhoto')]],true);
 group('#catalog .section-head > div',[['Изменить тексты',()=>section('catalog')]]);
 group('#works .section-head > div',[['Изменить заголовок',()=>section('works')],['Добавить фото работы',()=>product(null,true),'save']]);
 group('.story-image',[['Заменить фото',()=>section('storyPhoto')]],true);
 group('.story > div:last-child',[['Изменить текст',()=>section('story')]]);
 group('#contacts .contact > div:first-child',[['Изменить контакты и тексты',()=>section('contacts')]]);
 group('#reviews .section-head > div',[['Настроить раздел отзывов',()=>section('reviews')]]);
 group('.footer > div:first-child',[['Изменить подпись',()=>section('footer')]]);
}
function eligible(work){return P.catalog.filter(p=>isWork(p)===work&&(editing||p.active))}
function render(){
 draw();const list=eligible(false), cats=['Все',...new Set(list.map(p=>p.category).filter(Boolean))];if(!cats.includes(category))category='Все';
 const filters=$('filters');filters.replaceChildren();for(const c of cats){const b=E('button','filter',c);b.type='button';b.setAttribute('aria-pressed',String(category===c));b.onclick=()=>{category=c;renderCards()};filters.append(b)}
 renderCards();const g=$('worksGrid');g.replaceChildren();for(const p of eligible(true)){const f=E('figure','work'+(p.active?'':' editor-hidden')),b=E('button');b.type='button';b.setAttribute('aria-label',(editing?'Изменить':'Открыть')+' фото: '+p.name);b.append(image(p.image,p.name,'work'));b.onclick=()=>editing?product(p,true):detail(p,b);f.append(b,E('figcaption','',p.name));if(editing)f.append(tools(p,true));g.append(f)}
 updateBar()
}
function renderCards(){
 for(const b of $('filters').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.textContent===category));
 let items=eligible(false).filter(p=>category==='Все'||p.category===category);const prices=new Set(items.filter(p=>p.price!=null&&p.price!==''&&Number.isFinite(Number(p.price))).map(p=>Number(p.price)));const sortLabel=$('sort').closest('label');sortLabel.hidden=prices.size<2;if(sortLabel.hidden)sort='recommended';$('sort').value=sort;
 const priceNumber=p=>p.price==null||p.price===''||!Number.isFinite(Number(p.price))?null:Number(p.price);if(sort==='low'||sort==='high')items.sort((a,b)=>{const x=priceNumber(a),y=priceNumber(b);if(x===null)return y===null?0:1;if(y===null)return -1;return sort==='low'?x-y:y-x});
 const grid=$('grid');grid.replaceChildren();$('noProducts').hidden=!!items.length;
 for(const p of items){const card=E('article','card'+(p.active?'':' editor-hidden')),media=E('button','card-media');card.dataset.availability=p.available===true?'yes':p.available===false?'no':'unknown';media.type='button';media.setAttribute('aria-label',(editing?'Изменить ':'Посмотреть ')+p.name);media.onclick=()=>editing?product(p,false):detail(p,media);media.append(image(p.image,p.name,'card'));
 if(!p.active||p.available===false)media.append(E('span','image-badge',!p.active?'СКРЫТ':'НЕТ В НАЛИЧИИ'));
 const info=E('div','card-content');info.append(E('span','category',p.category),E('h3','',p.name),E('p','',productDesc(p)));
 info.append(E('p','editor-availability',p.available===true?'В наличии':p.available===false?'Нет в наличии':'Наличие уточняется'));
 const foot=E('div','card-foot'),price=E('span','price');price.append(E('span','',money(p)));const view=E('button','view',editing?'Изменить':'Посмотреть');view.type='button';view.setAttribute('aria-label','Посмотреть: '+p.name);view.onclick=()=>detail(p,view);foot.append(price);if(!editing)foot.append(view);info.append(foot);card.append(media,info);if(editing)card.append(tools(p,false));grid.append(card)}
}
function tools(p,work){const row=E('div','editor-card-tools');row.append(button(p.active?'Скрыть':'Показать',()=>{if(readOnly)return;p.active=!p.active;render();toast(p.active?'Позиция видна клиенту':'Позиция скрыта')}),button('Изменить',()=>product(p,work)));return row}
function detail(p,trigger,viaHash=false){
 if(busy||$('detail').open)return;detailId=p.id;detailEntry=rememberView(trigger);
 lastDetailHash=viaHash?'':location.hash;const hash='#product='+encodeURIComponent(p.id);
 if(!viaHash&&location.hash!==hash)history.replaceState(history.state,'',location.pathname+location.search+hash);
 let share=$('detailShare'),msg=$('detailStatus');if(!share){share=E('button','text-link','Скопировать ссылку');share.id='detailShare';share.type='button';$('detailSource').after(share)}
 if(!msg){msg=E('p','note');msg.id='detailStatus';msg.setAttribute('role','status');share.after(msg)}msg.textContent='';const published=(server?JSON.parse(baseline):seed).catalog.find(q=>q.id===p.id&&q.active);
 share.hidden=!published;if(!published)msg.textContent=server?'Ссылка станет доступна после публикации.':'Эта позиция есть только в вашем браузере.';
 share.onclick=async()=>{const u=new URL(location.href);u.hash=hash;try{await navigator.clipboard.writeText(u.href);msg.textContent='Ссылка на эту позицию скопирована.'}catch{msg.replaceChildren();const l=E('a','','Ссылка на эту позицию');l.href=u.href;msg.append(l,document.createTextNode(' · удерживайте или нажмите правой кнопкой, чтобы скопировать.'))}};

 text('detailTitle',p.name);text('detailCategory',p.category);text('detailDescription',productDesc(p));$('detailImg').src=safePhoto(p.image);$('detailImg').alt=p.name;const work=isWork(p);
 $('detailBadge').hidden=!work;text('detailBadge','ФОТО ИЗ ГАЛЕРЕИ');text('detailPrice',money(p));$('detailPrice').hidden=work;text('detailNote',work?'Пример работы магазина; текущее наличие неизвестно.':p.available===true?'В наличии':p.available===false?'Нет в наличии':'Уточните наличие в магазине.');
 text('detailCall',P.orderButton);$('detailCall').href=tel(P.phone);$('detailCall').hidden=!work&&p.available===false;link('detailSource',p.source||String(p.description).match(/https:\/\/[^\s]+/)?.[0],true);text('detailSource',p.source?.includes('instagram.com/')?'Посмотреть публикацию в Instagram':'Посмотреть источник фотографии');$('detail').showModal()
}
const limits={brand:100,city:150,heroButton:100,heroContactButton:100,storyButton:100,storyContactButton:100,contactButton:100,mapButton:100,orderButton:100};
const requiredKeys=new Set(['brand','headline','phone','address','hours','name','category']);
const field=(key,label,type='text',max=180)=>({key,label,type,max:Math.min(max,limits[key]||Infinity)});
const fields={brand:[field('brand','Название магазина'),field('city','Подпись над заголовком'),field('accent','Основной цвет','color'),field('tint','Цвет фона','color'),field('logoUrl','Логотип','photo')],hero:[field('headline','Заголовок'),field('sub','Описание','textarea',800),field('heroButton','Кнопка каталога'),field('heroContactButton','Кнопка контактов')],heroPhoto:[field('heroPhoto','Главное фото','photo'),field('heroTitle','Описание фотографии'),field('heroSource','Ссылка на оригинал','url',500)],catalog:[field('catalogEyebrow','Верхняя подпись'),field('catalogTitle','Заголовок'),field('catalogSubtitle','Описание','textarea',800),field('catalogBannerTitle','Подпись каталога'),field('catalogBannerText','Примечание','textarea',800)],works:[field('worksEyebrow','Верхняя подпись'),field('worksTitle','Заголовок'),field('worksSubtitle','Описание','textarea',800),field('gallery','Ссылка на галерею','url',500)],story:[field('storyEyebrow','Верхняя подпись'),field('storyTitle','Заголовок'),field('story','Текст о магазине','textarea',1200),field('storyButton','Текст кнопки звонка'),field('storyContactButton','Текст кнопки контактов')],storyPhoto:[field('storyPhoto','Фото магазина','photo'),field('storyPhotoLabel','Подпись под фото')],contacts:[field('contactEyebrow','Верхняя подпись'),field('contactTitle','Заголовок'),field('contactSubtitle','Описание','textarea',800),field('phone','Телефон','tel',40),field('address','Адрес'),field('hours','График'),field('instagram','Instagram','url',500),field('map','Ссылка на карту','url',500),field('contactButton','Кнопка звонка'),field('mapButton','Кнопка карты'),field('orderButton','Кнопка заказа')],reviews:[field('reviewsEyebrow','Верхняя подпись'),field('reviewsTitle','Заголовок'),field('review','Ссылка на отзывы','url',500),field('reviewWidget','Ссылка на официальный виджет','url',500)],footer:[field('footerText','Подпись внизу сайта','textarea',800)]};
const fieldTitles={brand:'Название и стиль магазина',hero:'Первый экран',heroPhoto:'Обложка',catalog:'Тексты каталога',works:'Галерея',story:'О магазине',storyPhoto:'Фото магазина',contacts:'Контакты',reviews:'Отзывы',footer:'Подвал'};
function addField(f,value){const label=E('label','',f.label), key='field-'+f.key;
 if(f.type==='photo'){const wrap=E('div','image-row'),img=image(value,'Предпросмотр'),input=E('input');input.type='file';input.accept='image/jpeg,image/png,image/webp';input.id=key;input.onchange=()=>readPhoto(f.key,input,img);const inner=E('label','','Выбрать новое фото');inner.append(input);wrap.append(img,inner);label.append(wrap);if(value)modal.photos[f.key]=value;return label}
 let input;if(f.type==='textarea'){input=E('textarea');input.rows=4;input.maxLength=f.max}else if(f.type==='select'){input=E('select');for(const [v,t] of f.options){const o=E('option','',t);o.value=v;input.append(o)}}else{input=E('input');input.type=f.type;if(f.type==='password')input.autocomplete='current-password';if(f.max)input.maxLength=f.max;if(f.type==='number'){input.min='0';input.max='100000';input.step='.01'}if(f.type==='checkbox'){input.checked=!!value;label.className='edit-check';label.prepend(input);input.id=key;return label}}
 input.id=key;input.required=requiredKeys.has(f.key);input.value=value??'';label.append(input);return label
}
function showModal(title,defs,values,apply){if(busy||(readOnly&&title!=='Вход в админку')||modal||$('editorDialog').open)return;modalOrigin=rememberView();modal={defs,apply,photos:{}};text('editorTitle',title);text('editorError','');$('editorFields').replaceChildren();for(const f of defs)$('editorFields').append(addField(f,values[f.key]));$('confirmEditor').disabled=false;$('confirmEditor').textContent=title==='Вход в админку'?'Войти':'Готово';$('editorDialog').showModal()}
function section(name){showModal(fieldTitles[name],fields[name],P,values=>{Object.assign(P,values);render();toast('Изменения готовы к сохранению')})}
function product(p,work){if(busy||readOnly||modal)return;
 const scope=p?P.catalog.filter(q=>isWork(q)===work&&(work||category==='Все'||q.category===category)):[];
 const start=scope.indexOf(p);let target=start;
 const row=p||{id:'',name:'',category:work?'Наши работы':'Сборные букеты',price:null,currency:'BYN',description:'',image:'',active:true,available:null,source:''};
 const defs=[field('image','Фотография','photo'),field('name',work?'Название работы':'Название букета','text',100),field('category','Категория','text',80),field('description','Описание','textarea',800)];
 if(!work)defs.push(field('price','Цена, BYN (пусто — по запросу)','number'),{key:'available',label:'Наличие',type:'select',options:[['unknown','Уточнить наличие'],['yes','В наличии'],['no','Нет в наличии']]});
 defs.push(field('source','Ссылка на оригинал фотографии','url',500),field('active','Показывать на сайте','checkbox'));
 const editorValues={...row,description:productDesc(row),available:row.available==null?'unknown':row.available?'yes':'no'};
 showModal(p?'Редактировать '+(work?'работу':'букет'):'Добавить '+(work?'работу':'букет'),defs,editorValues,value=>{
 if(p&&target===start&&defs.every(f=>f.type==='checkbox'?!!editorValues[f.key]===value[f.key]:String(editorValues[f.key]??'')===String(value[f.key]??''))){toast('Без изменений');return}
 if(!value.name.trim()||!value.category.trim())throw Error('Введите название и категорию.');
 if(!value.image)throw Error('Добавьте фотографию.');
 if(p&&value.description===productDesc(row))value.description=row.description;
 const next={...row,...value,id:row.id||((work?'work-new-':'new-')+newPositionId()),price:work?null:value.price===''?null:Number(value.price),currency:'BYN',available:work?null:value.available==='unknown'?null:value.available==='yes'};
 if(next.price!==null&&(!Number.isFinite(next.price)||next.price<0||next.price>100000))throw Error('Укажите корректную цену.');
 if(p){const indices=scope.map(q=>P.catalog.indexOf(q));const changed=[...scope];changed.splice(start,1);changed.splice(target,0,next);indices.forEach((v,i)=>{P.catalog[v]=changed[i]})}else{if(P.catalog.length>=200)throw Error('Максимум 200 позиций.');P.catalog.unshift(next)}
 render();toast(dirty()?'Изменения готовы к сохранению':'Без изменений')
 });
 if(p){const controls=E('div','editor-card-tools'),pos=E('span','note'),canMove=work||sort==='recommended';
 const update=()=>{before.disabled=!canMove||target===0;after.disabled=!canMove||target===scope.length-1;pos.textContent=canMove?'Позиция '+(target+1)+' из '+scope.length:'Для изменения порядка выберите «Рекомендуемые»'};
 const move=d=>{if(!canMove)return;target=Math.min(scope.length-1,Math.max(0,target+d));update()};
 const before=button('Раньше',()=>move(-1)),after=button('Позже',()=>move(1));update();
 controls.append(before,after,pos,button('Удалить',()=>{if(confirm('Удалить эту позицию из черновика?')){P.catalog=P.catalog.filter(x=>x!==p);closeModal();render();toast('Позиция удалена из черновика')}},'danger'));$('editorFields').append(controls)}
}
async function readPhoto(key,input,preview){
 const file=input.files?.[0],ticket=++loadingPhoto,m=modal;if(!m)return;
 m.photoPending=false;$('confirmEditor').disabled=false;
 if(!file){text('editorError','');return}
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024){text('editorError','Выберите JPG, PNG или WebP до 10 МБ. Предыдущее фото не изменено.');return}
 m.photoPending=true;$('confirmEditor').disabled=true;text('editorError','Подготавливаем фото…');let u;
 try{u=URL.createObjectURL(file);const img=new Image();img.src=u;await img.decode();
 if(ticket!==loadingPhoto||modal!==m)return;
 if(!img.naturalWidth||!img.naturalHeight||img.naturalWidth*img.naturalHeight>50000000)throw Error('Фото слишком большое. Уменьшите исходное изображение.');
 const canvas=E('canvas');let maxSide=1920,data;for(const quality of [.94,.9,.86,.82,.8]){
 const k=Math.min(1,maxSide/Math.max(img.naturalWidth,img.naturalHeight));canvas.width=Math.max(1,Math.round(img.naturalWidth*k));canvas.height=Math.max(1,Math.round(img.naturalHeight*k));
 const ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,canvas.width,canvas.height);data=canvas.toDataURL('image/webp',quality);
 if(/^data:image\/(webp|png|jpeg);base64,/.test(data)&&data.length<=Math.floor(2*1024*1024/3)*4)break;data=null;maxSide=Math.floor(maxSide*.82)}
 if(!data)throw Error('Не удалось уложить фото в 2 МБ. Выберите меньшую фотографию.');
 m.photos[key]=data;preview.src=data;text('editorError','')
 }catch(e){if(ticket===loadingPhoto&&modal===m)text('editorError',e.name==='Error'?e.message:'Не удалось открыть фото. Предыдущее фото не изменено.')}
 finally{if(u)URL.revokeObjectURL(u);if(ticket===loadingPhoto&&modal===m){m.photoPending=false;$('confirmEditor').disabled=false}}
}
function closeModal(){if(!modal)return;loadingPhoto++;modal=null;$('editorDialog').close()}
$('editorDialog').addEventListener('cancel',e=>{if(modal?.submitting){e.preventDefault();return}loadingPhoto++;modal=null});
$('editorDialog').addEventListener('close',()=>{if(!$('editorDialog').open){restoreView(modalOrigin);modalOrigin=null}});
$('editorDialog').querySelector('.edit-close').onclick=()=>{if(!modal?.submitting)closeModal()};$('cancelEditor').onclick=()=>{if(!modal?.submitting)closeModal()};
$('editorForm').onsubmit=async e=>{e.preventDefault();if(!modal||busy||modal.photoPending||modal.submitting)return;const m=modal, values={};try{
 for(const f of m.defs){const input=$('field-'+f.key);let value=f.type==='photo'?(m.photos[f.key]||''):f.type==='checkbox'?input.checked:f.type==='password'?input.value:input.value.trim();
 let err='';if(requiredKeys.has(f.key)&&!value)err='Заполните поле «'+f.label+'».';
 else if(f.key==='phone'&&tel(value)==='#contacts')err='Введите телефон: от 7 до 15 цифр, например +375 25 123-45-67.';
 else if(f.type==='url'&&value&&!href(value))err='Введите корректную HTTPS-ссылку.';
 else if(f.key==='reviewWidget'&&value&&!widget(value))err='Нужна ссылка на официальный виджет Яндекс Карт.';
 else if(typeof value==='string'&&f.type!=='photo'&&f.max&&value.length>f.max)err='Поле «'+f.label+'»: максимум '+f.max+' символов.';
 if(err){input.focus();throw Error(err)}values[f.key]=value}
 m.submitting=true;$('confirmEditor').disabled=true;await m.apply(values);if(modal===m)closeModal()
 }catch(e){text('editorError',e.message||'Не удалось выполнить действие.')}finally{if(modal===m){m.submitting=false;$('confirmEditor').disabled=false}}};
async function api(action,body){const opt={credentials:'same-origin',cache:'no-store',headers:{'Accept':'application/json'}};if(body!==undefined){opt.method='POST';opt.headers['Content-Type']='application/json';if(csrf)opt.headers['X-CSRF-Token']=csrf;opt.body=JSON.stringify(body)}const res=await fetch('api.php?action='+action,opt);const ans=await res.json();if(!res.ok){acceptFlags(ans);const detail=ans.error||('Ошибка сервера '+res.status);throw Error(detail+(res.status===409?' Ваш черновик сохранён в этой вкладке; не обновляйте её до переноса правок.':res.status===401?' Черновик остался в этой вкладке.':''))}return ans}
function adopt(ans){acceptFlags(ans);if(ans.data&&Array.isArray(ans.data.catalog))P={...clone(seed),...ans.data};revision=ans.revision;authenticated=!!ans.authenticated;configured=!!ans.configured;csrf=ans.csrf||null;baseline=JSON.stringify(P)}
function login(){showModal('Вход в админку',[field('password','Пароль владельца','password',200)],{},async({password})=>{if(!password)throw Error('Введите пароль.');const ans=await api('login',{password});adopt(ans);if(!authenticated)throw Error('Вход не выполнен.');setMode(true);toast('Вы вошли в редактор')})}
async function save(){if(busy||readOnly||modal||!dirty())return;busy=true;updateBar();const submitted=JSON.stringify(P);
 try{if(server){const data=JSON.parse(submitted);if(new Blob([JSON.stringify({data,revision})]).size>12*1024*1024-1024)throw Error('Каталог больше 12 МБ. Уменьшите или удалите тяжёлые фото. Черновик сохранён в этой вкладке.');
 const ans=await api('save',{data,revision});const newer=JSON.stringify(P)!==submitted?P:null;adopt(ans);if(newer){P=newer;toast('Отправленные изменения опубликованы. Новые правки ещё не сохранены.');return}}
 else{const persist=()=>{const current=localStorage.getItem(STORE);if(current!==storedVersion&&!confirm('В другой вкладке уже сохранены изменения. Заменить их вашим черновиком? При отмене ваш черновик останется здесь.')){toast('Сохранение отменено. Ваш черновик остался в этой вкладке.');return}
 localStorage.setItem(STORE,submitted);storedVersion=submitted;baseline=submitted;return true};
 const ok=navigator.locks?await navigator.locks.request(STORE,persist):persist();if(!ok)return}
 toast(server?'Изменения опубликованы':'Изменения сохранены в этом браузере')
 }catch(e){toast(e.name==='QuotaExceededError'?'Память браузера заполнена. Черновик остался в этой вкладке; уменьшите фотографии.':e.message||'Не удалось сохранить. Черновик остался в этой вкладке.')}
 finally{busy=false;render()}}
$('editMode').onclick=()=>setMode(true,true);$('clientMode').onclick=()=>setMode(false,true);$('saveSite').onclick=save;$('resetSite').onclick=()=>{if(busy)return;if(confirm('Отменить несохранённые изменения?')){P=JSON.parse(baseline);render();toast('Изменения отменены')}};
$('openCustomizeFoot').onclick=async()=>{if(busy||modal)return;if(!server){setMode(true);window.scrollTo({top:0,behavior:'smooth'});return}if(!authenticated){login();return}if(dirty()&&!confirm('Выйти без сохранения изменений?'))return;try{adopt(await api('logout',{}));setMode(false)}catch(e){toast(e.message)}};
$('tryCatalog').onclick=()=>product(null,false);$('sort').onchange=()=>{sort=$('sort').value;renderCards()};
$('detail').querySelector('.close').onclick=()=>$('detail').close();$('detail').onclick=e=>{if(e.target===$('detail'))$('detail').close()};
$('detail').addEventListener('close',()=>{if($('detail').open)return;const v=detailEntry;detailEntry=null;
 if(detailId&&location.hash==='#product='+encodeURIComponent(detailId))history.replaceState(history.state,'',location.pathname+location.search+lastDetailHash);detailId=null;restoreView(v)});
function openHashProduct(){if(!location.hash.startsWith('#product='))return;let id;try{id=decodeURIComponent(location.hash.slice(9))}catch{return}const p=P.catalog.find(item=>item.id===id&&item.active);if(p)detail(p,null,true);else toast('Эта позиция сейчас недоступна.')}
window.addEventListener('hashchange',()=>{if($('detail').open)$('detail').close();setTimeout(openHashProduct,0)});
document.addEventListener('click',event=>{const a=event.target.closest('a[href^="tel:"]');if(!a)return;event.preventDefault();toast('Это демонстрация интерфейса: звонки и заказы не выполняются.');});
window.addEventListener('beforeunload',event=>{if(dirty()){event.preventDefault();event.returnValue=''}});
if(server){$('noProducts').hidden=false;text('noProducts','Загрузка каталога…');api('state').then(ans=>{adopt(ans);text('noProducts',ans.recovery?'Каталог временно недоступен.':'Пока нет товаров в этой категории.');render();if(authenticated)setMode(true);openHashProduct()}).catch(()=>{text('noProducts','Каталог временно недоступен. Обратитесь в магазин.');toast('Не удалось загрузить данные. Попробуйте обновить страницу.')})}else{initialDemo();render();openHashProduct();$('editBar').hidden=false;const reset=button('Вернуть исходное демо',()=>{if(confirm('Восстановить начальный каталог и тексты в вашем браузере?')){try{localStorage.removeItem(STORE);P=clone(seed);storedVersion=null}catch(e){toast('Не удалось очистить сохранение браузера.');return}baseline=JSON.stringify(P);category='Все';render();toast('Исходные данные восстановлены')}},'secondary');reset.id='demoRestore';$('editBarActions').append(reset)}
})();

