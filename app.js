const STORE='fitness-pal-prototype-v1';
const dayPlans=[
 {name:'Гърди и трицепс',items:[['Лежанка с щанга','4 серии × 8–10 повторения','60'],['Полулег с дъмбели','3 серии × 10–12 повторения','20'],['Кофички','3 серии × 8–12 повторения','0'],['Флайс на скрипец','3 серии × 12 повторения','12'],['Трицепс на скрипец','3 серии × 12 повторения','20'],['Планк','3 серии × 40 сек','0']]},
 {name:'Гръб и бицепс',items:[['Скрипец пред гърди','4 серии × 8–10 повторения','45'],['Гребане с щанга','4 серии × 8–10 повторения','40'],['Гребане на машина','3 серии × 10–12 повторения','35'],['Face pull','3 серии × 12–15 повторения','15'],['Сгъване с дъмбели','3 серии × 10–12 повторения','12'],['Хиперекстензии','3 серии × 12 повторения','0']]},
 {name:'Крака',items:[['Клек с щанга','4 серии × 8–10 повторения','50'],['Румънска тяга','4 серии × 8–10 повторения','45'],['Лег преса','3 серии × 10–12 повторения','100'],['Разгъване за квадрицепс','3 серии × 12 повторения','30'],['Сгъване за задно бедро','3 серии × 12 повторения','25'],['Повдигане за прасци','4 серии × 15 повторения','40']]},
 {name:'Рамене и корем',items:[['Раменна преса с дъмбели','4 серии × 8–10 повторения','16'],['Странично вдигане','4 серии × 12–15 повторения','8'],['Обратен флайс','3 серии × 12 повторения','7'],['Face pull','3 серии × 12–15 повторения','15'],['Повдигане на крака','3 серии × 12 повторения','0'],['Планк','3 серии × 40 сек','0']]},
 {name:'Активно възстановяване',items:[['Бързо ходене','1 серия × 25 мин','0'],['Разтягане за цяло тяло','3 серии × 30 сек','0'],['Bird dog','3 серии × 10 на страна','0']]},
 {name:'Цяло тяло',items:[['Goblet клек','3 серии × 10 повторения','16'],['Лицеви опори','3 серии × 8–12 повторения','0'],['Гребане с дъмбел','3 серии × 10 на страна','16'],['Румънска тяга с дъмбели','3 серии × 10 повторения','18'],['Раменна преса','3 серии × 10 повторения','12'],['Dead bug','3 серии × 10 на страна','0']]},
 {name:'Почивка',items:[['Разходка по желание','1 серия × 20 мин','0'],['Леко разтягане','1 серия × 10 мин','0']]}
];
const weekdays=['Нед','Пон','Вт','Ср','Чет','Пет','Съб'];
function initial(){return {weights:{},done:{},videos:{},meals:[],goal:2200,selectedDay:new Date().getDay()}}
function load(){try{return {...initial(),...JSON.parse(localStorage.getItem(STORE)||'{}')}}catch{return initial()}}
let state=load();let toastTimer;
function save(){localStorage.setItem(STORE,JSON.stringify(state));render()}
function todayKey(day=state.selectedDay){const d=new Date();d.setDate(d.getDate()-d.getDay()+day);return d.toISOString().slice(0,10)}
function keyFor(day,index){return `${todayKey(day)}-${index}`}
function showToast(msg){const el=document.querySelector('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2100)}
function safe(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function videoId(raw){try{let u=new URL(raw);if(u.hostname.includes('youtu.be'))return u.pathname.slice(1).split('/')[0];if(u.pathname.includes('/shorts/'))return u.pathname.split('/shorts/')[1].split('/')[0];if(u.pathname.includes('/embed/'))return u.pathname.split('/embed/')[1].split('/')[0];return u.searchParams.get('v')}catch{return null}}
function renderWeek(){const now=new Date();document.querySelector('#weekStrip').innerHTML=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-d.getDay()+i);const done=dayPlans[i].items.every((_,j)=>state.done[keyFor(i,j)]);return `<button class="day-cell ${state.selectedDay===i?'selected':''}" data-day="${i}"><span class="day-name">${weekdays[i]}</span><span class="day-number">${d.getDate()}${done?' ✓':''}</span></button>`}).join('');document.querySelectorAll('.day-cell').forEach(b=>b.onclick=()=>{state.selectedDay=Number(b.dataset.day);save()})}
function renderWorkout(){const plan=dayPlans[state.selectedDay];document.querySelector('#dayTitle').textContent=plan.name;document.querySelector('#dayMeta').innerHTML=`${plan.items.length} упражнения <span>·</span> около ${plan.items.length*8} мин`;let count=0;document.querySelector('#exerciseList').innerHTML=plan.items.map(([name,detail,base],i)=>{const key=keyFor(state.selectedDay,i);const weight=state.weights[key]??base;const done=!!state.done[key];if(done)count++;const vid=videoId(state.videos[key]||'');const url=state.videos[key]||'';return `<article class="exercise-card"><div class="exercise-main"><div class="exercise-index">${String(i+1).padStart(2,'0')}</div><div class="exercise-info"><strong>${safe(name)}</strong><small>${detail}</small></div><label class="exercise-load"><input aria-label="Работна тежест за ${safe(name)}" type="number" min="0" step="0.5" value="${safe(weight)}" data-weight="${i}"><span>кг</span></label><input class="exercise-check" type="checkbox" aria-label="Отбележи ${safe(name)} като готово" data-done="${i}" ${done?'checked':''}></div><div class="video-row">${vid?`<details class="video-details"><summary>▶ Виж видео упражнение</summary><div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(vid)}" title="Демонстрация: ${safe(name)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div></details>`:'<span class="video-link">▶ Добави видео с YouTube Shorts</span>'}<button class="video-input" data-video="${i}">${vid?'Смени линк':'＋ Добави линк'}</button></div></article>`}).join('');document.querySelector('#doneCount').textContent=`${count}/${plan.items.length}`;document.querySelector('#streakCount').textContent=`${Object.values(state.done).filter(Boolean).length?1:0} дни`;document.querySelectorAll('[data-weight]').forEach(x=>x.onchange=()=>{state.weights[keyFor(state.selectedDay,Number(x.dataset.weight))]=x.value;localStorage.setItem(STORE,JSON.stringify(state))});document.querySelectorAll('[data-done]').forEach(x=>x.onchange=()=>{state.done[keyFor(state.selectedDay,Number(x.dataset.done))]=x.checked;save()});document.querySelectorAll('[data-video]').forEach(x=>x.onclick=()=>{const key=keyFor(state.selectedDay,Number(x.dataset.video));const raw=prompt('Постави линк към YouTube видео или Shorts:','https://www.youtube.com/shorts/');if(raw===null)return;const id=videoId(raw.trim());if(!id){showToast('Не разпознах YouTube линка.');return}state.videos[key]=`https://www.youtube.com/watch?v=${id}`;save();showToast('Видеото е добавено.')})}
function renderMeals(){const meals=state.meals||[];const totals=meals.reduce((a,m)=>({k:a.k+Number(m.k||0),p:a.p+Number(m.p||0),c:a.c+Number(m.c||0),f:a.f+Number(m.f||0)}),{k:0,p:0,c:0,f:0});document.querySelector('#caloriesEaten').textContent=totals.k;document.querySelector('#calorieGoal').textContent=state.goal;document.querySelector('#calorieBar').style.width=`${Math.min(100,totals.k/state.goal*100)}%`;[['proteinTotal',totals.p,'proteinBar',120],['carbsTotal',totals.c,'carbsBar',250],['fatsTotal',totals.f,'fatsBar',70]].forEach(([id,n,bar,goal])=>{document.querySelector('#'+id).textContent=`${n} г`;document.querySelector('#'+bar).style.width=`${Math.min(100,n/goal*100)}%`});document.querySelector('#mealList').innerHTML=meals.length?meals.map((m,i)=>`<article class="meal-card"><div><strong>${safe(m.name)}</strong><small>Протеин ${m.p}г · Въглехидрати ${m.c}г · Мазнини ${m.f}г</small></div><div class="meal-right"><span class="meal-kcal">${m.k} kcal</span><button class="delete-meal" data-delete="${i}" aria-label="Изтрий храната">×</button></div></article>`).join(''):'<div class="meal-card"><div><strong>Още няма добавена храна</strong><small>Натисни „Добави храна“, за да започнеш дневника.</small></div></div>';document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{state.meals.splice(Number(b.dataset.delete),1);save()});document.querySelector('#progressCalories').textContent=totals.k}
function renderProgress(){const done=Object.values(state.done).filter(Boolean).length;document.querySelector('#weeklyExercises').textContent=done;document.querySelector('#weeklyWorkouts').textContent=new Set(Object.keys(state.done).filter(k=>state.done[k]).map(k=>k.split('-').slice(0,3).join('-'))).size}
function render(){renderWeek();renderWorkout();renderMeals();renderProgress()}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x.dataset.view===b.dataset.view));document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===b.dataset.view+'View'));window.scrollTo({top:0,behavior:'smooth'})});
document.querySelector('#todayLabel').textContent=new Intl.DateTimeFormat('bg-BG',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
document.querySelector('#addExercise').onclick=()=>showToast('Каталогът с упражнения идва скоро.');
document.querySelector('#addMeal').onclick=()=>{const name=prompt('Какво хапна?');if(!name?.trim())return;const k=prompt('Калории (kcal):','400');if(k===null)return;const p=prompt('Протеин (г):','25');if(p===null)return;const c=prompt('Въглехидрати (г):','40');if(c===null)return;const f=prompt('Мазнини (г):','12');if(f===null)return;state.meals.push({name:name.trim(),k:Number(k)||0,p:Number(p)||0,c:Number(c)||0,f:Number(f)||0});save();showToast('Храната е записана.')};
document.querySelector('#editGoal').onclick=()=>{const n=prompt('Дневна калорийна цел (kcal):',String(state.goal));if(n!==null&&Number(n)>0){state.goal=Math.round(Number(n));save()}};
render();

// Test content: two preview slots per exercise, reusing the video supplied for the prototype.
function renderWorkout(){
  const plan=dayPlans[state.selectedDay];
  document.querySelector('#dayTitle').textContent=plan.name;
  document.querySelector('#dayMeta').innerHTML=`${plan.items.length} упражнения <span>·</span> около ${plan.items.length*8} мин`;
  let count=0;
  document.querySelector('#exerciseList').innerHTML=plan.items.map(([name,detail,base],i)=>{
    const key=keyFor(state.selectedDay,i);
    const weight=state.weights[key]??base;
    const done=!!state.done[key];
    if(done)count++;
    const saved=state.videos[key];
    const savedVideos=Array.isArray(saved)?saved:(saved?[saved]:[]);
    const videos=['https://www.youtube.com/embed/aiFLrtjTwXg','https://www.youtube.com/embed/aiFLrtjTwXg',...savedVideos.filter(url=>videoId(url)!=='aiFLrtjTwXg')];
    const players=videos.map((url,n)=>{
      const id=videoId(url);
      return id?`<details class="video-details"><summary>▶ Тестово видео ${n+1}</summary><div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}" title="Тестово видео ${n+1}: ${safe(name)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div></details>`:'';
    }).join('');
    return `<article class="exercise-card"><div class="exercise-main"><div class="exercise-index">${String(i+1).padStart(2,'0')}</div><div class="exercise-info"><strong>${safe(name)}</strong><small>${detail}</small></div><label class="exercise-load"><input aria-label="Работна тежест за ${safe(name)}" type="number" min="0" step="0.5" value="${safe(weight)}" data-weight="${i}"><span>кг</span></label><input class="exercise-check" type="checkbox" aria-label="Отбележи ${safe(name)} като готово" data-done="${i}" ${done?'checked':''}></div><div class="video-row">${players}<button class="video-input" data-video="${i}">＋ Добави линк</button></div></article>`;
  }).join('');
  document.querySelector('#doneCount').textContent=`${count}/${plan.items.length}`;
  document.querySelector('#streakCount').textContent=`${Object.values(state.done).filter(Boolean).length?1:0} дни`;
  document.querySelectorAll('[data-weight]').forEach(x=>x.onchange=()=>{state.weights[keyFor(state.selectedDay,Number(x.dataset.weight))]=x.value;localStorage.setItem(STORE,JSON.stringify(state))});
  document.querySelectorAll('[data-done]').forEach(x=>x.onchange=()=>{state.done[keyFor(state.selectedDay,Number(x.dataset.done))]=x.checked;save()});
  document.querySelectorAll('[data-video]').forEach(x=>x.onclick=()=>{
    const key=keyFor(state.selectedDay,Number(x.dataset.video));
    const raw=prompt('Постави линк към YouTube видео или Shorts:','https://www.youtube.com/shorts/');
    if(raw===null)return;
    const id=videoId(raw.trim());
    if(!id){showToast('Не разпознах YouTube линка.');return}
    const saved=state.videos[key];
    const savedVideos=Array.isArray(saved)?saved:(saved?[saved]:[]);
    state.videos[key]=savedVideos.filter(url=>videoId(url)!=='aiFLrtjTwXg').concat(`https://www.youtube.com/watch?v=${id}`);
    save();
    showToast('Видеото е добавено.');
  });
}
