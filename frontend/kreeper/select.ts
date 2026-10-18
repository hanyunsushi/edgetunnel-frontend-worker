// 选择下拉菜单：增强表现层，原select/name/value/option和原change监听器继续拥有表单语义。
const controls=new Map<HTMLSelectElement, {wrap:HTMLElement;trigger:HTMLButtonElement;sync:()=>void;dispose:()=>void}>()
let menu:HTMLElement|null=null, owner:HTMLSelectElement|null=null, pending=-1, typeahead='', typeTimer:number|undefined
const hidden=(element:HTMLElement)=>element.hidden||getComputedStyle(element).display==='none'
const visibleOptions=(select:HTMLSelectElement)=>Array.from(select.options).filter(option=>!hidden(option)&&!(option.parentElement instanceof HTMLOptGroupElement&&hidden(option.parentElement)))
const disabled=(option:HTMLOptionElement)=>option.disabled||(option.parentElement instanceof HTMLOptGroupElement&&option.parentElement.disabled)
function close(focus=false) {
  const trigger=owner&&controls.get(owner)?.trigger
  menu?.remove();menu=null;owner=null;pending=-1;typeahead='';window.clearTimeout(typeTimer)
  trigger?.setAttribute('aria-expanded','false');trigger?.removeAttribute('aria-activedescendant')
  if(focus)trigger?.focus({preventScroll:true})
}
function position() {
  if(!menu||!owner)return
  const trigger=controls.get(owner)!.trigger,rect=trigger.getBoundingClientRect()
  if(!rect.width||!rect.height){close();return}
  const viewport=window.visualViewport
  const leftEdge=viewport?.offsetLeft??0,topEdge=viewport?.offsetTop??0,vw=viewport?.width??innerWidth,vh=viewport?.height??innerHeight
  const long=visibleOptions(owner).some(option=>option.textContent!.length>36)
  const width=Math.min(vw-24,Math.max(rect.width,long?Math.min(620,vw-24):160))
  const below=topEdge+vh-rect.bottom-16,above=rect.top-topEdge-16,up=below<160&&above>below
  menu.style.width=width+'px';menu.style.maxHeight=Math.max(80,Math.min(360,up?above:below))+'px'
  menu.style.left=Math.max(leftEdge+12,Math.min(rect.left,leftEdge+vw-width-12))+'px'
  menu.style.top=(up?Math.max(topEdge+12,rect.top-8-menu.getBoundingClientRect().height):rect.bottom+8)+'px'
}
function highlight(index:number,scroll=false) {
  if(!menu||!owner)return
  const options=visibleOptions(owner)
  if(!options[index]||disabled(options[index]))return
  pending=index
  menu.querySelectorAll<HTMLElement>('[role="option"]').forEach(node=>node.classList.toggle('is-pending',Number(node.dataset.optionIndex)===index))
  const node=menu.querySelector<HTMLElement>('[data-option-index="'+index+'"]')!
  controls.get(owner)!.trigger.setAttribute('aria-activedescendant',node.id)
  if(scroll)node.scrollIntoView({block:'nearest'})
}
function choose(index:number) {
  if(!owner)return
  const options=visibleOptions(owner),option=options[index],select=owner
  if(!option||disabled(option))return
  const changed=select.selectedIndex!==option.index
  select.selectedIndex=option.index
  // 选择下拉菜单：只派发原生表单事件；不调用保存、代理、订阅或鉴权处理器。
  if(changed){select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}))}
  close(true);controls.get(select)?.sync()
}
function open(select:HTMLSelectElement) {
  if(select.disabled)return
  close();owner=select
  const control=controls.get(select)!,options=visibleOptions(select)
  control.sync();menu=document.createElement('div');menu.className='kds-select-menu';menu.id=control.trigger.id+'-listbox'
  menu.setAttribute('role','listbox');menu.setAttribute('aria-label',control.trigger.getAttribute('aria-label')||'选项')
  let previousGroup:Element|null=null
  options.forEach((option,index)=>{
    const group=option.parentElement instanceof HTMLOptGroupElement?option.parentElement:null
    if(group&&group!==previousGroup){const title=document.createElement('div');title.className='kds-select-group';title.textContent=group.label;menu!.append(title)}
    previousGroup=group
    const row=document.createElement('div');row.className='kds-select-option';row.id=menu!.id+'-'+index;row.dataset.optionIndex=String(index)
    row.setAttribute('role','option');row.setAttribute('aria-selected',String(option.selected));row.setAttribute('aria-disabled',String(disabled(option)))
    const text=document.createElement('span');text.textContent=option.label||option.textContent;row.append(text)
    row.addEventListener('pointermove',()=>highlight(index))
    row.addEventListener('pointerdown',event=>{if(event.pointerType==='mouse')event.preventDefault()})
    row.addEventListener('click',()=>choose(index));menu!.append(row)
  })
  document.body.append(menu);control.trigger.setAttribute('aria-controls',menu.id);control.trigger.setAttribute('aria-expanded','true');position()
  const index=options.findIndex(option=>option.selected&&!disabled(option));highlight(index<0?options.findIndex(option=>!disabled(option)):index,true)
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches){menu.animate([{opacity:0},{opacity:1}],{duration:400,easing:'ease-out'});menu.animate([{transform:'translateY(-4px) scale(.98)'},{transform:'none'}],{duration:200,easing:'cubic-bezier(.77,0,.175,1)'})}
}
function keyboard(select:HTMLSelectElement,event:KeyboardEvent) {
  const options=visibleOptions(select),isOpen=owner===select
  if(event.key==='Escape'&&isOpen){event.preventDefault();event.stopPropagation();close();return}
  if(event.key==='Tab'){if(isOpen)close();return}
  if(event.key==='Enter'||event.key===' '){event.preventDefault();if(isOpen)choose(pending);else open(select);return}
  if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)){
    event.preventDefault();event.stopPropagation();if(!isOpen){open(select);return}
    const valid=options.map((option,index)=>disabled(option)?-1:index).filter(index=>index>=0)
    const current=valid.indexOf(pending),next=event.key==='Home'?0:event.key==='End'?valid.length-1:(current+(event.key==='ArrowUp'?-1:1)+valid.length)%valid.length
    highlight(valid[next],true);return
  }
  if(event.key.length===1&&!event.ctrlKey&&!event.metaKey&&!event.altKey){
    event.preventDefault();if(!isOpen)open(select)
    typeahead+=event.key.toLowerCase();window.clearTimeout(typeTimer);typeTimer=window.setTimeout(()=>{typeahead=''},700)
    const index=options.findIndex(option=>!disabled(option)&&option.textContent!.trim().toLowerCase().startsWith(typeahead));if(index>=0)highlight(index,true)
  }
}
let serial=0
export function setupSelects(scope:ParentNode=document) {
  scope.querySelectorAll<HTMLSelectElement>('select:not([multiple])').forEach(select=>{
    if(controls.has(select))return
    // 选择下拉菜单：增强节点与原select并列，保留原父节点、标签、兄弟字段和上游查询关系。
    const wrap=document.createElement('span');wrap.className='kds-select';select.after(wrap)
    const trigger=document.createElement('button');trigger.type='button';trigger.className='kds-select-trigger';trigger.id='kds-select-'+(++serial);trigger.dataset.testid=select.id?'kds-select-'+select.id:trigger.id
    trigger.setAttribute('role','combobox');trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false')
    trigger.setAttribute('aria-label',select.getAttribute('aria-label')||select.labels?.[0]?.textContent?.trim()||select.title||'选择选项')
    const text=document.createElement('span');text.className='kds-select-value';trigger.append(text)
    const arrow=document.createElement('span');arrow.className='kds-select-chevron';arrow.setAttribute('aria-hidden','true');trigger.append(arrow);wrap.append(trigger)
    const originalTab=select.getAttribute('tabindex'),originalAria=select.getAttribute('aria-hidden')
    select.dataset.kdsSelect='true';select.tabIndex=-1;select.setAttribute('aria-hidden','true')
    let last=''
    const sync=()=>{
      const label=select.selectedOptions[0]?.label||select.selectedOptions[0]?.textContent||''
      const isHidden=hidden(select)
      const state=JSON.stringify([label,select.disabled,isHidden,select.style.width,select.style.flex])
      if(state===last)return;last=state;text.textContent=label;trigger.title=label;trigger.disabled=select.disabled
      wrap.hidden=isHidden;wrap.style.width=select.style.width;wrap.style.flex=select.style.flex
      if(owner===select&&(trigger.disabled||wrap.hidden))close()
    }
    const onChange=()=>{last='';sync();if(select.validity.valid)trigger.removeAttribute('aria-invalid');if(owner===select)close()}
    const onFocus=()=>trigger.focus({preventScroll:true})
    const onInvalid=(event:Event)=>{event.preventDefault();trigger.setAttribute('aria-invalid','true');trigger.focus()}
    trigger.addEventListener('click',()=>owner===select?close():open(select));trigger.addEventListener('keydown',event=>keyboard(select,event));trigger.addEventListener('focus',sync)
    select.addEventListener('change',onChange);select.addEventListener('input',onChange);select.addEventListener('invalid',onInvalid);select.addEventListener('focus',onFocus)
    controls.set(select,{wrap,trigger,sync,dispose(){select.removeEventListener('change',onChange);select.removeEventListener('input',onChange);select.removeEventListener('invalid',onInvalid);select.removeEventListener('focus',onFocus);delete select.dataset.kdsSelect;if(originalTab===null)select.removeAttribute('tabindex');else select.setAttribute('tabindex',originalTab);if(originalAria===null)select.removeAttribute('aria-hidden');else select.setAttribute('aria-hidden',originalAria)}})
    sync()
  })
  for(const [select,control]of controls){if(!select.isConnected){if(owner===select)close();control.dispose();control.wrap.remove();controls.delete(select)}else{if(select.nextElementSibling!==control.wrap)select.after(control.wrap);control.sync()}}
}
// 选择下拉菜单：外部关闭、视口夹取与滚动重定位；全页只安装一次，不接管任何业务事件。
document.addEventListener('pointerdown',event=>{if(menu&&!menu.contains(event.target as Node)&&!controls.get(owner!)?.wrap.contains(event.target as Node))close()})
window.addEventListener('resize',position);document.addEventListener('scroll',position,true)
