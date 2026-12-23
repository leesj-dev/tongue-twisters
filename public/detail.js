function el(tag,parent,text){
 const e=document.createElement(tag);parent.append(e);e.textContent=text;return e
}
let tip
function hide(){tip?.remove();tip=null}
function show(b){
 hide()
 tip=el('div',document.body,b.titleText)
 tip.className='tip'
 const r=b.getBoundingClientRect()
 tip.style.left=Math.max(10,Math.min(innerWidth-tip.offsetWidth-10,r.left-tip.offsetWidth/2))+'px'
 tip.style.top=(r.top>tip.offsetHeight+10?r.top-tip.offsetHeight-6:r.bottom+5)+'px'
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.note'))hide()})
document.addEventListener('scroll',hide,true)
document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()})
function render(p,t,notes,re){
 const ranges=re?Array.from(t.matchAll(new RegExp(re,'giu')),m=>[m.index,m.index+m[0].length]):[]
 function words(parent,start,end){
  for(const [l,r] of ranges){
   if(l>=end||r<=start)continue
   parent.append(t.slice(start,Math.max(start,l)))
   el('mark',parent,t.slice(Math.max(start,l),Math.min(r,end)))
   start=Math.min(r,end)
  }
  parent.append(t.slice(start,end))
 }
 let start=0
 for(const [word,meaning] of notes){
  const end=t.indexOf('*',start),left=end-word.length
  words(p,start,left)
  const b=el('span',p,'')
  b.className='note';b.tabIndex=0;b.setAttribute('role','button')
  words(b,left,end);el('sup',b,'*')
  b.titleText=meaning
  b.setAttribute('aria-label',word+' '+meaning)
  b.onmouseenter=b.onfocus=b.onclick=()=>show(b)
  b.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();show(b)}}
  b.onmouseleave=b.onblur=hide
  start=end+1
 }
 words(p,start,t.length)
}
function attach(a,f,h){
 const control=el('button',f,'v'+h.length)
 control.className='expand'
 const line=el('ol',a,'')
 line.hidden=true
 function toggle(){
  hide()
  if(!line.children.length)h.forEach(([date,author,text,notes],i)=>{
   const item=el('li',line,'')
   el('strong',item,'v'+(i+1))
   el('small',item,author+' · '+date.replaceAll('-','.'))
   render(el('p',item,''),text,notes)
  })
  line.hidden=!line.hidden
  a.classList.toggle('expanded',!line.hidden)
  control.setAttribute('aria-expanded',String(!line.hidden))
  control.setAttribute('aria-label',line.hidden?'버전 펼치기':'버전 접기')
 }
 control.setAttribute('aria-expanded','false')
 control.setAttribute('aria-label','버전 펼치기')
 control.onclick=toggle
 a.onclick=e=>{if(!e.target.closest('button,.note')&&!getSelection().toString())toggle()}
}
