'use strict';
const START='2026-12-05', WEEK_ANCHOR='2026-11-30', RACE='2027-10-17', RACE_KM=21.0975, STORAGE='the-long-run-v1';
const WEEK_COUNT=46, LAST_WEEK=WEEK_COUNT-1;
const phases = [
  {name:'Learn to run',dates:'DEC 5 — FEB 14',start:0,end:10},
  {name:'Build consistency',dates:'FEB 15 — MAY 9',start:11,end:22},
  {name:'Establish your base',dates:'MAY 10 — JUL 25',start:23,end:33},
  {name:'Half-marathon build',dates:'JUL 26 — OCT 3',start:34,end:43},
  {name:'Taper & race',dates:'OCT 4 — OCT 17',start:44,end:45}
];
const addDays=(s,n)=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const fmt=(s,opts={month:'short',day:'numeric'})=>new Intl.DateTimeFormat('en-CA',{...opts,timeZone:'UTC'}).format(new Date(s+'T12:00:00Z'));
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const currentWeek=Math.max(0,Math.min(LAST_WEEK,Math.floor((new Date(today+'T12:00:00Z')-new Date(WEEK_ANCHOR+'T12:00:00Z'))/604800000)));
let selected=currentWeek,filter='all',activeLog=null,logs={},storageAvailable=true;
try{logs=JSON.parse(localStorage.getItem(STORAGE)||'{}');if(!logs||typeof logs!=='object'||Array.isArray(logs))logs={}}catch{logs={};storageAvailable=false}
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const runwalk=[{r:1,w:1.5,n:8},{r:1.5,w:2,n:6},{r:2,w:2,n:6},{r:2,w:2,n:6},{r:3,w:2,n:5},{r:5,w:2,n:4},{r:8,w:2,n:3},{r:10,w:2,n:2},{r:12,w:2,n:2},{r:15,w:2,n:2}];
const consistency=[[3,3,4],[3,3,5],[3,3,4],[3,4,5],[3,3,3,5],[3,4,3,6],[3,3,3,5],[4,4,3,7],[4,5,3,8],[4,4,3,6],[5,5,4,8],[5,6,4,10]];
const base = [
  [4,5,4,9], [4,5,4,10], [4,4,4,8], [5,5,4,10],
  [5,5,4,11], [4,5,4,10], [5,6,5,12], [5,6,5,13],
  [4,5,4,10], [5,6,5,13], [5,6,5,14]
];
const halfBuild = [
  [5,6,5,14], [5,7,5,15], [4,5,4,10], [5,7,5,16],
  [5,7,5,17], [4,6,4,12], [6,7,5,18], [6,7,6,14],
  [6,7,6,20], [4,6,4,14], [4,5,3,10], [3,2,2,RACE_KM]
];
const paceSessions = {
  36:{repeats:2,minutes:3},
  39:{repeats:2,minutes:4},
  41:{repeats:2,minutes:5}
};
const checkpoints = {
  22:{title:'10K fitness checkpoint',note:'May 9 · A comfortable 10 km event or measured route replaces Sunday’s run. Use planned walking breaks. Record effort and next-day recovery, and shorten the outing if needed.'},
  31:{title:'10K fueling rehearsal',note:'July 11 · This comfortable 10 km outing replaces Sunday’s run. Practise familiar fuel if the session lasts over 60–90 minutes, water access and planned walking breaks. Review recovery before building further.'}
};
const weeks=Array.from({length:WEEK_COUNT},(_,i)=>{
  const phase=phases.find(p=>i>=p.start&&i<=p.end);
  let runs=[],recovery=false;
  if(i<11){
    const x=runwalk[Math.max(0,i-1)],minutes=10+(x.r+x.w)*x.n;
    runs=(i===0?[0]:[1,3,6]).map(day=>({day,title:'Easy run / walk',minutes,detail:`${x.n} × (${x.r} min jog + ${x.w} min walk). Includes 5 min walking before and after; repeat this week if needed.`,intervals:x}));
  }else{
    const a=i<23?consistency[i-11]:i<34?base[i-23]:halfBuild[i-34];
    const days=i===45?[1,2,4,6]:a.length===3?[1,3,6]:[1,2,3,6];
    runs=a.map((km,j)=>{
      const long=j===a.length-1,race=i===45&&long;
      let title=race?'Race day · 21.1 km':i===45?(days[j]===4?'Optional easy shakeout':'Short easy run'):long?'Long easy run':j===1&&a.length>=4?'Midweek easy run':'Easy run';
      let detail=race?'Half marathon · Toronto · Confirm the event start time. Use your rehearsed pacing, walk-break and fueling strategy.':'Conversational effort · walking breaks welcome';
      if(i===45&&!race)detail='Very easy effort · keep it relaxed. Shorten or skip if tired or sore; no pace or strength work.';
      if(i===11)detail='Comfortable effort. Optional first continuous trial: 20 min, then walk/jog the remaining distance. Keep 15 min run / 2 min walk instead if preferred.';
      if(i===12)detail='If the previous week felt comfortable, try 25 min continuous, then walk/jog the remaining distance. Otherwise repeat the previous run/walk pattern.';
      if(i===13)detail='Optional 30 min continuous only after a comfortable 25 min session. Use shorter running bouts whenever needed; do not force the distance.';
      if(long&&!race)detail+=' · Option: use planned 3 min run / 1 min walk from the start, or shorter running bouts. Choose a ratio that keeps the effort comfortable.';
      if(checkpoints[i]&&long){title=checkpoints[i].title;detail=checkpoints[i].note;}
      const pace=paceSessions[i];
      if(pace&&j===1){
        title='Optional half-marathon effort practice';
        detail=`Within this ${km} km run, start with at least 10 min easy, then ${pace.repeats} × ${pace.minutes} min at a controlled, steady effort with 3 min easy between. Finish easy. Use an effort you can sustain without straining. Choose the whole run easy if tired or breathing is uncomfortable.`;
      }
      if(i===42&&long){
        title='Peak long run · up to 20 km';
        detail='20 km is an optional ceiling. Build through comfortable 16–18 km outings first. At 9:00/km, 20 km takes about 3 hours. Review the distance and duration with a qualified running coach before this week, and choose a shorter outing if recovery or time on your feet calls for it. Use rehearsed run/walk, fuel and water access.';
      }
      return{race,day:days[j],km,title,detail,optionalPace:!!pace&&j===1};
    });
    const prior=i===11?null:i<23?consistency[i-12]:i===23?consistency.at(-1):i<34?base[i-24]:i===34?base.at(-1):halfBuild[i-35];
    recovery=!!prior&&a.reduce((x,y)=>x+y,0)<prior.reduce((x,y)=>x+y,0);
  }
  const total=i<11?null:Math.round(runs.reduce((sum,r)=>sum+r.km,0)*10000)/10000;
  const trainingKm=i===45?Math.round(runs.slice(0,-1).reduce((sum,r)=>sum+r.km,0)*10000)/10000:total;
  return{trainingKm,raceKm:i===45?RACE_KM:0,index:i,start:i===0?START:addDays(WEEK_ANCHOR,i*7),dayCount:i===0?2:7,phase,runs,recovery,checkpoint:checkpoints[i]||null,pace:paceSessions[i]||null,total,minutes:i<11?runs.reduce((sum,r)=>sum+r.minutes,0):null};
});
function weekNote(w){
  let title='',body='';
  if(w.index===0){
    title='Your first weekend · December 5';
    body='Saturday is a gentle 30-minute run/walk session, including both 5-minute walks. Sunday is recovery. Start the regular Tuesday, Thursday and Sunday rhythm next week, using comfortable intervals.';
  }else if(w.checkpoint){title=w.checkpoint.title;body=w.checkpoint.note;}
  else if(w.pace){
    title='Optional steady-effort practice';
    body='The short steady sections fit inside Wednesday’s distance in an easier week. Keep the whole run easy when recovery or breathing calls for it.';
  }else if(w.index===42){
    title='Review your optional peak long run';
    body='September 26 offers up to 20 km within a 39 km week over four runs, three weeks before race day. Review readiness and duration with a qualified running coach after comfortable 16–18 km outings. Shorten the run when needed.';
  }else if(w.index===43){
    title='Recover from the peak week';
    body='This week reduces training to 28 km, including a relaxed 14 km Sunday outing. Shorten it if still recovering. The final two-week taper starts October 4.';
  }else if(w.index===34){
    title='Begin the half-marathon build when ready';
    body='Start this block after several comfortable weeks around 25–30 km over four runs. If you have missed training, resume from a manageable week and review the race timeline with your coach.';
  }else if(w.index===45){
    title='Race week · arrive fresh';
    body='7 km of easy training before Sunday’s 21.1 km half marathon. Tuesday 3 km, Wednesday 2 km, Friday an optional 2 km shakeout. Rest on the other days. Skip pace practice and strength. Race day is October 17. Confirm the event start time.';
  }else if(w.index===44){
    title='Taper · reduce the workload';
    body='The next two weeks reduce training before race day. Keep every run relaxed, reduce strength work and give yourself time to recover.';
  }else if(w.index===15){
    title='Your first four-run week';
    body='Wednesday adds a short easy run once three days feel manageable with normal recovery. Keep all four runs easy. Repeat a previous week or keep three runs when needed.';
  }else if(w.index===10){
    title='A smoother bridge to continuous running';
    body='This week offers two 15-minute running bouts. The next three weeks offer optional 20-, 25-, then 30-minute continuous trials. Continue run/walk whenever it feels better.';
  }else if(w.index>=11&&w.index<=13){
    title='Progress at your own pace';
    body='The continuous-running trial is optional. Walking breaks count as part of the session. Repeat the previous week if effort or recovery is uncomfortable.';
  }else if(w.index<10){
    title='Choose the intervals that feel comfortable';
    body='The calendar offers a progression. Use your most recent comfortable run/walk intervals, especially after a break. Increase the jogging time only when breathing and next-day recovery feel manageable.';
  }else if(w.index>=23&&w.index<34&&w.recovery){
    title='An easier week to recover';
    body='Choose comfortable running or enjoyable movement. Take extra rest when needed and review longer breaks with your coach. Later distances depend on current fitness, energy and recovery.';
  }
  return title?`<div class="notice week-note"><b>${safe(title)}</b><br>${safe(body)}</div>`:'';
}
const chartKmMax=Math.ceil(Math.max(...weeks.map(w=>w.trainingKm||0))/10)*10;
const round=n=>Math.round(n*10)/10;
function toast(message){const t=document.getElementById('toast');t.textContent=message;t.style.display='block';clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.style.display='none',3200)}
function persist(){try{localStorage.setItem(STORAGE,JSON.stringify(logs));storageAvailable=true;return true}catch{storageAvailable=false;toast('Browser storage is unavailable. Your entries will only last for this session.');return false}}
function dateFor(w,r){return addDays(w.start,r.day)}
function countWeek(w){return w.runs.filter(r=>logs[dateFor(w,r)]).length}
function page(){return ['today','overview','plan','fueling'].includes(location.hash.slice(1))?location.hash.slice(1):'overview'}
function header(eyebrow,title,subtitle,extra=''){return `<div class="page-title"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p class="subtitle">${subtitle}</p></div>${extra}</div>`}
function weekDays(w){return Array.from({length:w.dayCount},(_,day)=>day)}
function weekControls(w){return `<div class="week-controls"><div><b>Week ${w.index+1} <span class="muted">/ ${WEEK_COUNT}</span></b><div class="muted">${fmt(w.start)} – ${fmt(addDays(w.start,w.dayCount-1),{month:'short',day:'numeric',year:'numeric'})}</div></div><div class="controls"><button class="text-button beginning-button" data-action="beginning" ${selected===0?'disabled':''}>Go to beginning</button><button class="text-button" data-action="today">This week</button><button class="icon-button" data-action="prev" aria-label="Previous week" ${selected===0?'disabled':''}>‹</button><button class="icon-button" data-action="next" aria-label="Next week" ${selected===LAST_WEEK?'disabled':''}>›</button></div></div>`}
function recoveryOptions(w){
  if(w.index===45)return '<span class="recovery-caption">Rest. Keep everyday walking comfortable; no extra step target or strength workout.</span>';
  return '<div class="recovery-options"><span class="recovery-choice">Optional 15–30 min relaxed walk</span></div><span class="recovery-caption">Everyday walking counts. Rest if tired or sore. Strength work belongs after an easy run, not before the long run.</span>';
}
function strengthFor(w,r){
  if(w.index<2||w.index===45||r.race||r.optionalPace||r.day===6)return false;
  if(w.index>=44)return r.day===1;
  return r.day===1||(w.index>=4&&r.day===3);
}
function sessionExtras(w,r){
  let html='';
  if(strengthFor(w,r))html+=`<details class="session-help"><summary>Optional strength · ${w.index>=44?'light taper session':'10–15 min'}</summary><p>${w.index>=44?'Reduce your usual strength work; keep it familiar and light, or skip it.':'Only after your first few runs feel comfortable. Start with one set of each; build toward two sets once recovery is good.'}</p><div class="strength-menu"><span>Chair squat <b>8–10</b></span><span>Calf raise <b>10–12</b></span><span>Glute bridge <b>8–12</b></span><span>Wall push-up <b>8–10</b></span><span>Bird dog <b>5 / side</b></span></div><p>Finish with a few repetitions in reserve. Skip if sore or unusually tired; this is optional and does not count as another run.</p></details>`;
  if(!r.race)html+=`<details class="session-help"><summary>Warm-up & cool-down</summary><p>${w.index<11?'The listed session time already includes a 5-minute walk before and after the intervals.':'Add a 5-minute warm-up walk and a 5-minute cool-down walk. The kilometre target covers the main run/walk section; walking breaks count toward it.'} Gentle ankle movements or small supported leg swings are optional before running. After cooling down, optional comfortable calf, thigh or hip-flexor stretches: 20–30 seconds per side, without bouncing or pain.</p></details>`;
  const rehearsals={25:'Try a familiar pre-run snack',29:'Practise measured carbs if over 60–90 min',30:'Test water access and your flask',35:'Rehearse regular fuel and walk breaks',40:'Practise race breakfast, kit and fueling'};
  if(r.day===6&&rehearsals[w.index])html+=`<button class="rehearsal-link" data-action="fuel-long">Fuel rehearsal: ${rehearsals[w.index]} ↗</button>`;
  return html;
}
function weekVolume(w){return w.raceKm?`${round(w.trainingKm)} km training + half marathon`:w.total===null?`${round(w.minutes)} min total`:`${round(w.total)} km planned`;}
function weekBadge(w){return w.raceKm?'Race week':w.checkpoint?'Fitness checkpoint':w.pace?'Optional pace practice':w.index>=44?'Taper':w.recovery?'Easier week':w.total===null?'Run / walk':`${round(w.total)} km planned`;}

