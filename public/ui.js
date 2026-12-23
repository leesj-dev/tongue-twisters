let uid=0
function enhance(s){
 const root=document.createElement('div')
 root.className='combobox'
 const id='choices'+(++uid)
 root.innerHTML='<button class="btn combobox-trigger" aria-expanded="false" aria-haspopup="listbox"><span class="combobox-value"></span><svg width="16" height="16" viewBox="0 0 16 16"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button><div class="combobox-content" popover="auto"><input class="combobox-search-input" placeholder="검색" aria-label="옵션 검색"><div class="combobox-listbox" role="listbox"></div><div class="combobox-empty" hidden>검색 결과가 없습니다</div></div>'
 const [b,p]=root.children, [search,l]=p.children
 p.id=id;l.id=id+'list';b.setAttribute('aria-controls',l.id)
 b.setAttribute('popovertarget',id)
 search.hidden=s.length<9
 const items=Array.from(s.options,(o,i)=>{
  const v=el('div',l,o.text)
  v.className='combobox-item';v.id=id+'-'+i;v.setAttribute('role','option')
  return v
 })
 function sync(){
  root.hidden=s.hidden
  b.firstChild.textContent=s.options[s.selectedIndex]?.text||''
  b.setAttribute('aria-label',s.getAttribute('aria-label')+' '+b.firstChild.textContent)
  items.forEach((v,i)=>v.setAttribute('aria-selected',String(i===s.selectedIndex)))
 }
 root.addEventListener('choice',e=>{
  s.selectedIndex=e.detail
  s.dispatchEvent(new Event('change'));sync()
 })
 p.addEventListener('beforetoggle',e=>{
  if(e.newState!=='open')return
  const r=b.getBoundingClientRect(),w=Math.min(innerWidth-24,Math.max(164,r.width))
  p.style.width=w+'px';p.style.left=Math.max(10,Math.min(innerWidth-w-10,r.left))+'px'
  const above=r.bottom>innerHeight-260&&r.top>innerHeight/2
  p.style.top=above?'auto':r.bottom+3+'px'
  p.style.bottom=above?innerHeight-r.top+4+'px':'auto'
 })
 s.style.display='none';s.after(root);sync()
 return sync
}
function tapPicker(area){
 const pad=document.createElement('div'),text=el('div',pad,''),tools=el('div',pad,'')
 area.after(pad);pad.className='picker';tools.className='adjust'
 let start=0,end=0
 function paint(){
  const s=area.value
  text.replaceChildren(s.slice(0,start))
  el('mark',text,s.slice(start,end));text.append(s.slice(end))
  area.setSelectionRange(start,end);area.onselect()
 }
 function step(side,n){
  const s=area.value,k=side?end:start
  const c=n>0?Array.from(s.slice(k))[0]:Array.from(s.slice(0,k)).pop()
  if(!c)return
  const pos=k+n*c.length
  if(side?pos<=start:pos>=end)return
  if(side)end=pos;else start=pos
  paint()
 }
 for(const [title,side,n] of [['시작 −',0,-1],['시작 +',0,1],['끝 −',1,-1],['끝 +',1,1]]){
  el('button',tools,title).onclick=()=>step(side,n)
 }
 text.onclick=e=>{
  const x=e.clientX,y=e.clientY
  const pos=document.caretPositionFromPoint?.(x,y)
  const r=pos?null:document.caretRangeFromPoint?.(x,y)
  const node=pos?.offsetNode||r?.startContainer
  if(!node||!text.contains(node))return
  const range=document.createRange();range.selectNodeContents(text);range.setEnd(node,pos?.offset??r.startOffset)
  const i=range.toString().length
  for(const m of area.value.matchAll(/[^\s.,!?“”]+/gu)){
   if(i>=m.index&&i<=m.index+m[0].length){start=m.index;end=start+m[0].length;tools.hidden=false;paint();break}
  }
 }
 return ()=>{
  pad.hidden=!(area.readOnly&&matchMedia('(any-pointer:coarse), (max-width:700px)').matches)
  area.hidden=!pad.hidden;text.textContent=area.value;tools.hidden=true
 }
}
