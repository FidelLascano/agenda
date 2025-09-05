
export function formatNumber(n: number, lang?: string, options?: Intl.NumberFormatOptions){
  try{
    return new Intl.NumberFormat(lang || (navigator.language||'es'), options).format(n)
  }catch{
    return String(n)
  }
}
