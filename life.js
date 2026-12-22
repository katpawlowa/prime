'use strict';
const life=()=>state.life??={};
const escLife=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lifeBtn=(label,fn)=>`<button class="btn-soft" type="button" onclick="${fn}">${label}</button>`;
const lifeField=(label,key,value='',type='text',extra='')=>`<label>${label}<input type="${type}" name="${key}" value="${escLife(value)}" ${extra}></label>`;
const lifeSelect=(label,key,values,current)=>`<label>${label}<select name="${key}">${Object.entries(values).map(([v,l])=>`<option value="${escLife(v)}" ${v===String(current)?'selected':''}>${escLife(l)}</option>`).join('')}</select></label>`;
const lifeForm=(html,button='Сохранить')=>`<form class="lifeForm">${html}<button class="btn">${button}</button><output></output></form>`;
function bindLife(callback){
 const form=elP('panelBody').querySelector('form');
 form.onsubmit=async e=>{
  e.preventDefault();const button=form.querySelector('button.btn');button.disabled=true;
  try{await callback(Object.fromEntries(new FormData(form)),form)}
  catch(err){form.querySelector('output').textContent=err.message}
  finally{button.disabled=false}
 };
}
function saveLife(){saveState();elP('actionsP').close();renderAll()}
const dayLife=n=>formatLocalDate(dateP(n));
const moneyLife=n=>Math.round(n).toLocaleString('ru')+' ₽';
const shortDate=d=>d.split('-').reverse().join('.');
function panelLife(title,body){sheetP(title,'<div class="lifePanel">'+body+'</div>');elP('actionsP').scrollTop=0}
const optsLife={1:'1 · низкий',2:'2',3:'3',4:'4',5:'5 · высокий'};
function wellnessLife(date=getTodayStr()){
 const d=life().well?.[date]||{};
 const fields={sleep:'Качество сна',mood:'Настроение',energy:'Энергия',stress:'Стресс',hunger:'Голод'};
 const entries=Object.entries(life().well||{}).sort(([a],[b])=>b.localeCompare(a));
 const starts=entries.filter(([,r])=>r.period);
 const length=life().cycleLength||28;
 const next=starts.length?new Date(starts[0][0]+'T12:00:00'):null;
 if(next)next.setDate(next.getDate()+length);
 panelLife('Самочувствие',lifeForm(lifeField('День','date',date,'date','required max="'+getTodayStr()+'"')+
 lifeField('Сон, часов','hours',d.hours,'number','min="0" max="24" step="0.1"')+
 Object.entries(fields).map(([key,l])=>lifeSelect(l,key,{'':'Не отмечено',...optsLife},d[key]||'')).join('')+
 `<label>Заметка<textarea name="note" maxlength="1000">${escLife(d.note)}</textarea></label>
 <label><input type="checkbox" name="cycle" ${life().cycle?'checked':''} onchange="this.parentElement.nextElementSibling.hidden=!this.checked"> Календарь цикла</label>
 <div ${life().cycle?'':'hidden'}><label><input type="checkbox" name="period" ${d.period?'checked':''}> Первый день менструации</label>
 ${lifeField('Обычная длина цикла, дней','length',length,'number','min="10" max="100"')}
 <p>${next?'Ориентировочная дата следующего начала · '+next.toLocaleDateString('ru'):''}</p>
 <small>Прогноз приблизительный. Не подходит для контрацепции.</small>
 <p>${starts.map(([k])=>shortDate(k)).join(' · ')}</p></div>`)+
 '<h3>История</h3>'+entries.map(([key,r])=>`<button class="entryLife" data-day="${escLife(key)}">${shortDate(key)} · Сон ${escLife(r.hours||'—')} ч · Энергия ${escLife(r.energy||'—')}<br>${escLife(r.note)}</button>`).join(''));
 const body=elP('panelBody');
 body.querySelector('[name=date]').onchange=e=>{if(e.target.value&&e.target.checkValidity())wellnessLife(e.target.value)};
 body.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>wellnessLife(b.dataset.day));
 bindLife(({date,cycle,period,length,...values})=>{
  life().cycle=!!cycle;life().cycleLength=+length||28;
  (life().well??={})[date]={...values,period:cycle?!!period:d.period};
  saveLife();
 });
}
function reportLife(span=7){
 const mean=a=>a.length?a.reduce((s,n)=>s+n,0)/a.length:null;
 const target=getCurrentDynamicPlan(state.history.at(-1)?.weight||state.profile.startWeight,state.profile).p;
 function period(offset){
  const dates=Array.from({length:span},(_,i)=>dayLife(-offset-i));
  const logs=dates.map(k=>state.dailyLogs[k]).filter(Boolean);
  const meals=logs.filter(l=>l.foods?.length);
  const weights=dates.map(d=>state.history.findLast(h=>h.date===d)?.weight).filter(Boolean);
  const sleep=dates.map(d=>life().well?.[d]?.hours).filter(Boolean).map(Number);
  return [mean(weights),mean(logs.filter(l=>l.steps>0).map(l=>+l.steps)),mean(sleep),logs.filter(l=>l.workout).length,meals.length,meals.filter(l=>sumP(l.foods,'p')>=target).length,weights.length];
 }
 const cur=period(0),prev=period(span),diff=cur[0]-prev[0];
 const fmt=n=>n==null?'—':Number(n.toFixed(1)).toLocaleString('ru');
 const comments=[];
 if(cur[6]>=3&&prev[6]>=3){
  comments.push(Math.abs(diff)<.2?'Средний вес почти не меняется. Проверь динамику за месяц и замеры, прежде чем менять план.':'Изменение среднего веса · '+(diff>0?'+':'')+fmt(diff)+' кг.');
 }else comments.push('Для оценки тенденции нужны хотя бы три взвешивания в каждом периоде.');
 if(cur[4]&&cur[5]<cur[4]/2)comments.push('В большинстве заполненных дней белка меньше текущего ориентира. Проверь полноту записей и состав основных блюд.');
 if(cur[1]&&prev[1])comments.push('В дни с записями в среднем на '+fmt(Math.abs(cur[1]-prev[1]))+' шагов '+(cur[1]>=prev[1]?'больше':'меньше')+'.');
 panelLife('Мои итоги',`<div class="lifeRow">${[7,14,30].map(n=>lifeBtn(n+' дней','reportLife('+n+')')).join('')}</div>
 <p>${shortDate(dayLife(1-span))} — ${shortDate(getTodayStr())}</p>
 <table><tr><th>За ${span} дней</th><th>Сейчас</th><th>Ранее</th></tr>
 ${['Вес, кг · среднее','Шаги · среднее','Сон, ч · среднее','Дни со спортом','Дни с питанием','Белок ≥ '+target+' г, дней','Дни взвешивания'].map((l,i)=>`<tr><td>${l}</td><td>${fmt(cur[i])}</td><td>${fmt(prev[i])}</td></tr>`).join('')}</table>
 <small>Сравнение с предыдущими ${span} днями. Средние только по записям, шаги — по ненулевым дням.</small>
 ${comments.map(c=>'<p>'+c+'</p>').join('')}
 ${span===7?lifeBtn('Сохранить недельный отчёт','keepWeek()'):''}
 ${(life().reports||[]).map(r=>`<p>${shortDate(r.date)} · Вес ${fmt(r.values[0])} кг · Сон ${fmt(r.values[2])} ч · Спорт ${r.values[3]} дн.</p>`).join('')}`);
 window.keepWeek=()=>{
  const key=dayLife(-((new Date().getDay()+6)%7));
  life().reports=[{key,date:getTodayStr(),values:cur},...(life().reports||[]).filter(r=>r.key!==key)];
  saveLife();rewardLife();
 };
}
function pointsLife(){
 const book=life().earned??={};
 const log=ensureTodayLog(),p=state.profile,today=getTodayStr();
 const criteria=[log.foods?.length||life().well?.[today],log.water>=p.waterGoal&&p.waterGoal>0,log.steps>=p.stepGoal&&p.stepGoal>0,log.workout];
 const amounts=[10,15,20,30];
 criteria.forEach((value,i)=>{if(value)book[today+'-'+i]=amounts[i]});
 for(const r of life().reports||[])book['week-'+r.key]=50;
 return Object.values(book).reduce((a,b)=>a+b,0)-(life().spent||[]).reduce((a,b)=>a+(b.cancelled?0:b.cost),0);
}
function primeLabel(n){
 const forms={one:'прайм',few:'прайма',many:'праймов'};
 return n+' '+(forms[new Intl.PluralRules('ru').select(n)]||'праймов');
}
const starterRewards=[
 {name:'Полчаса с любимой книгой',cost:30},
 {name:'Вечер кино',cost:60},
 {name:'Домашний спа-вечер',cost:100},
 {name:'Завтрак в кафе',cost:150},
 {name:'Поход в музей или кино',cost:250},
 {name:'Мастер-класс на выбор',cost:500}
];
const leisureRewards=[
 {name:'Послушать любимый альбом',cost:20},
 {name:'Кофе или чай в любимом месте',cost:40},
 {name:'Час за любимой игрой',cost:50},
 {name:'Прогулка с фотоаппаратом',cost:70},
 {name:'Вечер настольных игр',cost:80},
 {name:'Два часа на хобби',cost:120},
 {name:'Пикник в парке',cost:160},
 {name:'Вечер в боулинге',cost:200},
 {name:'Поход в планетарий',cost:220},
 {name:'Квест с друзьями',cost:300},
 {name:'Билет на концерт',cost:450},
 {name:'Поездка на день в соседний город',cost:600}
];
function rewardLife(showHistory=false,offset=0){
 const l=life(),balance=pointsLife(),shop=l.shop??=[];
 if(!l.leisureRewards){
  const additions=l.starterRewards?leisureRewards:[...starterRewards,...leisureRewards];
  for(const item of additions)if(!shop.some(r=>r.name.trim().toLowerCase()===item.name.toLowerCase()))shop.push({...item});
  if(!l.starterRewards)shop.sort((a,b)=>a.cost-b.cost);
  l.starterRewards=l.leisureRewards=true;
 }
 saveState();
 panelLife('Магазин наград',`<h2>${primeLabel(balance)}</h2>
 <details class="rewardInfo" id="exchangeHistory" ${showHistory===true?'open':''}><summary>История обменов</summary>
 <div class="rewardList">${(l.spent||[]).map((r,i)=>`<div><span>${escLife(r.name)}<small>${shortDate(r.date)} · ${r.cancelled?'Возвращено '+primeLabel(r.cost):'−'+primeLabel(r.cost)}</small></span>
 ${r.cancelled?'':lifeBtn('Отменить','cancelExchange('+i+')')}</div>`).join('')||'Пока нет обменов'}</div></details>
 <details class="rewardInfo"><summary>Как заработать праймы</summary>
 <p>Раз в день · дневник +10, цель по воде +15, шаги +20, тренировка +30. За сохранённый недельный отчёт +50 раз в неделю.</p></details>
 <details class="rewardInfo"><summary>＋ Своя активность</summary>
 ${lifeForm(lifeField('Название','name','','text','required maxlength="60" placeholder="Урок танцев"')+lifeField('Цена в праймах','cost',100,'number','required min="1" max="100000"'),'Сохранить в магазине')}</details>
 <small>Цена фиксирована. Активность можно выбирать повторно.</small>
 <div class="rewardList" id="rewardCatalog" tabindex="0" role="region" aria-label="Список наград">${shop.map((x,i)=>`<div><span>${escLife(x.name)}<small>${primeLabel(Number(x.cost))}</small></span>
 <button class="btn-soft" onclick="redeemLife(${i})" ${balance<x.cost?'disabled':''}>${balance<x.cost?'Не хватает '+(x.cost-balance):'Обменять'}</button>
 <button aria-label="Убрать из магазина" onclick="removeReward(${i})">×</button></div>`).join('')}</div>
 `);
 elP('rewardCatalog').scrollTop=offset;
 bindLife(v=>{
  const name=v.name.trim();
  if(!name)throw Error('Введи название активности.');
  if(shop.some(r=>r.name.toLowerCase()===name.toLowerCase()))throw Error('Такая активность уже есть в магазине.');
  shop.unshift({name,cost:+v.cost});rewardLife()
 });
}
function removeReward(i){
 const shop=life().shop;
 if(!shop[i]||!confirm('Убрать «'+shop[i].name+'» из магазина? История обменов сохранится.'))return;
 shop.splice(i,1);rewardLife(false,elP('rewardCatalog').scrollTop)
}
function cancelExchange(i){
 const purchase=life().spent?.[i];
 if(!purchase||purchase.cancelled)return;
 if(!confirm('Отменить покупку «'+purchase.name+'» и вернуть '+primeLabel(purchase.cost)+'?'))return;
 purchase.cancelled=true;
 saveState();renderAll();rewardLife(true,elP('rewardCatalog').scrollTop)
}
function redeemLife(i){
 const item=life().shop[i];if(!item||item.cost>pointsLife())return;
 if(!confirm('Обменять '+primeLabel(item.cost)+' на «'+item.name+'»?'))return;
 (life().spent??=[]).unshift({...item,date:getTodayStr()});saveState();renderAll();rewardLife(false,elP('rewardCatalog').scrollTop)
}
const saveKinds=['Еда','Транспорт','Покупки','Развлечения','Другое'];
function jarOptions(){
 return {'':'Общая копилка',...Object.fromEntries((life().jars||[]).map(j=>[j.id,j.title]))};
}
function savingsLife(){
 const entries=state.savingsLogs||[],today=getTodayStr();
 const total=logs=>logs.reduce((s,l)=>s+Number(l.amount),0);
 const periods=[today.slice(0,7),today.slice(0,4)];
 const stats=periods.map(k=>entries.filter(e=>e.date.startsWith(k)));
 panelLife('Мои копилки',`<table><tr><th>Категория</th><th>Месяц</th><th>Год</th></tr>
 ${[...saveKinds,'Всего'].map((c,i)=>`<tr><td>${c}</td>${stats.map(a=>'<td>'+moneyLife(total(a.filter(e=>i===saveKinds.length||(e.kind||'Другое')===c)))+'</td>').join('')}</tr>`).join('')}</table>
 ${(life().jars||[]).map((j,i)=>{
 const n=total(entries.filter(e=>e.jar===j.id));
 return `<div class="jarLife"><img hidden id="jarImg${i}" alt=""><b>${escLife(j.title)}</b><progress max="${+j.target}" value="${n}"></progress>${moneyLife(n)} из ${moneyLife(j.target)} · ${Math.round(n*100/j.target)}%<br>${lifeBtn('Выбрать для пополнения','useJar('+i+')')}</div>`
 }).join('')}
 ${lifeForm(lifeField('Новая цель','title','','text','required maxlength="60"')+lifeField('Сумма, ₽','target','','number','required min="1"')+lifeField('Фотография цели','picture','','file','accept="image/*"'),'Создать копилку')}`);
 (life().jars||[]).forEach((j,i)=>loadMedia('goal'+j.id,elP('jarImg'+i)));
 bindLife(async v=>{
  const id=Date.now().toString();
  if(v.picture.size)await putPicture('goal'+id,v.picture,480);
  (life().jars??=[]).push({id,title:v.title,target:+v.target});life().jar=id;saveLife();
 });
}
function useJar(i){life().jar=life().jars[i].id;saveLife();elP('savingItemInput').focus()}
function jarEntry(){return {jar:life().jar||'',kind:life().kind||'Еда'}}
function renderJars(){
 elP('jarTarget').innerHTML=lifeSelect('Копилка','jar',jarOptions(),life().jar||'')+lifeSelect('Категория','kind',Object.fromEntries(saveKinds.map(k=>[k,k])),life().kind||'Еда');
 elP('jarTarget').onchange=e=>{life()[e.target.name]=e.target.value;saveState()};
}
