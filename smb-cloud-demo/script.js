"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmtSize=b=>{if(!b)return"0 B";const u=["B","KB","MB","GB","TB"];let i=0;while(b>=1024&&i<4){b/=1024;i++}return b.toFixed(b<10&&i?1:0)+" "+u[i]};
const fmtDate=t=>new Date(t*1000).toLocaleString();
const ICON={folder:"📁",photo:"🖼️",video:"🎬",music:"🎵",document:"📄",other:"📦"};
let state={page:"dashboard",root:0,path:"",view:localStorage.view||"grid",sort:"name",order:"asc",
  pg:1,items:[],selected:new Set(),write:false,viewer:{list:[],i:0,zoom:1,timer:null}};


/* ===== DEMO MODE: built-in sample data, no backend ===== */
const DEMO_FILES=[
 {id:"0:Photos",root:0,rel:"Photos",name:"Photos",is_dir:true,size:0,modified:1735000000,ext:"",type:"folder"},
 {id:"0:Videos",root:0,rel:"Videos",name:"Videos",is_dir:true,size:0,modified:1735000000,ext:"",type:"folder"},
 {id:"0:Music",root:0,rel:"Music",name:"Music",is_dir:true,size:0,modified:1735000000,ext:"",type:"folder"},
 {id:"0:Documents",root:0,rel:"Documents",name:"Documents",is_dir:true,size:0,modified:1735000000,ext:"",type:"folder"},
 {id:"0:Storage",root:0,rel:"Storage",name:"Storage",is_dir:true,size:0,modified:1735000000,ext:"",type:"folder"},
 ...["sunset","river","field","night","flower","mountain"].map((n,i)=>({id:`0:Photos/${n}.jpg`,root:0,rel:`Photos/${n}.jpg`,name:n+".jpg",is_dir:false,size:18000+i*3000,modified:1735100000+i*86400,ext:"jpg",type:"photo"})),
 {id:"0:Videos/sample-video.mp4",root:0,rel:"Videos/sample-video.mp4",name:"sample-video.mp4",is_dir:false,size:625131,modified:1735200000,ext:"mp4",type:"video"},
 {id:"0:Music/sample-tone.mp3",root:0,rel:"Music/sample-tone.mp3",name:"sample-tone.mp3",is_dir:false,size:40560,modified:1735300000,ext:"mp3",type:"music"},
 {id:"0:Music/second-tone.mp3",root:0,rel:"Music/second-tone.mp3",name:"second-tone.mp3",is_dir:false,size:40560,modified:1735310000,ext:"mp3",type:"music"},
 {id:"0:Documents/sample.pdf",root:0,rel:"Documents/sample.pdf",name:"sample.pdf",is_dir:false,size:900,modified:1735400000,ext:"pdf",type:"document"},
 {id:"0:Documents/readme.txt",root:0,rel:"Documents/readme.txt",name:"readme.txt",is_dir:false,size:220,modified:1735410000,ext:"txt",type:"document"},
 {id:"0:Storage/hello.txt",root:0,rel:"Storage/hello.txt",name:"hello.txt",is_dir:false,size:38,modified:1735420000,ext:"txt",type:"document"},
];
const demoFavs=new Set(JSON.parse(localStorage.demoFavs||"[]"));
const demoRecent=JSON.parse(localStorage.demoRecent||"[]");

