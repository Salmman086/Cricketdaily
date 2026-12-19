'use client'
import React from 'react'
import {useState as state,useEffect as effect} from 'react'
import {Trophy,Share2,Settings2,MapPin,Plus,Clock,ChevronRight,ChartNoAxesColumn,CalendarDays,Radio,Users,Undo2,X,SlidersHorizontal,Maximize2,Printer,Check,Medal} from 'lucide-react'
import {dcc,format,bracket,defaults,overs,score,totals,fixture,schedule} from './game.mjs'
const tabs=['Overview','Matches','Points table','Players','Teams']
const api='/api/league'
function Logo({t,size=36}){
 let pos=[448,190,700,950][t.i],w=size/218
 return <span className="logo" style={{width:size,height:size,backgroundImage:t.logo?'url('+t.logo+')':pos?'url(/clubs.png)':'none',backgroundSize:t.logo?'cover':1122*w+'px auto',backgroundPosition:t.logo?'center':(109-pos)*w+'px '+(-950*w)+'px'}}>{!pos&&!t.logo?t.name.slice(0,2):''}</span>
}
function Select({items,value,set}){return <select value={value} onChange={e=>set(e.target.value)}>{items.map((x,i)=><option key={i} value={Array.isArray(x)?x[0]:x}>{Array.isArray(x)?x[1]:x}</option>)}</select>}
const fields={overs:'Overs per innings',size:'Players per side',max:'Bowler limit in overs (0 = unlimited)',wide:'Wide penalty',no:'No-ball penalty',penalty:'Runs deducted per wicket',win:'Win',tie:'Tie',loss:'Loss',min:'Minimum balls for strike rate',runPts:'Run',wicketPts:'Wicket',fourPts:'Four bonus',sixPts:'Six bonus',catchPts:'Fielding dismissal',dotPts:'Dot ball'}
function Setup({save,close}){
 let [d,set]=state(()=>dcc()),[step,go]=state(0)
 function patch(k,v){set({...d,[k]:v})}
 function team(i,k,v){let ts=d.teams.slice();ts[i]={...ts[i],[k]:v};patch('teams',ts)}
 function field(k,label=fields[k],type='number'){return <label key={k}>{label}<input type={type} required={k!=='date'} maxLength={70} min={['size','overs'].includes(k)?2-(k==='overs'?1:0):0} max={k==='size'?16:100} value={d[k]} onChange={e=>patch(k,type==='number'&&e.target.value!==''?+e.target.value:e.target.value)}/></label>}
 return <form onSubmit={e=>{e.preventDefault();if(!d.name.trim()||!d.venue.trim())return alert('Enter a league and venue')
 if(d.max&&d.max*d.size<d.overs)return alert('Increase the bowler limit to cover every over.');if(step<2)return go(step+1)
 let teams=d.teams.map(t=>({...t,name:t.name.trim(),players:t.players.map(x=>x.trim()).filter(Boolean)}))
 if(d.format===format&&teams.length!==4)return alert('DCC requires four teams. Select another format to change the count.');if(teams.some(t=>!t.name||t.players.length<d.size||new Set(t.players).size!==t.players.length)||new Set(teams.map(t=>t.name)).size!==teams.length)return alert('Use distinct team names and enter at least '+d.size+' different player names per side.')
 save({...d,teams,matches:schedule(d)})}}>
 <h2>{['New tournament','Match rules','Team lineups'][step]}</h2><p>Step {step+1} of 3</p>
 {step===0?<><div className="grid">{field('name','League name','text')}{field('venue','Venue','text')}{field('date','Date (optional)','date')}{field('time','Start time','time')}{field('size')}{field('overs')}
 <label>Ball<Select value={d.ball} items={['Tennis','Leather','Rubber','Other']} set={v=>patch('ball',v)}/></label>
 <label>Format<Select value={d.format} items={[format,'Round robin + final','Round robin','Double round robin','Manual']} set={v=>patch('format',v)}/></label></div></>:step===1?<><div className="grid">{Object.keys(fields).slice(2,6).map(k=>field(k))}</div>
 {Object.entries({wideAgain:'Re-bowl wides',noAgain:'Re-bowl no-balls',free:'Free hit after no-ball',last:'Last batter plays alone',lbw:'Allow LBW'}).map(([k,l])=><label className="check" key={k}><input type="checkbox" checked={d[k]} onChange={()=>patch(k,!d[k])}/>{l}</label>)}
 <h3>Standings points</h3><div className="grid">{['win','tie','loss'].map(k=>field(k))}</div><h3>Player awards</h3><div className="grid">{Object.keys(fields).slice(9).map(k=>field(k))}</div></>:<>
 <p>Enter at least {d.size} names per team, separated by commas. Select the playing lineup before each match. Rules and squads lock on creation.</p>
 {d.teams.map((t,i)=><section key={i}><div className="line"><Logo t={t}/><input required aria-label="Team name" value={t.name} onChange={e=>team(i,'name',e.target.value)}/>{d.teams.length>2&&<button type="button" onClick={()=>patch('teams',d.teams.filter((_,j)=>j!==i))}><X/></button>}</div><textarea required maxLength={500} placeholder="Player names, in batting order" value={t.players.join(',')} onChange={e=>team(i,'players',e.target.value.split(','))}/>
 <label>Replace badge (under 40 KB)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{let f=e.target.files[0];if(!f)return;if(f.size>40000)return alert('Choose a smaller badge');let r=new FileReader();r.onload=()=>team(i,'logo',r.result);r.readAsDataURL(f)}}/></label></section>)}
 {d.teams.length<12&&<button type="button" onClick={()=>patch('teams',[...d.teams,{name:'',players:[],i:99}])}>+ Add team</button>}</>}
 <footer><button type="button" onClick={()=>step?go(step-1):close()}>Back</button><button className="green">{step===2?'Create tournament':'Continue'}</button></footer></form>
}
export default function App(){
 let [d,set]=state(dcc),[tab,T]=state(0),[modal,M]=state(''),[index,I]=state(0),[metric,K]=state('r'),[rev,R]=state(0),[id,J]=state(''),[edit,E]=state(false),[list,L]=state([]),[notice,N]=state(''),[busy,B]=state(false),[view,V]=state(false),[user,U]=state(false),[loaded,H]=state(false)
 const [mode,modeSet]=state(''),[code,setCode]=state('')
 effect(()=>{
 const q=new URLSearchParams(location.search),watch=q.has('watch'),scoring=q.has('scorer')&&!watch
 if(!watch&&!scoring&&!q.has('id')){modeSet('home');H(true);return}
 const key=q.get('id')||'dcc'
 modeSet(scoring?'scorer':'watch');V(!scoring)
 let alive=true,timer
 async function load(){
 try{
 const r=await fetch(api+'?id='+encodeURIComponent(key),{cache:'no-store'})
 if(!r.ok)throw Error()
 const x=await r.json()
 if(!alive)return
 U(x.user)
 if(!x.empty){set(x.data);J(key);R(x.rev);E(scoring&&x.edit)}
 H(true);N('')
 }catch{if(alive)N('Unable to load league. Check your connection.')}
 if(alive&&!scoring)timer=setTimeout(load,4000)
 }
 load();return()=>{alive=false;clearTimeout(timer)}
 },[])
 async function save(data,create=false){
 if(busy)return false
 if(!id&&!create)return false;data=bracket(data)
 B(true);try{
 let r=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:create?'':id,rev,data,code:create?code:undefined})})
 if(!r.ok)throw Error(r.status===422?'Invalid setup code. Check your private code.':r.status===409?'Another scorer saved first. Reload before scoring.':r.status===403?'Sign in to create a tournament.':'Save failed. Check league size and connection.')
 let x=await r.json();if(create){location.href='?scorer=1';return true}
 set(data);R(x.rev);N('');return true
 }catch(e){N(e.message);alert(e.message);return false}finally{B(false)}}
 if(!loaded)return <main>{notice||'Loading league…'} {notice&&<a href="/">Home</a>}</main>
 if(mode==='home'||mode==='scorer'&&(!user||!id&&!modal||id&&!edit)){
 const home=mode==='home'
 return <main className="entry"><article><div className="stadium"><div className="brand"><span/>CricDaily</div><h1>DCC Deli Cricket League</h1><div className="line"><MapPin/>AB Turf, Chattanchal</div></div>
 <div className="options">
 {home?<><a className="green" href="/?watch=1"><Radio/> Watch live</a><a className="outline" href="https://cricdaily-dcc-deli.salman237.chatgpt.site/?scorer=1" target="_top"><Settings2/> Scorer login</a></>:<>
 <h2>Scorer login</h2>
 {!user?<a className="green" href="/signin-with-chatgpt?return_to=%2F%3Fscorer%3D1" target="_top">Sign in with ChatGPT</a>:id?<><p>This league is linked to a different scorer account.</p><a className="outline" target="_top" href="/signout-with-chatgpt?return_to=%2F">Sign out</a></>:<form onSubmit={e=>{e.preventDefault();M('setup')}}><label>One-time setup code<input required type="password" autoComplete="off" value={code} onChange={e=>setCode(e.target.value)}/></label><p>Saving the league links scoring to this account.</p><button className="green">Set up league</button></form>}
 <a href="/?watch=1">Watch live</a></>}
 </div></article></main>
 }
 let games=d.matches.map(m=>score(d,m)),{rows,all}=totals(d,games),focus=games.find(g=>g.m.started&&!g.done)||games.find(g=>!g.m.started&&g.m.toss)||games.find(g=>!g.m.started)||games.at(-1),g=games[index],teams=d.teams,admin=edit&&!view
 function open(i,mode='match'){I(i);M(mode)}
 function nav(i){T(i);M('');window.scrollTo(0,0)}
 function update(m){if(d.format===format&&d.matches.slice(Math.max(6,index+1)).some(x=>x.started)){alert("Playoffs have already started. Earlier results are locked.");return}return save({...d,matches:d.matches.map((x,i)=>index===i?m:x)})}
 function tossText(m){return m.toss?teams[m.toss.winner].name+' won the toss and chose to '+m.toss.decision+' first.':''}
 function result(g){return g.done?g.winner===null?(g.m.stage==='League'?'Match tied':'Tie · playoff decision required'):teams[g.winner].name+' won':!g.m.started?(g.m.toss?'Awaiting lineups':'Awaiting toss'):g.innings.length===1?'First innings':teams[g.s.bat].name+' need '+(g.innings[0].r+1-g.s.r)+' runs from '+((g.m.overs??d.overs)*6-g.s.b)+' balls'}
 function scoreline(s){return s?s.r+'/'+s.w:'—'}
 function hero(g){let n=games.indexOf(g),live=g.m.started&&!g.done,s=g.s
 return <article className="hero"><div className="line"><b className={'tag '+(live?'live':'')}>{live?'●  LIVE':g.done?'RESULT':'UPCOMING'}</b><span>{g.m.stage==='League'?'Match '+(n+1):g.m.stage} · {id?(g.m.overs??d.overs)+' overs':'League stage'}</span><button title="Full scoreboard" className="push" onClick={()=>open(n,'big')}><Maximize2/></button></div>
 <div className="battle">{[g.m.a,g.m.b].map((t,j)=><div key={t}><Logo t={teams[t]} size={76}/><h3>{teams[t].name}</h3><strong>{scoreline(g.innings[j]&&g.m.started?g.innings[j]:null)}</strong> <small>{g.m.started&&g.innings[j]?'('+overs(g.innings[j].b)+')':''}</small></div>)}<em>VS</em></div>
 <div className="result">{result(g)}{g.m.toss&&<div style={{fontSize:14,color:"white",marginTop:6}}>{tossText(g.m)}</div>}</div><div className="bottom line">{live?<><span>CRR <b>{(s.r*6/Math.max(1,s.b)).toFixed(2)}</b></span>{g.innings.length===2&&<span>RRR <b>{((g.innings[0].r+1-s.r)*6/((g.m.overs??d.overs)*6-s.b)).toFixed(2)}</b></span>}</>:<span>{id?d.ball+' ball':'Round robin'}</span>}<button className="push" onClick={()=>open(n)}>Scorecard <ChevronRight/></button></div></article>}
 function table(){return <article><h2><Trophy/> Points table</h2><div className="scroll"><table><thead><tr>{['#','Team','P','W','L','NRR','Pts'].map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={r.i}><td>{i+1}</td><td><div className="line"><Logo t={teams[r.i]} size={29}/><b>{teams[r.i].name}</b></div></td><td>{r.p}</td><td>{r.w}</td><td>{r.l}</td><td className={r.nrr>=0?'good':'bad'}>{r.nrr>0?'+':''}{r.nrr.toFixed(2)}</td><td><b>{r.pts}</b></td></tr>)}</tbody></table></div><p>{id?d.win+' pts per win · '+d.tie+' per tie · Ranked by points, then NRR':'Standings update after each league match.'}</p></article>}
 function fixtures(gs){return <article><h2><CalendarDays/> {tab?'Matches':'Upcoming matches'}{!tab&&<button className="push" onClick={()=>nav(1)}>View all</button>}{tab===1&&admin&&d.format!==format&&<button className="push" onClick={()=>M('add')}>+ Match</button>}</h2>
 {gs.map(g=>{let n=games.indexOf(g);return <button className="fixture" key={n} onClick={()=>open(n)}><small>{g.m.stage} · Match {n+1} · {g.done?result(g):g.m.started?'Live':g.m.toss?'Toss complete':id?(g.m.overs??d.overs)+' overs':'Upcoming'}</small><div className="line"><Logo t={teams[g.m.a]}/>{teams[g.m.a].name}<i>vs</i><Logo t={teams[g.m.b]}/>{teams[g.m.b].name}<ChevronRight className="push"/></div></button>})}{tab===1&&d.format===format&&games.length<7&&<div className="fixture"><small>Semifinal · Match 7</small>2nd place vs 3rd place</div>}{tab===1&&d.format===format&&games.length<8&&<div className="fixture"><small>Grand final · Match 8</small>1st place vs semifinal winner</div>}{!gs.length&&<p>No upcoming fixtures.</p>}</article>}
 const metrics={r:'Runs',w:'Wickets',points:'MVP',sr:'Strike rate',ec:'Economy',six:'Sixes',catches:'Fielding'}
 function leaders(){let pl=all.filter(p=>metric==='sr'?p.b>=Math.max(1,d.min):metric==='ec'?p.bb>=6:true).sort((a,b)=>(b[metric]-a[metric])*(metric==='ec'?-1:1))
 return <article><h2><ChartNoAxesColumn/> Player leaders<span className="push"><Select value={metric} items={Object.entries(metrics)} set={K}/></span></h2>
 {['sr','ec'].includes(metric)&&<p>Minimum {metric==='ec'?6:Math.max(1,d.min)} balls</p>}
 {pl.slice(0,tab?undefined:4).map((p,i)=><button className="player line" key={i} onClick={()=>M(p)}><span>{i+1}</span><Logo t={teams[p.t]}/><div>{p.name}<small>{teams[p.t].name}</small></div><b className="push">{['ec','sr'].includes(metric)?p[metric].toFixed(2):p[metric]}</b></button>)}{!pl.length&&<p>No eligible performances yet.</p>}</article>}
 let nextFinal=d.format==='Round robin + final'&&games.length>0&&games.every(g=>g.done&&g.m.stage==='League')
 return <><header><div className="wrap line"><button className="brand" onClick={()=>location.href="/"}><span/>CricDaily</button><nav>{tabs.map((x,i)=><button key={x} className={tab===i?'active':''} onClick={()=>nav(i)}>{x}</button>)}</nav>{admin&&<button title="Scorer settings" className="push settings" onClick={()=>M('settings')}><Settings2/></button>}{admin&&<button className="green" onClick={()=>focus&&!focus.done?open(games.indexOf(focus),'score'):nav(1)}><Radio/> {focus?.m.started&&!focus.done?'Score match':'Start match'}</button>}</div></header>
 <main className="wrap">{notice&&<p>{notice}</p>}<div className="line intro"><div><h1>{d.name} </h1><div className="line meta"><MapPin/>{d.venue} <Clock/>{d.date} {(+d.time.slice(0,2)%12||12)+d.time.slice(2)+(+d.time.slice(0,2)>=12?' PM':' AM')} <Users/>{teams.length} teams</div></div>
 <button className="outline push" onClick={()=>M('share')}><Share2/> Share</button></div>
 {nextFinal&&admin&&<button className="green" onClick={()=>save({...d,matches:[...d.matches,fixture(rows[0].i,rows[1].i,'Final')]})}>Create final · {teams[rows[0].i].name} vs {teams[rows[1].i].name}</button>}
 {tab===0?<div className="dash"><div>{focus&&hero(focus)}{fixtures(games.filter(g=>!g.m.started).slice(0,3))}</div><div>{table()}{leaders()}</div></div>:tab===1?fixtures(games):tab===2?table():tab===3?leaders():<div className="grid">{teams.map((t,i)=><article key={i}><h2><Logo t={t}/>{t.name}</h2>{t.players.map((n,j)=><button key={j} className="player" onClick={()=>M(all.find(p=>p.t===i&&p.i===j)||{name:n,t:i})}>{n}{n===t.icon?" · Icon":n===t.captain?" · Captain":""}<ChevronRight className="push"/></button>)}</article>)}</div>}</main>
 {modal&&<div className="shade" onClick={e=>{if(e.target===e.currentTarget)M('')}}><article className={'dialog '+modal}><button className="close" onClick={()=>M('')}><X/></button>
 {modal==='setup'&&<Setup save={data=>save(data,true)} close={()=>M('')}/>}
 {modal==='settings'&&<><h2>Scorer</h2><a href="/?watch=1">Watch live</a><a target="_top" href="/signout-with-chatgpt?return_to=%2F">Sign out</a><h3>Current rules</h3><p>{d.format} · {d.ball} · {d.size} per side</p>{Object.entries(fields).map(([k,v])=><div className="player" key={k}>{v}<b className="push">{d[k]}</b></div>)}<p>{['wideAgain','noAgain','free','last','lbw'].filter(k=>d[k]).map(k=>({wideAgain:'Re-bowl wides',noAgain:'Re-bowl no-balls',free:'Free hits',last:'Last batter',lbw:'LBW'})[k]).join(' · ')}</p></>}
 {modal==='share'&&<Share id={id}/>}
 {modal==='add'&&<form onSubmit={e=>{e.preventDefault();let [a,b]=[...e.target.querySelectorAll('select')].map(x=>+x.value);if(a===b)return alert('Select different teams');save({...d,matches:[...d.matches,fixture(a,b)]});M('')}}><h2>Add match</h2>{[0,1].map(n=><select key={n} defaultValue={n}>{teams.map((t,i)=><option key={i} value={i}>{t.name}</option>)}</select>)}<button className="green">Add fixture</button></form>}
 {modal==='big'&&hero(g)}
 {typeof modal==='object'&&<><h2>{modal.name}</h2><p>{teams[modal.t].name}</p>{['games','r','b','four','six','sr','w','bb','c','ec','catches','points'].map((k,i)=><div className="player" key={k}>{['Matches','Runs','Balls faced','Fours','Sixes','Strike rate','Wickets','Balls bowled','Conceded','Economy','Fielding dismissals','MVP points'][i]}<b className="push">{+(modal[k]||0).toFixed(2)}</b></div>)}</>}
 {['match','score'].includes(modal)&&<><h2>Match {index+1} · {g.m.stage}</h2><h3>{teams[g.m.a].name} vs {teams[g.m.b].name}</h3><p>{result(g)} · {g.m.overs??d.overs} overs per innings</p>{g.m.toss&&<p className="good"><b>{tossText(g.m)}</b></p>}
 {g.done&&<section><Medal/> Man of the Match · <b>{g.mvp.name}</b> ({g.mvp.points} pts)</section>}
 {admin&&modal==='match'&&<button className="green" onClick={()=>M('score')}>{g.done?'Review scoring':g.m.started?'Continue scoring':'Start match'}</button>}
 {admin&&modal==='score'&&<Scorer key={index+'-'+g.m.balls.length} {...{d,g,update,busy}}/>}
 {g.m.started&&g.innings.map((s,j)=><section key={j}><h3>{teams[s.bat].name} {scoreline(s)} ({overs(s.b)})</h3><div className="scroll"><table><thead><tr>{['Batter','R','B','4s','6s','SR'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{s.used.map(i=>{let p=g.stats[s.bat+'-'+i];return <tr key={i}><td>{p.name}{s.ends[0]===i?' *':''}<small>{p.out}</small></td><td>{p.r}</td><td>{p.b}</td><td>{p.four}</td><td>{p.six}</td><td>{p.sr.toFixed(1)}</td></tr>})}</tbody></table><p>Extras {s.extra}</p><table><thead><tr>{['Bowler','O','R','W','Econ'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{g.players.filter(p=>p.t===s.field&&s.logs.some(e=>e.bowler===p.i)).map(p=><tr key={p.i}><td>{p.name}</td><td>{overs(p.bb)}</td><td>{p.c}</td><td>{p.w}</td><td>{p.ec.toFixed(2)}</td></tr>)}</tbody></table></div>
 <details><summary>Ball by ball</summary>{s.logs.slice().reverse().map((e,i)=><p key={i}>{e.at} · {e.by} to {e.who} · {e.out||e.label}</p>)}</details></section>)}<button onClick={()=>window.print()}><Printer/> Print scorecard</button></>}
 </article></div>}</>
}
function Share({id}){
 let url=location.origin+'/?watch=1'+(id&&id!=='dcc'?'&id='+id:''),[ok,O]=state(false)
 return <><h2>Share scoreboard</h2><p>{id?'Live scores refresh every four seconds.':'This link switches to live scoring when the scorer starts.'}</p><input readOnly value={url} onFocus={e=>e.target.select()}/><button className="green" onClick={async()=>{try{await navigator.clipboard.writeText(url);O(true)}catch{alert('Select and copy the link above')}}}>{ok?'Copied':'Copy link'}</button><a href={'https://wa.me/?text='+encodeURIComponent(url)} target="_blank">Share on WhatsApp</a></>
}
function Scorer({d,g,update,busy}){
 let {s,m}=g,ts=d.teams.map((t,i)=>({...t,players:m.lineups?.[i]||t.players})),field=ts[s.field].players,bat=ts[s.bat].players,prev=s.logs.at(-1),mid=prev&&s.b%6!==0,remaining=bat.map((x,i)=>[i,x]).filter(([i])=>!s.used.includes(i))
 let [bow,B]=state(mid?prev.bowler:''),[k,K]=state('Bat'),[out,O]=state(''),[f,F]=state(0),[next,P]=state(remaining[0]?.[0]),[end,A]=state(0),[n,N]=state(0)
 let [lineups,choose]=state({[m.a]:[],[m.b]:[]})
 if(!m.started)return <><p>Tap {d.size} players per side in batting order. The first two open. Tap again to remove.</p>{[m.a,m.b].map(t=><section key={t}><h3>{ts[t].name} · {lineups[t].length}/{d.size}</h3>{ts[t].players.map(name=>{let l=lineups[t],j=l.indexOf(name);return <button key={name} className={j>=0?'green':'outline'} style={{margin:3}} disabled={busy||j<0&&l.length>=d.size} onClick={()=>choose({...lineups,[t]:j>=0?l.filter(x=>x!==name):[...l,name]})}>{j>=0?(j+1)+'. ':''}{name}</button>})}</section>)}<p>Choose the team batting first</p>{[m.a,m.b].map(t=><button key={t} className="outline" disabled={busy||Object.values(lineups).some(l=>l.length!==d.size)} onClick={()=>update({...m,lineups,a:t,b:t===m.a?m.b:m.a,started:true})}>{ts[t].name} bat first</button>)}</>
 function add(n){
 if(bow==='')return alert('Select a bowler')
 update({...m,balls:[...m.balls,{n,k,out,bowler:+bow,fielder:+f,next:+next,end:+end}]})
 }
 return <fieldset disabled={busy}>{!g.done&&<>
 <h2>{ts[s.bat].name} · {s.r}/{s.w} ({overs(s.b)})</h2><p>{bat[s.ends[0]]} on strike {s.free?' · Free hit':''}</p>
 <div className="balls">{s.logs.slice(-6).map((e,i)=><b key={i}>{e.label}</b>)}</div>
 <label>Bowler{mid?' · current over':''}</label>{mid?<b>{field[bow]}</b>:<Select items={[['','Choose bowler'],...field.map((x,i)=>[i,x]).filter(([i])=>!d.max||g.stats[s.field+'-'+i].bb<d.max*6)]} value={bow} set={B}/>}
 <div className="grid"><label>Delivery<Select value={k} items={['Bat','Wide','No ball','Bye','Leg bye']} set={v=>{K(v);O('');N(0)}}/></label>
 <label>Dismissal<Select value={out} set={v=>{O(v);N(0);A(0)}} items={[['','None'],'Run out',...s.free||k==='No ball'?[]:k==='Wide'?['Stumped']:k==='Bat'?['Bowled','Caught','Stumped','Hit wicket',...d.lbw?['LBW']:[]]:[]]}/></label></div>
 {out?<>{out==='Run out'&&<><label>Dismissed batter<Select value={end} set={A} items={s.ends.map((i,j)=>[j,bat[i]]).filter(x=>x[1])}/></label><label>Completed runs<Select value={n} set={N} items={[0,1,2,3,4]}/></label></>}
 {['Caught','Run out','Stumped'].includes(out)&&<label>Fielder<Select value={f} set={F} items={field.map((x,i)=>[i,x])}/></label>}
 {remaining.length>0&&<label>Next batter<Select items={remaining} set={P} value={next}/></label>}
 <button className="green" onClick={()=>add(+n)}>Record wicket</button></>:<><p>{k==='Wide'||k==='No ball'?'Additional runs, excluding penalty':'Runs this delivery'}</p><div className="keys">{[0,1,2,3,4,5,6].map(i=><button key={i} onClick={()=>add(i)}>{i}</button>)}</div></>}</>}
 {m.balls.length>0&&<button onClick={()=>confirm('Remove the last delivery?')&&update({...m,balls:m.balls.slice(0,-1)})}><Undo2/> Undo last ball</button>}</fieldset>
}
