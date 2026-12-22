'use strict';
const startsLife={dashboard:'Сегодня',meals:'Питание',roadmap:'Спорт',analytics:'Прогресс',profile:'Профиль'};
function mountLife(){
 const tools=(tab,items)=>elP('tab-'+tab).querySelector('.pageTitleP').insertAdjacentHTML('afterend','<div class="tools">'+items.map(([l,f])=>lifeBtn(l,f+'()')).join('')+'</div>');
 tools('analytics',[['Итоги','reportLife'],['Замеры','bodyLife'],['Фото','galleryLife']]);
 tools('meals',[['Сканер','scanLife'],['Моя кухня','kitchenPrefs'],['Рецепт +','openCustomRecipeModal']]);
 tools('profile',[['Настройки','settingsLife'],['Награды','rewardLife'],['Копилки','savingsLife']]);
 elP('menuContainer').insertAdjacentHTML('beforebegin','<p id="kitchenStatus"></p>');
 document.querySelector('[onclick^="quickAddSaving"]').parentNode.insertAdjacentHTML('beforebegin',lifeBtn('Мои копилки и статистика','savingsLife()')+'<div id="jarTarget" class="lifeRow"></div>');
 elP('customRecipeModal').addEventListener('input',portionLife);
 elP('actionsP').addEventListener('close',()=>{if(!elP('actionsP').open)elP('panelBody').replaceChildren()});
 elP('panelBody').addEventListener('pointerdown',e=>{
  if(!e.target.matches('.dragLife'))return;
  const row=e.target.closest('[data-pos]');e.target.setPointerCapture(e.pointerId);row.style.opacity=.5;
  e.target.onpointercancel=()=>row.style.opacity=1;
  e.target.onpointerup=end=>{
   row.style.opacity=1;
   const dest=document.elementFromPoint(end.clientX,end.clientY)?.closest('[data-pos]');
   if(!dest)return;
   const a=state.profile.orderP;
   a.splice(+dest.dataset.pos,0,...a.splice(+row.dataset.pos,1));saveState();renderAll();preferencesP()
  }
 });
 setInterval(remindLife,15000)
}
function renderLife(){
 const l=life(),home=elP('homeView'),count=Object.keys(l.earned||{}).length,balance=pointsLife();
 if(Object.keys(l.earned).length!==count)saveState();
 renderJars();
 document.documentElement.dataset.size=l.size||'normal';
 home.style.backgroundImage='';if(l.wall)loadMedia('wall',home);
 home.insertAdjacentHTML('beforeend','<div style="order:5" class="tools">'+lifeBtn('Самочувствие','wellnessLife()')+lifeBtn(primeLabel(balance),'rewardLife()')+'</div>')
}
function settingsLife(){
 const l=life();
 panelLife('Настройки',lifeBtn('Виджеты и порядок','preferencesP()')+lifeForm(
 lifeSelect('При запуске','start',startsLife,l.start||'dashboard')+lifeSelect('Размер текста','size',{normal:'Обычный',large:'Крупный',xl:'Ещё крупнее'},l.size||'normal')+
 lifeField('Аватар','avatar','','file','accept="image/*"')+(l.customAvatar?'<label><input type="checkbox" name="reset"> Убрать фото профиля</label>':'')+
 lifeField('Фон главного экрана','wall','','file','accept="image/*"')+(l.wall?'<label><input type="checkbox" name="clear"> Убрать фон</label>':'')+
 '<h3>Ежедневные напоминания</h3><small>Показываются, пока приложение открыто и активно. Фоновые уведомления зависят от браузера.</small>'+
 (l.reminders||[]).map((r,i)=>'<label><input type="checkbox" name="remove'+i+'"> Удалить · '+escLife(r.time+' '+r.text)+'</label>').join('')+
 lifeField('Время','time','','time')+lifeField('Напомнить о…','text','','text','maxlength="100"')));
 bindLife(async v=>{
  if(!!v.time!==!!v.text.trim())throw Error('Для напоминания нужны время и текст.');
  if(v.time&&window.Notification?.permission==='default')Notification.requestPermission().catch(()=>{});
  if(v.avatar.size){await putPicture('avatar',v.avatar,420);l.customAvatar=true}
  else if(v.reset){await mediaLife('avatar',null);l.customAvatar=false}
  if(v.wall.size){await putPicture('wall',v.wall,1250);l.wall=true}
  else if(v.clear){await mediaLife('wall',null);l.wall=false}
  l.start=v.start;l.size=v.size;l.reminders=(l.reminders||[]).filter((_,i)=>!v['remove'+i]);
  if(v.time)l.reminders.push({time:v.time,text:v.text});
  saveLife()
 })
}
function remindLife(){
 const now=new Date().toTimeString().slice(0,5),today=getTodayStr();
 const due=(life().reminders||[]).filter(r=>r.time===now&&r.sent!==today);
 if(!due.length)return;
 const text=due.map(r=>r.text).join(' · ');
 if(document.hidden){try{new Notification('Prime',{body:text})}catch{return}}
 else{
  const b=document.createElement('button');b.className='btn noticeLife';b.textContent=text+' ×';b.onclick=()=>b.remove();
  (document.querySelector('dialog[open]')||document.body).append(b);setTimeout(()=>b.remove(),30000)
 }
 due.forEach(r=>r.sent=today);saveState()
}
function bodyLife(){
 const rows=[...state.history].sort((a,b)=>a.date.localeCompare(b.date));
 if(!rows.length)return panelLife('Замеры','Добавь первый замер в дневник.');
 const dates=Object.fromEntries(rows.map((r,i)=>[i,shortDate(r.date)]));
 panelLife('Замеры', '<div class="lifeRow">'+lifeSelect('От', 'from',dates,0)+lifeSelect('До','to',dates,rows.length-1)+'</div><div class="bodyLife"><svg viewBox="0 0 100 240"><circle cx="50" cy="18" r="15"/><path d="M43 32 Q45 37 25 41 Q17 45 14 74 L4 119 Q6 128 12 120 L29 62 Q38 83 29 100 Q21 117 32 166 L36 218 L30 229 Q29 234 44 232 L49 132 L51 132 L56 232 Q71 234 70 229 L64 218 L68 166 Q79 117 71 100 Q62 83 71 62 L88 120 Q94 128 96 119 L86 74 Q83 45 75 41 Q55 37 57 32Z"/></svg><div></div></div><p id="bodyResult"></p><small>Выбери показатель, чтобы увидеть изменение. Пропущенные замеры отмечены прочерком.</small>');
 const root=elP('panelBody'),box=root.querySelector('.bodyLife div');
 const svg=root.querySelector('svg');
 let selected='weight';
 const zones={chest:[50,55],waist:[50,83],hips:[50,111],arm:[19,68]};
 if(state.profile.gender!=='male'&&!rows.some(r=>r.arm))delete zones.arm;
 for(const [zone,[x,y]] of Object.entries(zones)){
  const point=document.createElementNS(svg.namespaceURI,'circle');
  point.setAttribute('cx',x);point.setAttribute('cy',y);point.setAttribute('r',9);
  point.dataset.key=zone;point.onclick=()=>{selected=zone;update()};svg.append(point)
 }
 function update(){
  const [a,b]=Array.from(root.querySelectorAll('select'),s=>rows[s.value]);box.replaceChildren();
  for(const [k,label] of Object.entries({weight:'Вес',chest:'Грудь',waist:'Талия',hips:'Бёдра',...(state.profile.gender==='male'||rows.some(r=>r.arm)?{arm:'Рука'}:{})})){
   const btn=document.createElement('button');btn.textContent=label+' · '+(a[k]||'—')+' → '+(b[k]||'—');
   btn.className=k===selected?'btn':'btn-soft';btn.onclick=()=>{selected=k;update()};box.append(btn);
   if(k===selected){
    const d=Math.round((b[k]-a[k])*10)/10;
    elP('bodyResult').textContent=label+' · '+(a[k]&&b[k]?(d>0?'+':'')+d+(k==='weight'?' кг':' см'):'нужны два замера');
    svg.querySelectorAll('[data-key]').forEach(p=>p.classList.toggle('picked',p.dataset.key===k))
   }
  }
 }
 root.querySelectorAll('select').forEach(s=>s.onchange=update);update()
}
