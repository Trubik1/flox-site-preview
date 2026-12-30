'use strict';
(()=>{
const $=id=>document.getElementById(id), E=(tag,cls,text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text!==undefined)a.textContent=text;return a}, clone=x=>JSON.parse(JSON.stringify(x));
const server=window.FLOX_SERVER===true, seed=clone(window.SHOP), STORE='flox-unified-demo-v1';
let P=clone(seed), baseline=JSON.stringify(P), authenticated=false, configured=false, csrf=null, revision=0, editing=false, category='Все', sort='recommended', modal=null, busy=false, loadingPhoto=0, toastTimer;
const textKeys=['brand','headline','sub','story','phone','address','hours','city','heroButton','heroContactButton','catalogTitle','catalogSubtitle','catalogEyebrow','catalogBannerTitle','catalogBannerText','worksTitle','worksSubtitle','worksEyebrow','storyTitle','storyEyebrow','storyPhotoLabel','storyButton','storyContactButton','contactTitle','contactSubtitle','contactEyebrow','contactButton','mapButton','reviewsTitle','reviewsEyebrow','footerText','orderButton'];
const href=v=>{try{const u=new URL(String(v));if(u.protocol==='https:'&&!u.username&&!u.password)return u.href}catch{}return null};
const safePhoto=v=>typeof v==='string'&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)?v:typeof v==='string'&&/^(?:assets\/)?[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp|svg)$/i.test(v)?(v.startsWith('assets/')?v:'assets/'+v)+'?v=4':'assets/placeholder.svg';
const tel=v=>{const s=String(v).replace(/[^+\d]/g,'');return /^\+?\d{7,15}$/.test(s)?'tel:'+s:'#contacts'};
const money=p=>p.price==null||p.price===''?'Цена по запросу':new Intl.NumberFormat('ru-BY',{maximumFractionDigits:2}).format(Number(p.price))+' BYN';
const isWork=p=>p.id.startsWith('work-');
const productDesc=p=>String(p.description||'').replace(/\s*Источник:.*$/,'').replace(/\s*Публичная фотография из галереи магазина\.?$/,'');
const dirty=()=>JSON.stringify(P)!==baseline;
const button=(text,action,cls='')=>{const b=E('button','edit-btn '+cls,text);b.type='button';b.onclick=action;return b};
const status=t=>{$('saveStatus').textContent=t};
function toast(t){const e=$('editorToast');e.textContent=t;e.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.hidden=true,3500)}
function link(id,value,hide=false){const a=$(id);if(!a)return;const u=href(value);if(u)a.href=u;else a.removeAttribute('href');if(hide)a.hidden=!u}
function text(id,value){const a=$(id);if(a)a.textContent=value??''}
function image(src,alt){const a=E('img');a.src=safePhoto(src);a.alt=alt||'';a.loading='lazy';a.decoding='async';a.onerror=()=>{a.onerror=null;a.src='assets/placeholder.svg'};return a}
function initialDemo(){try{const x=JSON.parse(localStorage.getItem(STORE)||'null');if(x&&typeof x.brand==='string'&&Array.isArray(x.catalog)){P={...clone(seed),...x};if(x.catalogRevision!==seed.catalogRevision){try{if(!localStorage.getItem(STORE+'-before-bouquets'))localStorage.setItem(STORE+'-before-bouquets',JSON.stringify(x))}catch{}const rejected=new Set(["ig-DfPyfqOxMxs", "ig-DgPO9M8xMn4", "ig-DgnYQPss40_", "work-02", "work-04", "work-06", "work-07", "work-08"]);const oldKnown=new Set(x.catalogRevision==='ig-2026-12-30-bouquets'?["ig-DbTG0X6DRIV", "ig-DbaBi6SDTy6", "ig-DcONMvaNtco", "ig-DciuoKwDWCb", "ig-DecWJpaxFoQ", "ig-DecgoDpR1dt", "ig-DejyHCRMsaA", "ig-DezGBSptWrq", "ig-DfM2tBoEXS-", "ig-Dfms7OzRhFn", "ig-DgPKT8fxbA8", "ig-DgcaktfxB8u", "ig-DgzTFnAAG3q", "ig-DhI7f1RERjH", "work-01", "work-03", "work-05"]:["ig-DezGBSptWrq", "ig-DfM2tBoEXS-", "ig-DfPyfqOxMxs", "ig-Dfms7OzRhFn", "ig-DgPKT8fxbA8", "ig-DgPO9M8xMn4", "ig-DgcaktfxB8u", "ig-DgnYQPss40_", "ig-DgzTFnAAG3q", "ig-DhI7f1RERjH", "ig-DhQxSxQREc3", "ig-DhhqAgtAELg", "work-01", "work-02", "work-03", "work-04", "work-05", "work-06", "work-07", "work-08"]);P.catalog=x.catalog.filter(p=>!rejected.has(p.id));const activeIds=new Set(P.catalog.map(p=>p.id));for(const p of seed.catalog){if(!oldKnown.has(p.id)&&!activeIds.has(p.id))P.catalog.push(clone(p))}const replaced={"ig-DezGBSptWrq.webp": "ig-DezGBSptWrq.jpg", "ig-DgzTFnAAG3q.webp": "ig-DgzTFnAAG3q.jpg", "ig-DhI7f1RERjH.webp": "ig-DhI7f1RERjH.jpg", "ig-DbTG0X6DRIV.webp": "ig-DbTG0X6DRIV.jpg", "ig-DecgoDpR1dt.webp": "ig-DecgoDpR1dt.jpg", "ig-DejyHCRMsaA.webp": "ig-DejyHCRMsaA.jpg", "ig-DfM2tBoEXS-.webp": "ig-DfM2tBoEXS-.jpg", "ig-Dfms7OzRhFn.webp": "ig-Dfms7OzRhFn.jpg", "ig-DgPKT8fxbA8.webp": "ig-DgPKT8fxbA8.jpg", "ig-DbFuJJatuNI.webp": "ig-DbFuJJatuNI.jpg", "ig-Dd6n48uDSkX.webp": "ig-Dd6n48uDSkX.jpg", "ig-DhQxSxQREc3.webp": "ig-DhQxSxQREc3.jpg"};P.catalog.forEach(p=>{if(replaced[p.image])p.image=replaced[p.image]});for(const key of ['hero','heroPhoto','storyPhoto'])if(replaced[P[key]])P[key]=replaced[P[key]];P.catalogRevision=seed.catalogRevision;P.order=seed.order}}}catch{}baseline=JSON.stringify(P)}
function updateBar(){
 $('editBar').hidden=server&&!authenticated;
 $('editBarTitle').textContent=server?'Панель владельца магазина':'Демо для владельца магазина';
 $('editBarHint').textContent=server?'Изменения попадут на сайт после сохранения.':'Тестовый проект: заказы не принимаются. Изменения только в вашем браузере.';
 $('editMode').hidden=editing;$('clientMode').hidden=!editing;$('saveSite').hidden=!editing;
 $('resetSite').hidden=!editing;
 $('saveSite').disabled=!dirty()||busy;$('resetSite').disabled=!dirty()||busy;
 $('openCustomizeFoot').textContent=server?(authenticated?'Выйти из админки':'Войти в админку'):'Редактировать сайт';
 status(editing?(dirty()?'Есть несохранённые изменения':'Все изменения сохранены'):'');
}
function setMode(m){if(server&&!authenticated&&m){login();return}editing=m;document.body.classList.toggle('editor-active',editing);if(!editing)category='Все';render();updateBar()}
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
 const review=href(P.reviewWidget);if(review&&$('liveReviewFrame').getAttribute('src')!==review)$('liveReviewFrame').src=review;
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
 renderCards();const g=$('worksGrid');g.replaceChildren();for(const p of eligible(true)){const f=E('figure','work'+(p.active?'':' editor-hidden')),b=E('button');b.type='button';b.setAttribute('aria-label',(editing?'Изменить':'Открыть')+' фото: '+p.name);b.append(image(p.image,p.name));b.onclick=()=>editing?product(p,true):detail(p);f.append(b,E('figcaption','',p.name));if(editing)f.append(tools(p,true));g.append(f)}
 updateBar()
}
function renderCards(){
 for(const b of $('filters').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.textContent===category));
 let items=eligible(false).filter(p=>category==='Все'||p.category===category);if(sort==='low')items.sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));if(sort==='high')items.sort((a,b)=>(b.price??-Infinity)-(a.price??-Infinity));
 const grid=$('grid');grid.replaceChildren();$('noProducts').hidden=!!items.length;
 for(const p of items){const card=E('article','card'+(p.active?'':' editor-hidden')),media=E('button','card-media');media.type='button';media.setAttribute('aria-label',(editing?'Изменить ':'Посмотреть ')+p.name);media.onclick=()=>editing?product(p,false):detail(p);media.append(image(p.image,p.name));
 if(!p.active||p.available===false)media.append(E('span','image-badge',!p.active?'СКРЫТ':'НЕТ В НАЛИЧИИ'));
 const info=E('div','card-content');info.append(E('span','category',p.category),E('h3','',p.name),E('p','',productDesc(p)));
 info.append(E('p','editor-availability',p.available===true?'В наличии':p.available===false?'Нет в наличии':'Наличие уточняется'));
 const foot=E('div','card-foot'),price=E('span','price');price.append(E('span','',money(p)));const view=E('button','view',editing?'Изменить':'Посмотреть');view.type='button';view.onclick=()=>editing?product(p,false):detail(p);foot.append(price,view);info.append(foot);card.append(media,info);if(editing)card.append(tools(p,false));grid.append(card)}
}
function tools(p,work){const row=E('div','editor-card-tools');row.append(button(p.active?'Скрыть':'Показать',()=>{p.active=!p.active;render();toast(p.active?'Позиция видна клиенту':'Позиция скрыта')}),button('Изменить',()=>product(p,work)));return row}
function detail(p){
 text('detailTitle',p.name);text('detailCategory',p.category);text('detailDescription',productDesc(p));$('detailImg').src=safePhoto(p.image);$('detailImg').alt=p.name;const work=isWork(p);
 $('detailBadge').hidden=!work;text('detailBadge','ФОТО ИЗ ГАЛЕРЕИ');text('detailPrice',money(p));$('detailPrice').hidden=work;text('detailNote',work?'Пример работы магазина; текущее наличие неизвестно.':p.available===true?'В наличии':p.available===false?'Нет в наличии':'Уточните наличие в магазине.');
 text('detailCall',P.orderButton);$('detailCall').href=tel(P.phone);$('detailCall').hidden=!work&&p.available===false;link('detailSource',p.source||String(p.description).match(/https:\/\/[^\s]+/)?.[0],true);$('detail').showModal()
}
const field=(key,label,type='text',max=180)=>({key,label,type,max});
const fields={brand:[field('brand','Название магазина'),field('city','Подпись над заголовком'),field('accent','Основной цвет','color'),field('tint','Цвет фона','color'),field('logoUrl','Логотип','photo')],hero:[field('headline','Заголовок'),field('sub','Описание','textarea',800),field('heroButton','Кнопка каталога'),field('heroContactButton','Кнопка контактов')],heroPhoto:[field('heroPhoto','Главное фото','photo'),field('heroTitle','Описание фотографии'),field('heroSource','Ссылка на оригинал','url',500)],catalog:[field('catalogEyebrow','Верхняя подпись'),field('catalogTitle','Заголовок'),field('catalogSubtitle','Описание','textarea',800),field('catalogBannerTitle','Подпись каталога'),field('catalogBannerText','Примечание','textarea',800)],works:[field('worksEyebrow','Верхняя подпись'),field('worksTitle','Заголовок'),field('worksSubtitle','Описание','textarea',800),field('gallery','Ссылка на галерею','url',500)],story:[field('storyEyebrow','Верхняя подпись'),field('storyTitle','Заголовок'),field('story','Текст о магазине','textarea',1200),field('storyButton','Текст кнопки звонка'),field('storyContactButton','Текст кнопки контактов')],storyPhoto:[field('storyPhoto','Фото магазина','photo'),field('storyPhotoLabel','Подпись под фото')],contacts:[field('contactEyebrow','Верхняя подпись'),field('contactTitle','Заголовок'),field('contactSubtitle','Описание','textarea',800),field('phone','Телефон','tel',40),field('address','Адрес'),field('hours','График'),field('instagram','Instagram','url',500),field('map','Ссылка на карту','url',500),field('contactButton','Кнопка звонка'),field('mapButton','Кнопка карты'),field('orderButton','Кнопка заказа')],reviews:[field('reviewsEyebrow','Верхняя подпись'),field('reviewsTitle','Заголовок'),field('review','Ссылка на отзывы','url',500),field('reviewWidget','Ссылка на официальный виджет','url',500)],footer:[field('footerText','Подпись внизу сайта','textarea',800)]};
const fieldTitles={brand:'Название и стиль магазина',hero:'Первый экран',heroPhoto:'Обложка',catalog:'Тексты каталога',works:'Галерея',story:'О магазине',storyPhoto:'Фото магазина',contacts:'Контакты',reviews:'Отзывы',footer:'Подвал'};
function addField(f,value){const label=E('label','',f.label), key='field-'+f.key;
 if(f.type==='photo'){const wrap=E('div','image-row'),img=image(value,'Предпросмотр'),input=E('input');input.type='file';input.accept='image/jpeg,image/png,image/webp';input.id=key;input.onchange=()=>readPhoto(f.key,input,img);const inner=E('label','','Выбрать новое фото');inner.append(input);wrap.append(img,inner);label.append(wrap);if(value)modal.photos[f.key]=value;return label}
 let input;if(f.type==='textarea'){input=E('textarea');input.rows=4;input.maxLength=f.max}else if(f.type==='select'){input=E('select');for(const [v,t] of f.options){const o=E('option','',t);o.value=v;input.append(o)}}else{input=E('input');input.type=f.type;if(f.type==='password')input.autocomplete='current-password';if(f.max)input.maxLength=f.max;if(f.type==='number'){input.min='0';input.max='100000';input.step='.01'}if(f.type==='checkbox'){input.checked=!!value;label.className='edit-check';label.prepend(input);input.id=key;return label}}
 input.id=key;input.value=value??'';label.append(input);return label
}
function showModal(title,defs,values,apply){modal={defs,apply,photos:{}};text('editorTitle',title);text('editorError','');$('editorFields').replaceChildren();for(const f of defs)$('editorFields').append(addField(f,values[f.key]));$('confirmEditor').disabled=false;$('confirmEditor').textContent=title==='Вход в админку'?'Войти':'Готово';$('editorDialog').showModal()}
function section(name){showModal(fieldTitles[name],fields[name],P,values=>{Object.assign(P,values);render();toast('Изменения готовы к сохранению')})}
function product(p,work){
 const row=p||{id:'',name:'',category:work?'Наши работы':'Сборные букеты',price:null,currency:'BYN',description:'',image:'',active:true,available:null,source:''};
 const defs=[field('image','Фотография','photo'),field('name',work?'Название работы':'Название букета','text',100),field('category','Категория','text',80),field('description','Описание','textarea',800)];
 if(!work)defs.push(field('price','Цена, BYN (пусто — по запросу)','number'),{key:'available',label:'Наличие',type:'select',options:[['unknown','Уточнить наличие'],['yes','В наличии'],['no','Нет в наличии']]});
 defs.push(field('source','Ссылка на оригинал фотографии','url',500),field('active','Показывать на сайте','checkbox'));
 showModal(p?'Редактировать '+(work?'работу':'букет'):'Добавить '+(work?'работу':'букет'),defs,{...row,description:productDesc(row),available:row.available==null?'unknown':row.available?'yes':'no'},value=>{
 if(!value.name.trim()||!value.category.trim())throw Error('Введите название и категорию.');
 if(!value.image)throw Error('Добавьте фотографию.');
 const next={...row,...value,id:row.id||((work?'work-new-':'new-')+crypto.randomUUID()),price:work?null:value.price===''?null:Number(value.price),currency:'BYN',available:work?null:value.available==='unknown'?null:value.available==='yes'};
 if(next.price!==null&&(!Number.isFinite(next.price)||next.price<0||next.price>100000))throw Error('Укажите корректную цену.');
 if(p)P.catalog[P.catalog.indexOf(p)]=next;else P.catalog.unshift(next);category='Все';render();toast('Изменения готовы к сохранению')
 });
 if(p){const controls=E('div','editor-card-tools');const move=d=>{const a=P.catalog.indexOf(p),b=a+d;if(b>=0&&b<P.catalog.length){[P.catalog[a],P.catalog[b]]=[P.catalog[b],P.catalog[a]];render();toast('Порядок изменён')}};controls.append(button('Раньше',()=>move(-1)),button('Позже',()=>move(1)),button('Удалить',()=>{if(confirm('Удалить эту позицию?')){P.catalog=P.catalog.filter(x=>x!==p);closeModal();render();toast('Позиция удалена')}},'danger'));$('editorFields').append(controls)}
}
async function readPhoto(key,input,preview){const file=input.files?.[0],ticket=++loadingPhoto;if(!file)return;if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024){text('editorError','Выберите JPG, PNG или WebP до 10 МБ.');return}$('confirmEditor').disabled=true;const u=URL.createObjectURL(file);try{const img=new Image();img.src=u;await img.decode();const scale=Math.min(1,1400/Math.max(img.naturalWidth,img.naturalHeight)),canvas=E('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);if(ticket===loadingPhoto&&modal){const data=canvas.toDataURL('image/webp',.78);modal.photos[key]=data;preview.src=data;text('editorError','')}}catch{if(ticket===loadingPhoto)text('editorError','Не удалось открыть фото.')}finally{URL.revokeObjectURL(u);if(ticket===loadingPhoto)$('confirmEditor').disabled=false}}
function closeModal(){loadingPhoto++;modal=null;$('editorDialog').close()}
$('editorDialog').addEventListener('cancel',()=>{loadingPhoto++;modal=null});
$('editorDialog').querySelector('.edit-close').onclick=closeModal;$('cancelEditor').onclick=closeModal;
$('editorForm').onsubmit=async e=>{e.preventDefault();if(!modal)return;const m=modal, values={};try{for(const f of m.defs){const input=$('field-'+f.key);let value=f.type==='photo'?(m.photos[f.key]||''):f.type==='checkbox'?input.checked:input.value.trim();if(f.type==='url'&&value&&!href(value))throw Error('Введите корректную HTTPS-ссылку.');values[f.key]=value}await m.apply(values);if(modal===m)closeModal()}catch(e){text('editorError',e.message||'Не удалось выполнить действие.')}};
async function api(action,body){const opt={credentials:'same-origin',cache:'no-store',headers:{'Accept':'application/json'}};if(body!==undefined){opt.method='POST';opt.headers['Content-Type']='application/json';if(csrf)opt.headers['X-CSRF-Token']=csrf;opt.body=JSON.stringify(body)}const res=await fetch('api.php?action='+action,opt);const ans=await res.json();if(!res.ok)throw Error(ans.error||('Ошибка сервера '+res.status));return ans}
function adopt(ans){if(ans.data&&Array.isArray(ans.data.catalog))P={...clone(seed),...ans.data};revision=ans.revision;authenticated=!!ans.authenticated;configured=!!ans.configured;csrf=ans.csrf||null;baseline=JSON.stringify(P)}
function login(){showModal('Вход в админку',[field('password','Пароль владельца','password',200)],{},async({password})=>{if(!password)throw Error('Введите пароль.');const ans=await api('login',{password});adopt(ans);if(!authenticated)throw Error('Вход не выполнен.');setMode(true);toast('Вы вошли в редактор')})}
async function save(){if(busy||!dirty())return;busy=true;updateBar();try{if(server){const ans=await api('save',{data:P,revision});adopt(ans)}else{localStorage.setItem(STORE,JSON.stringify(P));baseline=JSON.stringify(P)}toast(server?'Изменения опубликованы':'Изменения сохранены в этом браузере')}catch(e){toast(e.message||'Не удалось сохранить изменения.')}finally{busy=false;render()}}
$('editMode').onclick=()=>setMode(true);$('clientMode').onclick=()=>setMode(false);$('saveSite').onclick=save;$('resetSite').onclick=()=>{if(confirm('Отменить несохранённые изменения?')){P=JSON.parse(baseline);render();toast('Изменения отменены')}};
$('openCustomizeFoot').onclick=async()=>{if(!server){setMode(true);window.scrollTo({top:0,behavior:'smooth'});return}if(!authenticated){login();return}if(dirty()&&!confirm('Выйти без сохранения изменений?'))return;try{adopt(await api('logout',{}));setMode(false)}catch(e){toast(e.message)}};
$('tryCatalog').onclick=()=>product(null,false);$('sort').onchange=()=>{sort=$('sort').value;renderCards()};
$('detail').querySelector('.close').onclick=()=>$('detail').close();$('detail').onclick=e=>{if(e.target===$('detail'))$('detail').close()};
document.addEventListener('click',event=>{const a=event.target.closest('a[href^="tel:"]');if(!a)return;event.preventDefault();toast('Это демонстрация интерфейса: звонки и заказы не выполняются.');});
window.addEventListener('beforeunload',event=>{if(dirty()){event.preventDefault();event.returnValue=''}});
if(server){$('noProducts').hidden=false;text('noProducts','Загрузка каталога…');api('state').then(ans=>{adopt(ans);text('noProducts','Пока нет товаров в этой категории.');render();if(authenticated)setMode(true)}).catch(()=>{text('noProducts','Каталог временно недоступен. Обратитесь в магазин.');toast('Не удалось загрузить данные. Попробуйте обновить страницу.')})}else{initialDemo();render();$('editBar').hidden=false;const reset=button('Вернуть исходное демо',()=>{if(confirm('Восстановить начальный каталог и тексты в вашем браузере?')){P=clone(seed);try{localStorage.removeItem(STORE)}catch{}baseline=JSON.stringify(P);category='Все';render();toast('Исходные данные восстановлены')}},'secondary');reset.id='demoRestore';$('editBarActions').append(reset)}
})();
