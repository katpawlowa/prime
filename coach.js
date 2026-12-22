// Each block is [pose, minutes, title, cue]. A minute includes the recovery phase.
const courseNames=['Пилатес','Зарядка','Фулбоди','Здоровая спина','Ягодицы и ноги','Мышцы кора','Вечерняя растяжка','Офисная разминка','Кардио без прыжков','С гантелями','С фитнес-резинкой'];
const movements={
 breathe:['breath','Ровное дыхание','Сядь удобно, расправь плечи. На вдохе расширяй рёбра, на выдохе расслабляй плечи.'],
 spine:['catcow','Кошка-корова','Кисти под плечами, колени под тазом. Мягко округляй и разгибай спину в ритме дыхания.'],
 raise:['bridge','Ягодичный мостик','Поднимай таз на выдохе, не прогибая поясницу. Плавно опускай.'],
 legs:['sideleg','Подъёмы ноги на боку','Поднимай прямую верхнюю ногу без разворота таза. Меняй сторону после каждого подхода.'],
 relax:['stretch','Поза ребёнка','Потянись вперёд, расслабь плечи. Если неудобно коленям, отдыхай сидя.'],
 calf:['bounce','Подъёмы на носки','Встань возле опоры. Поднимай пятки, плавно возвращай их на пол.'],
 shoulders:['neck','Шея и плечи','Медленно наклоняй голову к плечам по очереди. Не тяни голову руками.'],
 reach:['sidebend','Боковое вытяжение','Тянись рукой в сторону и вверх. Чередуй стороны без рывков.'],
 hips:['hiprot','Круги тазом','Колени мягкие. Выполняй небольшие круги тазом в обе стороны.'],
 finish:['inhale','Потягивание','Медленно поднимай руки на вдохе и плавно опускай на выдохе.'],
 walk:['march','Разогрев шагом','Шагай на месте, постепенно увеличивая амплитуду рук.'],
 fast:['march','Быстрый шаг','Активно работай руками и поднимай колени по очереди. Сохраняй ровное дыхание.'],
 sit:['squat','Приседания','Отводи таз назад, колени направляй вдоль стоп. Опускайся до комфортной глубины.'],
 back:['lunge','Шаг назад в выпад','Чередуй ноги. Держи корпус ровно, при необходимости держись за опору.'],
 core:['plank','Планка','Локти под плечами. Сохраняй прямую линию корпуса. Если тяжело, опусти колени.'],
 press:['pushup','Отжимания с колен','Опускай корпус целиком, не разводя локти широко. Можно выполнять у стены.'],
 goblet:['squat','Присед с гантелью','Держи одну лёгкую гантель обеими руками у груди, не вытягивай руки. Вставай через опору на всю стопу.'],
 loaded:['lunge','Выпад с гантелями','Держи лёгкие гантели по бокам на прямых руках. Поочерёдно шагай назад, контролируй равновесие.'],
 bandSquat:['squat','Присед с мини-лентой','Надень целую мини-ленту чуть выше коленей. Сохраняй лёгкое натяжение, не своди колени.'],
 bandLift:['bridge','Мостик с мини-лентой','Лента чуть выше коленей. Поднимай таз, сохраняя колени на ширине стоп.'],
 bandLeg:['sideleg','Отведение с мини-лентой','Лента выше коленей. Лёжа на боку, плавно поднимай верхнюю ногу. Меняй сторону после каждого подхода.']
};
const circuits=[
 ['breathe spine raise reach relax',2],
 ['walk sit back raise legs finish',2],
 ['breathe spine core raise relax',2],
 ['breathe shoulders reach spine relax',2],
 ['walk shoulders reach calf finish',1],
 ['walk fast calf fast sit finish',2],
 ['walk sit goblet loaded calf finish',2],
 ['walk bandSquat bandLift bandLeg relax',2]
];
for(const hard of [false,true]){
 circuits.forEach(([sequence,base],n)=>{
  const exercises=sequence.split(' ').map((key,i)=>{
   const [pose,label,cue]=movements[key];
   const active=!['breathe','finish','relax','shoulders','walk'].includes(key);
   let minutes=base+(hard&&active?1:0);
   if(pose==='sideleg'&&minutes%2)minutes++;
   const work=pose==='plank'?(hard?35:20):hard&&active?45:35;
   const desc=cue+' '+minutes+' × '+work+' с, отдых '+(60-work)+' с.';
   return {pose,name:label+' ('+minutes+' мин)',desc,minutes,work};
  });
  const minutes=exercises.reduce((s,x)=>s+x.minutes,0);
  (hard?ADVANCED_WORKOUTS:WORKOUT_PRESETS).push({title:courseNames[n+3]+' · '+minutes+' мин',minutes,exercises});
 });
}
// Round count and active seconds for the original six routines.
const intervals=[
 [{bridge:[3,50],sideleg:[2,70]},{},{squat:[3,55],pushup:[3,55],lunge:[3,70],plank:[3,30]}],
 [{bridge:[3,80],sideleg:[6,40],plank:[5,35]},{bounce:[3,40],squat:[3,40],march:[3,40]},
  {squat:[6,40],pushup:[5,35],lunge:[6,40],bridge:[3,45],plank:[4,40]}]
];
function phasesFor(id,hard){
 const plan=(hard?ADVANCED_WORKOUTS:WORKOUT_PRESETS)[id], phases=[];
 plan.exercises.forEach((ex,index)=>{
  const minutes=ex.minutes||Number(ex.name.match(/\((\d+) мин\)/)[1]);
  const timing=intervals[+hard][id]?.[ex.pose];
  const [rounds,work]=ex.work?[minutes,ex.work]:timing&&!(id===1&&index===0)?timing:[1,minutes*60];
  const recovery=minutes*60/rounds-work;
  for(let i=0;i<rounds;i++){
   const side=ex.pose==='sideleg'?(i%2?'Левый бок':'Правый бок'):'';
   const label=ex.name.replace(/ \(\d+ мин\)$/,'');
   const part={ex,index,label,side,round:i+1,rounds};
   phases.push({...part,seconds:work});
   if(recovery){
    const slow=hard&&id===1&&index===4;
    phases.push({...part,rest:true,slow,seconds:recovery});
   }
  }
 });
 return phases;
}
const fmtClock=s=>[Math.floor(s/60),Math.floor(s%60)].map(n=>String(n).padStart(2,'0')).join(':');
let guided=null, audioCoach=null, screenLock=null;
async function stayAwake(){
 if(!navigator.wakeLock||document.hidden||!guided||screenLock)return;
 try{
  const lock=await navigator.wakeLock.request('screen');
  if(!guided||screenLock){lock.release();return}
  screenLock=lock;
  lock.onrelease=()=>{if(screenLock===lock)screenLock=null};
 }catch{}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&guided){tickCoach();stayAwake()}});
