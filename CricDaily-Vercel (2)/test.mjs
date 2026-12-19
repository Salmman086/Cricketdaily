import assert from 'node:assert/strict'
import {dcc,bracket,defaults,fixture,score,totals,schedule} from './src/game.mjs'
let d={...dcc(),size:3,overs:1},m=fixture(0,1)
m.started=true
let ball=(n,k='Bat',out='')=>{m.balls.push({n,k,out,bowler:0,next:2});return score(d,m)}
assert.equal(ball(0,'Wide').s.b,0)
assert.equal(ball(1,'No ball').s.free,true)
assert.equal(ball(1).s.ends[0],0)
assert.equal(ball(0,'Bat','Bowled').s.w,1)
assert.equal(ball(0,'Bat','Bowled').s.bat,1)
let g=ball(6)
assert.equal(g.winner,1)
assert.equal(g.done,true)
assert.equal(totals(d,[g]).rows[0].pts,2)
assert.equal(g.stats['1-0'].sr,600)
m.balls.pop();assert.equal(score(d,m).done,false)
d=dcc();assert.equal(schedule(d).length,6)
let games=d.matches.map(m=>score(d,m));assert.equal(games.filter(g=>g.done).length,0)
assert.equal(totals(d,games).rows.reduce((a,t)=>a+t.pts,0),0)
console.log('Passed')
d={...d,last:true,size:2,overs:1}
m=fixture(0,1);m.started=true
assert.equal(ball(0,'Bat','Bowled').s.ends[0],1)
assert.equal(ball(1).s.ends[0],1)
ball(0);ball(0);ball(0);assert.equal(ball(0).s.bat,1)
ball(1);ball(0);ball(0);ball(0);ball(0);g=ball(0)
assert.equal(g.done,true);assert.equal(g.winner,null);assert.equal(totals(d,[g]).rows[0].pts,1)
d=dcc()
assert.equal(d.teams.flatMap(t=>t.players).length,41)
assert.deepEqual(d.matches.map(m=>[m.a,m.b]),[[0,2],[3,1],[0,3],[2,1],[0,1],[2,3]])
d.overs=1;d.size=2
for(let j=0;j<7;j++){
 m=d.matches[j];m.started=true
 m.lineups=Object.fromEntries([m.a,m.b].map(i=>[i,d.teams[i].players.slice(-2)]))
 ball(0,'Bat','Bowled');ball(1)
 d=bracket(d)
}
assert.equal(d.matches.length,8)
assert.equal(d.matches[7].b,d.matches[6].b)
assert.equal(d.matches[7].a,totals(d,d.matches.map(m=>score(d,m))).rows[0].i)
console.log("Verified DCC schedule and playoffs")
