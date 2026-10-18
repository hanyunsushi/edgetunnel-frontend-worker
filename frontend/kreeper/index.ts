import { mountSidebar } from './sidebar'
import { setupSelects } from './select'
// 侧边栏 / 选择下拉菜单：仅向注入层开放表现适配，不暴露账户或业务接口。
Object.assign(window,{KreeperUI:{mountSidebar,setupSelects}})