function signalCoach(){
 if(!elP('coachSound').checked)return;
 try{
  navigator.vibrate?.(100);
  if(!audioCoach)return;
  const osc=audioCoach.createOscillator(),gain=audioCoach.createGain(),now=audioCoach.currentTime;
  osc.frequency.value=guided?.phases[guided.i]?.rest?440:660;
  gain.gain.setValueAtTime(.09,now);gain.gain.exponentialRampToValueAtTime(.001,now+.25);
  osc.connect(gain).connect(audioCoach.destination);osc.start();osc.stop(now+.26);
 }catch{}
}
function enableCoachSound(){
 try{audioCoach??=new AudioContext();audioCoach.resume().catch(()=>{})}catch{}
 signalCoach();
}
function startCoach(){
 if(guided)return;
 const phases=phasesFor(activeWorkoutIdx,advancedWorkout);
 guided={owner:appStore.activeUserId,id:activeWorkoutIdx,hard:advancedWorkout,phases,i:0,
  remaining:phases[0].seconds*1000,last:Date.now(),active:0,rest:0,done:0,paused:false};
 const dlg=elP('coach');
 dlg.innerHTML=`<div class="coachShell">
 <div class="flexp"><button id="leaveCoach" onclick="leaveCoach()">Выйти</button>
 <label><input id="coachSound" type="checkbox" onchange="if(this.checked)enableCoachSound()" checked> Сигналы</label></div>
 <div id="coachStage" aria-live="polite"></div>
 <strong id="coachTime" role="timer"></strong><progress id="coachBar"></progress>
 <small id="overallTime"></small><div id="coachNext"></div>
 <div class="coachButtons"><button id="coachToggle" onclick="pauseCoach()">Пауза</button>
 <button id="skipPart" onclick="skipCoach()">Пропустить</button></div></div>`;
 dlg.oncancel=e=>{e.preventDefault();leaveCoach()};
 dlg.showModal();
 if(!document.fullscreenElement && document.fullscreenEnabled){
  const run=guided;
  document.documentElement.requestFullscreen().then(()=>{
   if(guided===run)run.full=true;
   else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  }).catch(()=>{});
 }
 stayAwake();enableCoachSound();paintCoach(true);
 guided.timer=setInterval(tickCoach,200);
}
function paintCoach(change){
 const g=guided,part=g.phases[g.i];
 if(change){
  const next=g.phases[g.i+1];
  elP('skipPart').textContent=part.rest?'Дальше':part.rounds>1?'Пропустить подход':'Пропустить';
  elP('coachStage').innerHTML=`<small>${courseNames[g.id]} · ${g.hard?'Сложный':'Лёгкий'} · ${part.index+1} из ${workoutPlans()[g.id].exercises.length}</small>
  <h2>${part.rest?(part.slow?'Спокойный шаг':'Отдых'):part.label}</h2>
  ${exerciseTile(part.rest&&!part.slow&&next?next.ex.pose:part.ex.pose)}
  <b>${part.side&&!part.rest?part.side+' · ':''}${part.rounds>1?'Подход '+part.round+' из '+part.rounds:''}</b>
  <p>${part.rest?'Восстанови дыхание. '+(next?'Подготовься к следующему интервалу.':'Мягко расслабь мышцы.'):part.ex.desc}</p>`;
  const tile=elP('coachStage').querySelector('.poseTile');
  tile.replaceWith(tile.firstElementChild);
  elP('coachNext').textContent=next?'Далее · '+(next.rest?(next.slow?'Спокойный шаг':'Отдых'):next.label+(next.side?' · '+next.side:''))+' · '+fmtClock(next.seconds):'Последний интервал';
 }
 elP('coachTime').textContent=fmtClock(Math.ceil(g.remaining/1000));
 const ahead=g.phases.slice(g.i+1).reduce((sum,p)=>sum+p.seconds,0);
 const left=Math.ceil(g.remaining/1000)+ahead;
 elP('coachBar').value=1-left/((g.hard?ADVANCED_WORKOUTS:WORKOUT_PRESETS)[g.id].minutes*60);
 elP('overallTime').textContent='До конца · '+fmtClock(left);
 elP('coachToggle').textContent=g.paused?'Продолжить':'Пауза';
}
function tickCoach(){
 const g=guided;
 if(!g||g.paused)return;
 const now=Date.now();
 let delta=Math.max(0,now-g.last);g.last=now;
 const before=g.i;
 while(delta>=g.remaining){
  const p=g.phases[g.i];
  g[p.rest?'rest':'active']+=g.remaining;
  if(!p.rest)g.done++;
  delta-=g.remaining;
  if(++g.i===g.phases.length){signalCoach();endCoach();return}
  g.remaining=g.phases[g.i].seconds*1000;
 }
 g[g.phases[g.i].rest?'rest':'active']+=delta;
 g.remaining-=delta;
 if(g.i!==before)signalCoach();
 paintCoach(g.i!==before);
}
function pauseCoach(){
 tickCoach();if(!guided)return;
 guided.paused=!guided.paused;guided.last=Date.now();paintCoach(false);
}
function skipCoach(){
 tickCoach();const g=guided;if(!g)return;
 
 g.i++;
 if(g.phases[g.i]?.rest)g.i++;
 if(g.i>=g.phases.length){endCoach();return}
 g.remaining=g.phases[g.i].seconds*1000;g.last=Date.now();paintCoach(true);
}
function leaveCoach(){
 if(!guided)return;
 if(!guided.paused)pauseCoach();
 if(guided&&confirm('Завершить занятие? В истории останется фактическое время.'))endCoach();
}
// Approximate active METs for the courseNames order. Recovery uses 1.5 MET.
function timedCalories(id,hard,active,rest){
 const met=[3.3,3.5,6,2.5,4,3.8,2.3,2.5,5,4,3.5][id]??3.5;
 const weight=state.history.at(-1)?.weight||state.profile.startWeight||70;
 return Math.round((active*met*(hard?1.2:1)+rest*1.5)*3.5*weight/12000);
}
function endCoach(){
 const g=guided;if(!g)return;
 clearInterval(g.timer);guided=null;
 screenLock?.release().catch(()=>{});screenLock=null;
 const dlg=elP('coach');
 if(g.full&&document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});
 dlg.oncancel=null;
 const active=Math.floor(g.active/1000),rest=Math.floor(g.rest/1000);
 const total=g.phases.filter(x=>!x.rest).length;
 const complete=g.done===total;
 if(g.owner!==appStore.activeUserId){dlg.close();return}
 const kcal=timedCalories(g.id,g.hard,active,rest);
 if(active){
  const log=ensureTodayLog();
  if(complete)markSportDone(log);
  (log.guided??=[]).push({id:g.id,hard:g.hard,active,rest,complete,done:g.done,total,kcal});
  saveState();renderAll();
 }
 dlg.innerHTML=`<div class="resultCoach"><div class="cap">${courseNames[g.id]}</div>
 <h2>${complete?'Тренировка завершена':'Итоги занятия'}</h2>
 <strong>${fmtClock(active+rest)}</strong>
 <p>${active?`Расход · ≈ ${kcal} ккал<br>`:''}Движение · ${fmtClock(active)}<br>Отдых · ${fmtClock(rest)}<br>Рабочие интервалы · ${g.done} из ${total}</p>
 <p>${complete?'Тренировка засчитана в цели дня.':active?'Расход учтён. Занятие сохранено как частичное.':'В дневнике нет новой записи.'}</p>
 <button onclick="elP('coach').close()">Готово</button></div>`;
}

