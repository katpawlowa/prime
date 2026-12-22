const elP=id=>document.getElementById(id);
const pathsP={
 home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',
 food:'M4 3V9Q7 14 10 9V3M7 3V21M19 21V3Q13 6 15 13H19',
 add:'M4 12H20M12 4V20',
 sport:'M2 9V15M5 6V18M19 6V18M22 9V15M5 12H19',
 user:'M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7M4 21Q4 14 12 14T20 21',
 water:'M12 2Q5 11 5 15A7 7 0 0 0 19 15Q19 11 12 2ZM9 15Q9 17 11 18',
 weight:'M3 5Q3 3 5 3H19Q21 3 21 5V19Q21 21 19 21H5Q3 21 3 19ZM7 8Q12 5 17 8M12 11 14 8',
 photo:'M3 7H7L9 4H15L17 7H21V20H3ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13',
 graph:'M3 19H21M5 15 10 10 14 13 21 5M16 5H21V10',
 sun:'M2 17H22M6 17A6 6 0 0 1 18 17M12 4V7M3 8 5 10M21 8 19 10M6 21H18',
 moon:'M21 14A9 9 0 0 1 10 3A9 9 0 1 0 21 14Z',
 cup:'M4 8H17V15Q17 20 11 20H10Q4 20 4 15ZM17 9H19Q24 12 17 15M8 3V5M13 3V5'
};
const icoP=k=>'<svg class="glyphp" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+pathsP[k]+'"/></svg>';
const navP=[['dashboard','home','Сегодня'],['meals','food','Питание'],['plus','add',''],['roadmap','sport','Спорт'],['profile','user','Профиль']];
function goP(id){
 const nav=elP('to-'+id)||elP('to-profile');
 switchTab(id,nav);window.scrollTo(0,0);
}
function pickP(key){
 goP('meals');activeMealSlotKey=key;elP('foodMealSlotSelect').value=key;openProductPickerModal();
}
function drinkP(){
 const log=ensureTodayLog();
 if(log.water>=state.profile.waterGoal){goP('dashboard');elP('waterCurrentLabel').closest('details').open=true;elP('waterCurrentLabel').scrollIntoView({block:'center'});return}
 log.water++;saveState();renderAll();
}
function sheetP(title,html){
 if(!title.match(/^\d/))delete elP('actionsP').dataset.offset;
 elP('panelTitle').textContent=title;elP('panelBody').innerHTML=html;elP('actionsP').showModal()
}
function quickP(){
 const actions=[['food','Еда'],['water','Вода'],['weight','Вес'],['sport','Спорт'],['photo','Фото'],['graph','Отчёт']];
 sheetP('Добавить','<div class="gridp">'+actions.map(([i,l],n)=>'<button id="q'+n+'">'+icoP(i)+l+'</button>').join('')+'</div>');
 actions.forEach((a,n)=>elP('q'+n).onclick=()=>{elP('actionsP').close();[()=>{goP('meals');openProductPickerModal()},drinkP,openReportModal,()=>{goP('roadmap');elP('sportActivitySelect').focus()},()=>elP('uploadP').click(),openReportModal][n]()})
}
function dateP(offset){
 const d=new Date();d.setDate(d.getDate()+offset);return d
}
function recapP(offset){
 elP('actionsP').dataset.offset=offset;
 const d=dateP(offset),log=state.dailyLogs[formatLocalDate(d)];
 sheetP(d.toLocaleDateString('ru',{day:'numeric',month:'long'}),log?'<p>Шаги · '+Number(log.steps||0)+'<br>Вода · '+Number(log.water||0)+' стак.<br>Записей в дневнике · '+(log.foods||[]).length+'</p>'+(isDayTrackCalories(log)?'<p>'+sumP(log.foods||[],'kcal')+' ккал</p>':''):'Записей пока нет');
}
const sumP=(items,k)=>Math.round(items.reduce((s,x)=>s+Number(x[k]||0),0));
function homeP(plan){
 const log=ensureTodayLog(),foods=log.foods||[],total=sumP(foods,'kcal'),count=isDayTrackCalories(log);
 const now=new Date(),hour=now.getHours(),p=state.profile;
 const ratio=(n,max)=>Math.min(100,100*n/Math.max(1,max));
 const bar=(n,max,color)=>`<div class="barp"><div style="background:${color};width:${ratio(n,max)}%"></div></div>`;
 const weekly=Array.from({length:7},(_,i)=>{const a=i-6,d=dateP(a);return `<button onclick="recapP(${a})" class="${a?'':'nowp'}"><small>${d.toLocaleDateString('ru',{weekday:'short'})}</small>${d.getDate()}</button>`}).join('');
 const stats=[['p','Белки','#aa86e5'],['f','Жиры','#f3ac54'],['c','Углеводы','#49b79f']].map(([k,l,c])=>`<div class="flexp"><span>${l}</span><small>${sumP(foods,k)}/${Math.round(plan[k])}</small></div>${bar(sumP(foods,k),plan[k],c)}`).join('');
 const meals=(MEAL_DEFINITIONS[p.mealsPerDay]||MEAL_DEFINITIONS[4]).map(m=>{
 const list=foods.filter(x=>x.meal===m.key);
 return `<button class="mealp" onclick="pickP('${m.key}')">${icoP(({breakfast:'sun',lunch:'food',dinner:'moon'})[m.key]||'cup')}${m.label.slice(m.label.indexOf(' ')+1)}<small>${list.length?(count?sumP(list,'kcal')+' ккал':'Записано'):''}</small><i>${icoP('add')}</i></button>`}).join('');
 elP('homeView').innerHTML=`
 <div class="flexp"><div><div class="cap"><svg class="sealP" viewBox="0 0 32 32" aria-hidden="true"><path d="M2 27H6V22H12V17H18V12H22L26 7" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path fill="currentColor" d="M22 6L28 4V10ZM29 0L30 2L32 3L30 4L29 6L28 4L26 3L28 2Z"/></svg>ПРАЙМ <span>· ${now.toLocaleDateString('ru',{day:'numeric',month:'long'}).toUpperCase()}</span></div><h2 id="helloP"></h2></div><button class="roundp" aria-label="Сменить профиль" onclick="openAccountsModal()"><span class="avatarMark" id="homeAvatar" aria-hidden="true"></span></button></div>
 <div class="weekp">${weekly}</div>
 ${count?`<section class="panelp"><svg class="silkP" viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true">${Array.from({length:16},(_,i)=>`<path d="M-5 ${20+i*4} C100 ${150-i*3} 270 ${-40+i*8} 405 ${80-i*4}"/>`).join('')}</svg><div class="flexp" style="margin-bottom:13px"><h3>Калории</h3><small>${total>plan.kcal?'Сверх цели':'Осталось'} ${Math.abs(plan.kcal-total)} ккал</small></div>
 <div class="flexp"><div class="gaugep"><svg viewBox="0 0 120 120" fill="none" stroke-width="9"><circle cx="60" cy="60" r="54" stroke="var(--border)"/><circle cx="60" cy="60" r="54" pathLength="100" stroke="var(--primary)" stroke-linecap="round" stroke-dasharray="${ratio(total,plan.kcal)} 100"/></svg><strong>${total}</strong><small>из ${plan.kcal} ккал</small></div><div class="macrosp">${stats}<small>БЖУ в граммах</small></div></div></section>`:''}
 <div class="pairp"><button class="panelp" onclick="goP('analytics')"><div class="flexp">${icoP('weight')} Вес ›</div><strong id="weightP"></strong><small>Мой прогресс</small></button>
 <button class="panelp" onclick="drinkP()"><div class="flexp">${icoP('water')} Вода ＋</div><strong>${Number(log.water)} / ${Number(p.waterGoal)}</strong><small>Стаканов сегодня</small></button></div>
 <div class="panelp"><div class="flexp"><h3>Приёмы пищи</h3><button onclick="goP('meals')"><small>Дневник ›</small></button></div>${meals}</div>
 <div class="panelp"><div class="flexp"><h3>Шаги</h3>${Number(log.steps)} / ${Number(p.stepGoal)}</div>${bar(log.steps,p.stepGoal,'var(--primary)')}<div class="flexp"><button onclick="elP('stepsManualInput').closest('details').open=true;elP('stepsManualInput').focus()">Ввести шаги</button><button onclick="recapP(0)">Мой день</button></div></div>`;
 elP('helloP').textContent=(hour<5?'Доброй ночи':hour<12?'Доброе утро':hour<18?'Добрый день':'Добрый вечер')+', '+p.name+'!';
 elP('weightP').textContent=elP('statWeight').textContent;
 syncAvatarP();
 arrangeP();
}
function syncAvatarP(){
 const avatar=state.profile.avatar?.startsWith('👱')?'👱':state.profile.avatar||'🌸';
 for(const id of ['navProfileIcon','homeAvatar','profileCardIcon']){
  const mark=elP(id);
  if(mark)mark.textContent=avatar;
 }
}
function mountP(){
 elP('tab-dashboard').insertAdjacentHTML('afterbegin','<div id="homeView"></div>');
 elP('tab-meals').prepend(elP('calConsumedVal').closest('.card'));
 elP('tab-profile').insertAdjacentHTML('afterbegin','<div class="tools"><button onclick="goP(\'analytics\')">Прогресс</button><button id="navAdventBtn" onclick="goP(\'advent\')">Адвент</button><button onclick="openAccountsModal()">Аккаунты</button></div>');
 elP('bottomNavContainer').innerHTML=navP.map(([id,i,l])=>l?`<button id="to-${id}" class="nav-btn ${id==='dashboard'?'active':''}" onclick="goP('${id}')">${id==='profile'?'<span class="avatarMark" id="navProfileIcon" aria-hidden="true"></span>':icoP(i)}${l}</button>`:`<button class="addp" aria-label="Добавить" onclick="quickP()">${icoP(i)}</button>`).join('');
 document.querySelector('[onchange*="handlePhotoUpload"]').id='uploadP';
 document.body.insertAdjacentHTML('beforeend','<dialog id="actionsP"><div class="flexp"><h3 id="panelTitle"></h3><button aria-label="Закрыть" onclick="this.closest(\'dialog\').close()">✕</button></div><div id="panelBody"></div></dialog>');
}
function setupStepsP(){
 const modal=elP('onboardingModal').querySelector('.modal');
 const [title,intro,theme,avatar,name,gender,birth,height,weight,goal,activity,plan,pin,summary,finish]=modal.children;
 const groups=[[name,pin],[goal],[gender,birth,height,weight],[activity],[plan,summary],[theme,avatar,finish]];
 const headings=['Как тебя зовут?','Твоя цель','Параметры тела','Твоя активность','Твой план','Твой стиль'];
 modal.prepend(document.createElement('progress'));
 const progress=modal.firstChild;
 progress.max=6;progress.style='width:100%;accent-color:var(--primary)';
 modal.insertAdjacentHTML('beforeend','<div class="flexp"><button class="btn-soft" id="backP">Назад</button><button class="btn" style="flex:1" id="nextP">Дальше</button></div>');
 let step=0;
 function show(n){
  step=n;progress.value=n+1;title.textContent=headings[n];
  intro.textContent=['Шаг 1 из 6 · Имя для приветствия. PIN можно пропустить.','Шаг 2 из 6 · Цель можно изменить в профиле.','Шаг 3 из 6 · Укажи дату рождения или возраст.','Шаг 4 из 6 · Укажи обычную нагрузку.','Шаг 5 из 6 · Норму калорий можно изменить вручную.','Шаг 6 из 6 · Выбери цвет и аватар.'][n];
  groups.forEach((g,i)=>g.forEach(node=>node.hidden=i!==n));
  elP('backP').hidden=n===0;elP('nextP').hidden=n===5;modal.scrollTop=0;
 }
 elP('nextP').onclick=()=>{
  if(!step&&!elP('onbName').value.trim())return elP('onbName').focus();
  if(step===2){
   for(const id of ['onbAge','onbHeight','onbWeight','onbGoalWeight']){
    if(!(Number(elP(id).value)>0))return elP(id).focus()
   }
   const goal=elP('onbGoalType').value,diff=Number(elP('onbGoalWeight').value)-Number(elP('onbWeight').value);
   if(goal==='lose'&&diff>=0||goal==='gain'&&diff<=0)return showAppAlert('Проверь цель',goal==='lose'?'Целевой вес должен быть меньше начального.':'Целевой вес должен быть больше начального.');
  }
  show(step+1)
 };
 elP('backP').onclick=()=>show(step-1);
 new MutationObserver(()=>{if(!elP('onboardingModal').classList.contains('open'))show(0)}).observe(elP('onboardingModal'),{attributes:true,attributeFilter:['class']});
 show(0)
}
function compareP(){
 const photos=state.photos||[];
 if(photos.length<2)return showAppAlert('Сравнение','Добавь хотя бы две фотографии.');
 sheetP('Первое и последнее фото','<div id="compareP"><img alt="Последнее"><img alt="Первое"><i></i></div><input style="width:100%" type="range" aria-label="Граница сравнения" oninput="slideP(this.value)">');
 const imgs=elP('compareP').querySelectorAll('img');
 imgs[0].src=photos.at(-1).dataUrl;imgs[1].src=photos[0].dataUrl
}
function slideP(value){
 elP('compareP').lastChild.style.left=value+'%';
 elP('compareP').children[1].style.clipPath='inset(0 '+(100-value)+'% 0 0)';
}
function historyP(){
 const days=Number(elP('periodP').value);
 return days?state.history.filter(x=>x.date>=formatLocalDate(dateP(1-days))&&x.date<=getTodayStr()):state.history
}
function setupExtrasP(){
 setupStepsP();
 for(const [id,title] of Object.entries({meals:'Питание',profile:'Профиль',analytics:'Прогресс',roadmap:'Спорт',advent:'Адвент'})){
  const heading=document.createElement('h2');
  heading.className='pageTitleP';heading.textContent=title;
  elP('tab-'+id).prepend(heading);
 }
 elP('profileThemeGrid').insertAdjacentHTML('afterend','<label><input id="nightP" type="checkbox" style="width:20px;height:20px" onchange="state.profile.autoNight=this.checked;renderAll()"> Тёмная тема вместе с системой</label>');
 matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>setTheme(state.theme));
 let point;
 const dialog=elP('actionsP');
 dialog.ontouchstart=e=>point=e.touches[0];
 dialog.ontouchend=e=>{
  if(!point||dialog.dataset.offset===undefined)return;
  const dx=e.changedTouches[0].clientX-point.clientX;
  if(Math.abs(dx)>60&&Math.abs(e.changedTouches[0].clientY-point.clientY)<40)
   recapP(Math.min(0,Number(dialog.dataset.offset)+(dx>0?-1:1)));
 };

 const themes={pink:'Бордо',rose:'Роза',black:'Графит',blue:'Сапфир',purple:'Сирень',green:'Шалфей',peach:'Персик',coffee:'Мокко'};
 document.querySelectorAll('.theme-grid').forEach(grid=>{
  for(const [key,name] of Object.entries(themes)){
   const button=document.createElement('button');
   button.type='button';
   button.dataset.t=key;
   button.textContent=name;
   button.className='theme-pill';
   button.onclick=()=>setTheme(key);
   grid.append(button);
  }
 });
 elP('weightChart').insertAdjacentHTML('beforebegin','<select id="periodP" aria-label="Период графика" onchange="renderWeightChart()"><option value="0">Всё время</option><option value="7">7 дней</option><option value="30">30 дней</option><option value="365">Год</option></select>');
 elP('photoDiaryGrid').before(Object.assign(document.createElement('button'),{className:'btn-soft',textContent:'Сравнить фотографии',onclick:compareP}));
 elP('tab-meals').querySelector('.pageTitleP').insertAdjacentHTML('afterend','<div class="tools"><button onclick="openProductPickerModal()">＋ Еда</button><button onclick="recentP()">Недавние</button><button onclick="copyP()">Как вчера</button><button onclick="elP(\'mealTargetBadge\').scrollIntoView({block:\'center\'})">Меню ↓</button></div>');
}
function copyP(){
 const items=state.dailyLogs[formatLocalDate(dateP(-1))]?.foods||[];
 if(!items.length)return showAppAlert('Вчера','Нет записей для копирования.');
 if(!confirm('Добавить все вчерашние записи в сегодняшний дневник? Количество записей — '+items.length))return;
 const log=ensureTodayLog();log.foods=(log.foods||[]).concat(items.map(x=>({...x})));refreshFoodP(log)
}
function refreshFoodP(log){
 const weight=state.history.at(-1)?.weight??state.profile.startWeight;
 if(isDayTrackCalories(log))log.nutrition=log.foods.length?sumP(log.foods,'kcal')<=getCurrentDynamicPlan(weight,state.profile).kcal:null;
 saveState();renderAll()
}
function removeFoodP(log,idx){
 const [removed]=log.foods.splice(idx,1);
 if(!removed)return;
 refreshFoodP(log);
 const notice=document.createElement('button');
 notice.className='btn';notice.textContent='Запись удалена · Отменить';
 notice.style='position:fixed;bottom:calc(90px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:90;white-space:nowrap';
 notice.onclick=()=>{notice.remove();if(log===ensureTodayLog()){log.foods.splice(idx,0,removed);refreshFoodP(log)}};
 document.body.append(notice);setTimeout(()=>notice.remove(),6000)
}
const widgetNamesP=['Калории','Вес и вода','Приёмы пищи','Шаги'];
function arrangeP(){
 const root=elP('homeView'),pref=state.profile;
 root.style.display='flex';root.style.flexDirection='column';
 const widgets=[root.querySelector('section'),root.querySelector('.pairp'),root.querySelector('.mealp')?.parentElement,root.lastElementChild];
 widgets.forEach((node,i)=>{
  if(!node)return;
  node.hidden=!!pref.hiddenP?.includes(i);
  node.style.order=1+Math.max(0,(pref.orderP||[0,1,2,3]).indexOf(i));
 });
 root.insertAdjacentHTML('beforeend','<div class="tools" style="order:6"><button onclick="weekSummaryP()">Итоги недели</button><button onclick="preferencesP()">Виджеты</button><button onclick="openSosModal()">SOS</button></div>');
 elP('exactEtaFull').parentElement.hidden=!!pref.hideForecast;
 elP('statEta').parentElement.hidden=!!pref.hideForecast;
 elP('statKcal').parentElement.hidden=!isDayTrackCalories(ensureTodayLog());
}
function preferencesP(){
 const p=state.profile;
 p.orderP??=[0,1,2,3];p.hiddenP??=[];
 sheetP('Главный экран',p.orderP.map((i,n)=>`<div class="flexp"><label><input type="checkbox" ${p.hiddenP.includes(i)?'':'checked'} onchange="toggleP(${i})"> ${widgetNamesP[i]}</label><button aria-label="Поднять" ${n?'':'disabled'} onclick="moveP(${n})">↑</button></div>`).join('')+`<label><input type="checkbox" ${p.hideForecast?'':'checked'} onchange="state.profile.hideForecast=!this.checked;renderAll()"> Прогноз на главной</label>`);
}
function toggleP(i){
 const p=state.profile;
 p.hiddenP=p.hiddenP.includes(i)?p.hiddenP.filter(x=>x!==i):[...p.hiddenP,i];renderAll()
}
function moveP(n){
 const a=state.profile.orderP;
 [a[n],a[n-1]]=[a[n-1],a[n]];renderAll();preferencesP()
}
function weekSummaryP(){
 const logs=Array.from({length:7},(_,i)=>state.dailyLogs[formatLocalDate(dateP(i-6))]||{});
 sheetP('Последние 7 дней',`<div class="panelp">Шаги · ${sumP(logs,'steps')}<br>Вода · ${sumP(logs,'water')} стак.<br>Дней с тренировками · ${logs.filter(x=>x.workout).length}<br>Дней с записями питания · ${logs.filter(x=>x.foods?.length).length}</div><button onclick="this.closest('dialog').close();goP('analytics')">Весь прогресс ›</button>`)
}
function recentP(){
 const seen=new Set(),recent=[];
 for(const d of Object.keys(state.dailyLogs).sort().reverse()){
  for(const item of [...(state.dailyLogs[d].foods||[])].reverse()){
   if(!seen.has(item.name)){recent.push(item);seen.add(item.name)}
   if(recent.length===8)break
  }
  if(recent.length===8)break
 }
 sheetP('Недавние блюда',recent.length?'<small>Нажми, чтобы добавить такую же порцию в выбранный приём пищи.</small>':'Здесь появятся блюда из дневника.');
 for(const item of recent){
  const button=document.createElement('button');button.style.display='block';
  button.textContent=item.name+' · '+(item.portionText||item.grams+' г');
  button.onclick=()=>{elP('actionsP').close();ensureTodayLog().foods??=[];ensureTodayLog().foods.push({...item,meal:elP('foodMealSlotSelect').value});refreshFoodP(ensureTodayLog())};
  elP('panelBody').append(button)
 }
}

// The contact sheet is irregular. Crop inside each photographed plate's cell.
function dishPhoto(id){
 const match=/^([bldt])([1-9]|10)$/.exec(id);
 if(!match)return '';
 const index={b:0,l:10,d:20,t:30}[match[1]]+Number(match[2])-1;
 if(index>=38)return '';
 const row=Math.floor(index/5);
 const y=[0,177,341,503,662,813,963,1109,1254];
 const middle=(y[row]+y[row+1])/2;
 const cx=125.4+250.8*(index%5);
 return `<div aria-hidden="true" class="dishPhoto" style="background-position:${100*(cx-120)/(1254-240)}% ${100*(middle-65)/(1254-130)}%"></div>`;
}
