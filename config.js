export const materials=Object.freeze([{id:'walnut',label:'American walnut',short:'Walnut',swatch:'#986845',rgb:[.45,.25,.12],premium:90},{id:'oak',label:'Natural oak',short:'Oak',swatch:'#c7a779',rgb:[.70,.49,.26],premium:50},{id:'white',label:'Warm white',short:'White',swatch:'#e4e3d9',rgb:[.82,.82,.74],premium:0}]);
export const frames=Object.freeze([{id:'dark',label:'Graphite',swatch:'#383c37',rgb:[.085,.09,.08]},{id:'silver',label:'Silver',swatch:'#b5b9b4',rgb:[.55,.59,.56]}]);
export const widths=[120,140,160];export const defaults=Object.freeze({material:'walnut',width:140,frame:'dark',drawer:false,light:false});
export function normalize(s){s=s&&typeof s==='object'?s:{};return {material:materials.some(m=>m.id===s.material)?s.material:defaults.material,width:widths.includes(Number(s.width))?Number(s.width):defaults.width,frame:frames.some(f=>f.id===s.frame)?s.frame:defaults.frame,drawer:s.drawer===true||s.drawer==='1',light:s.light===true||s.light==='1'}}
export function price(s){s=normalize(s);return 349+materials.find(m=>m.id===s.material).premium+(s.width-120)*2+(s.drawer?79:0)+(s.light?49:0)}
export function serialize(s){s=normalize(s);return new URLSearchParams({...s,drawer:s.drawer?'1':'0',light:s.light?'1':'0'}).toString()}

// Explicit URL options take precedence, even when storage is unavailable.
export function initialConfiguration(search,readStored){const q=new URLSearchParams(search);if(Object.keys(defaults).some(k=>q.has(k)))return normalize(Object.fromEntries(q));try{const raw=readStored();if(raw)return normalize(JSON.parse(raw))}catch{}return {...defaults}}