function planOptions(){
 const p=state.profile;
 return {goal:p.goalType,hard:false,limit:20,gear:'none',stride:75,...p.trainingPlan};
}
const weekDays=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
function schedule(){
 const pref=planOptions(),count=Math.max(0,Math.min(7,Math.floor(state.profile.workoutGoal??3)));
 const priorities={
  lose:[8,2,4,0,1,5,3,7,6],
  gain:[4,2,5,0,3,8,1,7,6],
  maintain:[0,1,2,3,4,5,6,7,8],
  mobility:[3,6,0,7,1,5,8,4,2]
 };
 const catalog=pref.hard?ADVANCED_WORKOUTS:WORKOUT_PRESETS;
 const ids=[...(priorities[pref.goal]||priorities.maintain)];
 if(['weights','both'].includes(pref.gear))ids.splice(0,0,9);
 if(['band','both'].includes(pref.gear))ids.splice(1,0,10);
 const available=ids.filter(i=>catalog[i].minutes<=pref.limit);
 const week=Array(7).fill(null);
 const used=new Set();
 for(let i=0;i<count;i++){
  const day=Math.floor(i*7/count);
  const last=week[day-1];
  const eligible=available.filter(x=>![2,4,9,10].includes(last)||![2,4,9,10].includes(x));
  week[day]=eligible.find(x=>!used.has(x))??eligible.find(x=>x!==last)??7;
  used.add(week[day]);
 }
 return week;
}
function editWeek(){
 const p=planOptions();
 function field(name,label,options,selected){
  return `<label>${label}<select name="${name}">${Object.entries(options).map(([v,title])=>`<option value="${v}" ${String(selected)===v?'selected':''}>${title}</option>`).join('')}</select></label>`;
 }
 sheetP('Настроить неделю',`<form id="weekForm">
 ${field('goal','Цель',{lose:'Снижение веса',maintain:'Поддержание формы',gain:'Сила и набор массы',mobility:'Подвижность'},p.goal)}
 ${field('hard','Подготовка',{false:'Начальная · лёгкий',true:'Опытная · сложный'},p.hard)}
 ${field('limit','Время на занятие',{10:'До 10 минут',15:'До 15 минут',20:'До 20 минут',25:'До 25 минут',30:'До 30 минут'},p.limit)}
 ${field('gear','Инвентарь',{none:'Без инвентаря',weights:'Гантели',band:'Мини-лента',both:'Гантели и мини-лента'},p.gear)}
 <label>Цель на неделю, дней<input type="number" name="days" min="0" max="7" required value="${Math.min(7,Number(state.profile.workoutGoal??3))}"></label>
 <label>Длина шага для расчёта пути, см<input type="number" name="stride" min="20" max="150" required value="${Number(p.stride)}"></label>
 <button class="btn-soft">Сохранить план</button></form>`);
 elP('weekForm').onsubmit=e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(e.target));
  state.profile.trainingPlan={goal:data.goal,hard:data.hard==='true',limit:+data.limit,gear:data.gear,stride:+data.stride};
  state.profile.workoutGoal=+data.days;
  trainingOwner=null;elP('actionsP').close();saveState();renderAll();elP('weekBox').querySelector('details').open=true;
 };
}
function chooseCourse(id,hard){
 goP('roadmap');selectWorkoutPreset(id,hard);
 elP('courseBox').scrollIntoView({block:'start'});
}
function openWeek(){
 goP('roadmap');elP('weekBox').querySelector('details').open=true;elP('weekBox').scrollIntoView({block:'start'});
}
let trainingOwner;
function renderTraining(){
 const today=(new Date().getDay()+6)%7,week=schedule(),pref=planOptions(),id=week[today];
 const library=pref.hard?ADVANCED_WORKOUTS:WORKOUT_PRESETS;
 const done=ensureTodayLog().workout;
 if(trainingOwner!==appStore.activeUserId){
  trainingOwner=appStore.activeUserId;
  activeWorkoutIdx=id??0;advancedWorkout=pref.hard;
  document.querySelectorAll('.fold,#medals,#weekBox details,#manualSport,#previewSport').forEach(d=>d.open=false);
  renderWorkoutPresetDetails();
 }
 const label=id==null?'День отдыха':courseNames[id]+' · '+library[id].minutes+' мин';
 elP('homeView').insertAdjacentHTML('beforeend',`<div id="todayTraining" class="panelp">
 <div class="flexp"><h3>Тренировка сегодня</h3>${icoP('sport')}</div>
 <p>${done?'✓ Цель дня выполнена':label}</p>
 <div class="flexp"><button onclick="openWeek()">План недели</button>
 <button class="goCourse" onclick="${id==null||done?"goP('roadmap')":'chooseCourse('+id+','+pref.hard+')'}">${id==null||done?'Библиотека':'К занятию'} ›</button></div></div>`);
 elP('weekRows').innerHTML=week.map((course,i)=>{
  const d=dateP(i-today),checked=state.dailyLogs[formatLocalDate(d)]?.workout;
  const title=course==null?'Отдых':courseNames[course];
  return `<button ${course==null?'disabled':'onclick="chooseCourse('+course+','+pref.hard+')"'} class="dayRow ${i===today?'currentDay':''}"><b>${weekDays[i]} ${d.getDate()}</b><span>${title}</span><small>${checked?'✓':course==null?'':library[course].minutes+' мин ›'}</small></button>`;
 }).join('');
 elP('weekLevel').textContent=(pref.hard?'Сложный':'Лёгкий')+' · до '+pref.limit+' мин · '+week.filter(i=>i!=null).length+' дн.';
 const rows=Object.entries(state.dailyLogs).sort(([a],[b])=>b.localeCompare(a));
 const history=rows.flatMap(([date,l])=>[
  ...(l.sportLogs||[]).map((x,i)=>({manual:true,x,date,i})).reverse(),
  ...(l.guided||[]).map((x,i)=>({x,date,i})).reverse()
 ]);
 const list=elP('sessionList');
 list.textContent=history.length?'':'Здесь появятся твои тренировки.';
 let shown=0;
 function moreSessions(){
  list.querySelector('.moreSessions')?.remove();
  for(const {manual,x,date,i} of history.slice(shown,shown+15)){
  const row=document.createElement('div'),text=document.createElement('span');
  text.textContent=(date===getTodayStr()?'Сегодня':shortDate(date))+' · '+(manual?
   x.name+' · '+x.duration+' мин · ≈ '+x.kcal+' ккал':
   (courseNames[x.id]||'Занятие')+' · '+(x.hard?'сложный':'лёгкий')+' · '+fmtClock(x.active+x.rest)+(x.kcal!=null?' · ≈ '+x.kcal+' ккал':'')+(x.complete?' ✓':' (частично)'));
  row.append(text);
  const del=document.createElement('button');del.className='btn-soft';del.textContent='×';
  del.setAttribute('aria-label','Удалить '+(manual?x.name:courseNames[x.id]));del.onclick=()=>removeSession(date,manual,i);
  row.append(del);list.append(row);
  }
  shown+=15;
  if(shown<history.length){
   const more=document.createElement('button');more.className='btn-soft moreSessions';more.textContent='Показать ещё';more.onclick=moreSessions;list.append(more)
  }
 }
 moreSessions();
 renderAwards(rows,pref);
}
function renderAwards(rows,pref){
 const logs=rows.map(x=>x[1]);
 const sessions=logs.reduce((sum,l)=>sum+Math.max(l.workout?1:0,(l.sportLogs||[]).length+(l.guided||[]).filter(s=>s.complete).length),0);
 const steps=logs.map(l=>Math.max(0,Number(l.steps)||0));
 const km=steps.reduce((a,b)=>a+b,0)*pref.stride/100000;
 const start=state.profile.startDate||rows.at(-1)?.[0]||getTodayStr();
 const days=Math.max(0,Math.floor((Date.parse(getTodayStr())-Date.parse(start))/86400000));
 let best=0,records=0;
 for(const n of steps.slice().reverse())if(n>best){if(best)records++;best=n}
 const badges=[
  ['Первый старт',sessions>=1,sessions+' занятий','M9 20V4L19 7L9 11'],
  ['Десятка',sessions>=10,Math.min(10,sessions)+' из 10 тренировок','M5 6H19L17 13Q12 18 7 13ZM12 16V20M8 20H16'],
  ['100 км',km>=100,'≈ '+km.toFixed(1)+' км','M3 18L9 6L13 13L16 9L21 18ZM9 6L11 10'],
  ['Месяц с Прайм',days>=30,days+' дней со старта','M5 6H19V19H5ZM5 10H19M9 4V8M15 4V8M9 14L11 16L15 12'],
  ['Личный рекорд',records>0,'Лучший день · '+best+' шагов','M4 18L10 12L13 15L20 6M14 6H20V12']
 ];
 elP('awardCount').textContent=badges.filter(x=>x[1]).length+' / 5';
 elP('awardGrid').innerHTML=badges.map(([name,earned,caption,path])=>`<div class="medal ${earned?'earned':''}">
 <svg viewBox="0 0 42 46" aria-hidden="true"><path d="M7 25L4 45L13 41L18 45L21 28L25 45L31 41L38 45L34 25Z" fill="currentColor"/><circle cx="21" cy="18" r="16" stroke="currentColor" fill="var(--card)" stroke-width="2"/><circle cx="21" cy="18" r="13" fill="currentColor" opacity=".14"/><path transform="translate(9 6)" d="${path}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>
 <div><b>${name} ${earned?'✓':''}</b><br><small>${caption}</small></div></div>`).join('');
 elP('awardNote').textContent='Расстояние оценено по шагам · '+Number(pref.stride)+' см за шаг. Рекорд открывается, когда ты превысишь свой лучший результат за предыдущие дни.';
}
function mountTraining(){
 const sport=elP('tab-roadmap');
 sport.querySelector('.pageTitleP').after(elP('courseBox'),elP('manualSport'),elP('weekBox'));
 const profile=elP('tab-profile');
 profile.querySelector('.tools').after(elP('medals'));
 const dashboard=elP('tab-dashboard');
 function fold(label,nodes){
  const details=document.createElement('details');details.className='card fold';
  const summary=document.createElement('summary');summary.textContent=label;
  nodes[0].before(details);details.append(summary,...nodes);
 }
 const stats=dashboard.querySelector('.stats-grid');
 fold('Вес, прогноз и замеры',[stats,elP('funComparisonBanner'),elP('exactEtaFull').closest('.info-banner'),elP('measurementsGrid').closest('.card')]);
 fold('Цели дня и самочувствие',[elP('wellnessCard'),elP('stepsManualInput').closest('.card')]);
 fold('Копилка',[elP('savingsLogList').closest('.card')]);
}
