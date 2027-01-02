/* My Tiny World — visual page builder, shared by editor and public renderer. */
(() => {
"use strict";
const W=1000, MIN_H=300, MAX_H=16000;
const fonts={serif:"WonderlandSerif, Georgia, serif",sans:"WonderlandSans, Arial, sans-serif",note:"WonderlandNote, Georgia, serif",system:"Arial, sans-serif",mono:"monospace"};
const kinds={text:"Văn bản",image:"Hình ảnh",video:"Video",file:"Tài liệu",link:"Nút liên kết",shape:"Khung trang trí"};
const baseColors={text:"#304c3e",background:"#fffaf0"};
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const clamp=(n,a,b,f=a)=>Number.isFinite(Number(n))?Math.max(a,Math.min(b,Number(n))):f;
const color=(v,f)=>/^#[0-9a-f]{6}$/i.test(v||"")?v:f;
const str=(v,f="")=>typeof v==="string"?v:f;
const uid=()=>Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,9);
function blank(){return {mode:"off",height:850,background:"#fffaf0",transparent:true,blocks:[]}}
function normalizePage(raw){
 const p=raw&&typeof raw==="object"?raw:{};
 const out={mode:["off","append","replace"].includes(p.mode)?p.mode:"off",height:Math.round(clamp(p.height,MIN_H,MAX_H,850)),background:color(p.background,"#fffaf0"),transparent:p.transparent!==false,blocks:[]};
 const ids=new Set();
 for(const b of (Array.isArray(p.blocks)?p.blocks:[]).slice(0,200)){
  if(!b||!Object.hasOwn(kinds,b.type))continue;
  const w=Math.round(clamp(b.w,100,W,360)),h=Math.round(clamp(b.h,50,MAX_H,150));
  let id=/^[a-zA-Z0-9_-]+$/.test(str(b.id))?b.id:uid();if(ids.has(id))id=uid();ids.add(id);
  out.blocks.push({id,type:b.type,x:Math.round(clamp(b.x,0,W-w,40)),y:Math.round(clamp(b.y,0,MAX_H-h,40)),w,h,text:str(b.text),src:str(b.src),name:str(b.name),caption:str(b.caption),font:Object.hasOwn(fonts,b.font)?b.font:"sans",size:clamp(b.size,12,140,30),color:color(b.color,baseColors.text),fill:color(b.fill,baseColors.background),transparent:b.transparent!==false,bold:!!b.bold,italic:!!b.italic,align:["left","center","right"].includes(b.align)?b.align:"left",radius:clamp(b.radius,0,80,12),fit:b.fit==="contain"?"contain":"cover"});
 }
 return out;
}
function normalizeAll(raw){
 const result={};if(raw&&typeof raw==="object"){for(const [k,v] of Object.entries(raw)){if(/^(home|about|learning|journey|lesson:[a-zA-Z0-9_-]+)$/.test(k))result[k]=normalizePage(v)}}return result;
}
function safeURL(value,type){
 if(typeof value!=="string"||!value)return "";
 if(value.startsWith("data:")) {
  if(type==="image"&&/^data:image\/(png|jpe?g|gif|webp|avif|bmp|x-icon);base64,/i.test(value))return value;
  if(type==="video"&&/^data:video\/[a-z0-9.+-]+;base64,/i.test(value))return value;
  if(type==="file"&&/^data:[^,]*;base64,/i.test(value))return value;
  return "";
 }
 try{const u=new URL(value,location.href);if(["https:","http:"].includes(u.protocol))return value;if(u.protocol==="file:"&&(/^assets\//.test(value)||(type==="link"&&/^(?:index|about|learning|journey)\.html(?:\?bai=[\w-]+)?$/.test(value))))return value;if(type==="link"&&/^#[a-zA-Z0-9=-]+$/.test(value))return value}catch{}
 return "";
}
function videoURL(src){
 try{const u=new URL(src,location.href);let id="";if(u.hostname==="youtu.be")id=u.pathname.split("/")[1];else if(["youtube.com","www.youtube.com","m.youtube.com","youtube-nocookie.com","www.youtube-nocookie.com"].includes(u.hostname))id=u.searchParams.get("v")||u.pathname.match(/^\/(?:embed|shorts)\/([\w-]+)/)?.[1];if(/^[\w-]{11}$/.test(id||""))return "https://www.youtube-nocookie.com/embed/"+id}catch{}
 return "";
}
function addAnchor(b,label){const a=el("a","tw-block-link",label);const url=safeURL(b.src,b.type);if(url){a.href=url;if(url.startsWith("data:"))a.download=b.name||"tai-lieu";else if(/^https?:\/\//i.test(url)){a.target="_blank";a.rel="noopener noreferrer"}}return a}
function linkURL(src,preview){
 if(preview){const routes={"index.html":"#home","about.html":"#about","learning.html":"#learning","journey.html":"#journey"};if(routes[src])return routes[src];const m=src.match(/^learning\.html\?bai=([\w-]+)$/);if(m)return "#lesson="+m[1]}return src;
}
function applyBox(box,b){
 box.style.left=b.x/W*100+"%";box.style.top=(b.y/W*100)+"cqw";box.style.width=b.w/W*100+"%";box.style.height=(b.h/W*100)+"cqw";box.style.setProperty("--tw-size",b.size/W*100+"cqw");box.style.color=b.color;box.style.background=b.transparent?"transparent":b.fill;box.style.fontFamily=fonts[b.font];box.style.fontWeight=b.bold?"700":"400";box.style.fontStyle=b.italic?"italic":"normal";box.style.textAlign=b.align;box.style.borderRadius=b.radius/W*100+"cqw";
}
function contents(box,b,editing,preview){
 const label=b.name||b.caption||kinds[b.type], safe=safeURL(b.type==="link"?linkURL(b.src,preview):b.src,b.type);
 if(b.type==="text"||b.type==="shape"){const text=el("div","tw-block-text",b.text|| (editing&&b.type==="text"?"Nhấp đúp để sửa văn bản":""));box.append(text);return}
 if(b.type==="image"&&safe){const img=el("img","tw-block-img");img.src=safe;img.alt=b.caption||b.name||"Hình ảnh";img.style.objectFit=b.fit;img.draggable=false;box.append(img);if(b.caption)box.append(el("span","tw-block-caption",b.caption));return}
 if(b.type==="video"&&safe&&!editing){const embed=videoURL(safe);if(embed){const fr=el("iframe","tw-block-media");fr.src=embed;fr.title=label;fr.loading="lazy";fr.allowFullscreen=true;fr.allow="encrypted-media; picture-in-picture";box.append(fr);return}if(/^data:video\//i.test(safe)||/\.(mp4|webm|ogg|mov)(?:\?|$)/i.test(safe)){const v=el("video","tw-block-media");v.src=safe;v.controls=true;v.preload="metadata";box.append(v);return}box.append(addAnchor(b,"▶ "+label));return}
 if(b.type==="file"||b.type==="link"){if(!editing&&safe){const copy={...b,src:linkURL(b.src,preview)};box.append(addAnchor(copy,(b.type==="file"?"↓ ":"")+ (b.text||b.name||"Mở liên kết")));return}box.append(el("div","tw-placeholder",(b.type==="file"?"↓ ":"↗ ")+(b.text||b.name||label)));return}
 box.append(el("div","tw-placeholder",(b.type==="video"?"▶ ":"▧ ")+(safe?label:"Thêm "+kinds[b.type].toLowerCase()+" ở bảng thuộc tính")));
}
function heightOf(page){return Math.min(MAX_H,Math.max(page.height,MIN_H,...page.blocks.map(b=>b.y+b.h+20)))}
function drawCanvas(parent,page,{editing=false,preview=false}={}){
 const canvas=el("div","tw-canvas"+(editing?" tw-edit-canvas":""));canvas.style.setProperty("--tw-height",heightOf(page)/W*100+"cqw");canvas.style.background=page.transparent?(editing?"#fffdf8":"transparent"):page.background;
 const surface=el("div","tw-surface");
 // CSS stacking follows layer order; phones follow reading order.
 page.blocks.forEach((b,index)=>{const block=el("div","tw-block tw-type-"+b.type);block.dataset.blockId=b.id;block.style.zIndex=String(index+1);applyBox(block,b);contents(block,b,editing,preview);surface.append(block)});
 if(!editing){const ordered=[...page.blocks].sort((a,b)=>a.y-b.y||a.x-b.x);ordered.forEach((b,i)=>{const child=[...surface.children].find(n=>n.dataset.blockId===b.id);if(child)child.style.order=String(i)})}
 canvas.append(surface);parent.append(canvas);return canvas;
}
function renderPublic(config,view,lessonId){
 const key=view==="lesson"?"lesson:"+lessonId:view;
 const target=document.querySelector('[data-view="'+view+'"]');if(!target||view==="admin")return;
 target.querySelectorAll(".tw-public").forEach(n=>n.remove());target.querySelectorAll("[data-tw-hidden]").forEach(n=>{n.hidden=false;delete n.dataset.twHidden});
 const p=config.canvases?.[key];if(!p||p.mode==="off"||!p.blocks.length)return;
 const host=el("section","tw-public section");host.setAttribute("aria-label","Nội dung thiết kế riêng");drawCanvas(host,p,{preview:document.body.dataset.preview==="true"});
 if(view==="lesson"){
  const legacy=document.getElementById("lesson-content");if(p.mode==="replace"){legacy.hidden=true;legacy.dataset.twHidden="1"}
  legacy.after(host);
 }else{
  if(p.mode==="replace")for(const child of [...target.children]){if(child.classList.contains("chapter-end")||child.id==="tiny-roadmap"||child.id==="tiny-creative-map"||child.id==="hanh-trinh"|| (view==="learning"&&child.id==="hoc-tap"))continue;child.hidden=true;child.dataset.twHidden="1"}
  if(view==="learning"&&p.mode==="replace"){const work=target.querySelector("#hoc-tap");target.insertBefore(host,work)}
  else{const end=target.querySelector(".chapter-end");if(end)target.insertBefore(host,end);else target.append(host)}
 }
}
function createBlock(type,y=30){
 const b={id:uid(),type,x:40,y,w:440,h:type==="text"?125:type==="image"||type==="video"?270:type==="shape"?180:90,text:type==="text"?"Viết điều gì đó thật thú vị…":type==="link"?"Mở liên kết":"",src:"",name:"",caption:"",font:"sans",size:30,color:"#304c3e",fill:"#fffaf0",transparent:!["file","link","shape"].includes(type),bold:false,italic:false,align:"left",radius:14,fit:"cover"};return b;
}
function importContent(key,data){
 const p=blank();p.mode="replace";let y=35;
 function text(value,title=false){if(!value)return;const b=createBlock("text",y);b.x=45;b.w=910;b.size=title?46:26;b.font=title?"serif":"sans";b.bold=title;b.text=value;let lines=value.split("\n").reduce((n,line)=>n+Math.max(1,Math.ceil(line.length/(title?35:60))),0);b.h=Math.max(title?95:80,Math.ceil(lines*b.size*1.6+32));p.blocks.push(b);y+=b.h+12}
 function media(type,src,name,caption=""){if(!src)return;const b=createBlock(type,y);b.x=45;b.w=910;b.h=type==="file"?85:450;b.src=src;b.name=name||"";b.caption=caption;p.blocks.push(b);y+=b.h+18}
 function link(label,src){const b=createBlock("link",y);b.x=45;b.w=910;b.h=75;b.text=label;b.src=src;p.blocks.push(b);y+=b.h+15}
 if(key==="home"){text(data.home.title+" "+data.home.accent,true);text(data.home.intro);link("About me","about.html");link("Hành trình sáng tạo","learning.html");link("Tổng kết hành trình","journey.html")}
 if(key==="about"){const a=data.profile;text("About me",true);media("image",a.photo,"Ảnh cá nhân");text(a.name,true);text(a.bio);text(a.extra);text([["Họ và tên",a.fullName],["Mã sinh viên",a.studentId],["Lớp",a.className],["Ngành học",a.major],["Sở thích",a.hobbies]].map(([l,v])=>l+": "+(v||"Chưa bổ sung")).join("\n"));for(const g of a.goals){text(g.title,true);text(g.body)}text("Mục tiêu của portfolio",true);text(a.portfolioPurpose)}
 if(key==="learning"){text("Hành trình sáng tạo",true);text("Khám phá các bài tập, video và infographic của mình.")}
 if(key==="journey"){text("Tổng kết hành trình",true);for(const r of data.reflections){text(r.title,true);text(r.body)}}
 if(key.startsWith("lesson:")){const item=data.works.find(w=>w.id===key.slice(7));if(item){text(item.body);for(const b of item.blocks||[]){text(b.title,true);text(b.body)}media("image",item.image,item.title);for(const g of item.gallery||[])media("image",g.src,g.name,g.caption);media("video",item.video,item.title);media("file",item.file,item.fileLabel||"Mở tài liệu");for(const f of item.attachments||[])media("file",f.src,f.name)}}
 p.height=Math.max(480,y+20);return normalizePage(p);
}
function mount(parent,data,api){
 data.canvases ||= {};
 let key="home", selected="",snap=true, undo=[],redo=[],mobile=false,gesture=null;
 const root=el("div","tw-builder"),bar=el("div","tw-builder-bar"),workspace=el("div","tw-builder-workspace"),left=el("aside","tw-builder-tools"),center=el("div","tw-editor-center"),right=el("aside","tw-builder-inspector"),stage=el("div","tw-stage"),canvasHolder=el("div","tw-canvas-holder"),layers=el("div","tw-layers"),status=el("p","tw-builder-status","Chọn một khối để chỉnh sửa.");
 root.append(bar,workspace,status);workspace.append(left,center,right);center.append(stage);stage.append(canvasHolder);parent.append(root);
 function button(text,fn,cls="tw-btn"){const b=el("button",cls,text);b.type="button";b.onclick=fn;return b}
 function field(parent,label,type,val,change,attrs={}){
  const l=el("label","tw-field",label),input=el(type==="select"?"select":type==="textarea"?"textarea":"input");if(type!=="select"&&type!=="textarea")input.type=type;
  for(const [k,v] of Object.entries(attrs)){if(k==="options")for(const [id,txt] of v){const opt=el("option","",txt);opt.value=id;input.append(opt)}else input[k]=v}
  if(type==="checkbox")input.checked=!!val;else input.value=val??"";
  input.addEventListener("change",()=>change(type==="checkbox"?input.checked:input.value));l.append(input);parent.append(l);return input;
 }
 function page(){return data.canvases[key]||(data.canvases[key]=blank())}
 function block(){return page().blocks.find(x=>x.id===selected)}
 function remember(){undo.push(JSON.stringify(page()));while(undo.length>1&&(undo.length>40||undo.reduce((n,x)=>n+x.length,0)>35000000))undo.shift();redo=[]}
 function change(fn,refresh=true){remember();fn();api.mark();if(refresh)draw();else repaint()}
 function restore(from,to){if(!from.length)return;to.push(JSON.stringify(page()));data.canvases[key]=JSON.parse(from.pop());selected="";api.mark();draw()}
 const options=[["home","Trang chủ"],["about","About me"],["learning","Hành trình sáng tạo"],["journey","Tổng kết hành trình"],...data.works.map(w=>["lesson:"+w.id,(w.label||w.type)+" · "+w.title])];
 field(bar,"Trang cần thiết kế","select",key,v=>{key=v;selected="";undo=[];redo=[];draw()},{options});
 bar.append(button("↶ Hoàn tác",()=>restore(undo,redo)),button("↷ Làm lại",()=>restore(redo,undo)),button("▥ Desktop / Điện thoại",()=>{mobile=!mobile;draw()}));
 left.append(el("h3","","Thêm khối"));
 for(const [type,label] of Object.entries(kinds)){const b=button("+ "+label,()=>insert(type));b.draggable=true;b.addEventListener("dragstart",e=>{e.dataTransfer.setData("application/x-tiny-block",type);e.dataTransfer.effectAllowed="copy"});left.append(b)}
 left.append(el("h3","","Lớp nội dung"),layers);
 function insert(type,x,y){if(!Object.hasOwn(kinds,type))return;if(page().blocks.length>=200){status.textContent="Mỗi trang tối đa 200 khối.";return}change(()=>{if(page().mode==="off")page().mode="append";const b=createBlock(type,y??Math.max(30,...page().blocks.map(x=>x.y+x.h+20)));b.x=clamp(x??40,0,W-b.w);b.y=clamp(b.y,0,MAX_H-b.h-20);page().blocks.push(b);selected=b.id});status.textContent="Đã thêm "+kinds[type]+". Kéo để di chuyển, kéo góc để đổi kích thước."}
 function updateBlock(prop,value){let b=block();if(!b)return;change(()=>{b[prop]=value;const normalized=normalizePage(page());data.canvases[key]=normalized;})}
 function setupFile(b,parent){const type=b.type;const input=field(parent,"Tải tệp từ máy","file","",()=>{}, {accept:type==="image"?"image/png,image/jpeg,image/webp,image/gif,image/avif":type==="video"?"video/*":".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.zip,.csv"});input.onchange=async()=>{const file=input.files?.[0];if(!file)return;if(type==="image"&&!/^image\/(png|jpeg|webp|gif|avif)$/i.test(file.type)){status.textContent="Hãy chọn ảnh PNG, JPEG, WebP, GIF hoặc AVIF.";return}if(type==="video"&&!file.type.startsWith("video/")){status.textContent="Hãy chọn tệp video.";return}const targetKey=key,id=b.id;api.pending(1);status.textContent="Đang đọc "+file.name+"…";try{const src=await api.readFile(file);const target=data.canvases[targetKey]?.blocks.find(x=>x.id===id);if(target){if(key===targetKey)remember();target.src=src;target.name=file.name;api.mark();draw();status.textContent="Đã thêm "+file.name}}catch(e){status.textContent=e.message}finally{api.pending(-1)}}}
 function inspector(){
  right.replaceChildren();right.append(el("h3","","Trang"));
  const p=page();
  field(right,"Hiển thị trang","select",p.mode,v=>change(()=>p.mode=v),{options:[["off","Giữ giao diện gốc"],["append","Giao diện gốc + canvas"],["replace","Thay nội dung bằng canvas"]]});
  field(right,"Chiều cao canvas (px)","number",p.height,v=>change(()=>p.height=clamp(v,MIN_H,MAX_H,850)),{min:MIN_H,max:MAX_H,step:50});
  field(right,"Nền trong suốt","checkbox",p.transparent,v=>change(()=>p.transparent=v));
  field(right,"Màu nền trang","color",p.background,v=>change(()=>{p.background=v;p.transparent=false}));
  field(right,"Hít lưới 10 px","checkbox",snap,v=>{snap=v});
  right.append(button("Nhập nội dung hiện có",()=>{if(p.blocks.length&&!confirm("Thay các khối hiện tại bằng nội dung gốc?"))return;change(()=>{data.canvases[key]=importContent(key,data);selected=""})}));
  right.append(el("p","tw-help","Chế độ thay nội dung giữ thanh điều hướng, chân trang và danh sách bài tập của trang Học tập."));
  const b=block();if(!b)return;
  right.append(el("h3","","Thuộc tính · "+kinds[b.type]));
  if(["text","shape","file","link"].includes(b.type))field(right,"Văn bản / nhãn","textarea",b.text,v=>updateBlock("text",v),{rows:4});
  if(["image","video","file","link"].includes(b.type)){field(right,"Đường dẫn (URL)","text",b.src.startsWith("data:")?"":b.src,v=>updateBlock("src",v),{placeholder:"https://..."});if(b.type!=="link")setupFile(b,right);if(b.name)right.append(el("p","tw-help","Tệp: "+b.name));}
  if(b.type==="image"){field(right,"Chú thích / mô tả ảnh","text",b.caption,v=>updateBlock("caption",v));field(right,"Cách hiển thị ảnh","select",b.fit,v=>updateBlock("fit",v),{options:[["cover","Lấp đầy khung"],["contain","Giữ toàn bộ ảnh"]]})}
  const dims=el("div","tw-dims");for(const [prop,label,min,max] of [["x","X",0,W-b.w],["y","Y",0,MAX_H-b.h],["w","Rộng",100,W],["h","Cao",50,MAX_H]])field(dims,label,"number",b[prop],v=>updateBlock(prop,clamp(v,min,max,b[prop])),{min,max,step:10});right.append(dims);
  field(right,"Kiểu chữ","select",b.font,v=>updateBlock("font",v),{options:[["serif","Cổ tích · Serif"],["sans","Tròn mềm · Nunito"],["note","Chữ viết · Lora"],["system","Arial"],["mono","Đơn cách"]]});
  field(right,"Cỡ chữ (px)","number",b.size,v=>updateBlock("size",clamp(v,12,140,30)),{min:12,max:140});
  field(right,"Màu chữ","color",b.color,v=>updateBlock("color",v));
  field(right,"Đậm","checkbox",b.bold,v=>updateBlock("bold",v));field(right,"Nghiêng","checkbox",b.italic,v=>updateBlock("italic",v));
  field(right,"Căn chữ","select",b.align,v=>updateBlock("align",v),{options:[["left","Trái"],["center","Giữa"],["right","Phải"]]});
  field(right,"Khung trong suốt","checkbox",b.transparent,v=>updateBlock("transparent",v));
  field(right,"Màu khung","color",b.fill,v=>change(()=>{b.fill=v;b.transparent=false}));
  field(right,"Bo góc (px)","number",b.radius,v=>updateBlock("radius",clamp(v,0,80,14)),{min:0,max:80});
  const actions=el("div","tw-dims");actions.append(button("Nhân bản",()=>change(()=>{if(p.blocks.length>=200)return;const cp={...b,id:uid(),x:Math.min(W-b.w,b.x+20),y:Math.min(MAX_H-b.h,b.y+20)};page().blocks.push(cp);selected=cp.id})),button("Xóa khối",()=>change(()=>{p.blocks=p.blocks.filter(x=>x.id!==b.id);selected=""})),button("Đưa lên trên",()=>change(()=>{p.blocks=p.blocks.filter(x=>x!==b);p.blocks.push(b)})),button("Đưa xuống dưới",()=>change(()=>{p.blocks=p.blocks.filter(x=>x!==b);p.blocks.unshift(b)})));right.append(actions);
 }
 function repaint(){
  canvasHolder.replaceChildren();canvasHolder.className="tw-canvas-holder"+(mobile?" tw-mobile-preview":"");
  const canvas=drawCanvas(canvasHolder,page(),{editing:!mobile,preview:document.body.dataset.preview==="true"});if(mobile)return;
  const surface=canvas.querySelector(".tw-surface");
  if(!page().blocks.length)surface.append(el("p","tw-empty","Kéo khối từ bên trái vào đây hoặc bấm + để bắt đầu."));
  surface.addEventListener("dragover",e=>{e.preventDefault();e.dataTransfer.dropEffect="copy"});
  surface.addEventListener("drop",e=>{e.preventDefault();const type=e.dataTransfer.getData("application/x-tiny-block");const r=surface.getBoundingClientRect();insert(type,Math.round((e.clientX-r.left)*W/r.width),Math.round((e.clientY-r.top)*W/r.width))});
  surface.addEventListener("pointerdown",e=>{if(e.target===surface){selected="";draw()}});
  for(const box of surface.querySelectorAll(".tw-block")){
   const b=page().blocks.find(x=>x.id===box.dataset.blockId);box.tabIndex=0;box.setAttribute("aria-label",kinds[b.type]+" "+(b.text||b.name||""));if(b.id===selected)box.classList.add("tw-selected");
   const resize=el("span","tw-resize","↘");resize.title="Kéo để thay đổi kích thước";box.append(resize);
   box.addEventListener("focus",()=>{if(selected!==b.id){selected=b.id;for(const n of surface.querySelectorAll(".tw-block"))n.classList.toggle("tw-selected",n===box);inspector();drawLayers()}});
   box.addEventListener("pointerdown",e=>{if(e.button!==0)return;e.preventDefault();if(gesture)return;selected=b.id;for(const n of surface.querySelectorAll(".tw-block"))n.classList.toggle("tw-selected",n===box);inspector();drawLayers();const rect=surface.getBoundingClientRect();const scale=W/rect.width;const start={x:b.x,y:b.y,w:b.w,h:b.h};let moved=false;const sizing=e.target===resize;box.setPointerCapture(e.pointerId);
    const onMove=ev=>{const dx=(ev.clientX-e.clientX)*scale,dy=(ev.clientY-e.clientY)*scale;if(!moved&&Math.abs(dx)+Math.abs(dy)<3)return;if(!moved){remember();moved=true}const round=v=>snap?Math.round(v/10)*10:Math.round(v);if(sizing){b.w=clamp(round(start.w+dx),100,W-b.x);b.h=clamp(round(start.h+dy),50,MAX_H-b.y-20)}else{b.x=clamp(round(start.x+dx),0,W-b.w);b.y=clamp(round(start.y+dy),0,MAX_H-b.h-20)}applyBox(box,b);canvas.style.setProperty("--tw-height",heightOf(page())/W*100+"cqw")};
    const end=()=>{box.removeEventListener("pointermove",onMove);box.removeEventListener("pointerup",end);box.removeEventListener("pointercancel",end);gesture=null;if(moved)api.mark();inspector();drawLayers()};
    gesture=end;box.addEventListener("pointermove",onMove);box.addEventListener("pointerup",end);box.addEventListener("pointercancel",end);
   });
   box.addEventListener("dblclick",()=>{selected=b.id;if(b.type!=="text"&&b.type!=="shape"){inspector();right.querySelector("textarea")?.focus();return}if(box.querySelector(".tw-inline-edit"))return;const input=el("textarea","tw-inline-edit");input.value=b.text;input.setAttribute("aria-label","Sửa văn bản ngay trên canvas");let done=false;const finish=cancel=>{if(done)return;done=true;if(!cancel&&b.text!==input.value){remember();b.text=input.value;api.mark()}draw()};input.addEventListener("pointerdown",e=>e.stopPropagation());input.addEventListener("dblclick",e=>e.stopPropagation());input.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Escape"){e.preventDefault();finish(true)}else if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();finish(false)}});input.addEventListener("blur",()=>finish(false));box.append(input);input.focus();input.select()});
   box.addEventListener("keydown",e=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Delete"].includes(e.key))return;e.preventDefault();const step=e.shiftKey?10:1;change(()=>{if(e.key==="Delete"){page().blocks=page().blocks.filter(x=>x!==b);selected=""}else{if(e.key==="ArrowLeft")b.x=Math.max(0,b.x-step);if(e.key==="ArrowRight")b.x=Math.min(W-b.w,b.x+step);if(e.key==="ArrowUp")b.y=Math.max(0,b.y-step);if(e.key==="ArrowDown")b.y=Math.min(MAX_H-b.h,b.y+step)}});canvasHolder.querySelector('[data-block-id="'+b.id+'"]')?.focus()});
  }
 }
 function drawLayers(){layers.replaceChildren();for(const b of [...page().blocks].reverse()){const label=kinds[b.type]+" · "+(b.text||b.name||"").slice(0,22);layers.append(button(label,()=>{selected=b.id;draw()},"tw-btn tw-layer"+(selected===b.id?" active":"")))}if(!page().blocks.length)layers.append(el("p","tw-help","Chưa có khối."))}
 function draw(){drawLayers();repaint();inspector()}
 draw();
}
window.TinyBuilder={normalizeAll,renderPublic,mount,normalizePage,importContent,drawCanvas};
})();