function dayList(w){return `<div class="day-list">${weekDays(w).map(d=>{const date=addDays(w.start,d),r=w.runs.find(r=>r.day===d),entry=logs[date];return `<article class="day ${!r?'rest':r.day===6?'long':''}"><div class="day-date"><span>${fmt(date,{weekday:'short'})}</span><b>${Number(date.slice(-2))}</b></div><div class="activity-icon" aria-hidden="true">${!r?'≈':r.day===6?'↗':'⌁'}</div><div class="day-body"><div class="day-title">${r?safe(r.title):d===4?'Rest & recharge':'Recovery day'}</div><div class="day-detail">${r?`${r.km?`${round(r.km)} km · `:`${round(r.minutes)} min total · `}${safe(r.detail)}`:d===0||d===5?recoveryOptions(w):w.index===45?'Rest. Comfortable everyday movement only; no strength workout.':'Rest, gentle movement, and time to recover'}</div>${r?sessionExtras(w,r):''}</div>${r?`<button class="log-button ${entry?'done':''}" data-log="${date}">${entry?'✓ Completed':'Log run + '}</button>`:''}</article>`}).join('')}</div>`}
function phaseCard(w){return `<div class="side-card"><h3>The bigger picture</h3>${phases.map((p,i)=>`<button type="button" class="phase-row phase-link ${p===w.phase?'current':''}" data-week="${p.start}" aria-label="Go to ${p.name}, Week ${p.start+1}"><span class="phase-dot" aria-hidden="true">${p===w.phase?'↗':i+1}</span><span class="phase-copy"><span class="phase-name">${p.name}</span><span class="phase-dates">${p.dates}</span></span><span class="phase-jump" aria-hidden="true">↗</span></button>`).join('')}</div>`}

