import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Activity, Award, BookOpen, CalendarDays, Check, ChevronLeft, ChevronRight,
  Clock3, Download, Flag, Heart, Home, IndianRupee, Lightbulb, ListChecks,
  Moon, Plus, Settings, Sun, Target, Trash2, TrendingUp, Upload, X
} from 'lucide-react'
import './styles.css'

const START_ISO = '2026-10-25'
const END_ISO = '2029-10-25'
const TZ = 'Asia/Kolkata'
const DAY = 86400000
const QUOTES = [
  ['Discipline','Small steps, repeated daily, create extraordinary results.'],
  ['Consistency','You do not need to be perfect today. You only need to keep moving.'],
  ['Career growth','Build skills quietly. Let your progress speak loudly.'],
  ['Courage','Start before you feel ready. Confidence grows through action.'],
  ['Learning','Every problem you solve is another tool in your future.'],
  ['Focus','Protect your time. Your attention is one of your greatest assets.'],
  ['Reflection','Look back with gratitude, and forward with purpose.'],
  ['Resilience','A difficult day is not a failed journey. Begin again tomorrow.'],
  ['Ambition','Dream big, plan clearly, and work on the next small step.'],
  ['Self-belief','You are allowed to be a beginner and still have big goals.'],
  ['Growth','Your future is shaped by the habits you practise today.'],
  ['Patience','Meaningful progress takes time. Keep showing up.']
]
const NAV = [
  ['Overview',Home],['Calendar',CalendarDays],['Diary',BookOpen],['Goals',Target],
  ['Achievements',Award],['Expenses',IndianRupee],['Settings',Settings]
]
const isoDate = d => { const parts = new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d); const p=Object.fromEntries(parts.map(x=>[x.type,x.value])); return `${p.year}-${p.month}-${p.day}` }
const istParts = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(date)
  return Object.fromEntries(parts.map(p=>[p.type,p.value]))
}
const istDateString = (date = new Date()) => { const p=istParts(date); return `${p.year}-${p.month}-${p.day}` }
const istMidnight = dateStr => new Date(`${dateStr}T00:00:00+05:30`)
const fmtDate = (s, opts={day:'numeric',month:'short',year:'numeric'}) => new Intl.DateTimeFormat('en-IN',{...opts,timeZone:TZ}).format(new Date(`${s}T12:00:00+05:30`))
const daysBetween = (a,b) => Math.floor((istMidnight(b)-istMidnight(a))/DAY)
const dayNumber = today => Math.max(0, Math.min(1096, daysBetween(START_ISO,today)+1))
const money = n => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Number(n)||0)
const readStore = () => {
  try { return JSON.parse(localStorage.getItem('jsw-journey-data') || '{}') } catch { return {} }
}
const initial = readStore()
function App() {
  const [now,setNow] = useState(new Date())
  const [page,setPage] = useState('Overview')
  const [dark,setDark] = useState(initial.dark !== false)
  const [data,setData] = useState({
    diary: initial.diary || {}, goals: initial.goals || [], achievements: initial.achievements || [],
    expenses: initial.expenses || [], completedDays: initial.completedDays || [], dark: initial.dark !== false
  })
  const [selectedDate,setSelectedDate] = useState(istDateString())
  const [month,setMonth] = useState(()=>istDateString().slice(0,7))
  const [modal,setModal] = useState(null)
  const [toast,setToast] = useState('')
  useEffect(()=>{ const id=setInterval(()=>setNow(new Date()),1000); return ()=>clearInterval(id) },[])
  useEffect(()=>{ localStorage.setItem('jsw-journey-data',JSON.stringify({...data,dark})) },[data,dark])
  useEffect(()=>{ document.documentElement.dataset.theme=dark?'dark':'light' },[dark])
  useEffect(()=>{ if(toast){const id=setTimeout(()=>setToast(''),2600);return ()=>clearTimeout(id)} },[toast])

  const today = istDateString(now)
  const start = istMidnight(START_ISO), end = istMidnight(END_ISO), current = now
  const totalMs = end-start
  const elapsedMs = Math.max(0,Math.min(totalMs,current-start))
  const remainingMs = Math.max(0,end-current)
  const elapsedFullDays = Math.max(0,Math.floor(elapsedMs/DAY))
  const remainingFullDays = Math.floor(remainingMs/DAY)
  const currentDay = dayNumber(today)
  const progress = Math.max(0,Math.min(100,elapsedMs/totalMs*100))
  const p=istParts(now)
  const timeString = `${p.hour}:${p.minute}:${p.second}`
  const isStarted = current >= start
  const isFinished = current >= end
  const quote = QUOTES[(Math.max(0,daysBetween(START_ISO,today)) % QUOTES.length)]
  const update = (key,value) => setData(prev=>({...prev,[key]:value}))
  const addToast = msg => setToast(msg)
  const diaryForDate = data.diary[selectedDate] || ''
  const saveDiary = value => update('diary',{...data.diary,[selectedDate]:value})
  const days = useMemo(()=>Array.from({length:1096},(_,i)=>{const d=new Date(`${START_ISO}T12:00:00+05:30`);d.setUTCDate(d.getUTCDate()+i);return isoDate(d)}),[])
  const activeMonth = month
  const monthDates = useMemo(()=>days.filter(d=>d.slice(0,7)===activeMonth),[days,activeMonth])
  const monthFirst = new Date(`${activeMonth}-01T12:00:00+05:30`)
  const offset = (monthFirst.getUTCDay()+0)%7
  const calendarCells = [...Array(offset).fill(null),...monthDates]
  while(calendarCells.length%7) calendarCells.push(null)
  const streak = useMemo(()=>{
    let n=0, cursor=today
    while(n<1096) {
      const hasDiary=!!(data.diary[cursor] && data.diary[cursor].trim())
      const hasCompletedDay=data.completedDays.includes(cursor)
      const hasDoneGoal=data.goals.some(g=>g.done && g.date===cursor)
      if(!(hasDiary||hasCompletedDay||hasDoneGoal)) break
      n++
      const d=istMidnight(cursor); d.setUTCDate(d.getUTCDate()-1)
      cursor=isoDate(d)
    }
    return n
  },[data,today])
  const completedDaysCount = new Set(data.completedDays.filter(date=>date<=today)).size
  const totalExpense = data.expenses.reduce((s,e)=>s+(Number(e.amount)||0),0)
  const currentMonthExpenses = data.expenses.filter(e=>e.date?.slice(0,7)===today.slice(0,7)).reduce((s,e)=>s+(Number(e.amount)||0),0)
  const addItem = (key,item) => { update(key,[...data[key],{id:crypto.randomUUID(),...item}]); setModal(null); addToast('Saved successfully') }
  const removeItem = (key,id) => update(key,data[key].filter(x=>x.id!==id))
  const exportData = () => {
    const blob=new Blob([JSON.stringify({...data,dark},null,2)],{type:'application/json'})
    const url=URL.createObjectURL(blob); const a=document.createElement('a');a.href=url;a.download='jsw-journey-backup.json';a.click();URL.revokeObjectURL(url)
  }
  const importData = e => {
    const file=e.target.files?.[0]; if(!file)return
    const reader=new FileReader();reader.onload=()=>{try{const v=JSON.parse(reader.result);setData({diary:v.diary||{},goals:v.goals||[],achievements:v.achievements||[],expenses:v.expenses||[],completedDays:v.completedDays||[]});setDark(v.dark!==false);addToast('Backup restored')}catch{addToast('Invalid backup file')}};reader.readAsText(file)
  }
  const countdown = ms => {
    const sec=Math.max(0,Math.floor(ms/1000))
    return {d:Math.floor(sec/86400),h:Math.floor(sec%86400/3600),m:Math.floor(sec%3600/60),s:sec%60}
  }
  const elapsed=countdown(elapsedMs), remaining=countdown(remainingMs)
  const navTo = name => {setPage(name);setModal(null)}
  const toggleCompletedDay = date => { if(date>today){addToast('You can only complete today or a past date.');return} update('completedDays',data.completedDays.includes(date)?data.completedDays.filter(d=>d!==date):[...data.completedDays,date].sort()) }
  const openDay = date => {setSelectedDate(date);setPage('Diary')}
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">JD</div><div><b>JSW Journey</b><span>DPatil · 2026–2029</span></div></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{NAV.map(([name,Icon])=><button key={name} className={`nav-item ${page===name?'active':''}`} onClick={()=>navTo(name)}><Icon size={18}/><span>{name}</span>{name==='Diary'&&Object.keys(data.diary).length>0&&<small>{Object.keys(data.diary).length}</small>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="mini-journey"><div className="mini-row"><span>Journey progress</span><b>{progress.toFixed(1)}%</b></div><div className="progress-track"><div style={{width:`${progress}%`}}/></div><small>25 Oct 2026 → 25 Oct 2029</small></div><button className="theme-toggle" onClick={()=>setDark(!dark)}>{dark?<Sun size={17}/>:<Moon size={17}/>} {dark?'Light mode':'Dark mode'}</button></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><span className="eyebrow">YOUR PERSONAL SPACE</span><h1>{page==='Overview'?'Your journey, one day at a time':page}</h1></div><div className="top-actions"><div className="live-time"><span className="live-dot"/><div><b>{timeString} IST</b><small>{fmtDate(today,{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</small></div></div><button className="icon-btn" title="Toggle theme" onClick={()=>setDark(!dark)}>{dark?<Sun size={18}/>:<Moon size={18}/>}</button></div></header>
      {page==='Overview'&&<section className="content">
        <div className="hero-card"><div className="hero-copy"><span className="hero-kicker"><span className="live-dot"/> THREE-YEAR PERSONAL MILESTONE</span><h2>Make every<br/><em>day count.</em></h2><p>Your journey is made of small decisions, daily effort and the courage to keep going.</p><div className="hero-dates"><span><small>START DATE</small><b>25 OCT 2026</b></span><span className="date-arrow">→</span><span><small>FINISH LINE</small><b>25 OCT 2029</b></span></div></div><div className="hero-orbit"><div className="orbit-ring"><div className="orbit-center"><span>JOURNEY</span><b>{progress.toFixed(1)}<small>%</small></b><span>COMPLETE</span></div></div><div className="orbit-tag">01 / 03 YEARS</div></div></div>
        <div className="section-heading"><div><span className="eyebrow">LIVE OVERVIEW</span><h2>Your numbers</h2></div><span className="updated"><span className="live-dot"/> Updates every second</span></div>
        <div className="stats-grid">
          <Stat icon={Clock3} label="Time completed" value={`${elapsed.d}d ${elapsed.h}h ${elapsed.m}m`} detail={`${elapsed.s} seconds · ${elapsedFullDays} full days`} />
          <Stat icon={Flag} label="Time remaining" value={`${remaining.d}d ${remaining.h}h ${remaining.m}m`} detail={`${remaining.s} seconds left`} accent />
          <Stat icon={CalendarDays} label="Current journey day" value={isStarted?`Day ${currentDay}`:'Not started'} detail={isFinished?'Journey completed':`of 1,096 total days`} />
          <Stat icon={Activity} label="Current streak" value={`${streak} days`} detail="Based on diary, goals and completed days" />
          <Stat icon={Check} label="Days completed" value={completedDaysCount.toLocaleString('en-IN')} detail="Days you have marked complete" />
        </div>
        <div className="two-col">
          <div className="panel progress-panel"><div className="panel-head"><div><span className="eyebrow">THE BIG PICTURE</span><h3>Three years of progress</h3></div><span className="pill">{progress.toFixed(2)}%</span></div><div className="large-progress"><div style={{width:`${progress}%`}}/></div><div className="progress-labels"><span>25 Oct 2026</span><b>{elapsedFullDays.toLocaleString('en-IN')} days elapsed</b><span>25 Oct 2029</span></div><div className="progress-foot"><span><i className="dot-green"/> Completed</span><span><i className="dot-gray"/> Remaining: {remaining.d.toLocaleString('en-IN')} days</span></div></div>
          <div className="panel quote-panel"><div className="quote-icon"><Lightbulb size={20}/></div><span className="eyebrow">TODAY'S REMINDER</span><blockquote>“{quote[1]}”</blockquote><div className="quote-bottom"><span>{quote[0]}</span><span>✦ A thought for today</span></div></div>
        </div>
        <div className="section-heading"><div><span className="eyebrow">KEEP BUILDING</span><h2>Quick actions</h2></div></div>
        <div className="quick-grid"><Quick icon={BookOpen} title="Write today's diary" desc="Capture what happened today" onClick={()=>{setSelectedDate(today);navTo('Diary')}}/><Quick icon={Target} title="Add a goal" desc="Turn an idea into an action" onClick={()=>setModal({type:'goal'})}/><Quick icon={Award} title="Record an achievement" desc="Celebrate your progress" onClick={()=>setModal({type:'achievement'})}/><Quick icon={IndianRupee} title="Add an expense" desc="Keep track of your spending" onClick={()=>setModal({type:'expense'})}/></div>
        <div className="panel today-panel"><div className="panel-head"><div><span className="eyebrow">TODAY IN YOUR JOURNEY</span><h3>{fmtDate(today,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</h3></div><span className={`status ${isStarted?'status-live':'status-wait'}`}>{isFinished?'Completed':isStarted?'In progress':'Starts soon'}</span></div><div className="today-bottom"><div><b>{isStarted?`Day ${currentDay} of 1,096`:'Your journey has not started yet'}</b><small>{isStarted?'A new page in your story. Make it meaningful.':'Your countdown will begin automatically on 25 October 2026.'}</small></div><button className="btn-primary" onClick={()=>openDay(today)}>Open today's page <ChevronRight size={16}/></button></div></div>
      </section>}
      {page==='Calendar'&&<section className="content"><div className="page-intro"><div><span className="eyebrow">1,096 DAYS · THREE YEARS</span><h2>Your journey calendar</h2><p>Every date from 25 October 2026 to 25 October 2029.</p></div><div className="month-control"><button className="icon-btn" onClick={()=>setMonth(m=>{const d=new Date(`${m}-01T12:00:00+05:30`);d.setUTCMonth(d.getUTCMonth()-1);return isoDate(d).slice(0,7)})}><ChevronLeft/></button><b>{new Intl.DateTimeFormat('en-IN',{month:'long',year:'numeric',timeZone:TZ}).format(monthFirst)}</b><button className="icon-btn" onClick={()=>setMonth(m=>{const d=new Date(`${m}-01T12:00:00+05:30`);d.setUTCMonth(d.getUTCMonth()+1);return isoDate(d).slice(0,7)})}><ChevronRight/></button></div></div><div className="panel calendar-panel"><div className="calendar-week">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><span key={d}>{d}</span>)}</div><div className="calendar-grid">{calendarCells.map((date,i)=>{if(!date)return <div key={`blank-${i}`}/>;const status=date<today?'past':date===today?'today':'future';return <button key={date} className={`calendar-day ${status} ${selectedDate===date?'selected':''}`} onClick={()=>{setSelectedDate(date);setModal({type:'day',date})}}><span>{Number(date.slice(-2))}</span>{data.diary[date]?.trim()&&<i/>}{data.completedDays.includes(date)&&<em/>}</button>})}</div><div className="calendar-legend"><span><i className="legend-past"/> Past date</span><span><i className="legend-today"/> Today</span><span><i className="legend-future"/> Upcoming</span><span><i className="legend-note"/> Completed day</span></div></div><div className="panel selected-day"><div><span className="eyebrow">SELECTED DATE</span><h3>{fmtDate(selectedDate,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</h3><p>{selectedDate<today?'Past day':selectedDate===today?'Today':'Upcoming day'} · {daysBetween(START_ISO,selectedDate)+1} / 1,096</p></div><button className="btn-primary" onClick={()=>openDay(selectedDate)}>Open diary <ChevronRight size={16}/></button></div></section>}
      {page==='Diary'&&<section className="content"><div className="page-intro"><div><span className="eyebrow">YOUR PRIVATE NOTES</span><h2>Daily diary</h2><p>Write it down. Remember how far you've come.</p></div><div className="date-input-wrap"><label htmlFor="diary-date">Entry date</label><input id="diary-date" type="date" min={START_ISO} max={END_ISO} value={selectedDate} onChange={e=>setSelectedDate(e.target.value)}/></div></div><div className="panel diary-editor"><div className="diary-date-heading"><div className="date-badge">{Number(selectedDate.slice(-2))}<small>{fmtDate(selectedDate,{month:'short'}).toUpperCase()}</small></div><div><h3>{fmtDate(selectedDate,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</h3><span>Journey day {daysBetween(START_ISO,selectedDate)+1}</span></div></div><textarea value={diaryForDate} onChange={e=>saveDiary(e.target.value)} placeholder="What happened today? What did you learn? What are you grateful for? Write your story here..." rows="12"/><div className="editor-foot"><span>Saved automatically on this device</span><span>{diaryForDate.length} characters</span></div></div><div className="panel"><div className="panel-head"><div><span className="eyebrow">YOUR WRITING</span><h3>Recent diary entries</h3></div><span className="pill">{Object.keys(data.diary).filter(k=>data.diary[k]?.trim()).length} entries</span></div><div className="entry-list">{Object.entries(data.diary).filter(([,v])=>v.trim()).sort(([a],[b])=>b.localeCompare(a)).slice(0,8).map(([date,v])=><button className="entry-row" key={date} onClick={()=>setSelectedDate(date)}><span className="entry-date">{fmtDate(date,{day:'2-digit',month:'short'})}</span><span className="entry-preview">{v}</span><ChevronRight size={16}/></button>)}{!Object.values(data.diary).some(v=>v.trim())&&<Empty text="Your diary is ready. Write your first entry above."/>}</div></div></section>}
      {page==='Goals'&&<section className="content"><PageHeader eyebrow="PLAN YOUR NEXT STEP" title="Goals & milestones" desc="Set intentions, track progress and celebrate every step." action="Add goal" onClick={()=>setModal({type:'goal'})}/><div className="goal-summary"><Stat icon={Target} label="Total goals" value={data.goals.length} detail="Goals you've set"/><Stat icon={Check} label="Completed" value={data.goals.filter(g=>g.done).length} detail="Milestones reached"/><Stat icon={TrendingUp} label="In progress" value={data.goals.filter(g=>!g.done).length} detail="Still working on"/></div><div className="panel"><div className="panel-head"><h3>Your goals</h3><span className="pill">{data.goals.length} total</span></div>{data.goals.map(g=><div className="goal-row" key={g.id}><button className={`check-circle ${g.done?'checked':''}`} onClick={()=>update('goals',data.goals.map(x=>x.id===g.id?{...x,done:!x.done,date:g.done?x.date:today}:x))}>{g.done&&<Check size={15}/>}</button><div className="goal-main"><b className={g.done?'completed-text':''}>{g.title}</b><small>{g.category||'Personal'} · Due {g.due?fmtDate(g.due):'No due date'}</small></div><span className={`status ${g.done?'status-live':'status-wait'}`}>{g.done?'Completed':'In progress'}</span><button className="icon-btn subtle" onClick={()=>removeItem('goals',g.id)}><Trash2 size={16}/></button></div>)}{!data.goals.length&&<Empty text="No goals yet. Add your first goal and give it a due date."/>}</div></section>}
      {page==='Achievements'&&<section className="content"><PageHeader eyebrow="MILESTONES WORTH REMEMBERING" title="Achievements" desc="Keep a record of certificates, wins, projects and proud moments." action="Add achievement" onClick={()=>setModal({type:'achievement'})}/><div className="achievement-grid">{data.achievements.map(a=><div className="panel achievement-card" key={a.id}><div className="achievement-icon"><Award/></div><div className="achievement-date">{a.date?fmtDate(a.date):'Date not set'}</div><h3>{a.title}</h3><p>{a.description}</p><button className="text-danger" onClick={()=>removeItem('achievements',a.id)}><Trash2 size={14}/> Remove</button></div>)}</div>{!data.achievements.length&&<div className="panel"><Empty text="Your achievements wall is waiting. Add your first milestone."/> </div>}</section>}
      {page==='Expenses'&&<section className="content"><PageHeader eyebrow="BE MINDFUL WITH MONEY" title="Expense tracker" desc="Record spending and understand your monthly habits." action="Add expense" onClick={()=>setModal({type:'expense'})}/><div className="goal-summary"><Stat icon={IndianRupee} label="All recorded expenses" value={money(totalExpense)} detail={`${data.expenses.length} transactions`}/><Stat icon={CalendarDays} label="This month" value={money(currentMonthExpenses)} detail={fmtDate(today,{month:'long',year:'numeric'})}/></div><div className="panel"><div className="panel-head"><h3>Recent transactions</h3><span className="pill">{data.expenses.length} records</span></div>{[...data.expenses].sort((a,b)=>b.date.localeCompare(a.date)).map(e=><div className="expense-row" key={e.id}><div className="expense-icon"><IndianRupee size={17}/></div><div className="expense-main"><b>{e.title}</b><small>{e.category} · {fmtDate(e.date)}</small></div><strong>{money(e.amount)}</strong><button className="icon-btn subtle" onClick={()=>removeItem('expenses',e.id)}><Trash2 size={16}/></button></div>)}{!data.expenses.length&&<Empty text="No expenses recorded yet. Add one to start tracking."/>}</div></section>}
      {page==='Settings'&&<section className="content"><div className="page-intro"><div><span className="eyebrow">MAKE IT YOURS</span><h2>Settings & backup</h2><p>Manage your appearance and keep a safe copy of your data.</p></div></div><div className="panel settings-panel"><div className="setting-row"><div className="setting-icon">{dark?<Moon/>:<Sun/>}</div><div className="setting-main"><b>Appearance</b><small>Choose a comfortable theme.</small></div><button className="btn-secondary" onClick={()=>setDark(!dark)}>{dark?'Switch to light':'Switch to dark'}</button></div><div className="setting-row"><div className="setting-icon"><Clock3/></div><div className="setting-main"><b>Timezone</b><small>All journey dates and clock display use Indian Standard Time.</small></div><span className="pill">Asia/Kolkata · IST</span></div><div className="setting-row"><div className="setting-icon"><CalendarDays/></div><div className="setting-main"><b>Journey dates</b><small>25 October 2026 – 25 October 2029 · 1,096 days.</small></div></div><div className="setting-row"><div className="setting-icon"><Download/></div><div className="setting-main"><b>Export your data</b><small>Download a JSON backup of diary, goals, achievements, expenses and completed calendar days.</small></div><button className="btn-primary" onClick={exportData}><Download size={15}/> Export backup</button></div><div className="setting-row"><div className="setting-icon"><Upload/></div><div className="setting-main"><b>Import a backup</b><small>Restore data from a JSW Journey JSON backup.</small></div><label className="btn-secondary upload-btn">Choose file<input type="file" accept="application/json" onChange={importData}/></label></div><div className="privacy-note"><Heart size={17}/><span><b>Your data stays on this device.</b> This version saves entries in this browser only. Export backups regularly. Clearing browser data may erase your entries.</span></div></div></section>}
      <footer className="footer"><span>JSW JOURNEY · DPATIL</span><span>Built for the journey, not just the destination.</span></footer>
    </main>
    {modal&&<Modal modal={modal} close={()=>setModal(null)} addItem={addItem} openDay={openDay} isCompleted={data.completedDays.includes(modal.date)} toggleCompletedDay={toggleCompletedDay} today={today}/>}
    {toast&&<div className="toast"><Check size={16}/>{toast}</div>}
  </div>
}
function Stat({icon:Icon,label,value,detail,accent}){return <div className={`stat-card ${accent?'stat-accent':''}`}><div className="stat-top"><span>{label}</span><Icon size={18}/></div><b>{value}</b><small>{detail}</small></div>}
function PageHeader({eyebrow,title,desc,action,onClick}){return <div className="page-intro"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2><p>{desc}</p></div><button className="btn-primary" onClick={onClick}><Plus size={16}/>{action}</button></div>}
function Quick({icon:Icon,title,desc,onClick}){return <button className="quick-card" onClick={onClick}><div className="quick-icon"><Icon size={19}/></div><div><b>{title}</b><small>{desc}</small></div><ChevronRight size={17}/></button>}
function Empty({text}){return <div className="empty-state"><div className="empty-icon"><ListChecks size={22}/></div><p>{text}</p></div>}
function Modal({modal,close,addItem,openDay,isCompleted,toggleCompletedDay,today}){
  const [form,setForm]=useState({date:modal.date||isoDate(new Date()),category:'Personal',amount:'',title:'',description:'',due:''})
  const change=(k,v)=>setForm(f=>({...f,[k]:v}))
  if(modal.type==='day')return <div className="modal-backdrop" onMouseDown={close}><div className="modal-card" onMouseDown={e=>e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">CALENDAR DATE</span><h3>{fmtDate(modal.date,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</h3></div><button className="icon-btn" onClick={close}><X/></button></div><p className="modal-desc">Journey day {daysBetween(START_ISO,modal.date)+1}. Open this date's diary to add or review your notes.</p><div className="day-modal-actions"><button disabled={modal.date>today} className={isCompleted?'btn-secondary full':'btn-primary full'} onClick={()=>{toggleCompletedDay(modal.date);close()}}>{modal.date>today?'Upcoming day':isCompleted?'Undo completed day':'Mark day as completed'}</button><button className="btn-primary full" onClick={()=>openDay(modal.date)}>Open diary <ChevronRight size={16}/></button></div></div></div>
  const config={
    goal:{title:'Add a goal',key:'goals',fields:[['title','Goal name','text'],['category','Category','text'],['due','Target date','date']]},
    achievement:{title:'Record an achievement',key:'achievements',fields:[['title','Achievement title','text'],['date','Date achieved','date'],['description','Description','textarea']]},
    expense:{title:'Add an expense',key:'expenses',fields:[['title','What did you spend on?','text'],['amount','Amount (₹)','number'],['category','Category','text'],['date','Expense date','date']]},
  }[modal.type]
  const submit=e=>{e.preventDefault();if(!form.title.trim())return;addItem(config.key,form)}
  return <div className="modal-backdrop" onMouseDown={close}><form className="modal-card" onSubmit={submit} onMouseDown={e=>e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">JSW JOURNEY</span><h3>{config.title}</h3></div><button type="button" className="icon-btn" onClick={close}><X/></button></div>{config.fields.map(([key,label,type])=><label className="form-field" key={key}>{label}{type==='textarea'?<textarea rows="4" value={form[key]} onChange={e=>change(key,e.target.value)} placeholder={label}/>:<input required={key==='title'||key==='amount'} type={type} min={type==='date'?START_ISO:undefined} max={type==='date'?END_ISO:undefined} value={form[key]} onChange={e=>change(key,e.target.value)} placeholder={label}/>}</label>)}<div className="modal-actions"><button type="button" className="btn-secondary" onClick={close}>Cancel</button><button className="btn-primary" type="submit"><Check size={16}/> Save</button></div></form></div>
}
createRoot(document.getElementById('root')).render(<App/>)
