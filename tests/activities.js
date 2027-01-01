// Runs inside an isolated Playwright browser. Fix randomness for repeatable card layouts.
async () => {
 const {activities}=await import('./kids/activities.js')
 const saved=Math.random
 Math.random=()=>.9999999
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
 const check=(value,msg)=>{if(!value)throw Error(msg)}
 const click=s=>{check($(s)&&!$(s).disabled&&!$(s).hidden,s);$(s).click()}
 const play=(s,i)=>all(s)[i].click()
 const log=[]
 try {
 for(const game of activities){
 try{
 click('#map')
 click('[data-world="'+game.world+'"]')
 click('[data-game="'+game.id+'"]')
 click('#restart')
 check($('.directions').textContent.length>5,'instructions')
 let n=0
 do {
 const r=game.rounds[n],sel='#board [data-pick]',count=all(sel).length
 switch(game.mode){
 case 'pairs':case 'memory':
 for(let i=0;i<count/2;i++){play(sel,i);play(sel,count/2+i)}
 break
 case 'order':
 play(sel,0);check($('#feedback').textContent.length,'wrong order')
 play(sel,count-1);for(let i=0;i<count-1;i++)play(sel,i)
 break
 case 'jigsaw':
 play(sel,0);play(sel,3);play(sel,1);play(sel,2)
 break
 case 'trace':
 click('#guidePen')
 for(let i=0;i<90&&$('#nextRound').hidden;i++)click('#stepPen')
 break
 case 'maze': {
 const queue=[[0,0,[]]],visited=new Set()
 while(queue.length){
 const [x,y,path]=queue.shift(),id=x+','+y
 if(x===4&&y===4){for(const i of path)play(sel,i);break}
 if(visited.has(id)||r.map[y]?.[x]!=='.')continue
 visited.add(id)
 ;[[-1,0],[0,-1],[0,1],[1,0]].forEach(([dx,dy],i)=>queue.push([x+dx,y+dy,[...path,i]]))
 }
 break
 }
 case 'treasure':play(sel,n);break
 default:
 check(count>=2,'choices')
 if(!n){play(sel,1);check($('#feedback').textContent&&$('#nextRound').hidden,'wrong answer feedback')}
 if(game.mode==='listen')click('#hear')
 play(sel,0)
 }
 check(!$('#nextRound').hidden&&$('#feedback').textContent,'completion')
 await $('#nextRound').onclick();n++
 }while(!$('#again')&&n<6)
 check($('#finishGame'),'finish')
 click('#finishGame')
 check(JSON.parse(localStorage.getItem('eth.v7.progress'))[game.id].plays===1,'progress')
 log.push(game.id)
 }catch(err){throw Error(game.id+' · '+err.message)}
 }
 }finally{Math.random=saved}
 return log
}
