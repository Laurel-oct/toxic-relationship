const publicGameURL='https://laurel-oct.github.io/toxic-relationship/'
async function shareGame(){
 if(navigator.share)try{await navigator.share({title:'危险共生 · Dangerous Symbiosis',url:publicGameURL});return}catch(e){if(e.name==='AbortError')return}
 let copied=false
 try{await navigator.clipboard.writeText(publicGameURL);copied=true}catch{}
 pop(copied?'游戏网址已复制':'分享游戏','<input readonly aria-label="公开网址" onclick="this.select()" value="'+publicGameURL+'"><p>将网址发给朋友，用 Safari 或 Chrome 打开。分享不会带上你的存档。</p>')
}
let temporaryGame=false
const gameStorage=(()=>{
 try{const s=window.localStorage;s.setItem('tr_probe','1');s.removeItem('tr_probe');return s}
 catch{temporaryGame=true;const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}}
})()
const gameDialog=document.getElementById('modal')
if(!gameDialog.showModal){
 gameDialog.showModal=()=>gameDialog.setAttribute('open','')
 gameDialog.close=()=>gameDialog.removeAttribute('open')
}

/* 黑屏兜底：报错时关掉空弹窗、空主界面回标题；预热封面图 */
function blackGuard(){try{const m=document.getElementById('modal');if(m&&m.open&&m.textContent.trim().length<2)m.close();const a=document.getElementById('app');if(a&&!a.textContent.trim()&&typeof home==='function')home()}catch(e){}}
window.addEventListener('error',blackGuard)
window.addEventListener('unhandledrejection',blackGuard)
window.addEventListener('pageshow',blackGuard)
const lookbook33El=document.getElementById('lookbook33')
if(lookbook33El)lookbook33El.addEventListener('cancel',()=>{try{lookbook33El.close()}catch(e){lookbook33El.removeAttribute('open')}})
new Image().src='cover.svg?v=cover4'
