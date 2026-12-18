const publicGameURL=location.protocol==='https:'?location.origin+location.pathname:'https://toxic-gravity-zy127.curiouscoil17.chatgpt.site/'
async function shareGame(){
 if(navigator.share)try{await navigator.share({title:'病态引力',url:publicGameURL});return}catch(e){if(e.name==='AbortError')return}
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
