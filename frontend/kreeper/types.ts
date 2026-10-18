import type { ReactNode } from 'react'
// 侧边栏：仅表现数据；不包含账号、凭据、API或路由器。
export interface MenuOption {key:string|number;label:ReactNode;children?:MenuOption[];icon?:string;[key:string]:any}
