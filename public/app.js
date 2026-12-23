const $=s=>document.querySelector(s),q=$('input'),person=$('#person'),sort=$('#sort'),box=$('section')
for(const name of [...new Set(entries.flatMap(r=>r[2]))].sort())el('option',person,name).value=name
const day=86400000,week=7*day
function monday(row){
 const d=new Date(row[4][0][0]+'T00:00:00Z')
 return +d-((d.getUTCDay()+6)%7)*day
}
const starts=entries.map(monday),first=Math.min(...starts),last=Math.max(...starts)
const weeks=1+(last-first)/week
const fmt=d=>new Date(d).toISOString().slice(0,10).replaceAll('-','.')
function chart(rows){
 const root=$('#chart'),stats=$('#stats'),counts=Array(weeks).fill(0)
 root.replaceChildren()
 for(const r of rows)counts[(monday(r)-first)/week]++
 const peak=Math.max(1,...counts)
 const summary=''
 stats.textContent=summary
 let year
 counts.forEach((n,i)=>{
  const d=first+i*week,y=fmt(d).slice(0,4)
  const bar=el('button',root,'')
  bar.className='bar'
  if(year!==y){
   year=y
   bar.className+=' boundary'
   el('small',bar,y)
  }
  const label=fmt(d)+' – '+fmt(d+6*day).slice(fmt(d+6*day).startsWith(y)?5:0)+' · '+n+'개'
  bar.setAttribute('aria-label',label)
  bar.onmouseenter=bar.onfocus=bar.onclick=()=>stats.textContent=label
  bar.onmouseleave=bar.onblur=()=>stats.textContent=summary
  el('i',bar,'').style.height=100*n/peak+'%'
 })
 root.style.minWidth=weeks*4+'px'
}
function draw(){
hide()
const term=q.value.trim(), re=term&&new RegExp([...term].map(c=>'\\u{'+c.codePointAt(0).toString(16)+'}').join(''),'iu')
const rows=entries.filter(([d,t,people],id)=>id!==8&&(!person.value||people.includes(person.value))&&(!re||re.test(t)))
rows.sort((a,b)=>sort.selectedIndex>=3?(a[5]-b[5])*(sort.selectedIndex===3?1:-1):sort.selectedIndex===2?a[1].localeCompare(b[1],'ko'):a[4][0][0].localeCompare(b[4][0][0])*(sort.selectedIndex?1:-1))
$('nav div').innerHTML=(term||person.value?'검색 결과 ':'전체 ')+'<span>'+rows.length+'</span>개'
box.replaceChildren()
if(!rows.length)box.appendChild(document.createElement('div')).textContent='검색 결과가 없습니다.'
for(const [date,t,people,notes,h,len] of rows){
const a=document.createElement('article'),p=document.createElement('p'),f=document.createElement('footer')
a.append(p);box.append(a)
render(p,t,notes,re)
if(!re&&(t.length>180||t.split('\n').length>5)){
 p.className='long'
 const more=el('button',a,'더 보기')
 more.className='readmore'
 more.onclick=()=>{more.textContent=p.classList.toggle('long')?'더 보기':'접기'}
}
a.append(f)
el('time',f,h[0][0].replaceAll('-','.'))
el('b',f,people.join(' · '))
if(h.length>1){a.className='multi';attach(a,f,h)}
else el('small',f,'v1').className='single'
if(ready)editor(a,f,h)
}}
person.onchange=q.oninput=sort.onchange=draw
const buttons=document.querySelectorAll('aside button')
buttons.forEach((b,i)=>b.onclick=()=>{box.classList.toggle('list',!!i);buttons.forEach(v=>v.classList.toggle('active',b===v))})
chart(entries.filter((_,id)=>id!==8));enhance(person);enhance(sort);init()
