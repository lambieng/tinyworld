/* No-code editor; owner authentication and publishing via GitHub. */
(() => {
 "use strict";
 const $=id=>document.getElementById(id);
 const clone=v=>JSON.parse(JSON.stringify(v));
 const node=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el;};
 const MAX_FILE=50*1024*1024, MAX_EXPORT=80*1024*1024;
 const base=location.protocol==="file:"?location.pathname.replace(/\/(?:index|about|learning|journey|admin)\.html$/,"/"):location.pathname.replace(/[^/]*$/,"");
 const key="wonderland-portfolio-draft-v3:"+base;
 const original=clone(window.WONDERLAND);
 const preview=document.body.dataset.preview==="true";
 // Capture pristine markup before any dynamic rendering. Exporting a standalone HTML file
 // uses this template and replaces only the data script, never the live editor DOM.
 let htmlTemplate="";
 const defaults={title:"My Tiny",accent:"World",intro:"Thế giới nhỏ bé, những ước mơ không nhỏ.",footer:"Cảm ơn vì đã ghé qua!"};
 // Detect supported links; never load third-party players until a listener clicks.
 function musicSource(value,{local=false}={}){
  const src=typeof value==="string"?value.trim():"";if(!src)return null;
  if(/^data:audio\/[a-z0-9.+-]+;base64,/i.test(src)||local&&src.startsWith("blob:"))return {kind:"audio",src};
  if(/^assets\/music\/[a-z0-9_.-]+\.(mp3|wav|ogg|oga|m4a|aac|flac|opus)$/i.test(src))return {kind:"audio",src};
  let u;try{u=new URL(src)}catch{return null}
  if(u.protocol!=="https:"||u.username||u.password)return null;
  const host=u.hostname.toLowerCase().replace(/^www\./,"");
  if(host==="open.spotify.com"){
   const m=u.pathname.match(/^\/(?:intl-[a-z-]+\/)?(?:embed\/)?(track|album|playlist|episode|show)\/([A-Za-z0-9]+)\/?$/);
   if(!m)return null;return {kind:"spotify",src:"https://open.spotify.com/"+m[1]+"/"+m[2],embed:"https://open.spotify.com/embed/"+m[1]+"/"+m[2],height:m[1]==="track"||m[1]==="episode"?152:352};
  }
  if(["youtube.com","m.youtube.com","youtu.be","youtube-nocookie.com"].includes(host)){
   const id=host==="youtu.be"?u.pathname.split("/")[1]:u.searchParams.get("v")||u.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]{11})/)?.[1];
   const list=u.searchParams.get("list");if(/^[\w-]{11}$/.test(id||""))return {kind:"youtube",src:"https://www.youtube.com/watch?v="+id,embed:"https://www.youtube-nocookie.com/embed/"+id,height:190};
   if(/^[\w-]{8,100}$/.test(list||""))return {kind:"youtube",src:"https://www.youtube.com/playlist?list="+list,embed:"https://www.youtube-nocookie.com/embed/videoseries?list="+list,height:190};
   return null;
  }
  if(["spotify.com","spotify.link","youtube.com","music.youtube.com","soundcloud.com","on.soundcloud.com"].includes(host))return null;
  return {kind:"audio",src};
 }
 const sourceLabel=source=>source?.kind==="spotify"?"Spotify":source?.kind==="youtube"?"YouTube":source?.kind==="audio"?"Tệp âm thanh / link trực tiếp":"Chưa có link hợp lệ";
 function normalizeMusic(raw){return raw.filter(p=>p&&Array.isArray(p.tracks)).map(p=>({name:typeof p.name==="string"?p.name:"Playlist",icon:typeof p.icon==="string"?p.icon:"♫",mood:typeof p.mood==="string"?p.mood:"",tracks:p.tracks.filter(t=>t&&typeof t==="object"&&!t.local).map(t=>({title:typeof t.title==="string"?t.title:"",src:typeof t.src==="string"?t.src:"",...(typeof t.fileName==="string"?{fileName:t.fileName}:{})}))}));}
 function normalise(data){
  if(!data||typeof data!=="object"||!data.profile||!Array.isArray(data.works)||!Array.isArray(data.reflections)||!Array.isArray(data.playlists)||!Array.isArray(data.messages))throw Error("Tệp sao lưu không đúng định dạng.");
  if(!Array.isArray(data.profile.goals)||!Array.isArray(data.profile.tags))throw Error("Tệp hồ sơ không hợp lệ.");
  const d=clone(data);d.home={...defaults,...d.home};d.design={palette:"forest",heroAlign:"left",workColumns:"3",...d.design};d.socials={facebook:"",instagram:"",spotify:"",...d.socials};
  d.profile.goals=d.profile.goals.filter(x=>x&&typeof x==="object");d.reflections=d.reflections.filter(x=>x&&typeof x==="object");
  d.works=d.works.filter(x=>x&&typeof x==="object").map(x=>({...x,layout:["story","gallery","split"].includes(x.layout)?x.layout:"story",gallery:Array.isArray(x.gallery)?x.gallery.filter(y=>y&&typeof y.src==="string"):[],blocks:Array.isArray(x.blocks)?x.blocks.filter(y=>y&&typeof y==="object"):[],attachments:Array.isArray(x.attachments)?x.attachments.filter(y=>y&&typeof y.name==="string"&&typeof y.src==="string"):[]}));
  d.canvases=window.TinyBuilder.normalizeAll(d.canvases);
  d.playlists=normalizeMusic(d.playlists);
  return d;
 }
 function openDB(){
  return new Promise((resolve,reject)=>{if(!window.indexedDB){reject(Error("IndexedDB unavailable"));return;}const q=indexedDB.open("WonderlandPortfolio",1);q.onupgradeneeded=()=>q.result.createObjectStore("drafts");q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);q.onblocked=()=>reject(Error("Database blocked"));});
 }
 async function dbAction(mode,action){
  const db=await openDB();
  return new Promise((resolve,reject)=>{const tx=db.transaction("drafts",mode),req=action(tx.objectStore("drafts"));tx.oncomplete=()=>{db.close();resolve(req.result)};tx.onerror=()=>{db.close();reject(tx.error)};tx.onabort=()=>{db.close();reject(tx.error||Error("Storage aborted"))}});
 }
 async function read(){
  if(preview&&!htmlTemplate)htmlTemplate="<!DOCTYPE html>\n"+document.documentElement.outerHTML;
  return normalise(original);
 }
 async function storedDraft(){
  let data;try{data=await dbAction("readonly",s=>s.get(key));}catch{}
  if(!data)try{const raw=localStorage.getItem(key);if(raw)data=JSON.parse(raw)}catch{}
  try{return data?normalise(data):null}catch{return null}
 }
 async function save(data){
  try{await dbAction("readwrite",s=>s.put(data,key));try{localStorage.removeItem(key)}catch{}return true;}catch{}
  try{localStorage.setItem(key,JSON.stringify(data));return true;}catch{return false}
 }
 async function clear(){try{await dbAction("readwrite",s=>s.delete(key))}catch{}try{localStorage.removeItem(key)}catch{}}
 function dataCode(data){return "window.WONDERLAND = "+JSON.stringify(data,null,2).replace(/</g,"\\u003c")+";\n"}
 const size=data=>new Blob([dataCode(data)]).size;
 function download(name,text,type){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
 function readFile(file){return new Promise((resolve,reject)=>{if(file.size>MAX_FILE){reject(Error("Tệp vượt 50 MB. Hãy nén tệp hoặc sử dụng đường dẫn."));return;}const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(Error("Không đọc được tệp."));r.readAsDataURL(file)})}
 const API="https://api.github.com";
 function enc(text){const bytes=new TextEncoder().encode(text);let out="";for(let i=0;i<bytes.length;i+=0x8000)out+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(out)}
 function decode(b64){return new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g,"")),c=>c.charCodeAt(0)))}
 async function github(path,token,{method="GET",body,raw=false,object=false}={}){
  const headers={Accept:raw?"application/vnd.github.raw+json":object?"application/vnd.github.object+json":"application/vnd.github+json",Authorization:"Bearer "+token,"X-GitHub-Api-Version":"2022-11-28"};if(body)headers["Content-Type"]="application/json";
  let res;try{res=await fetch(API+path,{method,headers,body:body?JSON.stringify(body):undefined,cache:"no-store",credentials:"omit",redirect:"error"})}catch{throw Error("Không kết nối được GitHub. Kiểm tra kết nối mạng hoặc mở website trực tuyến.")}
  if(!res.ok){const messages={401:"Token không hợp lệ hoặc đã hết hạn.",403:"Không đủ quyền. Kiểm tra Contents: Read and write và quyền repository.",404:"Không tìm thấy repository, nhánh hoặc file content.js.",409:"Có thay đổi từ nơi khác. Hãy đăng xuất rồi đăng nhập lại.",422:"GitHub từ chối cập nhật; kiểm tra nhánh và quyền ghi."};throw Error(messages[res.status]||"GitHub trả lỗi "+res.status+".")}
  return raw?res.text():res.json();
 }
 function repoPath(owner,repo){return "/repos/"+encodeURIComponent(owner)+"/"+encodeURIComponent(repo)}
 function contentPath(session){return session.path+"/contents/content.js?ref="+encodeURIComponent(session.branch)}
 function parseRemote(code){
  const m=code.trim().match(/^window\.WONDERLAND\s*=\s*([\s\S]*?);?\s*$/);
  if(!m)throw Error("Repository chưa có cấu trúc portfolio mới. Hãy tải bộ mã nguồn phiên bản mới lên một lần.");
  try{return normalise(JSON.parse(m[1].replace(/;\s*$/,"")))}catch{throw Error("Repository chưa có content.js đúng phiên bản. Hãy tải bộ mã nguồn mới lên một lần.")}
 }
 // Uploaded media are written as separate Git blobs; existing external URLs are unchanged.
 const MEDIA_EXT={
  "image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif","image/avif":"avif","image/bmp":"bmp","image/x-icon":"ico",
  "audio/mpeg":"mp3","audio/mp3":"mp3","audio/wav":"wav","audio/x-wav":"wav","audio/wave":"wav","audio/ogg":"ogg","audio/opus":"opus","audio/mp4":"m4a","audio/x-m4a":"m4a","audio/aac":"aac","audio/flac":"flac","audio/x-flac":"flac",
  "video/mp4":"mp4","video/webm":"webm","video/ogg":"ogg",
  "application/pdf":"pdf","application/msword":"doc","application/vnd.openxmlformats-officedocument.wordprocessingml.document":"docx",
  "application/vnd.ms-powerpoint":"ppt","application/vnd.openxmlformats-officedocument.presentationml.presentation":"pptx",
  "application/vnd.ms-excel":"xls","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":"xlsx",
  "text/plain":"txt","text/csv":"csv","application/zip":"zip","application/x-zip-compressed":"zip"
 };
 const mediaKeys=new Set(["src","image","photo","video","file"]);
 const allowedExt=new Set(Object.values(MEDIA_EXT));
 function classifyMedia(mime,filename){
  const fallback=String(filename||"").toLowerCase().match(/\.([a-z0-9]+)$/)?.[1]||"";
  const ext=MEDIA_EXT[mime]||((mime==="application/octet-stream"||!mime)&&allowedExt.has(fallback)?fallback:"");
  if(!ext)return null;
  const dir=/^(mp3|wav|ogg|opus|m4a|aac|flac)$/.test(ext)&&!mime.startsWith("video/")?"music":/^(jpg|png|webp|gif|avif|bmp|ico)$/.test(ext)?"images":/^(mp4|webm|ogg)$/.test(ext)?"videos":"documents";
  return {ext,dir};
 }
 async function splitMedia(data,uploadBlob,progress=()=>{}){
  const copy=clone(data),jobs=[];
  function visit(obj){
   if(!obj||typeof obj!=="object")return;
   for(const [key,val] of Object.entries(obj)){
    if(mediaKeys.has(key)&&typeof val==="string"&&val.startsWith("data:")){
     const match=val.match(/^data:([^;,]*);base64,([A-Za-z0-9+/=\s]+)$/);
     const filename=obj[key+"Name"]||obj.fileName||obj.name||"";
     if(!match)throw Error("Tệp nhúng không hợp lệ: "+(filename||key));
     const mime=match[1].toLowerCase(),type=classifyMedia(mime,filename);
     if(!type)throw Error("Chưa hỗ trợ tách tệp "+(filename||mime)+". Hãy dùng MP3, MP4, ảnh PNG/JPG/WebP, PDF hoặc tài liệu Office thông dụng.");
     const b64=match[2].replace(/\s/g,"");
     const bytes=Math.floor(b64.length*3/4)-(b64.endsWith("==")?2:b64.endsWith("=")?1:0);
     if(bytes>MAX_FILE)throw Error("Tệp vượt 50 MB: "+(filename||key));
     jobs.push({obj,key,b64,type,filename});
    }else if(val&&typeof val==="object")visit(val);
   }
  }
  visit(copy);
  const seen=new Map(),entries=new Map();
  for(let i=0;i<jobs.length;i++){
   const j=jobs[i];
   progress(i+1,jobs.length,j.filename||j.type.ext);
   let sha=seen.get(j.b64);
   if(!sha){sha=await uploadBlob(j.b64);if(!/^[a-f0-9]{40}$/i.test(sha||""))throw Error("GitHub không trả mã tệp hợp lệ.");seen.set(j.b64,sha);}
   const path="assets/"+j.type.dir+"/"+sha+"."+j.type.ext;
   j.obj[j.key]=path;
   entries.set(path,{path,mode:"100644",type:"blob",sha});
  }
  return {data:copy,tree:[...entries.values()],count:jobs.length};
 }
 async function publishSeparated(active,data,progress){
  const branchPath=active.branch.split("/").map(encodeURIComponent).join("/");
  const ref=await github(active.path+"/git/ref/heads/"+branchPath,active.token);
  const head=ref.object?.sha;
  if(!head)throw Error("Không tìm thấy nhánh.");
  const latest=await github(contentPath({...active,branch:head}),active.token,{object:true});
  if(latest.sha!==active.sha)throw Error("Nội dung đã thay đổi trên GitHub. Hãy sao lưu bản nháp, đăng xuất và đăng nhập lại.");
  const parent=await github(active.path+"/git/commits/"+head,active.token);
  if(!parent.tree?.sha)throw Error("Không xác định được phiên bản gốc.");
  const post=(suffix,body)=>github(active.path+suffix,active.token,{method:"POST",body});
  const uploadBlob=async b64=>(await post("/git/blobs",{content:b64,encoding:"base64"})).sha;
  const result=await splitMedia(data,uploadBlob,progress);
  const contentSha=await uploadBlob(enc(dataCode(result.data)));
  result.tree.push({path:"content.js",mode:"100644",type:"blob",sha:contentSha});
  const tree=await post("/git/trees",{base_tree:parent.tree.sha,tree:result.tree});
  const commit=await post("/git/commits",{message:"Update My Tiny World portfolio and media",tree:tree.sha,parents:[head]});
  await github(active.path+"/git/refs/heads/"+branchPath,active.token,{method:"PATCH",body:{sha:commit.sha,force:false}});
  return {data:result.data,sha:contentSha,count:result.count};
 }
 function inferRepo(){
  const host=location.hostname.toLowerCase();if(!host.endsWith(".github.io"))return null;
  const owner=host.slice(0,-10),segments=location.pathname.split("/").filter(Boolean);
  const repo=segments.length&& !segments[0].endsWith(".html")?segments[0]:owner+".github.io";return {owner,repo}
 }
 function mount(initial,onApply){
  let draft=normalise(initial), tab=/(?:^|[?&])tab=music(?:&|$)/.test(location.search||"")?"music":"builder", activeWork=null, activePlaylist=0, pending=0, session=null, remoteOriginal=normalise(initial), busy=false;
  const tabs=[["music","♫ Quản lý âm nhạc"],["builder","✦ Thiết kế kéo thả"],["home","Trang chủ"],["design","Thiết kế bố cục"],["profile","About me"],["works","Bài tập & Sáng tạo"],["reflection","Tổng kết hành trình"],["socials","Mạng xã hội"]];
  const status=(msg,error=false)=>{$("admin-status").textContent=msg;$("admin-status").style.color=error?"#b45d4a":"";};
  const mark=()=>status("Có thay đổi chưa lưu.");
  // Prominent shortcut outside the tab list, so it remains visible on small screens.
  const musicShortcut=node("button","button primary","♫ Quản lý âm nhạc & thêm link");
  musicShortcut.id="admin-music-shortcut";musicShortcut.type="button";musicShortcut.style.marginBottom="12px";
  musicShortcut.onclick=()=>{if(!session)return;tab="music";render();$("admin-fields").scrollIntoView?.({behavior:"smooth",block:"start"})};
  $("admin-editor").insertBefore(musicShortcut,$("admin-editor").firstChild);

  function panel(title){const box=node("section","admin-panel");box.append(node("h2","",title));return box}
  function field(parent,label,obj,key,{multi=false,placeholder="",type="text",parse}={}){
   const wrap=node("label","admin-field");wrap.append(node("span","",label));const el=node(multi?"textarea":"input");if(!multi)el.type=type;el.placeholder=placeholder;el.value=Array.isArray(obj[key])?obj[key].join(", "):obj[key]??"";
   el.addEventListener("input",()=>{obj[key]=parse?parse(el.value):el.value;mark()});wrap.append(el);parent.append(wrap);return el;
  }
  function upload(parent,label,obj,key,accept,kind){
   const wrapper=node("div","admin-field");wrapper.append(node("span","",label));
   if(kind==="image"&&obj[key]){const img=node("img","admin-preview-img");img.src=obj[key];img.alt=label;wrapper.append(img)}
   if(obj[key])wrapper.append(node("span","admin-filename",obj[key+"Name"]||"Đã có tệp hoặc đường dẫn"));
   const row=node("div","admin-file-control"),inp=node("input");inp.type="file";inp.accept=accept;inp.setAttribute("aria-label",label);row.append(inp);
   if(obj[key]){const remove=node("button","admin-mini","Xóa tệp");remove.type="button";remove.onclick=()=>{obj[key]="";obj[key+"Name"]="";mark();render()};row.append(remove)}
   wrapper.append(row);
   const urlField=field(wrapper,"Hoặc dán đường dẫn (URL)",obj,key,{placeholder:"https://..."});
   if(obj[key]?.startsWith("data:"))urlField.value="";
   inp.addEventListener("change",async()=>{const f=inp.files[0];if(!f)return;if(kind==="image"&&!f.type.startsWith("image/")){status("Hãy chọn một ảnh hợp lệ.",true);return;}if(kind==="video"&&!f.type.startsWith("video/")){status("Hãy chọn một video hợp lệ.",true);return;}pending++;status("Đang đọc tệp…");try{const src=await readFile(f);obj[key]=src;obj[key+"Name"]=f.name;mark();render()}catch(e){status(e.message,true)}finally{pending--}});
   parent.append(wrapper);
  }
  function attachments(parent,item){
    const box=node("div","admin-field");box.append(node("span","","Tài liệu đính kèm (PDF, Word, PowerPoint, Excel…)"));
    item.attachments.forEach((a,i)=>{const row=node("div","admin-attachment");row.append(node("span","",a.name));const rm=node("button","admin-mini","Xóa");rm.type="button";rm.onclick=()=>{item.attachments.splice(i,1);mark();render()};row.append(rm);box.append(row)});
    const inp=node("input");inp.type="file";inp.multiple=true;inp.accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.zip,.csv";inp.setAttribute("aria-label","Thêm tài liệu");box.append(inp);
    inp.onchange=async()=>{if(!inp.files.length)return;pending++;status("Đang đọc tài liệu…");try{for(const f of inp.files){const src=await readFile(f);item.attachments.push({name:f.name,src});}mark();render()}catch(e){status(e.message,true);render()}finally{pending--}};
    parent.append(box);
  }
  function choose(parent,label,obj,key,options){
   const wrap=node("label","admin-field");wrap.append(node("span","",label));const sel=node("select");for(const [value,text] of options){const op=node("option","",text);op.value=value;sel.append(op)}sel.value=obj[key];sel.onchange=()=>{obj[key]=sel.value;mark()};wrap.append(sel);parent.append(wrap);
  }
  function layoutChooser(parent,item){
   const box=node("div","admin-field");box.append(node("span","","Bố cục riêng của trang"));
   const opts=node("div","admin-layout-choices");
   [["story","Nội dung trước"],["gallery","Ảnh / video trước"],["split","Hai cột song song"]].forEach(([id,label])=>{
    const choice=node("button","layout-choice"+(item.layout===id?" selected":""),label);choice.type="button";choice.setAttribute("aria-pressed",String(item.layout===id));const diagram=node("div","layout-diagram "+id);diagram.append(node("i"),node("i"),node("i"));choice.append(diagram);choice.onclick=()=>{item.layout=id;mark();render()};opts.append(choice)
   });box.append(opts);parent.append(box);
  }
  function galleryEditor(parent,item){
   const box=node("div","admin-field");box.append(node("span","","Thư viện ảnh của bài"));
   const list=node("div","admin-gallery-list");
   item.gallery.forEach((g,i)=>{const row=node("div","admin-gallery-item"),img=node("img");img.src=g.src;img.alt=g.caption||g.name||"Ảnh";const fields=node("div","admin-field");field(fields,"Chú thích ảnh",g,"caption");
    const order=node("div","admin-order");for(const [delta,label] of [[-1,"↑"],[1,"↓"]]){const bt=node("button","admin-mini",label);bt.type="button";bt.disabled=i+delta<0||i+delta>=item.gallery.length;bt.onclick=()=>{[item.gallery[i],item.gallery[i+delta]]=[item.gallery[i+delta],item.gallery[i]];mark();render()};order.append(bt)}fields.append(order);
    const rm=node("button","admin-mini","Xóa ảnh");rm.type="button";rm.onclick=()=>{item.gallery.splice(i,1);mark();render()};row.append(img,fields,rm);list.append(row);
   });box.append(list);
   const inp=node("input");inp.type="file";inp.accept="image/*";inp.multiple=true;inp.setAttribute("aria-label","Thêm nhiều ảnh vào thư viện");box.append(inp);
   inp.onchange=async()=>{if(!inp.files.length)return;pending++;status("Đang đọc ảnh…");try{for(const file of inp.files){if(!file.type.startsWith("image/"))continue;item.gallery.push({name:file.name,src:await readFile(file),caption:""})}mark();render()}catch(e){render();status(e.message,true)}finally{pending--}};
   parent.append(box);
  }
  function textBlocks(parent,item){
   const box=node("div","admin-field");box.append(node("span","","Các khối nội dung bổ sung"));
   item.blocks.forEach((block,i)=>{const wrapper=node("div","admin-section-block");field(wrapper,"Tiêu đề khối",block,"title");field(wrapper,"Nội dung khối",block,"body",{multi:true});const order=node("div","admin-order");
    for(const [delta,label] of [[-1,"↑ Lên"],[1,"↓ Xuống"]]){const btn=node("button","admin-mini",label);btn.type="button";btn.disabled=i+delta<0||i+delta>=item.blocks.length;btn.onclick=()=>{[item.blocks[i],item.blocks[i+delta]]=[item.blocks[i+delta],item.blocks[i]];mark();render()};order.append(btn)}
    const remove=node("button","admin-mini","Xóa khối");remove.type="button";remove.onclick=()=>{item.blocks.splice(i,1);mark();render()};order.append(remove);wrapper.append(order);box.append(wrapper)
   });
   const add=node("button","button secondary","+ Thêm khối nội dung");add.type="button";add.onclick=()=>{item.blocks.push({title:"",body:""});mark();render()};box.append(add);parent.append(box);
  }
  function musicEditor(container){
   const box=panel("Tiny Radio Studio");box.append(node("p","admin-filename","Tạo playlist, dán đường dẫn nhạc hoặc tải tệp âm thanh có quyền sử dụng. Spotify và YouTube sử dụng trình phát chính thức; việc tự phát có tiếng tùy trình duyệt."));
   const actions=node("div","admin-file-control");const add=node("button","button secondary","+ Tạo playlist");add.type="button";add.onclick=()=>{draft.playlists.push({name:"Playlist mới",icon:"♫",mood:"",tracks:[]});activePlaylist=draft.playlists.length-1;mark();render()};actions.append(add);box.append(actions);
   container.append(box);if(!draft.playlists.length)return;
   activePlaylist=Math.max(0,Math.min(activePlaylist,draft.playlists.length-1));
   const row=node("label","admin-field");row.append(node("span","","Playlist cần chỉnh"));const select=node("select");draft.playlists.forEach((p,i)=>{const o=node("option","",p.name||"Playlist "+(i+1));o.value=String(i);select.append(o)});select.value=String(activePlaylist);select.onchange=()=>{activePlaylist=Number(select.value);render()};row.append(select);box.append(row);
   const p=draft.playlists[activePlaylist];field(box,"Tên playlist",p,"name");field(box,"Biểu tượng (ví dụ ♫, ✦, ☀)",p,"icon");field(box,"Mô tả / không khí",p,"mood");
   function order(parent,arr,index,onMove,label){const controls=node("div","admin-order");for(const [delta,txt] of [[-1,"↑ Lên"],[1,"↓ Xuống"]]){const b=node("button","admin-mini",txt);b.type="button";b.disabled=index+delta<0||index+delta>=arr.length;b.setAttribute("aria-label",label+" "+txt);b.onclick=()=>{[arr[index],arr[index+delta]]=[arr[index+delta],arr[index]];onMove(index+delta);mark();render()};controls.append(b)}parent.append(controls);return controls}
   const plOrder=order(box,draft.playlists,activePlaylist,i=>activePlaylist=i,"Playlist");const remove=node("button","admin-mini","Xóa playlist");remove.type="button";remove.onclick=()=>{if(confirm("Xóa playlist này và các bài trong playlist?")){draft.playlists.splice(activePlaylist,1);mark();render()}};plOrder.append(remove);
   const tracks=panel("Bài hát trong playlist");container.append(tracks);
   const addTrack=node("button","button secondary","+ Thêm bài bằng link");addTrack.type="button";addTrack.onclick=()=>{p.tracks.push({title:"",src:""});mark();render();};tracks.append(addTrack);
   const multi=node("label","admin-field");multi.append(node("span","","Hoặc tải nhiều tệp nhạc (tối đa 50 MB mỗi tệp)"));const file=node("input");file.type="file";file.accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac,.opus";file.multiple=true;multi.append(file);tracks.append(multi);file.onchange=async()=>{const files=[...file.files];if(!files.length)return;const target=p;pending++;status("Đang đọc nhạc…");let added=0;const errors=[];try{for(const f of files){try{if(!f.type.startsWith("audio/"))throw Error("Không phải tệp âm thanh được hỗ trợ.");const src=await readFile(f);if(!musicSource(src))throw Error("Định dạng không hợp lệ.");target.tracks.push({title:f.name.replace(/\.[^.]+$/,""),src,fileName:f.name});added++}catch(e){errors.push(f.name+": "+e.message)}}mark();render();status("Đã thêm "+added+" bài."+(errors.length?" "+errors.join(" · "):""),!!errors.length)}finally{pending--}};
   p.tracks.forEach((t,i)=>{const card=node("div","music-admin-track");const head=node("div","music-admin-track-heading");head.append(node("strong","","Bài "+(i+1)),node("span","music-source-tag",sourceLabel(musicSource(t.src))));card.append(head);
    field(card,"Tên bài / playlist",t,"title");const url=field(card,"Link MP3 / Spotify / YouTube",t,"src",{placeholder:"https://..."});if(t.src.startsWith("data:audio/")){url.value="";url.placeholder="Tệp âm thanh đã tải · dán link để thay";card.append(node("p","admin-filename","Tệp: "+(t.fileName||"Âm thanh đã tải lên")))}url.addEventListener("input",()=>{delete t.fileName;head.children[1].textContent=sourceLabel(musicSource(t.src))});
    const test=node("button","admin-mini","Kiểm tra link");test.type="button";test.onclick=()=>{const source=musicSource(t.src);status(source?"Đã nhận dạng "+sourceLabel(source)+". Lưu bản nháp để nghe thử.":"Link chưa hợp lệ. Dán link âm thanh HTTPS hoặc link chia sẻ Spotify / YouTube.",!source)};card.append(test);
    const buttons=order(card,p.tracks,i,()=>{},"Bài hát");const del=node("button","admin-mini","Xóa bài");del.type="button";del.onclick=()=>{p.tracks.splice(i,1);mark();render()};buttons.append(del);tracks.append(card)
   });if(!p.tracks.length)tracks.append(node("p","admin-filename","Playlist còn trống. Thêm bài bằng nút phía trên."));
   tracks.append(node("p","admin-filename","Chỉ tải nội dung bạn có quyền phát công khai; không tải xuống nhạc từ Spotify/YouTube. Khi đăng lên website, tệp được lưu riêng trong assets/music; không còn giới hạn chung 23 MB. Link dịch vụ có thể chỉ phát bản xem trước hoặc yêu cầu đăng nhập."));
  }
  function render(){
   musicShortcut.setAttribute("aria-pressed",String(tab==="music"));
   const container=$("admin-fields");container.replaceChildren();$("admin-tabs").replaceChildren();
   tabs.forEach(([id,label])=>{const bt=node("button","admin-tab"+(tab===id?" active":""),label);bt.type="button";bt.setAttribute("aria-pressed",String(tab===id));bt.onclick=()=>{tab=id;render()};$("admin-tabs").append(bt)});
   if(tab==="builder"){window.TinyBuilder.mount(container,draft,{mark,readFile,pending:n=>{pending+=n}});}
   if(tab==="home"){const box=panel("Trang chủ");field(box,"Tiêu đề dòng 1",draft.home,"title");field(box,"Tiêu đề dòng 2",draft.home,"accent");field(box,"Lời giới thiệu",draft.home,"intro",{multi:true});field(box,"Lời nhắn chân trang",draft.home,"footer");container.append(box);}
   if(tab==="design"){
    const box=panel("Thiết kế tổng thể");choose(box,"Bảng màu",draft.design,"palette",[["forest","Xanh rừng cổ tích"],["peach","Hồng đào ấm áp"],["sky","Xanh trời trong trẻo"]]);choose(box,"Căn tiêu đề trang chủ",draft.design,"heroAlign",[["left","Căn trái"],["center","Căn giữa"]]);choose(box,"Số cột trong thư viện bài tập",draft.design,"workColumns",[["3","3 cột"],["2","2 cột"]]);box.append(node("p","admin-filename","Nhấn Lưu bản nháp rồi Xem website để kiểm tra thiết kế. Tùy chỉnh bố cục trang bài tập riêng trong mục Bài tập & Sáng tạo."));container.append(box);
   }
   if(tab==="profile"){
    const box=panel("Thông tin cá nhân");const profile=draft.profile;
    field(box,"Họ và tên",profile,"fullName");field(box,"Tên gọi hiển thị",profile,"name");const row=node("div","admin-row");field(row,"Mã sinh viên",profile,"studentId");field(row,"Lớp",profile,"className");box.append(row);field(box,"Ngành học",profile,"major");field(box,"Sở thích",profile,"hobbies");upload(box,"Ảnh cá nhân",profile,"photo","image/*","image");field(box,"Giới thiệu bản thân",profile,"bio",{multi:true});field(box,"Giới thiệu bổ sung",profile,"extra",{multi:true});field(box,"Chủ đề yêu thích (ngăn cách bằng dấu phẩy)",profile,"tags",{parse:v=>v.split(",").map(x=>x.trim()).filter(Boolean)});container.append(box);
    const goals=panel("Mục tiêu, ước mơ & định hướng");profile.goals.forEach(g=>{field(goals,"Tên mục",g,"title");field(goals,"Nội dung",g,"body",{multi:true})});field(goals,"Mục tiêu của portfolio",profile,"portfolioPurpose",{multi:true});container.append(goals);
   }
   if(tab==="works"){
    const box=panel("Thêm sản phẩm");const actions=node("div","admin-file-control");["Bài tập","Video","Infographic"].forEach(type=>{const bt=node("button","button secondary","+ "+type);bt.type="button";bt.onclick=()=>{draft.works.push({id:"item-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),type,label:type,title:"",description:"",body:"",symbol:type==="Video"?"▶":type==="Infographic"?"▥":"✎",color:"sage",image:"",video:"",file:"",attachments:[],layout:"story",gallery:[],blocks:[]});activeWork=draft.works.at(-1).id;mark();render()};actions.append(bt)});box.append(actions);container.append(box);
    if(!draft.works.some(x=>x.id===activeWork))activeWork=draft.works[0]?.id||null;
    const selector=panel("Chọn trang cần chỉnh sửa");const selectWrap=node("label","admin-field");selectWrap.append(node("span","","Bài tập / video / infographic"));const workSelect=node("select");for(const w of draft.works){const opt=node("option","",(w.label||w.type)+" · "+(w.title||"Chưa đặt tên"));opt.value=w.id;workSelect.append(opt)}workSelect.value=activeWork||"";workSelect.onchange=()=>{activeWork=workSelect.value;render()};selectWrap.append(workSelect);selector.append(selectWrap);container.append(selector);
    draft.works.forEach((item,i)=>{if(item.id!==activeWork)return;const card=panel(item.label||item.title||"Sản phẩm mới");const head=node("div","admin-product-head");head.append(node("h3","",item.type));const rm=node("button","admin-mini","Xóa mục");rm.type="button";rm.onclick=()=>{if(confirm("Xóa sản phẩm này khỏi bản nháp?")){draft.works.splice(i,1);mark();render()}};const order=node("div","admin-order");for(const [delta,label] of [[-1,"↑ Lên"],[1,"↓ Xuống"]]){const button=node("button","admin-mini",label);button.type="button";button.disabled=i+delta<0||i+delta>=draft.works.length;button.onclick=()=>{[draft.works[i],draft.works[i+delta]]=[draft.works[i+delta],draft.works[i]];mark();render()};order.append(button)}order.append(rm);head.append(order);card.append(head);const label=node("label","admin-field");label.append(node("span","","Danh mục"));const select=node("select");["Bài tập","Video","Infographic"].forEach(type=>{const op=node("option","",type);op.value=type;select.append(op)});select.value=item.type;select.onchange=()=>{item.type=select.value;mark()};label.append(select);card.append(label);
     field(card,"Nhãn bài tập / mục",item,"label");field(card,"Tiêu đề",item,"title");field(card,"Mô tả ngắn",item,"description",{multi:true});field(card,"Nội dung chi tiết",item,"body",{multi:true});layoutChooser(card,item);textBlocks(card,item);upload(card,"Ảnh bìa / infographic",item,"image","image/*","image");galleryEditor(card,item);upload(card,"Video (hoặc link YouTube)",item,"video","video/*","video");attachments(card,item);field(card,"Link tài liệu bên ngoài (nếu có)",item,"file",{placeholder:"https://..."});container.append(card);
    });
   }
   if(tab==="reflection"){draft.reflections.forEach((item,i)=>{const box=panel("Phần "+(i+1));field(box,"Tiêu đề",item,"title");field(box,"Nội dung tổng kết",item,"body",{multi:true});container.append(box)})}
   if(tab==="music"){musicEditor(container)}
   if(tab==="socials"){const box=panel("Đường dẫn mạng xã hội");field(box,"Facebook",draft.socials,"facebook",{type:"url",placeholder:"https://www.facebook.com/..."});field(box,"Instagram",draft.socials,"instagram",{type:"url",placeholder:"https://www.instagram.com/..."});field(box,"Spotify",draft.socials,"spotify",{type:"url",placeholder:"https://open.spotify.com/..."});container.append(box)}
  }
  function current(){if(!session)throw Error("Bạn cần đăng nhập.");if(pending)throw Error("Hãy chờ các tệp đọc xong.");return normalise(draft)}
  async function saveNow(){try{const data=current();const ok=await save(data);onApply(clone(data));status(ok?"Đã lưu bản nháp và cập nhật website trên thiết bị này.":"Đã cập nhật bản xem, nhưng không lưu được vào trình duyệt. Hãy xuất file hoặc sao lưu ngay.",!ok)}catch(e){status(e.message,true)}}
  $("admin-save").onclick=saveNow;$("admin-save-bottom").onclick=saveNow;
  $("admin-export").onclick=()=>{try{const data=current();if(size(data)>MAX_EXPORT)throw Error("Bản xuất thủ công vượt 80 MB. Hãy dùng nút Đăng lên website để lưu tệp riêng.");download("content.js",dataCode(data),"text/javascript;charset=utf-8");status("Đã xuất content.js. Các đường dẫn assets hiện có cần giữ nguyên trên repository.")}catch(e){status(e.message,true)}};
  $("admin-backup").onclick=()=>{try{download("wonderland-backup.json",JSON.stringify(current(),null,2),"application/json");status("Đã tạo bản sao lưu.")}catch(e){status(e.message,true)}};
  $("admin-import").onchange=async e=>{if(!session)return;const f=e.target.files[0];if(!f)return;try{if(f.size>256*1024*1024)throw Error("Tệp sao lưu quá lớn.");draft=normalise(JSON.parse(await f.text()));render();status("Đã nhập sao lưu. Nhấn Lưu để áp dụng.");}catch(err){status(err.message,true)}e.target.value=""};
  $("admin-reset").onclick=async()=>{if(!session)return;if(!confirm("Bỏ bản nháp và khôi phục nội dung đã đóng gói?"))return;await clear();draft=normalise(remoteOriginal);onApply(clone(draft));render();status("Đã bỏ bản nháp.")};
  if(preview){$("admin-export-html").hidden=false;$("admin-export-html").onclick=()=>{try{const data=current();for(const playlist of data.playlists){for(const track of playlist.tracks){if(track.src?.startsWith("assets/music/")){const existing=original.playlists.flatMap(p=>p.tracks).find(t=>t.title===track.title&&t.src?.startsWith("data:audio/"));if(existing)track.src=existing.src;}}}const html=htmlTemplate.replace(/(<script id="portfolio-data">)[\s\S]*?(<\/script>)/,(_,a,b)=>a+dataCode(data)+b);if(html===htmlTemplate)throw Error("Không tìm thấy dữ liệu để xuất HTML.");download("My-Tiny-World-Updated.html",html,"text/html;charset=utf-8");status("Đã xuất bản HTML độc lập chứa nội dung mới.")}catch(e){status(e.message,true)}}}
  const loginStatus=(message,error=false)=>{const el=$("github-login-status");el.textContent=message;el.style.color=error?"#b45d4a":""};
  const inferred=inferRepo();if(inferred){$("github-owner").value=inferred.owner;$("github-repo").value=inferred.repo;$("github-owner").readOnly=true;$("github-repo").readOnly=true;}
  function lock(){session=null;$("github-token").value="";$("admin-editor").hidden=true;$("admin-login-panel").hidden=false;$("admin-fields").replaceChildren();$("admin-tabs").replaceChildren();onApply(clone(remoteOriginal));}
  $("github-login-form").addEventListener("submit",async e=>{
   e.preventDefault();if(busy)return;busy=true;$("github-login").disabled=true;
   let token=$("github-token").value.trim();$("github-token").value="";
   const owner=$("github-owner").value.trim(),repo=$("github-repo").value.trim(),branch=$("github-branch").value.trim();
   try{
    if(location.protocol!=="https:"&&location.protocol!=="file:")throw Error("Vui lòng mở trang bằng HTTPS hoặc bản HTML cục bộ đáng tin cậy.");
    if(!/^[A-Za-z0-9][A-Za-z0-9-]{0,38}$/.test(owner)||!/^[A-Za-z0-9_.-]+$/.test(repo)||!branch||!token)throw Error("Hãy điền tên GitHub, repository, nhánh và token hợp lệ.");
    if(inferred&&(owner.toLowerCase()!==inferred.owner.toLowerCase()||repo.toLowerCase()!==inferred.repo.toLowerCase()))throw Error("Repository không khớp website đang mở.");
    loginStatus("Đang xác thực với GitHub…");
    const user=await github("/user",token);
    if(user.login.toLowerCase()!==owner.toLowerCase())throw Error("Tài khoản đăng nhập phải là chủ sở hữu repository.");
    const path=repoPath(owner,repo),repository=await github(path,token);
    if(repository.owner?.login?.toLowerCase()!==user.login.toLowerCase()||repository.owner?.type!=="User"||repository.permissions?.push===false)throw Error("Chỉ chủ sở hữu kho cá nhân có quyền ghi mới được đăng nội dung.");
    const candidate={owner,repo,branch,path,token};const meta=await github(contentPath(candidate),token,{object:true});
    if(meta.type!=="file"||!meta.sha)throw Error("Không tìm thấy file nội dung.");
    const code=meta.encoding==="base64"&&meta.content?decode(meta.content):await github(contentPath(candidate),token,{raw:true});
    remoteOriginal=parseRemote(code);candidate.sha=meta.sha;session=candidate;
    let saved=await storedDraft();draft=saved&&confirm("Có bản nháp trên máy. Bạn muốn mở bản nháp thay vì nội dung mới nhất trên GitHub?")?saved:clone(remoteOriginal);
    onApply(clone(draft));render();$("github-account").textContent="Đã xác thực @"+user.login+" · "+repo+"/"+branch;$("admin-login-panel").hidden=true;$("admin-editor").hidden=false;status("Đã mở khóa. Sửa nội dung rồi bấm Đăng lên website.");
   }catch(err){session=null;loginStatus(err.message,true)}finally{busy=false;token="";$("github-login").disabled=false}
  });
  $("github-logout").onclick=()=>{if(busy)return;lock();loginStatus("Đã đăng xuất. Token đã được xóa khỏi phiên.")};
  $("admin-publish").onclick=async()=>{
   if(busy)return;let data;
   try{data=current();for(const p of data.playlists){if(!p.name.trim())throw Error("Hãy đặt tên cho playlist.");for(const t of p.tracks)if(!t.title.trim()||!musicSource(t.src))throw Error("Kiểm tra tên và link nhạc trong playlist "+p.name+".");}if(!confirm("Đăng toàn bộ nội dung lên website công khai? Kiểm tra thông tin riêng tư trước khi tiếp tục."))return;}
   catch(err){status(err.message,true);return}
   busy=true;$("admin-publish").disabled=true;$("github-logout").disabled=true;status("Đang gửi nội dung tới GitHub…");
   try{
    const active=session;
    $("admin-fields").inert=true;$("admin-tabs").inert=true;
    await save(data);
    const result=await publishSeparated(active,data,(i,total,name)=>status("Đang tải tệp "+i+"/"+total+": "+name));
    active.sha=result.sha;remoteOriginal=clone(result.data);draft=clone(result.data);onApply(clone(result.data));render();await clear();status("Đã đăng nội dung và tách "+result.count+" tệp nhúng. GitHub Pages cần một lúc để triển khai phiên bản mới.");
   }catch(err){status(err.message,true)}finally{busy=false;$("admin-fields").inert=false;$("admin-tabs").inert=false;$("admin-publish").disabled=false;$("github-logout").disabled=false}
  };
  window.addEventListener("beforeunload",()=>{session=null});
  $("admin-editor").hidden=true;

 }
 window.WonderlandAdmin={read,mount,musicSource};
})();