/* ===== Generated demo media (no binary assets) ===== */
const SCENES={
 sunset:{sky:["#2b1055","#ff7e47","#ffd194"],sun:"#ffdf6b",sunY:250,hill:"#5b2a6e",hill2:"#31184d",label:"Sunset"},
 river:{sky:["#7dd3fc","#bae6fd","#ecfeff"],sun:"#fff7cc",sunY:90,hill:"#16a34a",hill2:"#15803d",label:"River",river:true},
 field:{sky:["#38bdf8","#a5f3fc","#fef9c3"],sun:"#fef08a",sunY:80,hill:"#84cc16",hill2:"#65a30d",label:"Field"},
 night:{sky:["#020617","#1e293b","#334155"],sun:"#f8fafc",sunY:85,hill:"#0f172a",hill2:"#020617",label:"Night",stars:true},
 flower:{sky:["#fbcfe8","#fde68a","#fef3c7"],sun:"#fff7cc",sunY:85,hill:"#22c55e",hill2:"#16a34a",label:"Flower",flowers:true},
 mountain:{sky:["#60a5fa","#bfdbfe","#eff6ff"],sun:"#fef9c3",sunY:75,hill:"#64748b",hill2:"#475569",label:"Mountain",peaks:true},
 video:{sky:["#111827","#312e81","#7c3aed"],sun:"#f0abfc",sunY:110,hill:"#1e1b4b",hill2:"#0f172a",label:"DEMO VIDEO"}
};
function sceneSVG(key,w=800,h=500){
  const c=SCENES[key]||SCENES.sunset;
  let extra="";
  if(c.stars)extra=Array.from({length:45},(_,i)=>`<circle cx="${(i*173)%w}" cy="${(i*97)%220}" r="${1+(i%3)}" fill="#fff" opacity=".85"/>`).join("");
  if(c.flowers)extra=Array.from({length:28},(_,i)=>`<circle cx="${(i*67)%w}" cy="${360+(i*37)%120}" r="9" fill="${["#ef4444","#f59e0b","#ec4899","#fff"][i%4]}"/><circle cx="${(i*67)%w}" cy="${360+(i*37)%120}" r="3" fill="#fef08a"/>`).join("");
  if(c.river)extra=`<path d="M330,500 C390,390 350,330 430,255 L500,255 C450,340 500,400 560,500 Z" fill="#38bdf8" opacity=".9"/>`;
  if(c.peaks)extra=`<path d="M80,360 L300,110 L470,360 Z" fill="#94a3b8"/><path d="M300,110 L355,175 L325,190 L300,165 L272,190 L248,172 Z" fill="#fff"/><path d="M330,360 L560,150 L760,360 Z" fill="#64748b"/><path d="M560,150 L605,205 L578,218 L560,198 L540,218 L518,202 Z" fill="#fff"/>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="${c.sky[0]}"/><stop offset=".55" stop-color="${c.sky[1]}"/><stop offset="1" stop-color="${c.sky[2]}"/>
  </linearGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#g)"/>${extra}
  <circle cx="${w*.76}" cy="${c.sunY}" r="52" fill="${c.sun}" opacity=".95"/>
  <path d="M0,350 Q200,265 420,340 T800,320 L800,500 L0,500 Z" fill="${c.hill}"/>
  <path d="M0,420 Q260,340 520,410 T800,400 L800,500 L0,500 Z" fill="${c.hill2}"/>${c.flowers?extra:""}
  <text x="28" y="468" font-family="sans-serif" font-size="30" font-weight="700" fill="#ffffff" opacity=".92">${c.label} · DEMO</text></svg>`;
  return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
}
function photoKey(f){return f.name.replace(/\.[^.]+$/,"").toLowerCase()}
function thumbUrl(f){return sceneSVG(f.type==="video"?"video":photoKey(f),640,400)}
const DOC_TEXT={
 "sample.pdf":"SMB CLOUD — DEMO PDF\n\nThis is inline demo text.\nIn the real app on your OpenMediaVault server, your actual PDF opens here.\n\nNo real files are stored in this GitHub demo.",
 "readme.txt":"SMB CLOUD DEMO\n\nThis is sample text generated in your browser.\nThe real app runs on your home server (LAN only) and shows your real files.",
 "hello.txt":"Hello from SMB CLOUD demo!\nSample data only — no real files here."
};
function downloadDemo(f){
  let blob,name=f.name;
  if(f.type==="photo"){blob=new Blob([decodeURIComponent(sceneSVG(photoKey(f)).split(",")[1])],{type:"image/svg+xml"});name=f.name.replace(/\.[^.]+$/,"")+"-demo.svg"}
  else blob=new Blob([(DOC_TEXT[f.name]||("SMB CLOUD DEMO\nSample file: "+f.name+"\nNo real data."))],{type:"text/plain"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
/* WebAudio tone player for music demo */
const TonePlayer={
  ctx:null,osc:null,gain:null,timer:null,playing:false,startedAt:0,offset:0,duration:30,notes:[261.6,329.6,392,523.3,392,329.6],
  ensure(){if(!this.ctx){this.ctx=new(window.AudioContext||window.webkitAudioContext)();
    this.gain=this.ctx.createGain();this.gain.gain.value=.5;this.gain.connect(this.ctx.destination)}return this.ctx},
  play(){const ctx=this.ensure();if(ctx.state==="suspended")ctx.resume();this.stopOsc();
    this.osc=ctx.createOscillator();this.osc.type="sine";this.osc.connect(this.gain);
    const t=ctx.currentTime;this.startedAt=t-this.offset;
    this.notes.forEach((n,i)=>this.osc.frequency.setValueAtTime(n,t+i*1.2));
    this.osc.start();this.playing=true;
    clearInterval(this.timer);this.timer=setInterval(()=>{if(this.elapsed()>=this.duration)this.pause(true);
      document.dispatchEvent(new CustomEvent("tone-progress"))},250)},
  stopOsc(){if(this.osc){try{this.osc.stop()}catch(e){}this.osc.disconnect();this.osc=null}},
  pause(ended){if(this.playing)this.offset=ended?0:this.elapsed();this.stopOsc();this.playing=false;
    clearInterval(this.timer);document.dispatchEvent(new CustomEvent("tone-progress"))},
  elapsed(){return this.playing?Math.min(this.duration,this.ctx.currentTime-this.startedAt):this.offset},
  seek(t){this.offset=Math.max(0,Math.min(this.duration,t));if(this.playing)this.play();
    document.dispatchEvent(new CustomEvent("tone-progress"))},
  setVolume(v){this.ensure();this.gain.gain.value=v}
};

function demoPage(items,q){
  const page=+q.page||1,per=+q.per_page||60;
  if(q.sort==="size")items.sort((a,b)=>b.size-a.size);
  else if(q.sort==="date")items.sort((a,b)=>b.modified-a.modified);
  else items.sort((a,b)=>(b.is_dir-a.is_dir)||a.name.localeCompare(b.name));
  if(q.order==="desc"&&q.sort==="name")items.reverse();
  return{items:items.slice((page-1)*per,page*per),total:items.length,page,pages:Math.max(1,Math.ceil(items.length/per))};
}
async function api(url,opts={}){
  const[u,qs2]=url.split("?");const q=Object.fromEntries(new URLSearchParams(qs2||""));
  const body=opts.body?JSON.parse(opts.body):{};
  if(u==="/api/login")return{ok:true,default_password:false};
  if(u==="/api/logout")return{ok:true};
  if(u==="/api/me")return{ok:true,write_enabled:false,default_password:false};
  if(u==="/api/dashboard"){
    const real=DEMO_FILES.filter(f=>!f.is_dir),counts={},sizes={};
    real.forEach(f=>{counts[f.type]=(counts[f.type]||0)+1;sizes[f.type]=(sizes[f.type]||0)+f.size});
    return{total:1000e9,used:642e9,free:358e9,total_files:real.length,
      total_folders:5,counts,sizes,recent:[...real].sort((a,b)=>b.modified-a.modified).slice(0,12),
      viewed:demoRecent.map(id=>DEMO_FILES.find(f=>f.id===id)).filter(Boolean),write_enabled:false};}
  if(u==="/api/files"){
    let items=[...DEMO_FILES];
    if(q.type)items=items.filter(f=>f.type===q.type);
    else{const rel=(q.path||"").replace(/^\/|\/$/g,""),pre=rel?rel+"/":"";
      items=items.filter(f=>f.rel.startsWith(pre)&&!f.rel.slice(pre.length).includes("/"));}
    if(q.search)items=items.filter(f=>f.name.toLowerCase().includes(q.search.toLowerCase()));
    if(q.ext)items=items.filter(f=>f.ext===q.ext.toLowerCase());
    return demoPage(items,q);}
  if(u==="/api/search"){
    let items=DEMO_FILES.filter(f=>!f.is_dir);
    if(q.q)items=items.filter(f=>(f.name+f.rel).toLowerCase().includes(q.q.toLowerCase()));
    if(q.type)items=items.filter(f=>f.type===q.type);
    if(q.min_size)items=items.filter(f=>f.size>=+q.min_size);
    if(q.max_size)items=items.filter(f=>f.size<=+q.max_size);
    if(q.folder)items=items.filter(f=>f.rel.toLowerCase().includes(q.folder.toLowerCase()));
    return demoPage(items,q);}
  if(u==="/api/shared")return{items:[{root:0,name:"Storage (DEMO)",path:"/srv/.../Storage",exists:true,files:13,size:900000}]};
  if(u==="/api/storage")return{items:[{path:"/srv/.../Storage (DEMO)",total:1000e9,used:642e9,free:358e9}]};
  if(u==="/api/settings")return{storage_paths:["/srv/dev-disk-by-uuid-XXXX/Storage"],enable_write:false,port:8080};
  if(u==="/api/favorites"){
    if(opts.method==="POST"){demoFavs.has(body.path)?demoFavs.delete(body.path):demoFavs.add(body.path);
      localStorage.demoFavs=JSON.stringify([...demoFavs]);return{ok:true,favorite:demoFavs.has(body.path)}}
    return{items:DEMO_FILES.filter(f=>demoFavs.has(f.id))};}
  if(u==="/api/recent"){
    if(opts.method==="POST"){const i=demoRecent.indexOf(body.path);if(i>=0)demoRecent.splice(i,1);
      demoRecent.unshift(body.path);localStorage.demoRecent=JSON.stringify(demoRecent.slice(0,50));return{ok:true}}
    return{items:demoRecent.map(id=>DEMO_FILES.find(f=>f.id===id)).filter(Boolean)};}
  return{ok:true};
}

const post=(u,b)=>api(u,{method:"POST",body:JSON.stringify(b||{})});
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.remove("hidden");
  setTimeout(()=>t.classList.add("hidden"),3200)}
function loading(){$("#content").innerHTML='<div class="loading"><div class="spinner"></div>Loading...</div>'}
function empty(msg){return `<div class="empty">📭<br>${esc(msg||"Nothing here yet")}</div>`}

/* ---------- auth ---------- */
function showLogin(){$("#app").classList.add("hidden");$("#login").classList.remove("hidden")}
async function doLogin(){
  try{const d=await post("/api/login",{password:$("#login-pw").value});
    $("#login").classList.add("hidden");$("#app").classList.remove("hidden");
    if(d.default_password)$("#warn").textContent="⚠️ You are using the default password (admin123). Change it in Settings now.";
    $("#warn").classList.toggle("hidden",!d.default_password);
    init();
  }catch(e){$("#login-err").textContent="Wrong password. Try again."}
}
$("#login-btn").onclick=doLogin;
$("#login-pw").addEventListener("keydown",e=>{if(e.key==="Enter")doLogin()});
$("#logout-btn").onclick=async()=>{await post("/api/logout");location.reload()};
$("#theme-btn").onclick=()=>{document.body.classList.toggle("light");
  localStorage.theme=document.body.classList.contains("light")?"light":"dark"};
if(localStorage.theme==="light")document.body.classList.add("light");
$("#menu-btn").onclick=()=>$("#sidebar").classList.toggle("open");

async function init(){
  try{const me=await api("/api/me");state.write=me.write_enabled;
    $("#mode-badge").textContent=state.write?"✏️ Write mode":"🔒 Read-only";
    $("#app").classList.remove("hidden");$("#login").classList.add("hidden");
    go(location.hash.slice(1)||"dashboard");
  }catch(e){showLogin()}
}

/* ---------- navigation ---------- */
$$("#nav a").forEach(a=>a.onclick=()=>{go(a.dataset.page);$("#sidebar").classList.remove("open")});
function go(page){state.page=page;state.pg=1;state.selected.clear();location.hash=page;
  $$("#nav a").forEach(a=>a.classList.toggle("active",a.dataset.page===page));
  ({dashboard,files:()=>explorer(),photos:()=>gallery("photo","Photos"),
    videos:()=>gallery("video","Videos"),music,documents:()=>gallery("document","Documents"),
    recent:()=>simpleList("/api/recent","Recent Files"),
    favorites:()=>simpleList("/api/favorites","Favorites"),
    shared,storage,settings,admin}[page]||dashboard)();
}

/* ---------- dashboard ---------- */
async function dashboard(){
  loading();
  const d=await api("/api/dashboard");
  const pct=d.total?Math.round(d.used/d.total*100):0;
  const card=(ico,num,lbl)=>`<div class="card"><div class="ico">${ico}</div><div class="num">${num}</div><div class="lbl">${lbl}</div></div>`;
  const colors={photo:"#3b82f6",video:"#ef4444",music:"#a855f7",document:"#22c55e",other:"#f59e0b"};
  const totSize=Object.values(d.sizes).reduce((a,b)=>a+b,0)||1;
  let acc=0;const slices=Object.entries(d.sizes).map(([k,v])=>{
    const a1=acc/totSize*360;acc+=v;const a2=acc/totSize*360;
    return {k,v,a1,a2,c:colors[k]||"#888"}});
  const arc=(cx,cy,r,a1,a2)=>{const p=a=>[cx+r*Math.cos((a-90)*Math.PI/180),cy+r*Math.sin((a-90)*Math.PI/180)];
    const[x1,y1]=p(a1),[x2,y2]=p(a2);return `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${a2-a1>180?1:0} 1 ${x2},${y2} Z`};
  $("#content").innerHTML=`<h2 class="page">🏠 Dashboard</h2>
   <div class="cards">
    ${card("💾",fmtSize(d.total),"Total Storage")}${card("📦",fmtSize(d.used),"Used Storage")}
    ${card("🆓",fmtSize(d.free),"Free Storage")}${card("🗂️",d.total_files,"Total Files")}
    ${card("📁",d.total_folders,"Total Folders")}${card("🖼️",d.counts.photo||0,"Photos")}
    ${card("🎬",d.counts.video||0,"Videos")}${card("📄",d.counts.document||0,"Documents")}
   </div>
   <div class="grid2">
    <div class="card"><h3>Storage Usage</h3><div class="bar"><div style="width:${pct}%"></div></div>
     <div class="lbl">${fmtSize(d.used)} of ${fmtSize(d.total)} used (${pct}%)</div>
     <h3 style="margin-top:18px">Recently Viewed</h3>${fileRows(d.viewed)}</div>
    <div class="card"><h3>File Type Distribution</h3>
     <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">
      <svg width="170" height="170" viewBox="0 0 170 170">${slices.map(s=>
        `<path d="${arc(85,85,78,s.a1,Math.max(s.a2,s.a1+.1))}" fill="${s.c}"/>`).join("")}</svg>
      <div class="legend" style="flex:1">${slices.map(s=>
        `<div><span><span class="dot" style="background:${s.c}"></span>${s.k}</span><b>${fmtSize(s.v)}</b></div>`).join("")||"No files"}</div>
     </div></div>
   </div>
   <h3 style="margin-bottom:12px">Recent Files</h3>${fileGrid(d.recent)}`;
  bindCards(d.recent);
}
function fileRows(items){
  if(!items.length)return empty("Nothing viewed yet");
  return items.map(f=>`<div class="track" data-open="${esc(f.id)}"><span>${ICON[f.type]} ${esc(f.name)}</span><span>${fmtSize(f.size)}</span></div>`).join("");
}

/* ---------- file cards ---------- */
function cardHTML(f){
  const thumb=(f.type==="photo"||f.type==="video")
    ?`<img class="thumb" loading="lazy" src="${thumbUrl(f)}" alt="">`
    :`<div class="bigico">${ICON[f.type]||"📦"}</div>`;
  return `<div class="filecard" data-id="${esc(f.id)}">
    <input type="checkbox" class="sel" ${state.selected.has(f.id)?"checked":""}>
    <button class="fav" title="Favorite">☆</button>${thumb}
    <div class="fname">${esc(f.name)}</div>
    <div class="fmeta">${f.is_dir?"Folder":fmtSize(f.size)+" • "+esc(f.ext.toUpperCase())}<br>${fmtDate(f.modified)}</div></div>`;
}
function fileGrid(items){
  if(!items.length)return empty();
  if(state.view==="list")
    return `<table class="list"><tr><th></th><th>Name</th><th>Size</th><th>Type</th><th>Modified</th></tr>${
      items.map(f=>`<tr data-id="${esc(f.id)}"><td>${ICON[f.type]}</td><td>${esc(f.name)}</td>
      <td>${f.is_dir?"—":fmtSize(f.size)}</td><td>${esc(f.ext||"folder")}</td><td>${fmtDate(f.modified)}</td></tr>`).join("")}</table>`;
  return `<div class="filegrid">${items.map(cardHTML).join("")}</div>`;
}
function bindCards(items){
  state.items=items;
  $$("[data-id]").forEach(el=>{
    const f=items.find(x=>x.id===el.dataset.id);if(!f)return;
    el.onclick=e=>{
      if(e.target.classList.contains("sel")){
        e.target.checked?state.selected.add(f.id):state.selected.delete(f.id);
        el.classList.toggle("selected",e.target.checked);return}
      if(e.target.classList.contains("fav")){
        post("/api/favorites",{path:f.id}).then(d=>{e.target.textContent=d.favorite?"⭐":"☆";
          toast(d.favorite?"Added to favorites":"Removed from favorites")});return}
      openItem(f,items);
    }});
  $$("[data-open]").forEach(el=>el.onclick=()=>{
    const f=items.find(x=>x.id===el.dataset.open);if(f)openItem(f,items)});
}
function toolbar(extra=""){
  return `<div class="toolbar">
    <input id="f-search" placeholder="Search by name..." value="${esc(state.search||"")}">
    <input id="f-ext" placeholder="Ext (mp4)" size="8" value="${esc(state.ext||"")}">
    <select id="f-sort"><option value="name">Sort: Name</option><option value="size">Sort: Size</option>
     <option value="date">Sort: Date</option></select>
    <select id="f-order"><option value="asc">Ascending</option><option value="desc">Descending</option></select>
    <button class="btn" id="f-apply">Apply</button>
    <button class="btn" id="f-view">${state.view==="grid"?"☰ List":"▦ Grid"}</button>
    ${state.write?`<button class="btn" id="f-upload">⬆ Upload</button>
      <button class="btn" id="f-mkdir">📁 New Folder</button>
      <button class="btn danger" id="f-delete">🗑 Delete selected</button>
      <input type="file" id="f-file" multiple class="hidden">`:""}
    ${extra}</div>`;
}
function bindToolbar(reload){
  $("#f-sort").value=state.sort;$("#f-order").value=state.order;
  $("#f-apply").onclick=()=>{state.search=$("#f-search").value;state.ext=$("#f-ext").value;
    state.sort=$("#f-sort").value;state.order=$("#f-order").value;state.pg=1;reload()};
  $("#f-view").onclick=()=>{state.view=state.view==="grid"?"list":"grid";
    localStorage.view=state.view;reload()};
  if(state.write){
    $("#f-upload").onclick=()=>$("#f-file").click();
    $("#f-file").onchange=async e=>{
      const fd=new FormData();[...e.target.files].forEach(f=>fd.append("file",f));
      const r=await fetch(`/api/fs/upload?path=${encodeURIComponent(state.root+":"+state.path)}`,
        {method:"POST",body:fd});
      const d=await r.json();toast(r.ok?("Uploaded: "+d.saved.join(", ")):(d.error||"Upload failed"));reload()};
    $("#f-mkdir").onclick=async()=>{const name=prompt("Folder name:");if(!name)return;
      await post("/api/fs/mkdir",{path:state.root+":"+state.path,name});reload()};
    $("#f-delete").onclick=async()=>{
      if(!state.selected.size)return toast("Select files first");
      if(!confirm(`Delete ${state.selected.size} item(s)? This cannot be undone.`))return;
      await post("/api/fs/delete",{paths:[...state.selected],confirm:true});
      state.selected.clear();toast("Deleted");reload()};
  }
}
function pager(d,reload){
  return `<div class="pager"><button class="btn" id="pg-prev" ${d.page<=1?"disabled":""}>‹ Prev</button>
   <span>Page ${d.page} / ${d.pages} (${d.total} items)</span>
   <button class="btn" id="pg-next" ${d.page>=d.pages?"disabled":""}>Next ›</button></div>`;
}
function bindPager(d,reload){
  const p=$("#pg-prev"),n=$("#pg-next");
  if(p)p.onclick=()=>{state.pg--;reload()};
  if(n)n.onclick=()=>{state.pg++;reload()};
}
const qs=o=>Object.entries(o).filter(([,v])=>v!==""&&v!=null)
  .map(([k,v])=>k+"="+encodeURIComponent(v)).join("&");

/* ---------- explorer ---------- */
async function explorer(){
  loading();
  const d=await api("/api/files?"+qs({root:state.root,path:state.path,search:state.search,
    ext:state.ext,sort:state.sort,order:state.order,page:state.pg,per_page:60}));
  const parts=state.path?state.path.split("/"):[];
  let crumbs=`<a data-crumb="">🏠 Root ${state.root}</a>`;
  parts.forEach((p,i)=>crumbs+=` / <a data-crumb="${esc(parts.slice(0,i+1).join("/"))}">${esc(p)}</a>`);
  $("#content").innerHTML=`<h2 class="page">🗂️ All Files</h2>
    <div class="crumbs">${crumbs}</div>${toolbar()}${fileGrid(d.items)}${pager(d)}`;
  $$("[data-crumb]").forEach(a=>a.onclick=()=>{state.path=a.dataset.crumb;state.pg=1;explorer()});
  bindToolbar(explorer);bindCards(d.items);bindPager(d,explorer);
}
async function gallery(type,title){
  loading();
  const d=await api("/api/files?"+qs({type,search:state.search,ext:state.ext,
    sort:state.sort,order:state.order,page:state.pg,per_page:60}));
  $("#content").innerHTML=`<h2 class="page">${ICON[type]} ${title}</h2>${toolbar()}${fileGrid(d.items)}${pager(d)}`;
  bindToolbar(()=>gallery(type,title));bindCards(d.items);bindPager(d,()=>gallery(type,title));
}
async function simpleList(url,title){
  loading();const d=await api(url);
  $("#content").innerHTML=`<h2 class="page">${title}</h2>${fileGrid(d.items)}`;
  bindCards(d.items);
}

/* ---------- music ---------- */
async function music(){
  loading();
  const d=await api("/api/files?"+qs({type:"music",search:state.search,page:1,per_page:200}));
  const tracks=d.items;let cur=-1;
  $("#content").innerHTML=`<h2 class="page">🎵 Music</h2>
   <div class="player"><b id="now">Select a track</b>
    <div class="row"><button class="btn primary" id="m-play">▶ Play demo tone</button><span id="m-time">0:00 / 0:30</span></div><input type="range" id="m-seek" min="0" max="30" step="0.1" value="0" style="width:100%">
    <div class="row"><button class="btn" id="m-prev">⏮ Prev</button>
    <button class="btn" id="m-next">⏭ Next</button>
    <label>Volume <input type="range" id="m-vol" min="0" max="1" step="0.05" value="0.9"></label></div></div>
   ${toolbar()}<div class="panel" style="padding:6px">${tracks.length?tracks.map((f,i)=>
     `<div class="track" data-track="${i}"><span>🎵 ${esc(f.name)}</span><span>${fmtSize(f.size)}</span></div>`).join(""):empty("No music found")}</div>`;
  bindToolbar(music);
  const fmtT=t=>Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0");
  const sync=()=>{const sk=$("#m-seek");if(!sk)return;sk.value=TonePlayer.elapsed();
    $("#m-time").textContent=fmtT(TonePlayer.elapsed())+" / 0:30";
    $("#m-play").textContent=TonePlayer.playing?"⏸ Pause":"▶ Play demo tone"};
  document.addEventListener("tone-progress",sync);
  const play=i=>{if(i<0||i>=tracks.length)return;cur=i;TonePlayer.offset=0;
    TonePlayer.notes=i%2?[220,261.6,329.6,440,329.6,261.6]:[261.6,329.6,392,523.3,392,329.6];
    $("#now").textContent="🎵 "+tracks[i].name+" (WebAudio demo tone)";TonePlayer.play();sync();
    post("/api/recent",{path:tracks[i].id});
    $$("[data-track]").forEach((el,j)=>el.classList.toggle("playing",j===i))};
  $$("[data-track]").forEach(el=>el.onclick=()=>play(+el.dataset.track));
  $("#m-play").onclick=()=>{if(cur<0)return play(0);
    TonePlayer.playing?TonePlayer.pause():TonePlayer.play();sync()};
  $("#m-seek").oninput=e=>TonePlayer.seek(+e.target.value);
  $("#m-prev").onclick=()=>play(cur-1);$("#m-next").onclick=()=>play(cur+1);
  $("#m-vol").oninput=e=>TonePlayer.setVolume(+e.target.value);
}

/* ---------- search ---------- */
async function doSearch(){
  const q=$("#global-search").value,type=$("#search-type").value;
  loading();
  const d=await api("/api/search?"+qs({q,type,page:state.pg,per_page:60,sort:state.sort,order:state.order}));
  $("#content").innerHTML=`<h2 class="page">🔎 Search: ${esc(q)}</h2>
   <div class="toolbar">
    <input id="s-min" type="number" placeholder="Min size (bytes)">
    <input id="s-max" type="number" placeholder="Max size (bytes)">
    <input id="s-folder" placeholder="Folder contains...">
    <button class="btn" id="s-apply">Filter</button></div>
   ${fileGrid(d.items)}${pager(d)}`;
  $("#s-apply").onclick=async()=>{
    const d2=await api("/api/search?"+qs({q,type,min_size:$("#s-min").value,
      max_size:$("#s-max").value,folder:$("#s-folder").value,page:1,per_page:60}));
    $("#content").querySelector(".filegrid,table,.empty")?.remove();
    $("#content").insertAdjacentHTML("beforeend",fileGrid(d2.items));bindCards(d2.items)};
  bindCards(d.items);bindPager(d,doSearch);
}
$("#search-btn").onclick=()=>{state.pg=1;doSearch()};
$("#global-search").addEventListener("keydown",e=>{if(e.key==="Enter"){state.pg=1;doSearch()}});

/* ---------- shared / storage ---------- */
async function shared(){
  loading();const d=await api("/api/shared");
  $("#content").innerHTML=`<h2 class="page">📁 Shared Folders</h2><div class="cards">${
    d.items.map(s=>`<div class="card" data-root="${s.root}" style="cursor:pointer">
      <div class="ico">📁</div><div class="num">${esc(s.name)}</div>
      <div class="lbl">${esc(s.path)}<br>${s.exists?`${s.files} files • ${fmtSize(s.size)}`:"⚠️ path not found"}</div></div>`).join("")}</div>`;
  $$("[data-root]").forEach(el=>el.onclick=()=>{state.root=+el.dataset.root;state.path="";go("files")});
}
async function storage(){
  loading();const d=await api("/api/storage");
  $("#content").innerHTML=`<h2 class="page">💾 Storage Information</h2>${
    d.items.map(s=>s.error?`<div class="panel">⚠️ ${esc(s.path)} — ${esc(s.error)}</div>`
    :`<div class="panel"><h3>${esc(s.path)}</h3>
      <div class="bar"><div style="width:${Math.round(s.used/s.total*100)}%"></div></div>
      <div class="lbl">Total ${fmtSize(s.total)} • Used ${fmtSize(s.used)} • Free ${fmtSize(s.free)}</div></div>`).join("")}`;
}

/* ---------- settings / admin ---------- */
async function settings(){
  loading();const s=await api("/api/settings");
  $("#content").innerHTML=`<h2 class="page">⚙️ Settings</h2>
   <div class="panel"><h3>Storage Paths</h3>
    <label>One folder path per line (your OMV share mount paths)</label>
    <textarea id="set-paths" rows="4">${esc(s.storage_paths.join("\n"))}</textarea>
    <label><input type="checkbox" id="set-write" ${s.enable_write?"checked":""}>
     Enable write operations (upload / rename / move / delete). Off = read-only (recommended).</label>
    <div class="row"><button class="btn primary" id="set-save">Save Settings</button></div>
    <p class="lbl" style="margin-top:10px">Port: ${s.port} • Access: http://SERVER-IP:${s.port} (LAN only)</p></div>
   <div class="panel"><h3>Change Admin Password</h3>
    <label>Current password</label><input type="password" id="pw-cur">
    <label>New password (min 6 characters)</label><input type="password" id="pw-new">
    <div class="row"><button class="btn primary" id="pw-save">Change Password</button></div></div>`;
  $("#set-save").onclick=async()=>{
    await post("/api/settings",{storage_paths:$("#set-paths").value.split("\n"),
      enable_write:$("#set-write").checked});
    toast("Settings saved. Reloading...");setTimeout(()=>location.reload(),700)};
  $("#pw-save").onclick=async()=>{
    try{await post("/api/password",{current:$("#pw-cur").value,new:$("#pw-new").value});
      toast("Password changed");$("#warn").classList.add("hidden")}
    catch(e){toast(e.message)}};
}
async function admin(){
  loading();const[d,s]=await Promise.all([api("/api/dashboard"),api("/api/settings")]);
  $("#content").innerHTML=`<h2 class="page">🛡️ Admin Panel</h2>
   <div class="cards">
    <div class="card"><div class="ico">🔒</div><div class="num">${s.enable_write?"Write":"Read-only"}</div><div class="lbl">File operations mode</div></div>
    <div class="card"><div class="ico">🗂️</div><div class="num">${d.total_files}</div><div class="lbl">Indexed files</div></div>
    <div class="card"><div class="ico">📁</div><div class="num">${s.storage_paths.length}</div><div class="lbl">Storage roots</div></div>
   </div>
   <div class="panel"><h3>Security</h3>
    <p class="lbl">• LAN only — do not port-forward this app to the internet.<br>
    • Admin login required for every API. Passwords are hashed (PBKDF2).<br>
    • Only configured storage paths are accessible; directory traversal is blocked.<br>
    • Read-only by default. Enable write in Settings only when needed.</p>
    <div class="row"><button class="btn" id="adm-rescan">🔄 Rescan storage</button>
    <button class="btn" onclick="go('settings')">⚙️ Open Settings</button></div></div>`;
  $("#adm-rescan").onclick=async()=>{await api("/api/files?refresh=1");toast("Storage rescanned")};
}

/* ---------- viewer ---------- */
function openItem(f,list){
  if(f.is_dir){state.root=f.root;state.path=f.rel;state.pg=1;go("files");return}
  post("/api/recent",{path:f.id});
  const media=list.filter(x=>!x.is_dir);
  state.viewer={list:media,i:media.findIndex(x=>x.id===f.id),zoom:1,timer:null};
  $("#viewer").classList.remove("hidden");showViewer();
}
function showViewer(){
  const{list,i}=state.viewer,f=list[i];if(!f)return;
  $("#viewer-title").textContent=`${ICON[f.type]} ${f.name}  (${fmtSize(f.size)})`;
  const url=thumbUrl(f);
  const body=$("#viewer-body");state.viewer.zoom=1;
  clearInterval(state.viewer.timer);
  if(f.type==="photo")body.innerHTML=`<img src="${url}" alt="${esc(f.name)}">`;
  else if(f.type==="video"){
    if(["mkv","avi"].includes(f.ext))
      body.innerHTML=`<div style="color:#fff;text-align:center;padding:30px">
        ⚠️ .${esc(f.ext.toUpperCase())} usually cannot play in browsers.<br><br>
        <button class="btn primary" onclick="downloadDemo(state.viewer.list[state.viewer.i])">⬇ Download demo file</button></div>`;
    else{body.innerHTML=`<div style="text-align:center;color:#fff;width:min(900px,96vw)">
      <canvas id="demo-video" width="880" height="495" style="width:100%;border-radius:14px;background:#111827"></canvas>
      <div class="row" style="justify-content:center;align-items:center">
       <button class="btn primary" id="dv-play">⏸ Pause</button>
       <span id="dv-time">0:00 / 0:30</span>
       ${[0.5,1,1.5,2].map(x=>`<button class="btn" data-speed="${x}">${x}x</button>`).join("")}
      </div>
      <input type="range" id="dv-seek" min="0" max="30" step="0.1" value="0" style="width:100%">
      <p style="color:#93a1bb">DEMO animated canvas — real video streams from your OMV server in the full app.</p></div>`;
      const cv=body.querySelector("#demo-video"),ctx=cv.getContext("2d");
      let playing=true,speed=1,t0=performance.now(),base=+localStorage.getItem("resume:"+f.id)||0;
      if(base>=30)base=0;
      const elapsed=()=>Math.min(30,base+(playing?(performance.now()-t0)/1000*speed:0));
      const draw=()=>{const t=elapsed(),W=cv.width,H=cv.height;
        const g=ctx.createLinearGradient(0,0,0,H);
        g.addColorStop(0,"#111827");g.addColorStop(.6,"#312e81");g.addColorStop(1,"#7c3aed");
        ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
        ctx.fillStyle="#f0abfc";ctx.beginPath();
        ctx.arc(W*.76,110+Math.sin(t)*8,52,0,7);ctx.fill();
        ctx.fillStyle="#1e1b4b";ctx.beginPath();ctx.moveTo(0,350);
        ctx.quadraticCurveTo(220,265+Math.sin(t*1.3)*10,460,340);
        ctx.quadraticCurveTo(680,405,880,320);ctx.lineTo(880,495);ctx.lineTo(0,495);ctx.fill();
        ctx.fillStyle="rgba(255,255,255,.9)";
        for(let i=0;i<40;i++){ctx.beginPath();
          ctx.arc((i*173+t*22)%W,(i*97)%230,2,0,7);ctx.fill()}
        ctx.fillStyle="#fff";ctx.font="bold 44px sans-serif";
        ctx.fillText("SMB CLOUD · DEMO VIDEO",42,92);
        ctx.font="26px sans-serif";ctx.fillStyle="#e9d5ff";
        ctx.fillText("Animated placeholder — no video file in this demo",42,132);
        const ft=x=>Math.floor(x/60)+":"+String(Math.floor(x%60)).padStart(2,"0");
        const tm=body.querySelector("#dv-time"),sk=body.querySelector("#dv-seek");
        if(tm)tm.textContent=ft(t)+" / 0:30";if(sk&&document.activeElement!==sk)sk.value=t;
        localStorage.setItem("resume:"+f.id,t);
        if(t>=30){playing=false;const b=body.querySelector("#dv-play");if(b)b.textContent="▶ Play"}
        if(document.body.contains(cv))requestAnimationFrame(draw)};
      requestAnimationFrame(draw);
      body.querySelector("#dv-play").onclick=e=>{
        if(playing){base=elapsed();playing=false;e.target.textContent="▶ Play"}
        else{if(base>=30)base=0;t0=performance.now();playing=true;e.target.textContent="⏸ Pause"}};
      body.querySelector("#dv-seek").oninput=e=>{base=+e.target.value;t0=performance.now()};
      body.querySelectorAll("[data-speed]").forEach(b=>b.onclick=()=>{
        base=elapsed();t0=performance.now();speed=+b.dataset.speed});}}
  else if(f.type==="music"){body.innerHTML=`<div style="text-align:center;color:#fff">
      <div style="font-size:80px">🎵</div><p>${esc(f.name)}</p>
      <p style="color:#93a1bb">WebAudio demo tone — no audio file in this demo.</p>
      <div class="row" style="justify-content:center"><button class="btn primary" id="mv-play">⏸ Pause</button>
      <span id="mv-time">0:00 / 0:30</span></div>
      <input type="range" id="mv-seek" min="0" max="30" step="0.1" value="0" style="width:min(560px,90vw)"></div>`;
    TonePlayer.offset=0;TonePlayer.play();
    const ft=x=>Math.floor(x/60)+":"+String(Math.floor(x%60)).padStart(2,"0");
    const sync=()=>{const sk=body.querySelector("#mv-seek");if(!sk)return;
      sk.value=TonePlayer.elapsed();
      body.querySelector("#mv-time").textContent=ft(TonePlayer.elapsed())+" / 0:30";
      body.querySelector("#mv-play").textContent=TonePlayer.playing?"⏸ Pause":"▶ Play"};
    document.addEventListener("tone-progress",sync);
    body.querySelector("#mv-play").onclick=()=>{
      TonePlayer.playing?TonePlayer.pause():TonePlayer.play();sync()};
    body.querySelector("#mv-seek").oninput=e=>TonePlayer.seek(+e.target.value);}
  else if(f.ext==="pdf"||["txt","md","csv"].includes(f.ext)){
    body.innerHTML=`<div style="background:#fff;color:#16203a;border-radius:14px;padding:34px;max-width:820px;width:96%;min-height:60vh">
      <div style="font-size:13px;color:#64748b;margin-bottom:14px">${f.ext==="pdf"?"📄 PDF preview":"📄 Text preview"} · DEMO inline text</div>
      <pre style="white-space:pre-wrap;font-family:Georgia,serif;font-size:17px;line-height:1.65;color:#16203a">${esc(DOC_TEXT[f.name]||"Sample document text.")}</pre></div>`}
  else body.innerHTML=`<div style="color:#fff;text-align:center;padding:30px">
      <div style="font-size:70px">${ICON[f.type]}</div><p>${esc(f.name)}</p>
      <p style="color:#93a1bb">Preview not available for .${esc(f.ext)} files.</p><br>
      <button class="btn primary" onclick="downloadDemo(state.viewer.list[state.viewer.i])">⬇ Download demo file</button></div>`;
  $("#v-download").onclick=()=>downloadDemo(f);
}
$("#v-close").onclick=()=>{$("#viewer").classList.add("hidden");
  $("#viewer-body").innerHTML="";clearInterval(state.viewer.timer)};
$("#v-prev").onclick=()=>{const v=state.viewer;v.i=(v.i-1+v.list.length)%v.list.length;showViewer()};
$("#v-next").onclick=()=>{const v=state.viewer;v.i=(v.i+1)%v.list.length;showViewer()};
$("#v-zoom-in").onclick=()=>{state.viewer.zoom=Math.min(4,state.viewer.zoom+.25);
  const im=$("#viewer-body img");if(im)im.style.transform=`scale(${state.viewer.zoom})`};
$("#v-zoom-out").onclick=()=>{state.viewer.zoom=Math.max(.25,state.viewer.zoom-.25);
  const im=$("#viewer-body img");if(im)im.style.transform=`scale(${state.viewer.zoom})`};
$("#v-slideshow").onclick=e=>{
  if(state.viewer.timer){clearInterval(state.viewer.timer);state.viewer.timer=null;
    e.target.textContent="▶ Slideshow"}
  else{state.viewer.timer=setInterval(()=>$("#v-next").click(),3500);
    e.target.textContent="⏸ Stop"}};
document.addEventListener("keydown",e=>{
  if($("#viewer").classList.contains("hidden"))return;
  if(e.key==="Escape")$("#v-close").click();
  if(e.key==="ArrowRight")$("#v-next").click();
  if(e.key==="ArrowLeft")$("#v-prev").click()});

init();
