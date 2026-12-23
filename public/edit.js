const original=structuredClone(entries),revisions=[],states=[]
function positions(s,w){
 const a=[]
 if(w)for(let k=s.indexOf(w);k>=0;k=s.indexOf(w,k+w.length))a.push(k)
 return a
}
function update({id,revision,payload}){
 const state=JSON.parse(payload),r=structuredClone(original[id]),history=r[4]
 revisions[id]=revision
 const map=new Map()
 function put(w,i,m){map.set(JSON.stringify([w,i]),[w,i,m])}
 for(const v of history){
  let cursor=0
  const plain=v[2].replaceAll('*','')
  for(const [w,m] of v[3]){
   const k=v[2].indexOf('*',cursor)
   const end=v[2].slice(0,k).replaceAll('*','').length
   put(w,positions(plain,w).indexOf(end-w.length),m)
   cursor=k+1
  }
  v[2]=plain
 }
 for(const n of state.notes)put(...n)
 const notes=[...map.values()].filter(n=>n[2])
 states[id]=notes
 for(const [d,a,t] of state.versions){
  history.push([d,a,t,[]])
  if(!r[2].includes(a))r[2].push(a)
 }
 history.forEach((v,i)=>{
  const t=state.corrections?.[i]??v[2]
  const spans=notes.map(([w,j,m])=>[positions(t,w)[j],w,m]).filter(n=>n[0]!=null).sort((a,b)=>a[0]-b[0]||b[1].length-a[1].length)
  let k=0,s='';v[3]=[]
  for(const [start,w,m] of spans){
   if(start<k)continue
   s+=t.slice(k,start+w.length)+'*';k=start+w.length;v[3].push([w,m])
  }
  v[2]=s+t.slice(k)
 })
 r[1]=history.at(-1)[2];r[3]=history.at(-1)[3];r[5]=Array.from(r[1].replaceAll('*','')).length
 entries[id]=r
}
function editor(a,f,h){
 const id=entries.findIndex(r=>r[4]===h)
 a.id='tt-'+id
 const button=el('button',f,'')
 button.title='편집'
 button.setAttribute('aria-label','편집')
 button.innerHTML='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 5.5l4 4M3 21l4.8-1.1L21 6.7a2.83 2.83 0 0 0-4-4L3.9 16z"/></svg>'
 button.className='edit'
 button.onclick=()=>{
  const existing=a.querySelector('.panel')
  if(existing){existing.remove();return}
  const panel=el('div',a,'');panel.className='panel'
  panel.onclick=e=>e.stopPropagation()
  function select(title,options){
   const s=el('select',panel,'');s.setAttribute('aria-label',title)
   options.forEach(t=>el('option',s,t))
   return s
  }
  const mode=select('편집 방식',['새 버전 추가','기존 판본 교정','각주 관리'])
  const slot=select('판본',h.map((v,i)=>'v'+(i+1)))
  slot.selectedIndex=h.length-1
  const author=select('작성자',['작성자 선택','이승준','안진형','윤현승'])
  const selectors=document.createElement('div')
  selectors.className='edit-options'
  panel.prepend(selectors)
  selectors.append(mode,slot,author)
  const hint=el('small',panel,'')
  const area=el('textarea',panel,'');area.maxLength=6000;area.setAttribute('aria-label','본문')
  const list=select('각주',['새 각주'])
  const candidates=states[id]||[]
  for(const [w,j,m] of candidates)el('option',list,w+' ('+(j+1)+') · '+m.slice(0,16))
  const meaning=el('textarea',panel,'');meaning.placeholder='선택한 단어의 뜻';meaning.maxLength=800;meaning.rows=2
  const error=el('small',panel,'')
  const save=el('button',panel,'저장'),del=el('button',panel,'각주 삭제'),cancel=el('button',panel,'취소')
  const actions=el('div',panel,'');actions.className='actions';save.className='save-action';del.className='delete-action';actions.append(del,cancel,save)
  cancel.onclick=()=>panel.remove()
  let word='',index=-1
  const syncs=[mode,slot,author,list].map(enhance)
  const picker=tapPicker(area)
  function choose(){
   const n=candidates[list.selectedIndex-1]
   ;[word,index,meaning.value]=n||['',-1,'']
   del.hidden=!n;error.textContent=n?word:''
  }
  list.onchange=choose
  area.onselect=()=>{
   if(!area.readOnly||area.selectionStart===area.selectionEnd)return
   word=area.value.slice(area.selectionStart,area.selectionEnd)
   index=positions(area.value,word).indexOf(area.selectionStart)
   const k=candidates.findIndex(([w,i])=>w===word&&i===index)
   list.selectedIndex=k+1;syncs[3]();meaning.value=candidates[k]?.[2]||'';del.hidden=k<0
   error.textContent=word+' · '+(index+1)+'번째'
  }
  function reset(){
   const m=mode.selectedIndex
   if(!m)slot.selectedIndex=h.length-1
   slot.hidden=!m;author.hidden=!!m
   list.hidden=meaning.hidden=m!==2
   area.readOnly=m===2
   area.value=h[slot.selectedIndex][2].replaceAll('*','')
   area.rows=Math.max(4,Math.min(14,Math.ceil(area.value.length/25)))
   hint.textContent=['이름은 누구나 선택할 수 있습니다. 저장하면 새 버전이 공개됩니다.','선택한 판본을 직접 교정합니다. 날짜와 기여자는 유지됩니다.','본문에서 단어를 탭하거나 드래그해 선택하세요. 목록에서 기존 각주도 선택할 수 있습니다. 모든 판본에서 같은 단어의 같은 순번에 반영됩니다.'][m]
   list.selectedIndex=0;choose();syncs.forEach(fn=>fn());picker()
  }
  mode.onchange=slot.onchange=reset;reset()
  async function submit(remove){
   const m=mode.selectedIndex,text=area.value.trim()
   if(!m&&!author.selectedIndex)return error.textContent='작성자를 선택하세요.'
   if(m!==2&&(!text||text.includes('*')||text===h[slot.selectedIndex][2].replaceAll('*','')))return error.textContent='별표 없이 변경된 본문을 입력하세요.'
   if(m===2&&(!word.trim()||index<0||word.length>120||(!remove&&!meaning.value.trim())))return error.textContent='단어와 뜻을 확인하세요.'
   if((remove||m===1)&&!confirm(remove?'모든 판본에서 이 각주를 삭제할까요?':'새 버전 없이 이 판본을 교정할까요?'))return
   const change=m===2?{type:'note',word,index,meaning:remove?'':meaning.value}:{type:m?'correct':'version',slot:slot.selectedIndex,text,author:author.value}
   save.disabled=del.disabled=true
   try{
    const res=await fetch('/changes',{method:'POST',headers:{'Content-Type':'application/json','X-TT':'edit'},body:JSON.stringify({id,revision:revisions[id],change})})
    if(!res.ok)throw Error(res.status)
    update(await res.json());draw()
    const card=document.getElementById('tt-'+id)
    if(card){card.scrollIntoView({block:'nearest'});card.animate([{background:'#f5dfbc'},{background:'#fffefa'}],900)}
   }catch(e){error.textContent=e.message==='409'?'다른 수정이 있습니다. 내용을 복사한 뒤 새로고침하세요.':'저장 실패. 입력 내용과 연결을 확인하세요.'}
   finally{save.disabled=del.disabled=false}
  }
  save.onclick=()=>submit(false);del.onclick=()=>submit(true)
 }
}
let ready=false
async function init(){
 try{
 const records=await (await fetch('/changes')).json()
 entries.forEach((_,id)=>update({id,revision:0,payload:'{"versions":[],"notes":[]}'}))
 records.forEach(update);ready=true
 }catch{el('div',$('nav').parentNode,'편집 내역을 불러오지 못했습니다. 새로고침해 주세요.')}
 draw()
}