function currentDay(){return Math.max(0,Math.min(weeks[currentWeek].dayCount-1,Math.round((new Date(today+'T12:00:00Z')-new Date(weeks[currentWeek].start+'T12:00:00Z'))/86400000)))}
let selectedDay=currentDay();
function todayPage(){
  const w=weeks[selected],d=Math.min(selectedDay,w.dayCount-1),date=addDays(w.start,d),r=w.runs.find(r=>r.day===d),entry=logs[date],completed=countWeek(w);
  const recovery=d===0||d===5?recoveryOptions(w):w.index===45?'Rest. Comfortable everyday movement only; no strength workout.':'Rest, gentle movement, and time to recover';
  return `<div class="today-page">${header('WEEK '+(selected+1)+' / '+WEEK_COUNT+' · '+w.phase.name,'Your next small step.','Choose a day to see your session and guidance.')}<div id="overview-week">${weekControls(w)}</div>${weekNote(w)}<div class="today-layout"><section><div class="today-days" aria-label="Choose a training day">${weekDays(w).map(day=>{const dayDate=addDays(w.start,day),run=w.runs.find(r=>r.day===day);return `<button class="today-day" data-day="${day}" aria-pressed="${day===d}" ${dayDate===today?'aria-current="date"':''}><span>${fmt(dayDate,{weekday:'short'})}</span><strong>${Number(dayDate.slice(-2))}</strong><span>${run?(run.km?round(run.km)+' km':round(run.minutes)+' min'):'Rest'}${logs[dayDate]?' ✓':''}</span></button>`}).join('')}</div><article class="today-session" aria-live="polite"><span class="eyebrow">${date===today?'TODAY · ':''}${fmt(date,{weekday:'long',month:'short',day:'numeric'})}</span><h2>${r?safe(r.title):d===4?'Rest & recharge':'Recovery day'}</h2><div class="today-duration">${r?(r.km?round(r.km):round(r.minutes)):'Rest'}${r?`<small>${r.km?'km':'minutes'}</small>`:''}</div><div class="today-guidance">${r?safe(r.detail):recovery}</div>${r?sessionExtras(w,r):''}${r?`<button class="button today-log" data-log="${date}">${entry?'✓ Completed · Edit log':'Log run +'}</button>`:''}</article></section><aside><div class="side-card"><span class="eyebrow">This week</span><div class="today-completed">${completed}<small> / ${w.runs.length} sessions</small></div><div class="progress-track"><span style="width:${completed/w.runs.length*100}%"></span></div><p class="small muted">${weekVolume(w)} · ${weekBadge(w)}</p></div>${phaseCard(w)}</aside></div></div>`;
}
function overview(){const w=weeks[selected],completed=countWeek(w),entries=Object.values(logs),distance=entries.reduce((s,l)=>s+(Number(l.distance)||0),0),days=Math.max(0,Math.round((new Date(RACE+'T12:00:00Z')-new Date(today+'T12:00:00Z'))/86400000));return `<section class="hero"><div class="hero-copy"><span class="eyebrow">OCTOBER 17, 2027 · TORONTO · HALF MARATHON</span><h2>A year of showing up. <span class="hero-finish">A finish line to remember.</span></h2><p>One easy run at a time.</p></div><div class="hero-art" aria-hidden="true"><svg viewBox="0 0 450 300" fill="none"><circle cx="315" cy="149" r="115" stroke="#d0d9c1"/><circle cx="315" cy="149" r="85" stroke="#d0d9c1"/><path d="M-20 290C65 230 86 292 146 233S210 190 218 146S300 135 316 100S365 68 443 10" stroke="#f4f5ed" stroke-width="27"/><path d="M-20 290C65 230 86 292 146 233S210 190 218 146S300 135 316 100S365 68 443 10" stroke="#bdcba8" stroke-width="1.5" stroke-dasharray="5 6"/><circle cx="218" cy="146" r="12" fill="#dc582d"/><circle cx="218" cy="146" r="4" fill="#fff8ec"/><path d="M316 100V43" stroke="#40583b" stroke-width="2"/><path d="M317 43H350V65H317Z" fill="#40583b"/><path d="M318 44h10v10h-10zm10 10h10v10h-10zm10-10h10v10h-10z" fill="#e4e9db"/><text x="303" y="129" fill="#708061" font-size="9" font-family="sans-serif" letter-spacing="2">21.1 KM</text><text x="280" y="245" fill="#c1cdb1" font-size="65" font-weight="700" font-family="sans-serif">2027</text></svg></div></section><section class="stats" aria-label="Training summary"><div class="stat"><div class="stat-label">THE COUNTDOWN <span>◷</span></div><div class="stat-value">${days}<small>days to go</small></div><div class="stat-note">Your Toronto finish line awaits</div></div><div class="stat"><div class="stat-label">THIS PLAN WEEK <span>↗</span></div><div class="stat-value">${w.total===null?round(w.minutes):round(w.trainingKm)}<small>${w.raceKm?'km before race':w.total===null?'minutes':'km planned'}</small></div><div class="stat-note">${w.raceKm?'3 easy runs + half marathon':w.runs.length+' run'+(w.runs.length===1?'':'s')} · ${w.raceKm?'Race week':w.checkpoint?'Fitness checkpoint':w.pace?'Optional pace practice':w.index>=44?'Taper':w.recovery?'Easier week':'Comfortable effort'}</div></div><div class="stat"><div class="stat-label">WEEKLY CHECK-IN <span>✓</span></div><div class="stat-value">${completed}<small>/ ${w.runs.length} runs</small></div><div class="stat-note">Every session is a step forward</div></div><div class="stat"><div class="stat-label">YOUR DISTANCE SO FAR <span>⌁</span></div><div class="stat-value">${round(distance)}<small>km logged</small></div><div class="stat-note">${entries.length} completed training sessions</div></div></section><div class="two-col"><section><div class="section-heading" id="overview-week"><h2>Your week, one step at a time</h2><span class="pill">${w.phase.name}</span></div>${weekControls(w)}${weekNote(w)}${dayList(w)}</section><aside class="right-column"><div>${phaseCard(w)}</div><div><div class="side-card"><h3>This week’s little wins</h3><div class="progress-track"><span style="width:${completed/w.runs.length*100}%"></span></div><div class="progress-caption"><span>${completed} of ${w.runs.length} sessions complete</span><span>${Math.round(completed/w.runs.length*100)}%</span></div></div></div></aside></div>`}
function plan(){const w=weeks[selected];return header('THE ROAD AHEAD','Your training plan.',`${WEEK_COUNT} weeks, including your opening weekend. Five chapters. One extraordinary Sunday.`)+`<section class="plan-compass" aria-labelledby="compass-title"><div class="compass-heading"><h2 id="compass-title">Your route, at a glance</h2><span class="pill">Peak 39 km · 4 runs</span></div><div class="plan-principles"><span><i aria-hidden="true">◷</i> Start with minutes</span><span><i aria-hidden="true">⌁</i> Build to kilometres</span><span><i aria-hidden="true">↔</i> Run/walk welcome</span><span><i aria-hidden="true">↗</i> 3 → 4 runs as you progress</span></div><div class="milestone-grid"><button class="milestone" data-week="22" aria-label="View May 9 10K fitness checkpoint"><span class="milestone-date">MAY 9</span><strong>10<span>km</span></strong><span class="milestone-label">Fitness check</span><span class="milestone-caption">Replaces Sunday’s run <span aria-hidden="true">↗</span></span></button><button class="milestone" data-week="31" aria-label="View July 11 10K fueling rehearsal"><span class="milestone-date">JUL 11</span><strong>10<span>km</span></strong><span class="milestone-label">Fueling rehearsal</span><span class="milestone-caption">Practise fuel & walk breaks <span aria-hidden="true">↗</span></span></button><button class="milestone milestone-peak" data-week="42" aria-label="View September 26 optional peak long run, up to 20 kilometres"><span class="milestone-date">SEP 26 · IF READY</span><strong>≤20<span>km</span></strong><span class="milestone-label">Peak long run</span><span class="milestone-caption">Review time & recovery <span aria-hidden="true">↗</span></span></button></div><details class="plan-adjustments"><summary><span>↻ &nbsp; Repeat or reduce a week when needed</span><span class="details-hint">How to adapt <span aria-hidden="true">＋</span></span></summary><ul><li><b>How sessions are measured.</b> Opening weekend and next 10 weeks: total minutes include both 5-minute walks. From Week 12: planned kilometres include run/walk breaks in the main session; add a 5-minute walk before and after. Log total actual distance and time, including warm-up and cool-down.</li><li><b>Strength & mobility.</b> Optional strength starts after Tuesday’s easy run once the first few runs feel comfortable; Thursday is added later. Reduce it in the taper and skip it in race week. Warm-up and cool-down instructions are inside each training run.</li><li><b>Four-run route.</b> Build a comfortable 25–30 km base before the half-marathon block. Three runs remain an option when four feel too demanding. Review progression and planned breaks with a qualified running coach.</li><li><b>Distance is flexible.</b> Later kilometre targets are provisional. Repeat or reduce a week if effort or recovery is not comfortable.</li><li><b>Checkpoints replace runs.</b> Both 10K checkpoints replace Sunday’s scheduled run.</li><li><b>Pace practice is optional.</b> Later faster sections stay within the existing distance. Keep the whole run easy if recovery is poor.</li><li><b>20 km is an optional ceiling.</b> Shorten the peak run based on time on your feet and recent recovery. Choose a race effort after more training, without a fixed finish-time target.</li></ul></details></section><section class="chart-card"><div class="section-heading"><h2>The shape of your journey</h2><div class="chart-legend"><span><i class="orange"></i>Minutes · opening phase</span><span><i></i>Weekly km · from week 12</span></div></div><div class="chart" aria-label="Select a week to explore">${weeks.map(v=>`<button class="bar ${v.total===null?'walk':''} ${v.index===selected?'selected':''}" style="height:${v.total===null?v.minutes/110*40:v.trainingKm/chartKmMax*100}%" title="Week ${v.index+1}: ${v.raceKm?'7 km training + 21.1 km half marathon':v.total===null?round(v.minutes)+' minutes':round(v.total)+' km'}" aria-label="Week ${v.index+1}, ${v.phase.name}" data-week="${v.index}"></button>`).join('')}</div><div class="chart-caption"><span>DEC ’26</span><span>JAN ’27</span><span>APR ’27</span><span>JUL ’27</span><span>OCT ’27</span></div><p class="small muted">Opening weekend and next 10 weeks: minutes. Later weeks: kilometres, scaled to ${chartKmMax} km. Build toward four runs when ready. Race week shows 7 km of training, with the half marathon recorded separately. Race day is October 17, 2027.</p></section><div class="section-heading" id="week-detail"><h2>Week ${selected+1} · ${w.phase.name}</h2><span class="pill ${w.recovery?'orange':''}">${w.raceKm?weekVolume(w):weekBadge(w)}</span></div>${weekControls(w)}${weekNote(w)}${dayList(w)}<div class="section-heading" style="margin-top:32px"><h2>Explore every chapter</h2></div><div class="filter-row"><button class="filter ${filter==='all'?'active':''}" data-filter="all">All weeks</button>${phases.map((p,i)=>`<button class="filter ${filter===String(i)?'active':''}" data-filter="${i}">${p.name}</button>`).join('')}</div><div class="week-grid">${weeks.filter(v=>filter==='all'||v.phase===phases[Number(filter)]).map(v=>`<button class="week-card ${v.index===selected?'selected':''}" data-week="${v.index}"><span class="eyebrow">WEEK ${v.index+1} · ${fmt(v.start)}</span><h3>${v.phase.name}</h3><span class="pill ${v.recovery?'orange':''}">${v.checkpoint?'Fitness checkpoint':v.pace?'Optional pace practice':v.index===45?'Race week':v.index>=44?'Taper':v.recovery?'Easier week':v.index<11?'Run / walk':'Easy effort'}</span><div class="meta"><span>${v.raceKm?'7 km training + half marathon':v.total===null?round(v.minutes)+' min total':round(v.total)+' km · '+v.runs.length+' runs'}</span><span>${v.total===null?v.runs.length+' session'+(v.runs.length===1?'':'s'):round(v.runs.at(-1).km)+' km '+(v.index===45?'race':'long run')}</span></div></button>`).join('')}</div>`}
function render(){document.querySelectorAll('[data-page]').forEach(a=>{a.classList.toggle('active',a.dataset.page===page());if(a.dataset.page===page())a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});document.getElementById('main').innerHTML=({today:todayPage,overview,plan,fueling}[page()])()}
function openLog(date){const w=weeks.find(w=>w.runs.some(r=>dateFor(w,r)===date)),r=w?.runs.find(r=>dateFor(w,r)===date);if(!r)return;activeLog={date,r,w};const l=logs[date];document.getElementById('dialog-title').textContent=r.title;document.getElementById('dialog-description').textContent=`${fmt(date,{weekday:'long',month:'long',day:'numeric',year:'numeric'})} · ${r.km?round(r.km)+' km planned':r.minutes+' minutes including warm-up and cool-down'}. ${r.detail}`;document.getElementById('distance').value=l?.distance??'';document.getElementById('duration').value=l?.duration??'';document.getElementById('effort').value=l?.effort??'Comfortable';document.getElementById('notes').value=l?.notes??'';document.getElementById('remove-log').hidden=!l;document.getElementById('run-dialog').showModal()}
document.addEventListener('click',e=>{const el=e.target.closest('[data-action],[data-week],[data-filter],[data-log],[data-day]');if(!el)return;if(el.dataset.day!==undefined){selectedDay=Number(el.dataset.day);render();document.querySelector(`[data-day="${selectedDay}"]`)?.focus();return}if(el.dataset.log){openLog(el.dataset.log);return}if(el.dataset.week!==undefined){selected=Number(el.dataset.week);const milestone=el.classList.contains('milestone'),phaseLink=el.classList.contains('phase-link');render();if(phaseLink)document.getElementById('overview-week').scrollIntoView({behavior:'smooth',block:'start'});else if(milestone)document.getElementById('week-detail').scrollIntoView({behavior:'smooth',block:'start'});else window.scrollTo({top:0,behavior:'smooth'});return}if(el.dataset.filter!==undefined){filter=el.dataset.filter;render();return}switch(el.dataset.action){case'prev':selected=Math.max(0,selected-1);render();break;case'next':selected=Math.min(LAST_WEEK,selected+1);render();break;case'beginning':selected=0;selectedDay=0;render();break;case'today':selected=currentWeek;selectedDay=currentDay();render();break;case'view-plan':location.hash='plan';break;case'overview':location.hash='overview';break;case'fuel-long':fuelState.mode='long';fuelState.minutes=120;fuelState.target=30;location.hash='fueling';break;}});
document.getElementById('close-dialog').onclick=()=>document.getElementById('run-dialog').close();
document.getElementById('log-form').onsubmit=e=>{e.preventDefault();if(!activeLog)return;const {date,r}=activeLog;logs[date]={title:r.title,distance:document.getElementById('distance').value,duration:document.getElementById('duration').value,effort:document.getElementById('effort').value,notes:document.getElementById('notes').value.trim()};const saved=persist();document.getElementById('run-dialog').close();render();if(saved)toast('Run saved. Another little win. ✓')};
document.getElementById('remove-log').onclick=()=>{if(!activeLog)return;delete logs[activeLog.date];const saved=persist();document.getElementById('run-dialog').close();render();if(saved)toast('Entry removed.')};
window.addEventListener('hashchange',()=>{if(page()==='today'){selected=currentWeek;selectedDay=currentDay()}render();window.scrollTo({top:0,behavior:'smooth'})});render();
