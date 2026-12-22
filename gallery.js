'use strict';
let mediaDB;
async function mediaLife(key,value){
 const id=JSON.stringify([appStore.activeUserId,key]);
 const db=await (mediaDB??=new Promise((resolve,reject)=>{
  const req=indexedDB.open('primeMedia',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('items');
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error);
 }));
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('items',value===undefined?'readonly':'readwrite'),store=tx.objectStore('items');
  const req=value===undefined?store.get(id):value===null?store.delete(id):store.put(value,id);
  tx.oncomplete=()=>resolve(req.result);
  tx.onabort=()=>reject(Error('Не удалось сохранить фото. Проверь свободное место.'));
 });
}
async function imageLife(src){
 const img=new Image();img.src=src;await img.decode();return img
}
function frameLife(img,max){
 const w=img.videoWidth||img.width,h=img.videoHeight||img.height,scale=Math.min(1,max/Math.max(w,h));
 if(!w||!h)throw Error('Камера ещё не готова');
 const canvas=document.createElement('canvas');canvas.width=w*scale;canvas.height=h*scale;
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
 return canvas.toDataURL('image/jpeg',.81)
}
async function imageDataLife(file,max){
 const url=URL.createObjectURL(file);
 try{return frameLife(await imageLife(url),max)}finally{URL.revokeObjectURL(url)}
}
async function putPicture(key,file,max){await mediaLife(key,await imageDataLife(file,max))}
async function loadMedia(key,node){
 const uid=appStore.activeUserId;
 const data=await mediaLife(key).catch(()=>null);
 if(!data||uid!==appStore.activeUserId||!node?.isConnected)return;
 if(key==='wall'){if(life().wall)node.style.backgroundImage='url("'+data+'")';return}
 if(key==='avatar'&&!life().customAvatar)return;
 const img=node.tagName==='IMG'?node:new Image();img.alt='';img.src=data;img.hidden=false;
 if(img!==node)node.replaceChildren(img)
}
const anglesLife={front:'Спереди',side:'В профиль',back:'Со спины'};
async function pinKey(pin,salt){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},key,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function galleryLife(){
 const owner=state;
 panelLife('Фотодневник','Загрузка…');
 const root=elP('panelBody').firstChild;
 let saved;
 try{saved=await mediaLife('diary')}catch{root.textContent='Хранилище фото недоступно.';return}
 if(!root.isConnected||!elP('actionsP').open||owner!==state)return;
 let pics=saved?.pics||[],key,salt=saved?.salt,angle='front',stream;
 const stop=()=>{stream?.getTracks().forEach(t=>t.stop());stream=null};
 const active=()=>owner===state&&elP('actionsP').open&&root.isConnected;
 const watch=new MutationObserver(()=>{if(!active()){stop();watch.disconnect()}});
 watch.observe(elP('actionsP'),{attributes:true,childList:true,subtree:true});
 const pinField=lifeField('PIN · от 6 цифр','pin','','password','required inputmode="numeric" pattern="[0-9]{6,}" autocomplete="off"');
 async function write(next){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const packet=key?{salt,iv,cipher:await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(next)))}:{pics:next};
  if(!active())return;
  await mediaLife('diary',packet);pics=next;
  if(active())draw()
 }
 async function start(){
  if(!active())return;
  if(owner.photos?.length){
   const old=owner.photos.filter(p=>/^data:image\/jpeg;base64,/.test(p.dataUrl));
   await write([...old.map(p=>({...p,angle:'front'})),...pics]);
   if(active()){owner.photos=owner.photos.filter(p=>!old.includes(p));saveState()}
  }else draw()
 }
 if(saved?.cipher){
  root.innerHTML=lifeForm(pinField,'Открыть');
  bindLife(async v=>{
   key=await pinKey(v.pin,salt);
   try{pics=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:saved.iv},key,saved.cipher)))}
   catch{throw Error('Неверный PIN или повреждён архив.')}
   await start()
  });
 }else await start().catch(e=>root.textContent=e.message);
 function draw(){
  stop();
  const group=pics.filter(p=>p.angle===angle),last=group.at(-1),first=group[0];
  root.innerHTML=lifeForm(lifeSelect('Ракурс','angle',anglesLife,angle)+lifeField('Подпись','caption','','text','maxlength="80"')+
  lifeField('Из галереи','image','','file','accept="image/*"')+
  '<button type="button" class="btn-soft" id="camLife">Камера с наложением</button><div class="frameLife"><video playsinline muted autoplay hidden></video><img hidden alt=""></div>','Сохранить снимок')+
  (group.length>1?'<h3>До и после</h3><div id="compareP"><img alt="После"><img alt="До"><i></i></div><input aria-label="Сравнить" type="range" value="50" oninput="slideP(this.value)"><button class="btn-soft" id="collageLife">Скачать коллаж</button>':'')+
  '<div class="photosLife">'+group.slice().reverse().map((p,i)=>'<figure><img loading="lazy" alt=""><figcaption>'+escLife(p.date+' '+p.label)+'</figcaption><button class="btn-soft">Удалить</button></figure>').join('')+'</div>'+
  (key?'<small>Дневник защищён PIN</small>':'<button id="lockLife" class="btn-soft">Установить PIN</button>')+
  '<small>Снимки хранятся на устройстве. Очистка данных сайта удалит их. PIN защищает только фотодневник.</small>';
  const form=root.querySelector('form'),video=root.querySelector('video'),ghost=root.querySelector('.frameLife img');
  form.elements.angle.onchange=e=>{angle=e.target.value;draw()};
  elP('camLife').onclick=async()=>{
   try{
    stop();const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});
    if(stream||!video.isConnected||!active()){s.getTracks().forEach(t=>t.stop());return}
    stream=s;video.srcObject=s;video.hidden=false;form.elements.image.value='';
    if(last){ghost.src=last.dataUrl;ghost.hidden=false}
    elP('camLife').disabled=true;
   }catch{form.querySelector('output').textContent='Камера недоступна. Выбери готовый снимок.'}
  };
  bindLife(async v=>{
   if(!v.image.size&&!stream)throw Error('Выбери фото или включи камеру.');
   const dataUrl=v.image.size?await imageDataLife(v.image,1100):frameLife(video,1100);
   await write([...pics,{angle,date:getTodayStr(),label:v.caption,dataUrl}])
  });
  root.querySelectorAll('figure').forEach((f,i)=>{
   const p=group.at(-1-i);f.firstChild.src=p.dataUrl;
   f.lastChild.onclick=()=>{if(confirm('Удалить снимок?'))write(pics.filter(x=>x!==p)).catch(e=>alert(e.message))}
  });
  if(group.length>1){
   const imgs=root.querySelectorAll('#compareP img');imgs[0].src=last.dataUrl;imgs[1].src=first.dataUrl;slideP(50);
   elP('collageLife').onclick=async()=>{
    const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=810;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#faf6f0';ctx.fillRect(0,0,1080,810);
    ctx.font='26px sans-serif';ctx.fillStyle='#462735';
    for(const [i,p] of [first,last].entries()){
     const img=await imageLife(p.dataUrl),r=Math.min(520/img.width,740/img.height);
     ctx.drawImage(img,540*i+270-img.width*r/2,375-img.height*r/2,img.width*r,img.height*r);
     ctx.fillText((i?'После':'До')+' · '+p.date,540*i+28,787)
    }
    const a=document.createElement('a');a.download='Prime.jpg';a.href=canvas.toDataURL('image/jpeg',.92);a.click()
   }
  }
  if(!key)elP('lockLife').onclick=()=>{
   stop();root.innerHTML='<p>Запомни PIN. Без него восстановить снимки нельзя. Скачанные копии и старые резервные файлы останутся без защиты.</p>'+lifeForm(pinField+lifeField('Повтори PIN','repeat','','password','required inputmode="numeric"'),'Зашифровать');
   bindLife(async v=>{
    if(v.pin!==v.repeat)throw Error('Коды не совпадают');
    salt=crypto.getRandomValues(new Uint8Array(16));key=await pinKey(v.pin,salt);await write(pics)
   })
  }
 }
}
