import React from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { SidebarMotion } from './sidebar-motion-react'
import type { MenuOption } from './types'

// 侧边栏 / 组件绘制动画：原Motion树负责共享投影、标签错峰与宽度；适配器只传现有锚点状态。
export function mountSidebar(host: HTMLElement, navigate: (index:number)=>void) {
  const rail=host.closest<HTMLElement>('aside')!, nav=host.closest<HTMLElement>('nav')!
  const records=Array.from(host.querySelectorAll<HTMLAnchorElement>('.et-zero-rail-link')).map(link=>({
    index:Number(link.dataset.etRailIndex), label:link.textContent!.trim(), href:link.getAttribute('href')!,
    icon:link.querySelector('.sidebar-initial')?.innerHTML??'', alias:link.dataset.etSearchAlias??'', visible:!link.hidden,
  }))
  const groups=Array.from(host.querySelectorAll<HTMLElement>('[data-et-group-start]')).map(title=>({
    from:Number(title.dataset.etGroupStart),to:Number(title.dataset.etGroupEnd),label:title.textContent!.trim(),
  }))
  const root=createRoot(host)
  let collapsed=false, active=0, query='', signature='', disposed=false
  rail.classList.add('app-sider','sidebar-motion-rail')
  rail.dataset.kdsMotion='true'
  document.body.dataset.kdsMotionReady='true'
  const width=new ResizeObserver(()=>document.documentElement.style.setProperty('--kds-sidebar-width',rail.getBoundingClientRect().width+'px'))
  width.observe(rail)
  function option(record:typeof records[number]):MenuOption {
    return {...record,key:record.index,testId:'et-zero-rail-link-'+(record.index+1)}
  }
  function draw() {
    if(disposed)return
    const next=JSON.stringify([records,collapsed,active,query])
    if(next===signature)return
    signature=next
    const matches=(record:typeof records[number],group='')=>record.visible&&(!query||(record.label+' '+record.alias+' '+group).toLowerCase().includes(query))
    const options:MenuOption[]=[]
    const overview=records.find(record=>record.index===0)
    if(overview&&matches(overview))options.push(option(overview))
    groups.forEach(group=>{
      const children=records.filter(record=>record.index>=group.from&&record.index<group.to&&matches(record,group.label)).map(option)
      if(children.length)options.push({key:'group-'+group.from,type:'group',...group,label:<><i className="sidebar-section-dot" aria-hidden="true"/><span className="sidebar-section-title-text">{group.label}</span></>,children})
    })
    const noResults=!!query&&!options.length
    const empty=nav.querySelector<HTMLElement>('.sidebar-search-empty')
    if(empty)empty.hidden=!noResults
    host.hidden=noResults
    const key=nav.querySelector<HTMLElement>('.sidebar-filter kbd');if(key)key.hidden=!!query
    rail.classList.toggle('is-collapsed',collapsed)
    flushSync(()=>root.render(<SidebarMotion host={host} options={options} value={active} collapsed={collapsed} expandedKeys={[]} select={item=>navigate(Number(item.index))} toggle={()=>{}}/>))
  }
  const controller={
    setCollapsed(value:boolean){collapsed=value;draw()},
    setActive(index:number){active=index;draw()},
    filter(value:string){query=value.trim().toLowerCase();draw()},
    sections(sections:Array<{href:string;visible:boolean;alias?:string}>){records.forEach(record=>{const section=sections[record.index];record.visible=!!section?.visible;if(section)record.href=section.href;if(section?.alias)record.alias=section.alias});draw()},
    dispose(){if(disposed)return;disposed=true;width.disconnect();root.unmount()},
  }
  draw()
  return controller
}
