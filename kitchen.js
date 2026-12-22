const pantryWords=s=>String(s||'').toLowerCase().replaceAll('ё','е').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean);
const recipeText=m=>[m.name,...m.ingredients,m.steps].join(' ').toLowerCase().replaceAll('ё','е');
const allergyGroups={
 молоко:/молок|молоч|йогурт|творог|сыр|сметан|кефир|сливоч|сливки|латте|капучино|пломбир/,
 яйцо:/яйц|яиц|омлет|скрембл|майонез|белок яич/,
 глютен:/хлеб|мук|пшен|паста |макарон|лаваш|спагетти|тост|овся|булгур|лапш|соба|манк|соевый соус/,
 орехи:/орех|миндал|арахис|кешью|фундук|фисташ/,
 рыба:/рыб|тунец|тунц|треск|лосос|форел|горбуш|семг/,
 морепродукты:/кревет|кальмар|морепродукт|миди/,
 соя:/соя|соев|тофу/,кунжут:/кунжут|тахини/
};
function allowedDish(m,cfg=life().kitchen||{}){
 const text=recipeText(m);
 return !pantryWords(cfg.except).some(x=>text.includes(x))&&!(cfg.avoid||[]).some(k=>allergyGroups[k]?.test(text));
}
function dishPrice(m){
 const override=life().kitchen?.prices?.[m.id];
 return override||(/кревет|форел|лосос|авокад|тунц|тунец/.test(recipeText(m))?270:/кури|индей|говяд|рыб|треск/.test(recipeText(m))?180:m.kcal>300?125:80);
}
function stockScore(m){
 return pantryWords(life().kitchen?.stock).filter(s=>recipeText(m).includes(s)).length;
}
function kitchenPrefs(){
 const k=life().kitchen||{},recipes=Object.values(getFullRecipesDB()).flat();
 panelLife('Подбор меню',lifeForm(lifeField('Есть дома · через запятую','stock',k.stock,'text','placeholder="Творог, банан"')+
 lifeField('Исключить слова из рецептов','except',k.except,'text','placeholder="Лук, грибы"')+
 '<b>Аллергены</b><div class="allergyLife">'+Object.keys(allergyGroups).map(k1=>`<label><input type="checkbox" name="avoid" value="${k1}" ${k.avoid?.includes(k1)?'checked':''}> ${k1}</label>`).join('')+
 '</div><small>Проверяем названия, состав и описание по ключевым словам. Фильтр может пропустить аллерген. Всегда проверяй рецепт и этикетки.</small>'+
 lifeField('Бюджет на день, ₽ · пусто без лимита','budget',k.budget||'','number','min="1"')+
 '<details><summary>Цены за базовую порцию</summary><small>Это условные оценки. Замени их своими ценами. При масштабировании порции цена тоже меняется.</small>'+
 recipes.map((m,i)=>lifeField(escLife(m.name),'cost'+i,k.prices?.[m.id],'number','min="1" placeholder="'+dishPrice(m)+' ₽"')).join('')+'</details>','Сохранить и подобрать на день')+'<div id="matchesLife"></div>');
 const form=elP('panelBody').querySelector('form');
 const preview=()=>{
  const f=new FormData(form),cfg={except:f.get('except'),avoid:f.getAll('avoid')},words=pantryWords(f.get('stock'));
  const hits=recipes.filter(m=>allowedDish(m,cfg)&&words.some(w=>recipeText(m).includes(w)));
  elP('matchesLife').textContent=words.length?'Совпадения по продуктам · '+(hits.map(m=>m.name).join(' · ')||'не найдено'):'';
 };
 form.oninput=preview;preview();
 bindLife((v,form)=>{
  const prices={};recipes.forEach((m,i)=>{if(+v['cost'+i])prices[m.id]=+v['cost'+i]});
  life().kitchen={prices,budget:+v.budget,stock:v.stock,except:v.except,avoid:new FormData(form).getAll('avoid')};
  saveState();elP('actionsP').close();generateMenu(1);
 });
}
function menuPlan(days,onlyFavorites,shouldSave=true){
 const pref=elP('mealPrefInput').value.toLowerCase().trim(),db=getFullRecipesDB(),k=life().kitchen||{};
 const stage=getCurrentDynamicPlan(state.history.at(-1)?.weight||state.profile.startWeight,state.profile);
 const cats=['breakfast','lunch','dinner','treat20'],labels=['Завтрак','Обед','Ужин','Перекус'];
 const pools=cats.map((cat,i)=>filterRecipesByPref(db[cat].filter(x=>allowedDish(x)),pref,onlyFavorites).map(m=>{
  const scale=stage.kcal/1600;
  return {...scaleMealObj(m,scale),cat,type:labels[i],rub:Math.ceil(dishPrice(m)*scale),score:stockScore(m)};
 }));
 const cheapest=pools.map(a=>Math.min(...a.map(m=>m.rub)));
 const min=cheapest.reduce((a,b)=>a+b,0);
 const warning=!isFinite(min)?'Нет подходящих блюд для всех приёмов пищи. Проверь фильтры или добавь рецепт.':k.budget&&min>k.budget?'Минимальная оценка за день · '+moneyLife(min)+'. Измени бюджет или цены.':'';
 elP('kitchenStatus').textContent=warning;
 if(warning){state.currentMenu=[];if(shouldSave)saveState();elP('menuContainer').replaceChildren();elP('shoppingListContainer').replaceChildren();if(shouldSave)showAppAlert('Меню не составлено',warning);return}
 const used={},menu=[];
 for(let day=0;day<days;day++){
  let left=k.budget||Infinity;
  const items=pools.map((a,i)=>{
   const reserve=cheapest.slice(i+1).reduce((a,b)=>a+b,0);
   const rank=m=>m.score-(used[m.id]||0);
   const pick=shuffleArray(a.filter(m=>m.rub<=left-reserve)).sort((a,b)=>rank(b)-rank(a))[0];
   left-=pick.rub;used[pick.id]=(used[pick.id]||0)+1;return {...pick}
  });
  menu.push({day:days===1?'Меню на сегодня':'День '+(day+1),items,totalKcal:sumP(items,'kcal')});
 }
 state.currentMenu=menu;state.checkedShopping={};
 if(shouldSave)saveState();
 renderMenuAndShopping();
}
function aisleLife(item){
 const name=item.toLowerCase();
 return /помид|томат|яблок|груш|овощ|ягод|огур|морков|зелень|капуст|банан|лук|тыкв|перец|авокад|карто|шпинат/.test(name)?'Овощи и фрукты':
 /кури|рыб|кревет|индей|тун|говяд|форел|лосос|кальмар|фарш|треск/.test(name)?'Мясо и рыба':
 /яйц|творог|сыр|сливки|кефир|сметан|йогурт|молок/.test(name)?'Молочное и яйца':
 /рис|греч|овся|хлеб|мук|макарон|паста|круп|тост/.test(name)?'Бакалея и хлеб':'Другие продукты';
}
function portionLife(){
 const total=+elP('dishWeight').value,serving=+elP('dishPortion').value;
 const ratio=total>0&&serving>0?serving/total:1;
 const values=['Kcal','P','F','C'].map(k=>Number((+elP('cr'+k).value*ratio).toFixed(1)));
 elP('dishResult').textContent=total>0&&serving>0?'На порцию · '+values[0]+' ккал · Б '+values[1]+' / Ж '+values[2]+' / У '+values[3]:'Укажи оба веса для расчёта порции. Без них всё блюдо считается одной порцией.';
 return {total,serving,ratio,values}
}
async function scriptLife(src){
 if(document.querySelector('script[data-ready="'+src+'"]'))return;
 await new Promise((ok,fail)=>{
  const s=document.createElement('script');s.src=src;s.onload=()=>{s.dataset.ready=src;ok()};s.onerror=()=>fail(Error('Не удалось загрузить модуль. Проверь интернет.'));document.head.append(s)
 });
}
let foodModel;
const labelsLife='Гуакамоле|Бульон|Рагу|Десерт|Мороженое|Фруктовый лёд|Багет|Бублик|Крендель|Бургер|Хот-дог|Пюре|Капуста|Брокколи|Цветная капуста|Кабачок|Тыква|Тыква|Тыква|Огурец|Артишок|Перец|Кардон|Грибы|Яблоко|Клубника|Апельсин|Лимон|Инжир|Ананас|Банан|Джекфрут|Сахарное яблоко|Гранат||Карбонара|Шоколадный соус|Тесто|Мясной рулет|Пицца|Пирог|Буррито|Вино|Эспрессо'.split('|');
async function inferFood(img){
 await scriptLife('vision/tf.min.js');
 if(!foodModel)foodModel=await tf.loadLayersModel('vision/model.json');
 const scores=tf.tidy(()=>{
  const input=tf.browser.fromPixels(img).resizeBilinear([224,224]).toFloat().div(127.5).sub(1).expandDims(0);
  return foodModel.predict(input).dataSync()
 });
 return labelsLife.map((name,i)=>({name,score:scores[i+924]})).filter(x=>x.name&&x.score>.005).sort((a,b)=>b.score-a.score).slice(0,3);
}
async function scanNumber(img){
 if(window.BarcodeDetector){
  try{const [r]=await new BarcodeDetector().detect(img);if(r)return r.rawValue}catch{}
 }
 await scriptLife('vision/zxing.min.js');
 const zx=new ZXing.BrowserMultiFormatReader();
 try{return (await zx.decodeFromImageElement(img)).getText()}finally{zx.reset()}
}
function scanLife(){
 panelLife('Сканер продуктов',`<div class="scanChoices">
 <button class="btn-soft" type="button" onclick="elP('codePhoto').click()"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 4v16M7 4v13M10 4v16M14 4v13M17 4v16M21 4v16"/></svg>Снять штрихкод</button>
 <input hidden type="file" id="codePhoto" accept="image/*" capture="environment">
 <button class="btn-soft" type="button" onclick="elP('foodPhoto').click()"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 7h4l2-3h6l2 3h4v13H3Z"/><circle cx="12" cy="13" r="4"/></svg>Еда по фото</button>
 <input hidden type="file" id="foodPhoto" accept="image/*"></div>
 <small>Фото обрабатывается на устройстве. В Open Food Facts отправим только номер штрихкода.</small>
 ${lifeForm(lifeField('Номер штрихкода','code','','text','required inputmode="numeric" pattern="[0-9]{8,14}"'),'Найти по коду')}
 <div id="scanResult" aria-live="polite"></div><small>Распознавание еды экспериментальное. При первом запуске загрузится около 7 МБ. Проверь результат и укажи порцию.</small>`);
 const box=elP('scanResult'),form=elP('panelBody').querySelector('form');
 const lookup=async code=>{
  if(!/^\d{8,14}$/.test(code))throw Error('Проверь номер кода.');
  box.textContent='Ищу продукт…';
  const res=await fetch('https://world.openfoodfacts.org/api/v2/product/'+code+'.json?fields=product_name,product_name_ru,nutriments',{referrerPolicy:'no-referrer'});
  if(!res.ok)throw Error('Продукт не найден или сервис недоступен.');
  const product=(await res.json()).product,n=product?.nutriments||{};
  const [kcal,p,f,c]=['energy-kcal','proteins','fat','carbohydrates'].map(k=>parseFloat(n[k+'_100g']));
  const name=String(product?.product_name_ru||product?.product_name||'').replace(/[<>&"']/g,'').slice(0,90);
  if(!name||![kcal,p,f,c].every(x=>Number.isFinite(x)&&x>=0))throw Error('Недостаточно данных. Проверь этикетку и введи продукт вручную.');
  box.textContent=name+' · на 100 г · '+kcal+' ккал · Б '+p+' / Ж '+f+' / У '+c;
  const b=document.createElement('button');b.className='btn-soft';b.textContent='Выбрать порцию';
  b.onclick=()=>{elP('actionsP').close();selectedProductObj={id:'barcode_'+code,name,kcal,p,f,c};openProductPickerModal();updatePpmPreview()};
  box.append(b);
 };
 bindLife(v=>lookup(v.code));
 for(const id of ['codePhoto','foodPhoto'])elP(id).onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  box.textContent='Обрабатываю…';
  try{
   const img=await imageLife(await imageDataLife(file,1000));
   if(id==='codePhoto'){const code=await scanNumber(img);form.elements.code.value=code;await lookup(code);return}
   const suggestions=await inferFood(img);
   box.textContent=suggestions.length?'Похоже на…':'Не удалось уверенно определить продукт. Введи название.';
   for(const {name} of suggestions){
    const b=document.createElement('button');b.textContent=name;b.className='btn-soft';
    b.onclick=()=>{elP('actionsP').close();goP('meals');openProductPickerModal();elP('ppmSearchInput').value=name;renderPpmSearchResults()};
    box.append(b)
   }
  }catch{box.textContent=id==='codePhoto'?'Не удалось прочитать код или найти продукт. Введи номер вручную.':'Не удалось распознать фото. Попробуй другое изображение.'}
 };
}
