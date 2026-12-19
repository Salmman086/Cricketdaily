export const defaults={name:'DCC Deli Cricket League',venue:'AB Turf, Chattanchal',time:'21:00',date:'',overs:6,size:7,wide:1,no:1,wideAgain:true,noAgain:true,free:true,last:false,lbw:false,max:0,win:2,tie:1,loss:0,min:6,runPts:1,wicketPts:20,catchPts:8,dotPts:1,fourPts:2,sixPts:3,penalty:0,ball:'Tennis',format:'Round robin + final',teams:['UB Dynamos','DA Warriors','Thayal Strikers','Aspire ZonesX'].map((name,i)=>({name,i,players:[]})),matches:[]}
export const overs=b=>Math.floor(b/6)+'.'+b%6
export const fixture=(a,b,stage='League')=>({a,b,stage,balls:[],started:false})
export function schedule(d){
 if(d.format===format)return [[0,2],[3,1],[0,3],[2,1],[0,1],[2,3]].map(([a,b])=>fixture(a,b))
 let m=[]
 for(let i=0;i<d.teams.length;i++)for(let j=i+1;j<d.teams.length;j++)m.push(fixture(i,j))
 if(d.teams.length===4)m=[m[0],m[5],m[1],m[4],m[2],m[3]]
 return d.format==='Manual'?[]:d.format==='Double round robin'?m.concat(m.map(x=>fixture(x.b,x.a))):m
}
export function score(d,m){
 if(m.lineups)d={...d,teams:d.teams.map((t,i)=>({...t,players:m.lineups[i]||t.players}))}
 let stats={},innings=[],bat=m.a,field=m.b,done=false,winner=null
 for(let t of [bat,field])d.teams[t].players.forEach((name,i)=>{stats[t+'-'+i]={name,t,i,r:0,b:0,four:0,six:0,w:0,bb:0,c:0,dot:0,catches:0,points:0}})
 function fresh(){let s={bat,field,r:0,b:0,w:0,ends:[0,1],used:m.flex?[]:[0,1],free:false,logs:[],extra:0};innings.push(s);return s}
 let s=fresh()
 for(let e of m.balls){
 if(done)break
 if(e.pair){
 s.ends=[...e.pair]
 for(const i of s.ends)if(i!=null&&!s.used.includes(i))s.used.push(i)
 }
 let {n,k,bowler,out,fielder,next}=e
 let wd=k==='Wide',nb=k==='No ball',bye=k==='Bye'||k==='Leg bye',legal=!(wd&&d.wideAgain||nb&&d.noAgain),extra=wd?d.wide:nb?d.no:0
 let a=stats[bat+'-'+s.ends[0]],p=stats[field+'-'+bowler],runs=wd||bye?0:n
 a.r+=runs;a.b+=+!wd;a.four+=+(runs===4);a.six+=+(runs===6)
 s.r+=n+extra;s.extra+=n+extra-runs;s.b+=+legal;p.bb+=+legal;p.c+=bye?0:n+extra;p.dot+=+(!wd&&!nb&&!n)
 if(!wd&&!nb)s.free=false
 if(nb&&d.free)s.free=true
 if(out){
 s.w++;s.r-=d.penalty
 let idx=e.end||0
 stats[bat+'-'+s.ends[idx]].out=out
 if(out!=='Run out')p.w++
 if(['Caught','Run out','Stumped'].includes(out))stats[field+'-'+fielder].catches++
 if(next!=null&&next<d.size&&!s.ends.includes(next)&&stats[bat+'-'+next]&&!stats[bat+'-'+next].out){s.ends[idx]=next;if(!s.used.includes(next))s.used.push(next)}else s.ends[idx]=null
 }
 s.logs.push({...e,label:out?'W':wd?'Wd'+(n||''):nb?'Nb'+(n||''):bye?n+'B':String(n),who:a.name,by:p.name,at:overs(s.b)})
 if(n%2)s.ends.reverse()
 if(legal&&s.b%6===0)s.ends.reverse()
 if(s.ends[0]==null)s.ends.reverse()
 s.all=s.w>=d.size-(d.last?0:1)
 if(s.all||s.b>=6*(m.overs??d.overs)||innings.length===2&&s.r>innings[0].r){
 if(innings.length===1){bat=m.b;field=m.a;s=fresh()}
 else{done=true;winner=s.r===innings[0].r?null:s.r>innings[0].r?bat:field}
 }
 }
 let players=Object.values(stats)
 for(let p of players){p.sr=p.b?p.r*100/p.b:0;p.ec=p.bb?p.c*6/p.bb:0;p.points=p.r*d.runPts+p.four*d.fourPts+p.six*d.sixPts+p.w*d.wicketPts+p.dot*d.dotPts+p.catches*d.catchPts}
 players.sort((a,b)=>b.points-a.points)
 return {s,innings,stats,done,winner,players,mvp:players[0],m}
}
export function totals(d,games){
 let rows=d.teams.map((t,i)=>({i,p:0,w:0,l:0,pts:0,r:0,b:0,ar:0,ab:0,nrr:0})),all={}
 for(let g of games){
 if(!g.m.started)continue
 for(let p of g.players){let pi=d.teams[p.t].players.indexOf(p.name),key=p.t+'-'+pi,q=all[key]??={...p,i:pi,games:0};if(q.games)for(let k of ['r','b','w','bb','c','points','four','six','catches','dot'])q[k]+=p[k];q.games++;q.sr=q.b?q.r*100/q.b:0;q.ec=q.bb?q.c*6/q.bb:0}
 if(!g.done||g.m.stage!=='League')continue
 for(let s of g.innings){let x=rows[s.bat],y=rows[s.field],b=s.all?6*(g.m.overs??d.overs):s.b
 x.r+=s.r;x.b+=b;y.ar+=s.r;y.ab+=b;x.p++
 if(g.winner===null)x.pts+=d.tie
 else if(g.winner===x.i){x.w++;x.pts+=d.win}else{x.l++;x.pts+=d.loss}
 }}
 for(let t of rows)t.nrr=6*(t.r/Math.max(1,t.b)-t.ar/Math.max(1,t.ab))
 return {rows:rows.sort((a,b)=>b.pts-a.pts||b.nrr-a.nrr),all:Object.values(all)}
}
export const format='DCC · League, semifinal & final'
export function dcc(){
 const d=structuredClone(defaults)
 d.format=format
 const squads=[
 'Irfan NK,Sathar UB,Sathar CR7,Sahdu,Murfi,Yaseen,Sallu,Razi,Arfath,Thapu UB',
 'Muzu,Achu DA,Althaf,Rizu,Saju DA,Mubeen,Abu,Shiyaz,Rishan Kallatra,Ameen',
 'Firoz,Irfan Thayal,Mujeeb,Innu,Bacha,Irshad Thayal,Salman UK,Sufaid,Manaf DA,Sinan',
 'Junaid Palay,Noorsha,Nacha D,Munna,Ijas Chonte,Tahir,Najad,Semi D,Nizam,Ameen KTKL,Husain'
 ]
 d.teams.forEach((t,i)=>{t.players=squads[i].split(',');t.icon=t.players[0];t.captain=t.players[1]})
 d.matches=schedule(d)
 return d
}
export function bracket(d){
 if(d.format!==format)return d
 let ms=d.matches.slice(0,6),gs=ms.map(m=>score(d,m))
 if(gs.length===6&&gs.every(g=>g.done)){
 const {rows}=totals(d,gs)
 const semi=d.matches[6]?.started?d.matches[6]:{...fixture(rows[1].i,rows[2].i,'Semifinal'),overs:d.matches[6]?.overs}
 ms.push(semi)
 const g=score(d,semi)
 if(g.done&&g.winner!==null)ms.push(d.matches[7]?.started?d.matches[7]:{...fixture(rows[0].i,g.winner,'Grand final'),overs:d.matches[7]?.overs})
 }
 return {...d,matches:ms}
}
