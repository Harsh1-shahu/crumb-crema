const API_BASE=(import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/,'')
const TOKEN_KEY='crumb_crema_admin_token'
export const getToken=()=>sessionStorage.getItem(TOKEN_KEY)
export const clearToken=()=>sessionStorage.removeItem(TOKEN_KEY)
export function imageUrl(value){if(!value)return '';return value.startsWith('/uploads/')?API_BASE.replace(/\/api$/,'')+value:value}
export async function api(path,options={}){
 const headers=new Headers(options.headers)
 if(options.body&&!(options.body instanceof FormData))headers.set('Content-Type','application/json')
 const token=path.startsWith('/admin/')?getToken():null
 if(token)headers.set('Authorization',`Bearer ${token}`)
 let res
 try{res=await fetch(API_BASE+path,{...options,headers,credentials:'omit',cache:'no-store'})}catch(error){if(error.name==='AbortError')throw error;throw new Error('Cannot reach the café API. Check the backend URL, server and CORS settings.')}
 const data=await res.json().catch(()=>null)
 if(!res.ok||!data){if(res.status===401&&token&&getToken()===token)clearToken();const e=new Error(data?.message||`API request failed (${res.status}). Check VITE_API_BASE_URL.`);e.status=res.status;throw e}
 if(path==='/admin/login'&&data.token)sessionStorage.setItem(TOKEN_KEY,data.token)
 if(path==='/admin/logout')clearToken()
 return data
}
export const money=(v)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2,minimumFractionDigits:0}).format(v)
export const discount=(item)=>item.offerPrice!=null?Math.round((1-item.offerPrice/item.price)*100):0
