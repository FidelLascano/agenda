export const getAccessToken = ()=> null;
export const decode = (t:string)=>({role: localStorage.getItem('role') || 'ADMIN', sub: localStorage.getItem('userId') || 'demo-user' });
export const setRole = (r:string)=>{ localStorage.setItem('role', r) }
export const setUserId = (id:string)=>{ localStorage.setItem('userId', id) }
