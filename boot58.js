// V58 入口兜底：大资源脚本移至末尾后，封面按钮在资源未就绪时也有反馈、不再无响应
(function(){
 function guard(name,fn){
  return function(){
   try{return fn.apply(this,arguments)}
   catch(e){
    console.error(name,e)
    try{
     var m=document.getElementById('modal')
     if(m){m.innerHTML='<div class="row"><h2>正在加载资源</h2><button class="close" aria-label="关闭" onclick="closeModal()">×</button></div><p>游戏资源还在加载，稍等几秒再点一次。若一直无响应，请刷新页面。</p>';if(!m.open)m.showModal()}
    }catch(_){}
   }
  }
 }
 if(typeof create==='function')create=guard('create',create)
 if(typeof resume==='function')resume=guard('resume',resume)
 if(typeof slots==='function')slots=guard('slots',slots)
 // 若主界面还停在加载文案（home 曾抛错），补渲染封面
 try{
  var app=document.getElementById('app')
  if(app&&app.textContent.includes('正在加载游戏')&&typeof home==='function')home()
 }catch(e){console.error('boot home',e)}
 // 覆盖层永不挡点击
 try{
  ;['veil','rain','back'].forEach(function(id){var el=document.getElementById(id);if(el)el.style.pointerEvents='none'})
 }catch(e){}
})()
