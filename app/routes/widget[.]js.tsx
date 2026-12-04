// Serves /widget.js — drop-in script that renders stars + reviews into <div data-reviewme="slug">.
export async function loader({ request }: { request: Request }) {
  const origin = new URL(request.url).origin;
  const js = `(function(){
var ORIGIN=${JSON.stringify(origin)};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function stars(v){var o="";for(var i=1;i<=5;i++){var f=Math.max(0,Math.min(1,v-i+1))*100;o+='<span style="position:relative;display:inline-block;color:#dde2ea">\\u2605<span style="position:absolute;left:0;top:0;width:'+f+'%;overflow:hidden;color:#f5a524">\\u2605</span></span>'}return '<span style="font-size:18px;letter-spacing:1px;white-space:nowrap">'+o+'</span>'}
function render(el,d){var c=d.store.color||"#e8590c";var h='<div style="font-family:inherit;color:inherit;border:1px solid #e3e7ef;border-radius:12px;padding:18px;max-width:760px">';
h+='<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><b style="font-size:28px">'+(d.count?d.average.toFixed(1):"\\u2013")+'</b>'+stars(d.average)+'<span style="opacity:.7">'+d.count+' review'+(d.count===1?'':'s')+'</span>';
var slug=el.getAttribute("data-reviewme"),p=el.getAttribute("data-product");
h+='<a href="'+ORIGIN+'/r/'+encodeURIComponent(slug)+(p?'?product='+encodeURIComponent(p):'')+'#write" target="_blank" rel="noopener" style="margin-left:auto;background:'+esc(c)+';color:#fff;padding:8px 14px;border-radius:8px;text-decoration:none;font-weight:600">Write a review</a></div>';
var lim=parseInt(el.getAttribute("data-limit")||"5",10);
d.reviews.slice(0,lim).forEach(function(r){h+='<div style="border-top:1px solid #e3e7ef;margin-top:14px;padding-top:14px">'+stars(r.rating)+(r.verified?' <small style="color:#2952cc">Verified buyer</small>':'')+'<div style="font-weight:600;margin:6px 0 2px">'+esc(r.title)+'</div><div>'+esc(r.body)+'</div><small style="opacity:.7">'+esc(r.authorName)+' \\u00b7 '+new Date(r.createdAt).toLocaleDateString()+'</small>'+(r.reply?'<div style="background:#f5f7fb;border-radius:8px;padding:8px 12px;margin-top:8px"><b>'+esc(d.store.name)+':</b> '+esc(r.reply)+'</div>':'')+'</div>'});
h+='<div style="text-align:right;margin-top:12px;font-size:12px;opacity:.6">Powered by <a href="'+ORIGIN+'" target="_blank" rel="noopener" style="color:inherit">Review Mi</a></div></div>';el.innerHTML=h}
function load(el){if(el.__rm)return;el.__rm=1;var slug=el.getAttribute("data-reviewme"),p=el.getAttribute("data-product");
fetch(ORIGIN+"/api/"+encodeURIComponent(slug)+"/reviews"+(p?"?product="+encodeURIComponent(p):"")).then(function(r){return r.json()}).then(function(d){if(d&&d.store)render(el,d)}).catch(function(){})}
function init(){var n=document.querySelectorAll("[data-reviewme]");for(var i=0;i<n.length;i++)load(n[i])}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();`;
  return new Response(js, {
    headers: { "Content-Type": "application/javascript; charset=utf-8", "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=300" },
  });
}
