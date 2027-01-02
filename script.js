(async () => {
"use strict";
// Keep original HTML URLs; update the chapter's visible name everywhere.
if(!document.querySelector("#tiny-adventure-css")){
 const css=document.createElement("link");css.id="tiny-adventure-css";css.rel="stylesheet";css.href="adventure-upgrade.css";document.head.append(css);
}
for(const target of [document.querySelector("#navigation"),document.querySelector("main")]){
 if(!target)continue;
 const walker=document.createTreeWalker(target,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){const n=walker.currentNode;if(n.nodeValue.includes("Học tập & Sáng tạo"))n.nodeValue=n.nodeValue.replaceAll("Học tập & Sáng tạo","Hành trình sáng tạo");}
}
const config = await window.WonderlandAdmin.read();
const $ = id => document.getElementById(id);
const make = (tag, cls, text) => {const el = document.createElement(tag); if(cls) el.className=cls; if(text != null) el.textContent=text; return el;};
const getPreference=(key,fallback)=>{try{return localStorage.getItem(key)??fallback}catch{return fallback}};
const setPreference=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
const safeURL=(value)=>{if(!value)return "";try{const url=new URL(value,location.href);return ["https:","http:","file:","data:"].includes(url.protocol)?value:""}catch{return ""}};
$("year").textContent = new Date().getFullYear();
const root=document.documentElement;
function setTheme(theme){root.dataset.theme=theme;const dark=theme==="dark";$("theme-icon").textContent=dark?"☀":"☾";$("theme-toggle").setAttribute("aria-label",dark?"Chuyển sang chế độ ngày":"Chuyển sang chế độ đêm");setPreference("wonderland-theme",theme);window.dispatchEvent(new Event("tinyworld-theme-change"));}
setTheme(getPreference("wonderland-theme","light")==="dark"?"dark":"light");
$("theme-toggle").onclick=()=>setTheme(root.dataset.theme==="dark"?"light":"dark");
const menu=$("navigation"), menuButton=$("menu-toggle");
const setMenu=open=>{menu.classList.toggle("open",open);menuButton.setAttribute("aria-expanded",String(open));menuButton.setAttribute("aria-label",open?"Đóng menu":"Mở menu");};
menuButton.onclick=()=>setMenu(!menu.classList.contains("open"));
// Chapter navigation: real GitHub Pages URLs with seamless client navigation.
const pages={home:"index.html",about:"about.html",learning:"learning.html",journey:"journey.html",admin:"admin.html",lesson:"learning.html"};
const pageTitles={home:"Trang chủ",about:"About me",learning:"Hành trình sáng tạo",journey:"Tổng kết hành trình",admin:"Quản trị",lesson:"Bài tập"};
const preview=document.body.dataset.preview==="true";
const liveChild=window.parent!==window&&new URLSearchParams(location.search).has("twPreview");
const reduceMotion=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
let visitedIds=new Set();try{const saved=JSON.parse(getPreference("tinyworld-discovery-v1","[]"));if(Array.isArray(saved))visitedIds=new Set(saved.filter(x=>typeof x==="string"))}catch{}
let refreshExplorer=()=>{},openPassportPanel=()=>{},magicPageChanged=()=>{},routeKey="";
function markVisit(id){if(!id||!config.works.some(w=>w.id===id)||visitedIds.has(id))return false;visitedIds.add(id);setPreference("tinyworld-discovery-v1",JSON.stringify([...visitedIds]));return true;}
function portalTransition(){
 if(reduceMotion()||config.magic?.portal===false||liveChild)return;
 let overlay=$("tiny-portal");if(!overlay){overlay=make("div","tiny-portal");overlay.id="tiny-portal";overlay.setAttribute("aria-hidden","true");overlay.append(make("span","tiny-portal-ring"),make("span","tiny-portal-spark","✧　 ✦　✧"));document.body.append(overlay)}
 overlay.classList.remove("portal-playing");void overlay.offsetWidth;overlay.classList.add("portal-playing");
}

const isMapLocation=()=>preview?location.hash==="#learning-map":location.hash==="#tiny-creative-map"&&location.pathname.endsWith("learning.html");
function scrollToMap(){requestAnimationFrame(()=>{const map=$("tiny-creative-map");if(map){map.scrollIntoView({block:"start",behavior:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});const h=map.querySelector("h2");if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}})}
const returnToMap=document.querySelector('[data-view="lesson"] .lesson-section > a[data-route="learning"]');
if(returnToMap){returnToMap.textContent="← Quay về bản đồ";returnToMap.dataset.mapReturn="true";returnToMap.href=preview?"#learning-map":"learning.html#tiny-creative-map"}

function pageFromURL(){
 if(preview){if(location.hash==="#learning-map")return "learning";if(location.hash.startsWith("#lesson="))return "lesson";const match=location.hash.match(/^#(about|learning|journey|home|admin)$/);return match?match[1]:"home";}
 const name=location.pathname.split("/").pop();if(name==="learning.html"&&new URLSearchParams(location.search).has("bai"))return "lesson";return Object.keys(pages).find(k=>k!=="lesson"&&pages[k]===name)||"home";
}
function renderPage(view,{scroll=true}={}){
 if(!pages[view]) view="home";
 if(document.body.dataset.page==="lesson"&&view!=="lesson")$("lesson-content").replaceChildren();
 const key=view+(view==="lesson"?":"+lessonId():"");
 const changed=routeKey&&routeKey!==key;routeKey=key;
 document.body.dataset.page=view;
 if(view==="lesson")renderLesson();
 const earned=!liveChild&&view==="lesson"&&markVisit(lessonId());
 if(changed&&view!=="admin")portalTransition();
 refreshExplorer(view,earned);
 if(view!=="admin")window.TinyBuilder.renderPublic(config,view,view==="lesson"?lessonId():"");
 if(view!=="lesson")document.title=pageTitles[view]+" • My Tiny World";
 document.querySelectorAll("[data-view]").forEach(el=>{el.classList.toggle("entering",el.dataset.view===view);if(el.dataset.view===view){el.classList.remove("entering");void el.offsetWidth;el.classList.add("entering");}});
 menu.querySelectorAll("[data-route]").forEach(a=>{const active=a.dataset.route===(view==="lesson"?"learning":view);a.classList.toggle("active",active);if(active)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
 setMenu(false);
 if(scroll){window.scrollTo({top:0,behavior:"instant"});$("main").focus({preventScroll:true});}
 if(changed)magicPageChanged(view);
}
document.querySelectorAll("[data-route]").forEach(a=>{
 if(preview&&a.dataset.mapReturn!=="true")a.href="#"+a.dataset.route;
 a.addEventListener("click",event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
  const view=a.dataset.route;if(!pages[view])return;event.preventDefault();
  const mapReturn=a.dataset.mapReturn==="true";
  const target=mapReturn?(preview?"#learning-map":"learning.html#tiny-creative-map"):(preview?"#"+view:pages[view]);
  try{if(document.body.dataset.page!==view)history.pushState({view},"",target);}catch{if(preview)location.hash=target;else{location.href=target;return;}}
  renderPage(view,{scroll:!mapReturn});if(mapReturn)scrollToMap();
 });
});
function routeFromLocation(){const map=isMapLocation();renderPage(pageFromURL(),{scroll:!map});if(map)scrollToMap()}
window.addEventListener("popstate",routeFromLocation);
if(preview)window.addEventListener("hashchange",()=>{if(/^#(about|learning|learning-map|journey|home|admin)$/.test(location.hash)||location.hash.startsWith("#lesson="))routeFromLocation()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")setMenu(false)});
renderPage(pageFromURL(),{scroll:false});
function renderProfile(){
 const profile=config.profile;
 const design=config.design||{};root.dataset.palette=design.palette||"forest";root.dataset.heroAlign=design.heroAlign||"left";root.dataset.workColumns=design.workColumns||"3";
 ["profile-facts","profile-goals","social-links","profile-tags"].forEach(id=>$(id).replaceChildren());
 $("home-title").textContent=config.home.title;$("home-accent").textContent=config.home.accent;$("home-intro").textContent=config.home.intro;$("footer-text").textContent=config.home.footer;

$("profile-name").textContent=profile.name;
$("profile-bio").textContent=profile.bio;$("profile-extra").textContent=profile.extra;
const facts=[["Họ và tên",profile.fullName],["Mã sinh viên",profile.studentId],["Lớp",profile.className],["Ngành học",profile.major],["Sở thích",profile.hobbies]];
facts.forEach(([label,value])=>{const row=make("div","profile-fact");row.append(make("dt","",label),make("dd",value?"":"field-pending",value||"Chưa bổ sung"));$("profile-facts").append(row)});
profile.goals.forEach(item=>{const article=make("article","goal-card");article.append(make("span","goal-symbol",item.symbol),make("h3","",item.title),make("p","",item.body));$("profile-goals").append(article)});
$("portfolio-purpose").textContent=profile.portfolioPurpose;
const socialPlatforms=[["facebook","f","Facebook"],["instagram","◎","Instagram"],["spotify","♫","Spotify"]];
socialPlatforms.forEach(([key,symbol,label])=>{
 const href=config.socials?.[key];let el;
 if(href&&/^https?:\/\//i.test(href)){el=make("a","social-link");el.href=href;el.target="_blank";el.rel="noopener noreferrer";el.setAttribute("aria-label","Mở "+label+" của Trang");}
 else{el=make("span","social-link social-pending");el.title="Chưa có liên kết "+label;el.setAttribute("aria-label",label+" – chưa có liên kết");}
 const mark=make("span","social-mark",symbol);mark.setAttribute("aria-hidden","true");el.append(mark,make("span","",label));$("social-links").append(el);
});
profile.tags.forEach(tag=>$("profile-tags").append(make("span","",tag)));
if(safeURL(profile.photo)){const img=make("img");img.src=profile.photo;img.alt="Ảnh cá nhân của "+profile.name;$("portrait").replaceChildren(img);}
 else{$("portrait").replaceChildren(make("span","","✿"),make("small","","Ảnh cá nhân"));}
}
renderProfile();

document.addEventListener("click",event=>{
 const target=event.target.closest?.(".button,.magic-cta,.little-note,.magic-control,.radio-tab,.filter,.chapter-card,.work-card,.tiny-map-pin,.tiny-year-pin,.storybook-cover,.storybook-close,.storybook-toc-item,.storybook-controls button,.menu-toggle");
 if(!target||config.magic?.cursor===false||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)return;
 const rect=target.getBoundingClientRect(),x=event.clientX||rect.left+rect.width/2,y=event.clientY||rect.top+rect.height/2;
 for(let i=0;i<6;i++){const angle=i*Math.PI/3,particle=make("span","magic-spark",i%2?"✧":"✦");particle.setAttribute("aria-hidden","true");particle.style.left=x+"px";particle.style.top=y+"px";particle.style.setProperty("--sx",Math.cos(angle)*32+"px");particle.style.setProperty("--sy",Math.sin(angle)*32+"px");document.body.append(particle);setTimeout(()=>particle.remove(),690)}
});
// Each product is a full page, with a shareable URL and its own layout.
function lessonHref(id){return preview?"#lesson="+encodeURIComponent(id):"learning.html?bai="+encodeURIComponent(id)}
function lessonId(){try{return preview?decodeURIComponent(location.hash.slice(8)):new URLSearchParams(location.search).get("bai")}catch{return ""}}
function openLesson(event,id){if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;event.preventDefault();const href=lessonHref(id);try{history.pushState({view:"lesson",id},"",href)}catch{location.href=href;return}renderPage("lesson")}
function lessonLink(item,label,cls="button secondary"){const link=make("a",cls,label);link.href=lessonHref(item.id);link.addEventListener("click",e=>openLesson(e,item.id));return link}
function mediaVideo(src,title,parent){
 if(!safeURL(src))return;
 // Embed an ordinary YouTube share/watch URL if supplied by the owner.
 try{const u=new URL(src,location.href);let id="";if(u.hostname==="youtu.be")id=u.pathname.split("/")[1];else if(["youtube.com","www.youtube.com","m.youtube.com"].includes(u.hostname))id=u.searchParams.get("v")||"";if(/^[A-Za-z0-9_-]{11}$/.test(id))src="https://www.youtube-nocookie.com/embed/"+id}catch{}
 if(/^https:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com)\/embed\//i.test(src)){const fr=make("iframe","detail-video");fr.src=src;fr.title=title;fr.allow="fullscreen; encrypted-media; picture-in-picture";fr.allowFullscreen=true;parent.append(fr);}
 else if(/\.(mp4|webm|ogg)(\?.*)?$/i.test(src)||src.startsWith("data:video/")){const v=make("video","detail-video");v.src=src;v.controls=true;v.preload="metadata";parent.append(v);}
 else{const link=make("a","detail-file","Xem video ↗");link.href=src;link.target="_blank";link.rel="noopener noreferrer";parent.append(link)}
}
function renderLesson(){
 const item=config.works.find(x=>x.id===lessonId()),container=$("lesson-content"),nav=$("lesson-navigation");
 container.replaceChildren();nav.replaceChildren();
 if(!item){$("lesson-label").textContent="Hành trình sáng tạo";$("lesson-title").textContent="Không tìm thấy sản phẩm";$("lesson-description").textContent="Quay về để chọn một bài khác.";document.title="Không tìm thấy bài • My Tiny World";container.className="lesson-content";return}
 $("lesson-label").textContent=(config.creativeMap?.points.find(p=>p.id===item.id)?.label||item.label||item.type);$("lesson-title").textContent=item.title||"Bài tập chưa đặt tên";$("lesson-description").textContent=item.description||"";document.title=(item.title||"Bài tập")+" • My Tiny World";
 container.className="lesson-content layout-"+(["story","gallery","split"].includes(item.layout)?item.layout:"story");
 const text=make("article","lesson-panel lesson-text");text.append(make("h2","","Nội dung bài"));
 if(item.body)text.append(make("p","",item.body));else text.append(make("p","lesson-empty","Chưa có nội dung."));
 for(const b of item.blocks||[]){const block=make("section","lesson-block");if(b.title)block.append(make("h3","",b.title));if(b.body)block.append(make("p","",b.body));text.append(block)}
 const media=make("article","lesson-panel lesson-media");media.append(make("h2","","Hình ảnh & video"));
 if(safeURL(item.image)){const img=make("img","lesson-cover");img.src=item.image;img.alt=item.title||"Ảnh bài tập";media.append(img)}
 const images=(item.gallery||[]).filter(x=>safeURL(x.src));if(images.length){const gallery=make("div","lesson-gallery");for(const g of images){const fig=make("figure"),img=make("img");img.src=g.src;img.alt=g.caption||g.name||"Ảnh bài tập";img.loading="lazy";fig.append(img);if(g.caption)fig.append(make("figcaption","",g.caption));gallery.append(fig)}media.append(gallery)}
 mediaVideo(item.video,item.title,media);if(!safeURL(item.image)&&!images.length&&!safeURL(item.video))media.append(make("p","lesson-empty","Chưa có ảnh hoặc video."));
 const files=make("article","lesson-panel lesson-files");files.append(make("h2","","Tài liệu đính kèm"));
 const list=make("div","detail-files");function addFile(src,name){if(!safeURL(src))return;const a=make("a","","↓ "+name);a.href=src;if(src.startsWith("data:"))a.download=name;else{a.target="_blank";a.rel="noopener noreferrer"}list.append(a)}
 if(item.file)addFile(item.file,item.fileLabel||item.fileName||"Mở tài liệu");for(const f of item.attachments||[])addFile(f.src,f.name);
 if(list.children.length)files.append(list);else files.append(make("p","lesson-empty","Chưa có tài liệu đính kèm."));
 container.append(text,media,files);
 const siblings=config.works,i=siblings.findIndex(x=>x.id===item.id);if(i>0)nav.append(lessonLink(siblings[i-1],"← Chặng trước"));if(i<siblings.length-1)nav.append(lessonLink(siblings[i+1],"Chặng tiếp theo →","button primary"));
}
let filter="Tất cả";
let categories=[];
function buildFilters(){
 categories=["Tất cả","Bài tập","Video","Infographic",...new Set(config.works.map(x=>x.type).filter(x=>!["Bài tập","Video","Infographic"].includes(x)))];
 if(!categories.includes(filter))filter="Tất cả";$("filters").replaceChildren();
categories.forEach(type=>{const button=make("button","filter"+(type===filter?" active":""),type);button.type="button";button.setAttribute("aria-pressed",String(type===filter));button.onclick=()=>{filter=type;[...$("filters").children].forEach(b=>{const active=b===button;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active));});renderWorks()};$("filters").append(button)});
}
buildFilters();
const normalize=s=>String(s).toLocaleLowerCase("vi").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d");
function renderWorks(){
 const term=normalize($("search").value.trim());
 const filtered=config.works.filter(item=>(filter==="Tất cả"||item.type===filter)&&normalize([item.label,item.title,item.description,item.type,item.body].join(" ")).includes(term));
 const grid=$("work-grid");grid.replaceChildren();if(config.creativeMap){$("hoc-tap").hidden=true;return;}$("no-results").hidden=filtered.length>0;
 const groupList=categories.filter(type=>type!=="Tất cả"&&filtered.some(item=>item.type===type));
 groupList.forEach(type=>{
  const group=make("section","work-group");
  const heading=make("div","work-group-heading");
  const items=filtered.filter(item=>item.type===type);
  const subtitle=type==="Bài tập"?items.length+" bài":items.length+" mục";
  heading.append(make("h3","",type),make("span","work-count",subtitle));
  const cards=make("div","work-grid");
  items.forEach(item=>{
   const card=lessonLink(item,"","work-card");
   const art=make("div","work-art "+item.color);
   if(safeURL(item.image)){const img=make("img");img.src=item.image;img.alt="";art.append(img)}else art.append(make("span","",item.symbol));
   const copy=make("div","work-text");
   copy.append(make("small","",item.label||item.type),make("h3","",item.title),make("p","",item.description),make("span","work-link","Mở trang →"));
   card.append(art,copy);cards.append(card);
  });
  group.append(heading,cards);grid.append(group);
 });
}
$("search").addEventListener("input",renderWorks);renderWorks();
// Four-year reveal timeline and storybook treasure map.
function renderAdventure(){
 const about=document.querySelector('[data-view="about"]'),learning=document.querySelector('[data-view="learning"]');
 const roadmap=config.roadmap;
 $("tiny-roadmap")?.remove();
 if(roadmap?.enabled&&about){
  const section=make("section","section tiny-adventure-section");section.id="tiny-roadmap";
  const head=make("div","section-heading left");head.append(make("p","handwriting","Con đường đến những vì sao"),make("h2","",roadmap.title),make("p","",roadmap.intro));section.append(head);
  const timeline=make("ol","tiny-timeline"),info=make("article","tiny-year-reveal");info.id="tiny-year-detail";info.hidden=true;info.setAttribute("aria-live","polite");
  timeline.setAttribute("aria-label","Lộ trình bốn năm đại học");const years=[];
  const colors=["#b58b4b","#668d76","#658caa","#a77e9f"];
  function reveal(i){
   const year=roadmap.years[i];years.forEach((b,k)=>{b.classList.toggle("selected",i===k);b.setAttribute("aria-expanded",String(i===k))});
   info.hidden=false;info.style.setProperty("--year-accent",colors[i]);
   const text=make("div","");text.append(make("small","tiny-map-kicker",year.label),make("h3","",year.title),make("p","",year.body));
   const close=make("button","tiny-year-close","×");close.type="button";close.setAttribute("aria-label","Thu gọn nội dung lộ trình");close.onclick=()=>{info.hidden=true;years.forEach(b=>{b.classList.remove("selected");b.setAttribute("aria-expanded","false")});years[i].focus()};
   info.replaceChildren(make("span","tiny-year-icon",year.icon),text,close);
  }
  roadmap.years.forEach((year,i)=>{
   const li=make("li","tiny-year");li.style.setProperty("--year-accent",colors[i]);const btn=make("button","tiny-year-pin",year.label);btn.type="button";btn.setAttribute("aria-expanded","false");btn.setAttribute("aria-controls","tiny-year-detail");btn.onclick=()=>reveal(i);li.append(btn);timeline.append(li);years.push(btn);
  });
  section.append(timeline,info);about.insertBefore(section,about.querySelector(".chapter-end"));
 }
 if(renderAdventure.observer){renderAdventure.observer.disconnect();renderAdventure.observer=null}
 $("tiny-creative-map")?.remove();
 const map=config.creativeMap;
 if(!map||!learning)return;
 const old=$("hoc-tap");if(old)old.hidden=true;
 const section=make("section","section tiny-adventure-section");section.id="tiny-creative-map";
 const head=make("div","section-heading left");head.append(make("p","handwriting","Mở bản đồ, tìm kho báu!"),make("h2","",map.title),make("p","",map.intro));section.append(head);
 const frame=make("div","tiny-map-frame"),viewport=make("div","tiny-map-viewport"),stage=make("div","tiny-map-stage");stage.setAttribute("aria-label","Bản đồ kho báu các chặng");viewport.append(stage);frame.append(viewport);
 const trail=make("div","tiny-map-trail");trail.setAttribute("aria-hidden","true");stage.append(trail);
 const compass=make("div","tiny-map-compass","✧");compass.setAttribute("aria-hidden","true");stage.append(compass);
 const mapLabel=make("div","tiny-map-active-label");mapLabel.hidden=true;mapLabel.setAttribute("aria-hidden","true");stage.append(mapLabel);
 const detail=make("div","tiny-map-detail"),copy=make("div","tiny-map-copy"),linkArea=make("div","tiny-map-link");
 copy.setAttribute("aria-live","polite");copy.append(make("h3","","Chọn một chặng"),make("p","","Chạm vào một điểm trên bản đồ để khám phá tên bài, video hoặc infographic."));detail.append(copy,linkArea);frame.append(detail);section.append(frame);
 const passportShortcut=make("button","tiny-map-passport","✿ Mở hộ chiếu khám phá");passportShortcut.type="button";passportShortcut.id="tiny-map-passport";passportShortcut.onclick=()=>openPassportPanel();section.append(passportShortcut);
 const points=map.points.map(p=>({point:p,work:config.works.find(w=>w.id===p.id)})).filter(x=>x.work);
 stage.style.setProperty("--map-min-width",Math.max(730,points.length*94)+"px");
 const pins=[],segments=[];let selected=-1;
 function select(i){
  const {point,work}=points[i];if(!work)return;selected=i;
  mapLabel.hidden=false;mapLabel.textContent=point.place+" · "+work.title;
  pins.forEach((pin,k)=>{pin.classList.toggle("selected",i===k);pin.setAttribute("aria-pressed",String(i===k))});
  copy.replaceChildren(make("span","tiny-map-kicker",point.label+" · "+(point.place||work.type)),make("h3","",work.title),make("p","",work.description||"Mở chặng để khám phá nội dung và minh chứng."));
  linkArea.replaceChildren(lessonLink(work,"Mở chặng ✦","button primary"));
 }
 points.forEach(({point,work},i)=>{
  if(i){const seg=make("div","tiny-map-segment");seg.dataset.fromId=points[i-1].work.id;seg.dataset.toId=work.id;if(visitedIds.has(points[i-1].work.id)&&visitedIds.has(work.id))seg.classList.add("discovered");trail.append(seg);segments.push(seg)}
  const pin=make("button","tiny-map-pin");pin.type="button";pin.style.left=point.x+"%";pin.style.top=point.y+"%";pin.dataset.discoveryId=work.id;pin.setAttribute("aria-label",point.label+": "+(point.place||"")+" – "+work.title);if(visitedIds.has(work.id))pin.classList.add("discovered");pin.setAttribute("aria-pressed","false");
  const gem=work.type==="Video"?"▶":work.type==="Infographic"?"✿":i+1===points.length?"✦":String(i+1);
  const caption=make("span","tiny-pin-caption");caption.append(make("strong","tiny-pin-place",point.place||point.label),make("small","tiny-pin-stage-name",point.label));pin.append(make("span","tiny-pin-gem",gem),caption);
  let touch=false,alreadySelected=false;
  pin.onpointerdown=e=>{touch=e.pointerType==="touch";alreadySelected=selected===i};
  pin.onclick=e=>{if(touch&&!alreadySelected){select(i);touch=false;return}if(selected===i){openLesson(e,work.id)}else select(i);touch=false};
  pin.onfocus=()=>select(i);pin.onpointerenter=e=>{if(e.pointerType!=="touch")select(i)};
  stage.append(pin);pins.push(pin);
 });
 function redrawTrail(){
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
  segments.forEach((seg,i)=>{const a=points[i].point,b=points[i+1].point,dx=(b.x-a.x)*w/100,dy=(b.y-a.y)*h/100;seg.style.left=a.x+"%";seg.style.top=a.y+"%";seg.style.width=Math.hypot(dx,dy)+"px";seg.style.transform="rotate("+Math.atan2(dy,dx)+"rad)"});
 }
 learning.insertBefore(section,old);
 if(typeof ResizeObserver!=="undefined"){renderAdventure.observer=new ResizeObserver(redrawTrail);renderAdventure.observer.observe(stage)}else requestAnimationFrame(redrawTrail);
 if(!points.length)copy.replaceChildren(make("p","","Thêm nội dung trong trang quản trị để tạo chặng."));
 refreshExplorer(document.body.dataset.page,false);
}

renderAdventure();
if(isMapLocation())scrollToMap();
// Míu and Bông are independent little companions. No chat panel: only speech bubbles.
function mountExplorer(){
 const toast=make("div","tiny-stamp-toast");toast.setAttribute("role","status");toast.hidden=true;document.body.append(toast);
 const dialog=make("dialog","tiny-passport");dialog.id="tiny-passport";dialog.setAttribute("aria-labelledby","tiny-passport-title");
 const top=make("div","tiny-passport-heading"),title=make("h2","","Hộ chiếu khám phá");title.id="tiny-passport-title";
 const dismiss=make("button","tiny-guide-close","×");dismiss.type="button";dismiss.setAttribute("aria-label","Đóng hộ chiếu");
 top.append(make("div","tiny-passport-emblem","✦"),title,dismiss);
 const intro=make("p","tiny-passport-intro","Ghé thăm mỗi địa danh để nhận một con dấu nhiệm màu. Dấu được lưu trên trình duyệt của bạn.");
 const progress=make("progress","tiny-passport-progress");progress.setAttribute("aria-label","Tiến độ khám phá");
 const count=make("p","tiny-passport-count"),stamps=make("div","tiny-stamp-grid"),reward=make("p","tiny-passport-reward");
 dialog.append(top,intro,count,progress,stamps,reward);document.body.append(dialog);
 const roaming=make("div","tiny-roaming-mascots living-cats corner-cats");roaming.setAttribute("aria-label","Míu và Bông ở góc màn hình");document.body.append(roaming);
 const cats=[];
 for(const [id,name] of [["miu","Míu"],["bong","Bông"]]){
  const cat=make("div","tiny-roaming-cat");cat.dataset.cat=id;cat.dataset.action="sit";
  const bubble=make("div","tiny-roaming-bubble");bubble.hidden=true;bubble.setAttribute("role","status");const nameTag=make("strong","",name+" · Sứ giả"),bubbleText=make("span","");bubble.append(nameTag,bubbleText);
  const btn=make("button","tiny-roaming-cat-action");btn.type="button";btn.setAttribute("aria-label","Chạm vào "+name+" để chơi cùng");
  const sprite=make("span","tiny-roaming-sprite");sprite.setAttribute("aria-hidden","true");const yarn=make("span","tiny-yarn-ball");yarn.setAttribute("aria-hidden","true");
  btn.append(sprite,yarn,make("span","tiny-roaming-name",name));cat.append(bubble,btn);roaming.append(cat);cats.push({cat,btn,bubble,bubbleText,name,id,state:"sit",timer:0,delay:0,nextAction:0});
 }
 let currentKey="",toastTimer,meetingTimer=0,actionTimer=0,lastHint=-10000,dialogueCount=0,hintCount=0;
 const now=()=>performance.now(),random=(lo,hi)=>lo+Math.random()*(hi-lo),modalOpen=()=>!!document.querySelector("dialog[open]");
 const publicPage=()=>document.body.dataset.page!=="admin"&&!liveChild;
 const publicCats=()=>publicPage()&&config.magic?.cats!==false;
 function settings(c){return config.companions?.[c.id]||{speed:c.id==="miu"?68:60,dialogue:{},meeting:[]}}
 function state(c,value,duration=0){c.state=value;c.cat.dataset.action=value;c.nextAction=now()+duration;c.cat.style.setProperty("--cat-tempo",String(Math.max(.68,Math.min(1.45,68/(settings(c).speed||68)))))}
 function randomAction(c){const options=["stand","sit","hop","groom","yarn","stretch","rest","sit","yarn"];let action=options[Math.floor(Math.random()*options.length)];if(action===c.state)action=options[(options.indexOf(action)+1)%options.length];state(c,action,random(3100,6500)*(68/(settings(c).speed||68)))}
 function actionLoop(){
  clearTimeout(actionTimer);if(!publicCats()||document.hidden)return;
  if(!modalOpen()&&!reduceMotion())for(const c of cats)if(c.bubble.hidden&&now()>=c.nextAction)randomAction(c);
  actionTimer=setTimeout(actionLoop,500)
 }
  const catDefaults={
   miu:{speed:68,dialogue:{home:"Meo! Mình là Míu, sứ giả dẫn đường của xứ sở tí hon.",about:"Chạm từng năm để mở lộ trình phát triển nha!",learning:"Bản đồ kho báu nè! Chạm địa danh để xem tên bài.",lesson:"Hãy khám phá ảnh và tài liệu ở đây nha.",journey:"Suỵt… kéo góc giấy để lật cuốn sách nhiệm màu.",pet:"Hihi! Gãi bụng nữa đi, meo~",yarn:"Meo! Cuộn len này là của Míu nha!",stamp:"Thêm một con dấu rồi! Giỏi quá!",gift:"Bạn đã viết nên một câu chuyện thật đẹp. Míu tự hào về bạn!",day:"Hoa anh đào bay rồi, đi dạo thôi!",night:"Sao đang nhấp nhánh kìa!",music:"Meo~ Có nhạc thì chuyến đi vui hơn hẳn!",note:"Nhặt được một lời nhắn nhỏ, giữ lấy nhé!",year:"Một bước chân nữa trên lộ trình trưởng thành!",map:"Chạm lần nữa để mở chặng nha.",secret:"Meo! Bạn tìm được bí mật rồi!",file:"Một chút tri thức để mang theo trên đường đi.",bookOpen:"Meo! Cuốn sách mở rồi, đọc từ từ nha.",bookTurn:"Thêm một trang ký ức nữa, hay quá!",bookLast:"Đã tới trang cuối rồi! Nhấn Đóng sách nhé.",bookClose:"Khép sách rồi! Hẹn gặp lại nha."},meeting:["Bông ơi, bạn có tìm được kho báu không?","Meo! Hôm nay trời thật đẹp, Bông nhỉ?","Bông, đừng quên con dấu của khách nhé!","Đi tiếp thôi, Bông!"]},
   bong:{speed:60,dialogue:{home:"Mình là Bông! Ghé thăm mỗi chặng để nhặt con dấu nhé.",about:"Mình thích những ước mơ nhỏ mà lấp lánh của Trang.",learning:"Nhấn chặng đã chọn để mở bài và nhận con dấu nhé!",lesson:"Đọc xong, quay về bản đồ để đi tiếp nhé!",journey:"Đọc hết rồi nhớ khép sách lại nha!",pet:"Meoo! Bông vui quá, lăn một vòng nè!",yarn:"Bông bắt được cuộn len rồi, hihi!",stamp:"Một dấu chân nhỏ, một bước tiến lớn!",gift:"Bông chúc bạn luôn giữ được niềm vui khám phá!",day:"Hoa anh đào thật dịu dàng!",night:"Chúc bạn có một đêm nhiệm màu.",music:"Bông muốn nhún nhảy theo bài nhạc này!",note:"Một lời nhắn bé xíu, một niềm vui to!",year:"Mỗi năm đều có một điều kỳ diệu.",map:"Mở bài để nhận con dấu nhé!",secret:"Ồ! Bạn tìm được một bí mật rồi kìa!",file:"Cất tài liệu vào chiếc túi nhỏ nhé.",bookOpen:"Cuốn sách ký ức mở ra rồi!",bookTurn:"Thêm một trang ký ức nữa, hay quá!",bookLast:"Đã tới trang cuối rồi! Nhấn Đóng sách nhé.",bookClose:"Bọn mình chúc bạn một ngày thật vui."},meeting:["Có chứ, Míu! Kho báu là những điều mới học được.","Ừ! Nhưng mình vẫn muốn ngủ một chút…","Yên tâm, mình đang giữ hộ chiếu đây!","Đợi mình liếm chân xong đã! Meo!"]}
  };
 const dialogues=catDefaults.miu.meeting.map((line,i)=>[line,catDefaults.bong.meeting[i]]);
 function line(c,key){const custom=settings(c).dialogue?.[key];return typeof custom==="string"?custom:catDefaults[c.id].dialogue[key]||""}
 function stopSpeech(c){clearTimeout(c.timer);clearTimeout(c.delay);c.bubble.hidden=true;c.cat.classList.remove("is-speaking")}
 function speak(c,text,delay=0,duration=4200){
  stopSpeech(c);if(!text||!text.trim())return;
  function show(){
   if(roaming.hidden||document.hidden)return;
   if(modalOpen()){c.delay=setTimeout(show,600);return}
   cats.forEach(other=>{if(other!==c&&!other.bubble.hidden)stopSpeech(other)});
   c.bubbleText.textContent=text;c.bubble.title=text;c.bubble.hidden=false;c.cat.classList.add("is-speaking");c.timer=setTimeout(()=>stopSpeech(c),duration)
  }
  c.delay=setTimeout(show,delay)
 }
 function queueMeeting(){
  clearTimeout(meetingTimer);if(!publicCats()||document.hidden)return;
  meetingTimer=setTimeout(()=>{if(!modalOpen()&&cats.every(c=>c.bubble.hidden)&&now()-lastHint>6500){const i=dialogueCount++%dialogues.length,pair=dialogues[i];speak(cats[0],settings(cats[0]).meeting?.[i]??pair[0],0,3500);speak(cats[1],settings(cats[1]).meeting?.[i]??pair[1],3600,3800)}queueMeeting()},random(23000,35000))
 }
 function contextual(key,index=0,force=false){
  if(roaming.hidden||(!force&&now()-lastHint<2700))return;lastHint=now();cats.forEach(stopSpeech);const c=cats[(hintCount++ + index)%2];speak(c,line(c,key),180,4800);queueMeeting()
 }
 function play(c){
  if(roaming.hidden)return;cats.forEach(stopSpeech);lastHint=now();
  const action=c.state==="yarn"?"play":"yarn";state(c,action,4400);speak(c,line(c,action==="yarn"?"yarn":"pet"),0,4100);queueMeeting()
 }
 cats.forEach(c=>{state(c,"sit",random(2300,4400));c.btn.onclick=()=>play(c)});
 document.addEventListener("visibilitychange",()=>{if(document.hidden){clearTimeout(actionTimer);clearTimeout(meetingTimer);cats.forEach(stopSpeech)}else{actionLoop();queueMeeting()}});
 // Real interface actions trigger short contextual bubbles rather than a chat window.
 document.addEventListener("click",e=>{
  const hit=e.target.closest?.("button,a");if(!hit||roaming.contains(hit)||!publicCats())return;
  const view=document.body.dataset.page;
  if(hit.id==="theme-toggle")contextual(root.dataset.theme==="dark"?"night":"day",1);
  else if(hit.id==="radio-toggle"||hit.id==="play"||hit.id==="next"||hit.id==="prev"||hit.id==="previous")contextual("music",1);
  else if(hit.id==="surprise")contextual("note",0);
  else if(hit.classList.contains("tiny-year-pin"))contextual("year",0);
  else if(hit.classList.contains("tiny-map-pin")&&view==="learning")contextual("map",0);
  else if(hit.classList.contains("tiny-secret"))contextual("secret",1);
  else if(hit.classList.contains("detail-file"))contextual("file",0);
 });
 window.addEventListener("tinyworld-cat-action",e=>{
  const k=e.detail?.kind;if(k==="book-open")contextual("bookOpen",0);
  if(k==="book-turn")contextual(e.detail.last?"bookLast":"bookTurn",1,!!e.detail.last);
  if(k==="book-close")contextual("bookClose",0,true);
 });
 function mapPoints(){return (config.creativeMap?.points||[]).map(p=>({point:p,work:config.works.find(w=>w.id===p.id)})).filter(x=>x.work)}
 function openPassport(){renderPassport();if(typeof dialog.showModal==="function"){if(!dialog.open)dialog.showModal()}else dialog.setAttribute("open","")}
 openPassportPanel=openPassport;dismiss.onclick=()=>dialog.close();dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
 // A gift is unlocked only by eight different treasure-map discoveries.
 const defaultGift={title:"Tám dấu chân, một bầu trời ước mơ",message:"Chúc mừng nhà thám hiểm bé nhỏ! Bạn đã đi qua đủ tám chặng đường của My Tiny World. Mỗi con dấu là một dấu chân của sự kiên trì, tò mò và lòng can đảm khi dám học điều mới. Có những ngày hành trình thật dễ dàng, cũng có những ngày chỉ một bước nhỏ đã là một chiến thắng. Hãy tự hào về tất cả những nỗ lực ấy. Mong bạn luôn giữ trong tim niềm vui khám phá, tin vào chính mình và tiếp tục viết nên câu chuyện của riêng bạn. Xứ sở tí hon khép lại một chương, nhưng thế giới rộng lớn ngoài kia vẫn đang đợi những bước chân lấp lánh của bạn. Míu và Bông luôn cổ vũ bạn. ♡"};
 const giftConfig=()=>({...defaultGift,...config.explorationGift});
 const giftButton=make("button","tiny-discovery-gift");giftButton.type="button";giftButton.hidden=true;giftButton.setAttribute("aria-label","Mở quà hoàn thành 8 chặng");
 const giftIcon=make("span","tiny-gift-box");giftIcon.setAttribute("aria-hidden","true");giftIcon.append(make("i","gift-lid"),make("i","gift-bow"),make("i","gift-ribbon"));
 const giftCopy=make("span","tiny-gift-button-copy");giftCopy.append(make("strong","","Bạn có quà!"),make("small","","8/8 con dấu · Chạm mở nhé!"));giftButton.append(giftIcon,giftCopy);document.body.append(giftButton);
 const giftDialog=make("dialog","tiny-gift-dialog magic-gift-dialog");giftDialog.id="tiny-discovery-reward";giftDialog.setAttribute("aria-label","Món quà kỳ diệu");
 const particles=make("div","tiny-gift-particles");particles.setAttribute("aria-hidden","true");
 const stage=make("section","magic-gift-stage");const stageLabel=make("p","magic-gift-caption","Một món quà nhỏ dành riêng cho bạn…");
 const giftLaunch=make("div","magic-gift-launch");giftLaunch.setAttribute("aria-hidden","true");
 const glow=make("div","magic-gift-glow"),shadow=make("div","magic-gift-shadow"),box3d=make("div","magic-gift-3d");
 const base=make("div","magic-gift-base"),rim=make("div","magic-gift-rim"),front=make("div","magic-gift-front"),side=make("div","magic-gift-side");
 front.append(make("span","magic-gift-front-ribbon"));side.append(make("span","magic-gift-side-ribbon"));const back=make("div","solid-box-back"),left=make("div","solid-box-left"),bottom=make("div","solid-box-bottom"),lining=make("div","solid-box-lining");
 base.append(back,left,bottom,lining,side,front,rim);
 const lid=make("div","magic-gift-lid"),lidTop=make("span","magic-gift-lid-top"),lidFront=make("span","magic-gift-lid-front"),lidSide=make("span","magic-gift-lid-side"),bow=make("span","magic-gift-bow");
 lidTop.append(make("i","magic-gift-cross-x"),make("i","magic-gift-cross-y"));bow.append(make("i","bow-left"),make("i","bow-right"),make("i","bow-knot"),make("i","bow-tail-a"),make("i","bow-tail-b"));lidFront.append(make("i","magic-gift-front-ribbon"));lid.append(make("div","solid-lid-back"),make("div","solid-lid-left"),make("div","solid-lid-under"),lidSide,lidFront,lidTop,bow);box3d.append(base,lid);giftLaunch.append(glow,shadow,box3d);
 const emergingScroll=make("div","emerging-scroll");emergingScroll.append(make("i","emerging-scroll-body"),make("i","emerging-scroll-band"),make("i","emerging-scroll-seal","✦"));giftLaunch.append(emergingScroll);
 const stageHint=make("p","magic-gift-status","Hộp quà đang mở…");stageHint.setAttribute("role","status");
 const skip=make("button","magic-gift-skip","Hiện ngay lá thư");skip.type="button";
 stage.append(stageLabel,giftLaunch,stageHint,skip);
 const giftCard=make("article","tiny-gift-card magic-gift-letter-card");giftCard.hidden=true;
 const scrollShell=make("div","magic-scroll-shell");scrollShell.hidden=true;
 const upperRoll=make("div","magic-scroll-rod magic-scroll-upper"),lowerRoll=make("div","magic-scroll-rod magic-scroll-lower");upperRoll.setAttribute("aria-hidden","true");lowerRoll.setAttribute("aria-hidden","true");
 const giftClose=make("button","tiny-guide-close magic-gift-close","×");giftClose.type="button";giftClose.setAttribute("aria-label","Đóng quà");
 const ornament=make("div","magic-letter-ornament","❦");ornament.setAttribute("aria-hidden","true");
 const medal=make("div","tiny-gift-medal magic-letter-seal","✦");medal.setAttribute("aria-hidden","true");
 const label=make("p","tiny-gift-kicker","Hoàn thành 8/8 chặng khám phá");
 const giftTitle=make("h2","magic-letter-title");giftTitle.id="tiny-gift-title";
 const giftLetter=make("div","tiny-gift-letter magic-letter-content");
 const sign=make("p","tiny-gift-sign","Thân mến, Míu & Bông");
 const doneButton=make("button","button primary tiny-gift-done","Cất món quà vào tim ♡");doneButton.type="button";
 const previewReplay=make("button","button secondary magic-gift-restart","Xem lại hiệu ứng");previewReplay.type="button";previewReplay.hidden=true;
 giftCard.append(ornament,medal,label,giftTitle,giftLetter,sign,doneButton,previewReplay);scrollShell.append(giftCard,upperRoll,lowerRoll);giftDialog.append(stage,particles,scrollShell,giftClose);document.body.append(giftDialog);
 const replay=make("button","button primary tiny-gift-replay","🎁 Mở món quà kỷ niệm");replay.type="button";replay.hidden=true;dialog.append(replay);
 let giftOpened=getPreference("tinyworld-reward-eight-v1","no")==="yes",giftTimer=0,giftTimers=[],isGiftPreview=false,activeGift=null,stowing=false;
 function eligible(){const unique=[...new Set(mapPoints().map(x=>x.work.id))];return unique.length>=8&&unique.slice(0,8).every(id=>visitedIds.has(id))}
 function updateGift(){const unlocked=eligible();giftButton.hidden=!publicPage()||!unlocked||giftOpened;replay.hidden=!unlocked;replay.textContent=giftOpened?"🎁 Mở lại món quà kỷ niệm":"🎁 Mở món quà kỷ niệm"}
 function clearGift(){giftTimers.forEach(clearTimeout);giftTimers=[];clearTimeout(giftTimer);particles.replaceChildren()}
 function delayGift(fn,ms){giftTimers.push(setTimeout(fn,ms))}
 const limit=(v,f,lo,hi)=>v!==null&&v!==undefined&&v!==""&&Number.isFinite(Number(v))?Math.max(lo,Math.min(hi,Math.round(Number(v)))):f;
 function cleanGift(g){return {title:String(g?.title||defaultGift.title).slice(0,110),message:String(g?.message||defaultGift.message).slice(0,2400),speed:limit(g?.speed,100,70,140),confetti:limit(g?.confetti,112,0,160),balloons:limit(g?.balloons,16,0,24),palette:["rose","jade","violet"].includes(g?.palette)?g.palette:"rose"}}
 function celebrate(g){
  clearTimeout(giftTimer);particles.replaceChildren();if(reduceMotion())return;
  // The exact origin is the top opening of the 3-D box, not the viewport edges.
  const r=rim.getBoundingClientRect(),p=particles.getBoundingClientRect(),x=r.left+r.width*.5-p.left,y=r.top+r.height*.5-p.top;
  const colors=g.palette==="jade"?["#b9d7a1","#eacf87","#80b9a1","#fcf3c6","#7faed4"]:g.palette==="violet"?["#beacd9","#e8afd7","#f5d39e","#96bfda","#cdbfe8"]:["#e6b348","#ec9abc","#a4c68b","#91b9d8","#b6a2dd","#fece85","#d87990"];
  for(let i=0;i<g.confetti;i++){const item=make("i","tiny-confetti"),dx=random(-Math.min(450,p.width*.48),Math.min(450,p.width*.48)),peak=-random(Math.min(100,p.height*.20),Math.min(390,p.height*.60));
   for(const [k,v] of Object.entries({"start-x":x+random(-24,24)+"px","start-y":y+random(-5,5)+"px","dx":dx+"px","peak":peak+"px","fall":(p.height-y+random(25,100))+"px","rot":random(-850,850)+"deg","delay":random(0,.19)+"s","duration":random(2.1,3.8)+"s","color":colors[i%colors.length]}))item.style.setProperty("--"+k,String(v));particles.append(item)
  }
  for(let i=0;i<g.balloons;i++){const b=make("i","tiny-party-balloon"),drift=random(-Math.min(340,p.width*.42),Math.min(340,p.width*.42));
   for(const [k,v] of Object.entries({"start-x":x+random(-20,20)+"px","start-y":y+"px","delay":random(0,.55)+"s","duration":random(3.5,5.5)+"s","drift":drift+"px","rise":(-y-150)+"px","color":colors[(i+2)%colors.length],"size":random(32,62)+"px"}))b.style.setProperty("--"+k,String(v));particles.append(b)}
  giftTimer=setTimeout(()=>particles.replaceChildren(),6500)
 }
 function letterParts(message){
  const explicit=message.trim().split(/\n\s*\n/).filter(Boolean);if(explicit.length>1)return explicit;
  const sentences=message.split(/(?<=[.!?…])\s+/u);const parts=[];for(let i=0;i<sentences.length;i+=2)parts.push(sentences.slice(i,i+2).join(" ").trim());return parts.filter(Boolean)
 }
 function revealLetter(immediate=false){
  giftTimers.forEach(clearTimeout);giftTimers=[];stage.hidden=true;scrollShell.hidden=false;giftCard.hidden=false;giftDialog.dataset.phase="letter";stowing=false;
  if(immediate){giftDialog.classList.add("gift-skip-motion");clearTimeout(giftTimer);particles.replaceChildren()}
  giftCard.scrollTop=0;doneButton.focus({preventScroll:true})
 }
 function runGift(g,isPreview=false){
  clearGift();stowing=false;activeGift=cleanGift(g);isGiftPreview=isPreview;giftDialog.dataset.palette=activeGift.palette;giftDialog.dataset.phase="closed";giftDialog.classList.remove("gift-skip-motion");
  giftDialog.style.setProperty("--gift-tempo",String(100/activeGift.speed));label.textContent=isPreview?"Xem trước quản trị · 8/8 chặng":"Hoàn thành 8/8 chặng khám phá";
  giftTitle.textContent=activeGift.title;giftLetter.replaceChildren();const parts=letterParts(activeGift.message);
  parts.forEach((part,i)=>{const para=make("p","magic-letter-paragraph",part);para.style.setProperty("--ink-delay",Math.min(1.2,.18+i*.18)+"s");giftLetter.append(para)});
  sign.style.setProperty("--ink-delay",Math.min(1.4,.4+parts.length*.18)+"s");doneButton.textContent=isPreview?"Cuộn thư & kết thúc xem trước":"Cất lá thư vào tim ♡";previewReplay.hidden=!isPreview;
  stage.hidden=false;scrollShell.hidden=true;giftCard.hidden=true;stageHint.textContent="Hộp quà đang mở…";if(!giftDialog.open){if(typeof giftDialog.showModal==="function")giftDialog.showModal();else giftDialog.setAttribute("open","")}
  if(reduceMotion()){revealLetter(true);return}
  const tempo=100/activeGift.speed;
  // Flush the closed pose before starting a fresh animation, including replay.
  void box3d.offsetWidth;giftDialog.dataset.phase="shake";skip.focus({preventScroll:true});
  delayGift(()=>{giftDialog.dataset.phase="burst";stageHint.textContent="Điều kỳ diệu đang bay ra…"},620*tempo);
  delayGift(()=>celebrate(activeGift),860*tempo);
  delayGift(()=>{giftDialog.dataset.phase="unseal";stageHint.textContent="Một lá thư phép thuật dành cho bạn…"},1500*tempo);
  delayGift(()=>revealLetter(),2450*tempo)
 }
 function openGift(){if(!eligible()||!publicPage())return;if(dialog.open)dialog.close();giftOpened=true;setPreference("tinyworld-reward-eight-v1","yes");updateGift();cats.forEach(stopSpeech);runGift(giftConfig(),false)}
 function stowLetter(){
  if(stowing||!giftDialog.open)return;
  if(giftDialog.dataset.phase!=="letter"||reduceMotion()){giftDialog.close();return}
  stowing=true;clearGift();giftDialog.classList.remove("gift-skip-motion");giftDialog.dataset.phase="roll";
  const tempo=100/(activeGift?.speed||100);
  delayGift(()=>{giftDialog.dataset.phase="stow";const colors=["#f3d492","#fff1c7","#dcb06c"];const r=scrollShell.getBoundingClientRect(),p=particles.getBoundingClientRect();
   for(let i=0;i<24;i++){const dot=make("i","magic-scroll-dust");for(const [k,v] of Object.entries({"x":r.left+r.width/2-p.left+"px","y":r.top+r.height/2-p.top+"px","dx":random(-95,95)+"px","dy":random(-70,110)+"px","delay":random(0,.13)+"s","color":colors[i%3]}))dot.style.setProperty("--"+k,v);particles.append(dot)}
  },850*tempo);
  delayGift(()=>giftDialog.close(),1420*tempo)
 }
 giftButton.onclick=openGift;replay.onclick=openGift;giftClose.onclick=doneButton.onclick=stowLetter;skip.onclick=()=>revealLetter(true);previewReplay.onclick=()=>{if(!stowing)runGift(activeGift,true)};
 giftDialog.addEventListener("cancel",e=>{if(giftDialog.dataset.phase==="letter"||stowing){e.preventDefault();stowLetter()}});
 window.TinyGiftPreview=g=>{if(document.body.dataset.page!=="admin"||liveChild)return;runGift(g,true)};
 giftDialog.addEventListener("close",()=>{clearGift();stowing=false;giftDialog.dataset.phase="closed";scrollShell.hidden=true;giftCard.hidden=true;if(!isGiftPreview)contextual("gift",0,true);isGiftPreview=false});
 giftDialog.addEventListener("click",e=>{if(e.target===giftDialog)stowLetter()});
 function renderPassport(){
  const ps=mapPoints(),done=ps.filter(x=>visitedIds.has(x.work.id)).length,total=ps.length;
  const shortcut=$("tiny-map-passport");if(shortcut)shortcut.textContent="✿ Hộ chiếu khám phá · "+done+"/"+total+" dấu";count.textContent=done+" / "+total+" con dấu đã thu thập";progress.max=Math.max(1,total);progress.value=done;stamps.replaceChildren();
  ps.forEach(({point,work},i)=>{const earned=visitedIds.has(work.id),card=make("div","tiny-stamp"+(earned?" earned":"")),seal=make("span","tiny-stamp-seal",earned?"✦":String(i+1));seal.setAttribute("aria-hidden","true");card.append(seal,make("strong","",point.place||point.label),make("small","",earned?"Đã khám phá":"Chưa ghé thăm"));stamps.append(card)});
  reward.textContent=eligible()?"✧ Bạn đã hoàn thành chuyến phiêu lưu! Míu và Bông tặng bạn một ngôi sao vàng.":"Hai bạn mèo đang chờ bạn ở điểm đến tiếp theo!";reward.classList.toggle("complete",eligible());updateGift();
 }
 refreshExplorer=(view,earned)=>{
  const key=view==="lesson"?view+":"+lessonId():view;roaming.hidden=!publicCats();
  if(roaming.hidden){cats.forEach(stopSpeech);clearTimeout(actionTimer);clearTimeout(meetingTimer);if(view==="admin"&&dialog.open)dialog.close()}
  else{actionLoop();queueMeeting();if(currentKey!==key){cats.forEach(stopSpeech);currentKey=key;cats.forEach((c,i)=>speak(c,line(c,view),800+i*4200,4000))}}
  renderPassport();document.querySelectorAll("[data-discovery-id]").forEach(pin=>pin.classList.toggle("discovered",visitedIds.has(pin.dataset.discoveryId)));document.querySelectorAll(".tiny-map-segment[data-from-id]").forEach(seg=>seg.classList.toggle("discovered",visitedIds.has(seg.dataset.fromId)&&visitedIds.has(seg.dataset.toId)));
  if(earned){const point=mapPoints().find(x=>x.work.id===lessonId());toast.textContent="✦ Nhặt được con dấu: "+(point?.point.place||point?.point.label||"Chặng mới")+"!";toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.hidden=true,3600);contextual(eligible()?"gift":"stamp",0,true)}
 };
 refreshExplorer(document.body.dataset.page,false);
}
mountExplorer();

// Parallax uses the existing artwork, so the portfolio retains its landscape and visual identity.
function mountParallax(){
 const hero=document.querySelector(".hero");if(!hero)return;
 const lights=make("div","tiny-parallax-lights");lights.setAttribute("aria-hidden","true");
 for(let i=0;i<10;i++){const leaf=make("span","tiny-parallax-petal",i%3===0?"✧":"❋");leaf.style.left=(8+i*9.7)+"%";leaf.style.top=(12+(i*17)%72)+"%";leaf.style.animationDelay=(-i*1.7)+"s";leaf.style.setProperty("--petal-size",(12+i%4*5)+"px");lights.append(leaf)}
 hero.append(lights);
 let px=0,py=0,frame=0;
 function update(){
  frame=0;const visible=document.body.dataset.page==="home"&&!reduceMotion();
  if(!visible||config.magic?.parallax===false){hero.style.setProperty("--land-x","0px");hero.style.setProperty("--land-y","0px");hero.style.setProperty("--near-x","0px");hero.style.setProperty("--near-y","0px");return}
  const rect=hero.getBoundingClientRect(),offset=Math.max(-25,Math.min(45,-rect.top*.11));
  hero.style.setProperty("--land-x",px*12+"px");hero.style.setProperty("--land-y",(py*9+offset)+"px");
  hero.style.setProperty("--near-x",px*24+"px");hero.style.setProperty("--near-y",(py*17+offset*.35)+"px");
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update)}
 hero.addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;const r=hero.getBoundingClientRect();px=Math.max(-1,Math.min(1,(e.clientX-r.left)/r.width*2-1));py=Math.max(-1,Math.min(1,(e.clientY-r.top)/r.height*2-1));schedule()},{passive:true});
 hero.addEventListener("pointerleave",()=>{px=py=0;schedule()});
 window.addEventListener("scroll",schedule,{passive:true});
 window.addEventListener("resize",schedule,{passive:true});schedule();
}
mountParallax();

function renderReflections(){
 const root=$("reflection-list");root.replaceChildren();root.classList.add("storybook-shell","fairytale-book");
 const book=config.reflectionBook||{title:"Tổng kết hành trình",subtitle:"Những trang viết về một hành trình nhỏ"};root.style.setProperty("--custom-paper",book.paper||"#fbf3de");root.dataset.ornament=book.ornament||"floral";
 const items=Array.isArray(config.reflections)&&config.reflections.length?config.reflections:[{title:"Một trang nhỏ",body:"Chưa có nội dung tổng kết.",symbol:"✧"}];
 const reduced=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
 const cover=make("button","storybook-cover");cover.type="button";cover.setAttribute("aria-expanded","false");cover.setAttribute("aria-controls","storybook-open");
 const coverCopy=make("span","storybook-cover-copy");
 coverCopy.append(make("span","storybook-cover-name","My Tiny World"),make("strong","storybook-cover-title",book.title),make("span","storybook-cover-subtitle",book.subtitle),make("span","storybook-cover-action","✧ Kéo góc hoặc chạm để mở ✧"));
 cover.append(coverCopy,make("span","book-cover-corner","↶"));
 for(const [x,y,delay] of [[12,16,0],[81,12,.7],[17,83,1.1],[87,71,.4],[49,92,1.4]]){const star=make("span","storybook-star","✦");star.setAttribute("aria-hidden","true");star.style.left=x+"%";star.style.top=y+"%";star.style.animationDelay=delay+"s";cover.append(star)}
 const spread=make("div","storybook-spread");spread.id="storybook-open";spread.hidden=true;
 const left=make("article","storybook-page storybook-left"),right=make("article","storybook-page storybook-right");
 const leftCopy=make("div","storybook-page-copy"),rightCopy=make("div","storybook-page-copy");rightCopy.setAttribute("aria-live","polite");
 function ornament(panel){for(const corner of ["tl","tr","bl","br"]){const f=make("span","book-flourish book-flourish-"+corner,book.ornament==="stars"?"✦":"❦");f.setAttribute("aria-hidden","true");panel.append(f)}}
 ornament(left);ornament(right);
 const ribbon=make("span","storybook-ribbon");ribbon.setAttribute("aria-hidden","true");right.append(ribbon);
 left.append(leftCopy);right.append(rightCopy);
 const prev=make("button","book-corner book-corner-prev","↶"),next=make("button","book-corner book-corner-next","↷");
 prev.type=next.type="button";prev.setAttribute("aria-label","Lật về trang trước");next.setAttribute("aria-label","Lật sang trang sau");prev.title="Kéo hoặc chạm để lật về";next.title="Kéo hoặc chạm để lật trang";
 const prevNote=make("button","book-corner-note book-note-prev","↶ Quay lại một chút!");
 const nextNote=make("button","book-corner-note book-note-next","Chạm hoặc kéo ở đây nè! ✧");
 prevNote.type=nextNote.type="button";prevNote.setAttribute("aria-label","Chạm để lật về trang trước");nextNote.setAttribute("aria-label","Chạm để lật sang trang sau");
 const close=make("button","button primary book-last-close","✧ Đóng sách");close.type="button";close.hidden=true;
 const number=make("span","storybook-page-number"),hint=make("p","book-reading-hint","Chạm hoặc kéo góc giấy để lật trang");
 const footer=make("div","book-reading-footer");footer.append(number,hint,close);
 spread.append(left,right,prev,next,prevNote,nextNote);root.append(cover,spread,footer);
 footer.hidden=true;
 let current=0,busy=false,drag=null,coverDrag=null,lastDust=0;
 function dust(x,y,count=9){
  if(reduced())return;
  const box=root.getBoundingClientRect();
  for(let i=0;i<count;i++){
   const particle=make("span","book-magic-dust",i%4===0?"✦":"·");
   particle.setAttribute("aria-hidden","true");
   particle.style.left=(x-box.left)+"px";particle.style.top=(y-box.top)+"px";
   particle.style.setProperty("--dx",((Math.random()-.5)*190)+"px");
   particle.style.setProperty("--dy",(-30-Math.random()*115)+"px");
   particle.style.setProperty("--spin",(Math.random()*300-150)+"deg");
   particle.style.animationDelay=(Math.random()*.15)+"s";root.append(particle);setTimeout(()=>particle.remove(),1100);
  }
 }
 function dustCenter(el,count){const r=el.getBoundingClientRect();dust(r.left+r.width*.75,r.top+r.height*.6,count)}
 function paint(panel,index){
  if(index<0){panel.replaceChildren(make("p","storybook-small","My Tiny World"),make("div","book-front-vignette"),make("h3","book-dedication-title","Chuyện của một xứ sở tí hon"),make("p","book-dedication","Mỗi trang giấy là một dấu chân nhỏ trên hành trình trưởng thành."));return}
  const item=items[index],symbol=make("span","storybook-page-symbol",item.symbol||"✦");symbol.setAttribute("aria-hidden","true");
  panel.replaceChildren(symbol,make("p","storybook-small","Trang "+(index+1)),make("h3","storybook-page-title",item.title||"Một trang nhỏ"),make("div","book-page-divider","❧ ✧ ❧"),make("p","storybook-page-body",item.body||""));if(safeURL(item.image)){const img=make("img","storybook-page-image");img.src=item.image;img.alt=item.title||"Minh họa trang sách";panel.append(img)}
 }
 function showPage(i){current=Math.max(0,Math.min(items.length-1,i));paint(leftCopy,current-1);paint(rightCopy,current);number.textContent=(current+1)+" / "+items.length;prev.hidden=prevNote.hidden=current===0;next.hidden=nextNote.hidden=current===items.length-1;close.hidden=current!==items.length-1;hint.textContent=current===items.length-1?"Hết trang rồi, hẹn gặp lại nhé! ✧":"Chạm hoặc kéo góc giấy để lật trang";}
 // Measure the longest page at the actual reading width, so a new paragraph
 // does not cause the book to resize in the middle of a curl.
 function measureBook(){
  if(spread.hidden||busy)return;
  const w=right.getBoundingClientRect().width;if(w<10)return;
  const probe=make("article","storybook-page storybook-right book-measure-probe");probe.style.width=w+"px";
  const cp=make("div","storybook-page-copy");probe.append(cp);spread.append(probe);
  let height=0;for(let i=-1;i<items.length;i++){paint(cp,i);height=Math.max(height,probe.getBoundingClientRect().height)}
  probe.remove();if(height>0)spread.style.setProperty("--reading-height",Math.ceil(height)+"px");
 }
 let resizeTimer;window.addEventListener("resize",()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(measureBook,160)});
 // The cover is a rigid board attached to the spine; paper below it stays in place.
 function hingeBoard(opening){
  const rr=right.getBoundingClientRect(), sr=spread.getBoundingClientRect(), mobile=window.innerWidth<=740;
  const board=make("div","real-book-board"), outer=make("div","real-board-face real-board-outer"), inner=make("div","real-board-face real-board-inner");
  outer.append(coverCopy.cloneNode(true));inner.append(leftCopy.cloneNode(true));ornament(inner);board.append(outer,inner);
  board.style.left=(rr.left-sr.left)+"px";board.style.top=(rr.top-sr.top)+"px";board.style.width=rr.width+"px";board.style.height=rr.height+"px";
  spread.append(board);spread.style.setProperty("--book-slide",mobile?"0px":(-rr.width/2)+"px");
  return {board,rr,mobile};
 }
 function openBook(){
  if(busy||cover.hidden)return;
  window.dispatchEvent(new CustomEvent("tinyworld-cat-action",{detail:{kind:"book-open"}}));
  cover.style.removeProperty("--cover-angle");cover.classList.remove("book-cover-drag");
  cover.setAttribute("aria-expanded","true");spread.hidden=false;footer.hidden=false;showPage(0);measureBook();
  dustCenter(cover,20);cover.hidden=true;
  if(reduced()){(next.hidden?close:next).focus({preventScroll:true});return}
  busy=true;const {board}=hingeBoard(true);
  spread.classList.add("real-opening");
  // Start with the closed board flat on the page block and swing it around the spine.
  requestAnimationFrame(()=>requestAnimationFrame(()=>{spread.classList.add("real-hinge-open");board.classList.add("real-board-open")}));
  setTimeout(()=>{board.remove();spread.classList.remove("real-opening","real-hinge-open");busy=false;(next.hidden?close:next).focus({preventScroll:true})},1100);
 }
 function closeBook(){
  if(busy||spread.hidden)return;busy=true;window.dispatchEvent(new CustomEvent("tinyworld-cat-action",{detail:{kind:"book-close"}}));dustCenter(right,24);footer.hidden=true;
  function done(){
   spread.hidden=true;cover.hidden=false;cover.setAttribute("aria-expanded","false");showPage(0);busy=false;cover.focus({preventScroll:true});
  }
  if(reduced()){done();return}
  const {board,rr}=hingeBoard(false);board.classList.add("real-board-open");spread.classList.add("real-closing");
  // Match the actual closed cover to the paper block, not a scaled-down picture.
  cover.style.setProperty("--closed-width",rr.width+"px");cover.style.setProperty("--closed-height",rr.height+"px");
  requestAnimationFrame(()=>requestAnimationFrame(()=>{spread.classList.add("real-hinge-closed");board.classList.remove("real-board-open");board.classList.add("real-board-closed")}));
  setTimeout(()=>{board.remove();spread.classList.remove("real-closing","real-hinge-closed");done()},1120);
 }
 // Pointer-controlled cover; a short touch/click still opens it.
 cover.addEventListener("pointerdown",e=>{if(busy||e.button!==0)return;coverDrag={x:e.clientX,y:e.clientY,id:e.pointerId};cover.setPointerCapture?.(e.pointerId)});
 cover.addEventListener("pointermove",e=>{if(!coverDrag||coverDrag.id!==e.pointerId)return;const amt=Math.max(0,coverDrag.x-e.clientX,(coverDrag.y-e.clientY)*.6);if(amt>5){cover.classList.add("book-cover-drag");cover.style.setProperty("--cover-angle",Math.min(44,amt*.16)+"deg");if(Date.now()-lastDust>65){lastDust=Date.now();dust(e.clientX,e.clientY,3)}}});
 cover.addEventListener("pointerup",e=>{if(!coverDrag)return;const delta=Math.max(coverDrag.x-e.clientX,(coverDrag.y-e.clientY)*.6);coverDrag=null;cover.style.removeProperty("--cover-angle");cover.classList.remove("book-cover-drag");if(delta>30)openBook()});
 cover.addEventListener("pointercancel",()=>{coverDrag=null;cover.classList.remove("book-cover-drag");cover.style.removeProperty("--cover-angle")});
 cover.onclick=openBook;close.onclick=closeBook;
 // Corner-fold geometry: clip the front paper on the crease and reflect the folded
 // portion across its perpendicular bisector. Both x and y follow the pointer.
 function clipHalf(poly,nx,ny,mx,my,positive){
  const out=[];const signed=q=>(q[0]-mx)*nx+(q[1]-my)*ny;
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],da=signed(a),db=signed(b),ia=positive?da>=-0.001:da<=0.001,ib=positive?db>=-0.001:db<=0.001;
   if(ia)out.push(a);if(ia!==ib){const t=da/(da-db);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}
  }return out;
 }
 function polyCSS(points){return points.length<3?"polygon(0px 0px,0px 0px,0px 0px)":"polygon("+points.map(q=>q.map(v=>v.toFixed(2)+"px").join(" ")).join(",")+")"}
 function startTurn(dir){
  if(busy||drag||current+dir<0||current+dir>=items.length)return false;
  const slot=dir>0?right:(window.innerWidth<=740?right:left),copy=slot===right?rightCopy:leftCopy;
  const rect=slot.getBoundingClientRect(),parent=spread.getBoundingClientRect();
  const layer=make("div","real-paper-layer"),front=make("div","real-paper-face real-paper-front"),fold=make("div","real-paper-fold"),back=make("div","real-paper-face real-paper-back"),shadow=make("div","real-paper-shadow"),band=make("div","real-paper-shadow-band");shadow.append(band);
  front.append(copy.cloneNode(true));const reverse=make("div","storybook-page-copy");paint(reverse,dir>0?current:current-1);back.append(reverse);
  ornament(front);ornament(back);fold.append(back);layer.append(shadow,front,fold);
  layer.style.left=(rect.left-parent.left)+"px";layer.style.top=(rect.top-parent.top)+"px";layer.style.width=rect.width+"px";layer.style.height=rect.height+"px";
  spread.append(layer);slot.style.minHeight=rect.height+"px";spread.classList.add("book-page-in-motion");
  drag={dir,layer,front,fold,back,shadow,band,slot,copy,width:Math.max(1,rect.width),height:Math.max(1,rect.height),p:0,id:null,dx:0,dy:0,tx:0,ty:0,raf:0,lastFrame:0};
  paint(copy,dir>0?current+1:(slot===left?current-2:current-1));slot.classList.add("book-under-page");setFold(0,0);return true;
 }
 function setFold(dx,dy){
  if(!drag)return;const d=drag,w=d.width,h=d.height,dir=d.dir;
  dx=Math.max(0,Math.min(w*2,dx));dy=Math.max(-h*.1,Math.min(h*.82,dy));
  d.dx=dx;d.dy=dy;d.p=Math.min(1,Math.max(dx/(w*1.12),dy/(h*1.32)));
  const cx=dir>0?w:0,cy=h,px=cx-dir*Math.max(.02,dx),py=cy-dy;
  const len=Math.hypot(cx-px,cy-py)||.02,nx=(cx-px)/len,ny=(cy-py)/len,mx=(cx+px)/2,my=(cy+py)/2;
  const rect=[[0,0],[w,0],[w,h],[0,h]],onFront=clipHalf(rect,nx,ny,mx,my,false),onFold=clipHalf(rect,nx,ny,mx,my,true);
  const reflected=onFold.map(q=>{const k=2*((q[0]-mx)*nx+(q[1]-my)*ny);return [q[0]-k*nx,q[1]-k*ny]});
  d.front.style.clipPath=polyCSS(onFront);d.fold.style.clipPath=polyCSS(reflected);
  // Reflection about the crease combined with a horizontal reversal keeps the printed reverse readable.
  const a=1-2*nx*nx,b=-2*nx*ny,c=b,e=1-2*ny*ny,tx=2*nx*(nx*mx+ny*my),ty=2*ny*(nx*mx+ny*my);
  d.back.style.transform="matrix("+[-a,-b,c,e,tx+a*w,ty+b*w].join(",")+")";
  const theta=Math.atan2(ny,nx)*180/Math.PI+90;
  const shade=Math.min(1,len/(w*.35));
  d.fold.style.setProperty("--crease-angle",theta+"deg");d.fold.style.setProperty("--fold-shade",String(shade));
  // The actual crease is a line through the midpoint, with a soft shadow onto the exposed page.
  d.shadow.style.clipPath=polyCSS(onFold);d.band.style.left=mx+"px";d.band.style.top=my+"px";d.band.style.height=Math.hypot(w,h)*2+"px";
  d.band.style.transform="translate(-50%,-50%) rotate("+Math.atan2(-nx,ny)*180/Math.PI+"deg)";
  d.shadow.style.opacity=String(Math.min(.42,len/(w*.7)));
 }
 // Smooth successive pointer samples using time-based interpolation and a single
 // rendering callback, rather than repainting at every mouse/touch event.
 function queueFold(x,y){
  if(!drag||busy)return;const d=drag;d.tx=Math.max(0,Math.min(d.width*2,x));d.ty=Math.max(-d.height*.1,Math.min(d.height*.82,y));
  if(reduced()){setFold(d.tx,d.ty);return}
  if(d.raf)return;
  function tick(now){
   if(drag!==d||busy){d.raf=0;return}
   const dt=d.lastFrame?Math.min(50,Math.max(1,now-d.lastFrame)):16.7;
   d.lastFrame=now;const alpha=1-Math.exp(-dt/24);
   const xx=d.dx+(d.tx-d.dx)*alpha,yy=d.dy+(d.ty-d.dy)*alpha;
   if(Math.abs(d.tx-d.dx)<.5&&Math.abs(d.ty-d.dy)<.5){setFold(d.tx,d.ty);d.raf=0;d.lastFrame=0;return}
   setFold(xx,yy);d.raf=requestAnimationFrame(tick);
  }
  d.raf=requestAnimationFrame(tick);
 }
 function finishTurn(commit){
  if(!drag||busy)return;busy=true;const d=drag,fromX=d.dx,fromY=d.dy,toX=commit?d.width*2:0,toY=0;if(d.raf)cancelAnimationFrame(d.raf);
  function done(){d.layer.remove();d.slot.style.removeProperty("min-height");d.slot.classList.remove("book-under-page");spread.classList.remove("book-page-in-motion");drag=null;busy=false;showPage(current+(commit?d.dir:0));if(commit){window.dispatchEvent(new CustomEvent("tinyworld-cat-action",{detail:{kind:"book-turn",last:current===items.length-1}}));dustCenter(right,15);(next.hidden?close:next).focus({preventScroll:true})}}
  if(reduced()){done();return}
  const begin=performance.now(),remaining=Math.min(1,Math.hypot(toX-fromX,toY-fromY)/(d.width*2)),duration=commit?420+remaining*360:250+remaining*220;
  function frame(now){const t=Math.min(1,Math.max(0,(now-begin)/duration)),ease=t*t*t*(10+t*(-15+6*t));setFold(fromX+(toX-fromX)*ease,fromY+(toY-fromY)*ease);if(t<1)requestAnimationFrame(frame);else done()}
  requestAnimationFrame(frame);
 }
 function bindCorner(btn,dir){
  btn.addEventListener("pointerdown",e=>{if(e.button!==0||!startTurn(dir))return;drag.id=e.pointerId;drag.startX=e.clientX;drag.startY=e.clientY;btn.setPointerCapture?.(e.pointerId);e.preventDefault()});
  btn.addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId||busy)return;const x=(drag.startX-e.clientX)*dir,y=drag.startY-e.clientY;queueFold(x,y);if(Date.now()-lastDust>100){lastDust=Date.now();dust(e.clientX,e.clientY,2)}});
  btn.addEventListener("pointerup",e=>{if(!drag||drag.id!==e.pointerId)return;const distance=Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY);const x=Math.max(0,(drag.startX-e.clientX)*dir),y=Math.max(0,drag.startY-e.clientY);finishTurn(distance<12||Math.max(x/(drag.width*1.12),y/(drag.height*1.32))>.24)});
  btn.addEventListener("pointercancel",()=>finishTurn(false));
  btn.addEventListener("click",e=>{if(e.detail===0&&!busy&&startTurn(dir))finishTurn(true)});
 }
 bindCorner(prev,-1);bindCorner(next,1);bindCorner(prevNote,-1);bindCorner(nextNote,1);
 root.addEventListener("keydown",e=>{if(spread.hidden||busy||drag)return;if(e.key==="ArrowRight"&&startTurn(1)){e.preventDefault();finishTurn(true)}else if(e.key==="ArrowLeft"&&startTurn(-1)){e.preventDefault();finishTurn(true)}});
 showPage(0);
}
renderReflections();
// Configurable, lightweight full-site magic layer.
function currentSeason(){
 const choice=config.magic?.season||"original";if(choice!=="auto")return choice;
 const m=new Date().getMonth()+1;return m>=3&&m<=5?"spring":m>=6&&m<=8?"summer":m>=9&&m<=11?"autumn":"winter";
}
function applyMagic(){
 const m=config.magic||{},season=currentSeason();root.dataset.season=season;root.dataset.seasonPalette=m.seasonalPalette!==false?"on":"off";root.dataset.magicFont=m.font||"storybook";root.dataset.magicTips=m.tooltipsEnabled!==false?"on":"off";root.dataset.magicInk=m.ink!==false?"on":"off";root.dataset.magicParallax=m.parallax!==false?"on":"off";
 root.style.setProperty("--magic-duration",String(100/(m.speed||100)));root.dataset.magicFlowers=m.flowers!==false?"on":"off";root.dataset.magicFireflies=m.fireflies!==false?"on":"off";
 const tips=m.tooltips||{},targets=[[".magic-cta[href='#kham-pha']","explore"],["#surprise","note"],["#theme-toggle","theme"],["#radio-toggle","music"],[".tiny-map-pin","map"],[".book-corner,.book-corner-note","book"],[".tiny-guide-toggle,.tiny-roaming-cat-action","cats"]];
 for(const [selector,key] of targets)document.querySelectorAll(selector).forEach(el=>{if(tips[key])el.dataset.magicTip=tips[key];else el.removeAttribute("data-magic-tip");if(el.hasAttribute("data-tip"))el.removeAttribute("data-tip");if(m.tooltipsEnabled===false){el.removeAttribute("data-magic-tip");el.removeAttribute("title")}});
 refreshExplorer(document.body.dataset.page,false);
 if(typeof refreshMagicScene==="function")refreshMagicScene();
}
let refreshMagicScene=()=>{};
function mountMagicLayer(){
 const canvas=make("canvas","tiny-magic-canvas");canvas.setAttribute("aria-hidden","true");document.body.append(canvas);const ctx=canvas.getContext("2d");if(!ctx)return;
 let width=0,height=0,ratio=1,particles=[],trails=[],last=0,lastPointer=0,frame=0;
 const active=()=>document.body.dataset.page!=="admin"&&!liveChild&&!reduceMotion()&&(config.magic?.density??65)>0&&(config.magic?.cursor!==false||(root.dataset.theme==="dark"?config.magic?.fireflies!==false:config.magic?.flowers!==false));
 function size(){width=window.innerWidth;height=window.innerHeight;ratio=Math.min(1.5,window.devicePixelRatio||1);canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0)}
 function seed(){return {x:Math.random()*width,y:Math.random()*height,r:3+Math.random()*7,a:Math.random()*6.28,v:14+Math.random()*25,t:Math.random()*8,tw:.55+Math.random()*1.8,hue:Math.random()}}
 function star(p){const pulse=.5+.5*Math.sin(p.t*p.tw+p.a),r=p.r*(.35+.65*pulse),alpha=.22+.67*pulse;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a*.13);ctx.fillStyle=p.hue<.5?"rgba(255,233,164,"+alpha+")":"rgba(235,244,255,"+alpha+")";ctx.shadowBlur=5+8*pulse;ctx.shadowColor=p.hue<.5?"#f9db92":"#c2d9f4";ctx.beginPath();ctx.moveTo(0,-r);ctx.quadraticCurveTo(r*.18,-r*.18,r,0);ctx.quadraticCurveTo(r*.18,r*.18,0,r);ctx.quadraticCurveTo(-r*.18,r*.18,-r,0);ctx.quadraticCurveTo(-r*.18,-r*.18,0,-r);ctx.fill();ctx.restore()}
 function sakura(p){const r=p.r;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a+p.t*.45);ctx.scale(.65+.25*Math.sin(p.t+p.a),1);const g=ctx.createLinearGradient(-r,-r,r,r);g.addColorStop(0,"rgba(255,239,243,.82)");g.addColorStop(.52,"rgba(247,181,198,.76)");g.addColorStop(1,"rgba(212,127,156,.62)");ctx.fillStyle=g;ctx.strokeStyle="rgba(196,113,145,.24)";ctx.lineWidth=.45;ctx.beginPath();ctx.moveTo(0,r);ctx.bezierCurveTo(-r*.95,r*.25,-r*1.05,-r*.72,-r*.48,-r);ctx.quadraticCurveTo(-r*.13,-r*.98,0,-r*.58);ctx.quadraticCurveTo(r*.13,-r*.98,r*.48,-r);ctx.bezierCurveTo(r*1.05,-r*.72,r*.95,r*.25,0,r);ctx.fill();ctx.stroke();ctx.restore()}

 function tick(now){
  frame=0;const delta=Math.min(.04,(now-(last||now))/1000);last=now;ctx.clearRect(0,0,width,height);
  if(!active()){last=0;return}
  const m=config.magic||{},dark=root.dataset.theme==="dark",ambient=dark?m.fireflies!==false:m.flowers!==false,amount=Math.round((m.density??65)/100*(dark?36:32)),speed=(m.speed||100)/100;
  if(ambient){while(particles.length<amount)particles.push(seed());particles.length=amount;
   particles.forEach(p=>{p.t+=delta*speed;if(dark){star(p)}else{p.x+=(8+Math.sin(p.t*1.25+p.a)*16)*delta*speed;p.y+=p.v*delta*speed;if(p.y>height+15){p.y=-15;p.x=Math.random()*width}if(p.x>width+15)p.x=-15;if(p.x<-15)p.x=width+15;sakura(p)}});

  }else particles=[];
  trails=trails.filter(p=>p.life>0);for(const p of trails){p.life-=delta*speed;p.x+=p.vx*delta;p.y+=p.vy*delta;const a=Math.max(0,p.life/.65);ctx.fillStyle="rgba(225,184,84,"+a+")";ctx.fillRect(p.x-1,p.y-1,2.5,2.5)}
  frame=requestAnimationFrame(tick);
 }
 function start(){if(!frame&&active()){last=0;frame=requestAnimationFrame(tick)}else if(!active()){ctx.clearRect(0,0,width,height)}}
 document.addEventListener("pointermove",e=>{const m=config.magic||{};if(!active()||m.cursor===false||e.pointerType==="touch"||performance.now()-lastPointer<55)return;lastPointer=performance.now();const n=Math.round((m.density??65)/35);for(let i=0;i<n;i++)trails.push({x:e.clientX,y:e.clientY,vx:(Math.random()-.5)*32,vy:-12-Math.random()*25,life:.65});if(trails.length>55)trails.splice(0,trails.length-55);start()},{passive:true});
 window.addEventListener("resize",()=>{size();particles=[];start()},{passive:true});window.addEventListener("tinyworld-theme-change",()=>{particles=[];start()});size();start();
 refreshMagicScene=()=>{particles=[];if(config.magic?.cursor===false)trails=[];start()};
}
function mountMagicTips(){
 const tip=make("div","tiny-magic-tooltip");tip.setAttribute("role","tooltip");tip.hidden=true;document.body.append(tip);
 function show(el){if(!el||config.magic?.tooltipsEnabled===false||document.body.dataset.page==="admin"||liveChild)return;const t=el.dataset.magicTip;if(!t)return;tip.textContent=t;tip.hidden=false;const r=el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+"px";tip.style.top=Math.max(8,r.top-h-8)+"px"}
 document.addEventListener("pointerover",e=>{if(e.pointerType!=="touch")show(e.target.closest?.("[data-magic-tip]"))});
 document.addEventListener("pointerout",e=>{if(e.target.closest?.("[data-magic-tip]")&&!e.relatedTarget?.closest?.("[data-magic-tip]"))tip.hidden=true});
 document.addEventListener("focusin",e=>show(e.target.closest?.("[data-magic-tip]")));document.addEventListener("focusout",()=>tip.hidden=true);document.addEventListener("scroll",()=>tip.hidden=true,{passive:true});
}
function animateInk(view){
 if(config.magic?.ink===false||reduceMotion()||liveChild)return;const target=document.querySelector('[data-view="'+view+'"]');if(!target)return;
 target.querySelectorAll(".magic-heading,.section-heading h2").forEach(el=>{el.classList.remove("tiny-ink-reveal");void el.offsetWidth;el.classList.add("tiny-ink-reveal")});
}
function mountSecrets(){
 const clues=[["home","kham-pha","secret-flower","✿"],["about","tiny-roadmap","secret-star","✧"],["journey","hanh-trinh","secret-moon","☾"]];
 let found=new Set();try{const val=JSON.parse(getPreference("tinyworld-secret-v1","[]"));if(Array.isArray(val))found=new Set(val)}catch{}
 function place(){
  document.querySelectorAll(".tiny-secret").forEach(e=>e.remove());if(config.magic?.easter===false||liveChild)return;
  for(const [view,id,key,icon] of clues){const target=$(id)||(view==="about"?$("ve-toi"):null);if(!target)continue;const b=make("button","tiny-secret",icon);b.type="button";b.title="Một điều bí mật?";b.setAttribute("aria-label","Khám phá bí mật");b.classList.toggle("found",found.has(key));b.onclick=()=>{found.add(key);setPreference("tinyworld-secret-v1",JSON.stringify([...found]));b.classList.add("found");const message=make("span","tiny-secret-note",found.size>=3?"✦ Bạn tìm thấy cả ba điều bí mật!":"✦ Bí mật đã tìm thấy · "+found.size+"/3");target.append(message);setTimeout(()=>message.remove(),3200)};target.append(b)}
 }
 place();return place;
}
mountMagicLayer();mountMagicTips();let refreshSecrets=mountSecrets();applyMagic();animateInk(document.body.dataset.page);
magicPageChanged=view=>{applyMagic();animateInk(view)};

const surprise=$("surprise-dialog");let messageIndex=-1;
function nextMessage(){messageIndex=(messageIndex+1)%config.messages.length;$("message-title").textContent=config.messages[messageIndex];}
$("surprise").onclick=()=>{nextMessage();surprise.showModal()};$("another-message").onclick=nextMessage;$("message-close").onclick=()=>surprise.close();surprise.addEventListener("click",e=>{if(e.target===surprise)surprise.close()});
const radio=$("radio-panel"), radioToggle=$("radio-toggle");
function setRadio(open){radio.hidden=!open;radioToggle.setAttribute("aria-expanded",String(open));radioToggle.querySelector(".radio-chevron").textContent=open?"⌄":"⌃"}
radioToggle.onclick=()=>{const open=radio.hidden;setRadio(open);if(open&&autoPending&&source())start({automatic:true,gesture:true})};$("radio-close").onclick=()=>setRadio(false);
const audio=$("audio"), playlistSel=$("playlist"), trackSel=$("track-select"), play=$("play"), status=$("radio-status");
const sourceOf=(track,local=false)=>window.WonderlandAdmin.musicSource(track?.src,{local});
let playlists=[],localTracks=[],p=0,t=0,loading=false,external=false,serial=0,lastSignature="";
let autoEnabled=getPreference("wonderland-autoplay","true")==="true",autoPending=autoEnabled;
const localURLs=[];
const providerBox=make("div","radio-provider");providerBox.hidden=true;trackSel.after(providerBox);
const autoLabel=make("label","radio-label");autoLabel.style.display="flex";autoLabel.style.alignItems="center";autoLabel.style.gap="7px";
const autoCheck=make("input");autoCheck.type="checkbox";autoCheck.checked=autoEnabled;autoCheck.setAttribute("aria-label","Tự phát nhạc khi mở website");
autoLabel.append(autoCheck,make("span","","Tự phát nhạc khi mở web"));providerBox.after(autoLabel);
autoCheck.onchange=()=>{autoEnabled=autoCheck.checked;autoPending=autoEnabled;setPreference("wonderland-autoplay",String(autoEnabled));if(autoEnabled&&source())start({automatic:true,gesture:true});else{audio.pause();closeProvider();status.textContent="Đã tắt tự phát."}};
const time=v=>Number.isFinite(v)?Math.floor(v/60)+":"+String(Math.floor(v%60)).padStart(2,"0"):"0:00";
function source(){return sourceOf(playlists[p]?.tracks[t],!!playlists[p]?.local)}
function updateProgress(){$("elapsed").textContent=time(audio.currentTime);$("duration").textContent=time(audio.duration);$("seek").value=Number.isFinite(audio.duration)&&audio.duration>0?String(100*audio.currentTime/audio.duration):"0";}
function updatePlaying(){const src=source(),playing=src?.kind==="audio"&&!audio.paused&&!audio.ended;play.textContent=external?"×":playing?"Ⅱ":"▶";play.setAttribute("aria-label",external?"Đóng trình phát":playing?"Tạm dừng nhạc":"Phát nhạc");document.querySelector(".record").classList.toggle("playing",!!playing);$("radio-mini").textContent=playing?$("track-title").textContent:external?"Đang mở trình phát":"Ấn vào đây để nghe nhạc ♫";$("play-hint").textContent=external?"Đóng trình phát":playing?"Ấn để tạm dừng":"Ấn để phát nhạc";play.dataset.tip=external?"Đóng trình phát nhạc":playing?"Tạm dừng ở đây nhé!":"Ấn vào đây để phát nhạc";}
function closeProvider(){external=false;providerBox.replaceChildren();providerBox.hidden=true;updatePlaying()}
function loadTrack(){
 serial++;loading=false;audio.pause();audio.removeAttribute("src");audio.load();closeProvider();
 const playlist=playlists[p],track=playlist?.tracks[t],src=source();
 $("track-title").textContent=track?.title||"Chưa có bản nhạc";$("track-mood").textContent=playlist?.mood||"Thêm nhạc trong trang quản trị";$("album-icon").textContent=playlist?.icon||"♫";trackSel.value=String(t);
 const isAudio=src?.kind==="audio";$("seek").disabled=!isAudio;$("volume").disabled=!isAudio;play.disabled=!src;$("prev").disabled=!src;$("next").disabled=!src;
 status.textContent=!src?"Chưa có bản nhạc hợp lệ.":isAudio?"Nhấn Play để bắt đầu.":"Nhấn Play để mở "+(src.kind==="spotify"?"Spotify":"YouTube")+".";
 updateProgress();updatePlaying();
}
function fillTracks(){trackSel.replaceChildren();const list=playlists[p];if(list)list.tracks.forEach((track,i)=>{const option=make("option","",track.title||"Bài "+(i+1));option.value=String(i);trackSel.append(option)});trackSel.disabled=!list;t=0;loadTrack();}
function openProvider(src){
 closeProvider();audio.pause();
 const provider=src.kind==="spotify"?"Spotify":"YouTube",note=make("p","radio-provider-note",src.kind==="youtube"?"Đang yêu cầu YouTube phát tự động. Nếu chưa phát, bấm Play trong khung.":"Spotify có thể yêu cầu bấm Play trong khung hoặc đăng nhập.");
 const iframe=make("iframe","radio-provider-frame");iframe.title="Trình phát "+provider;iframe.src=src.kind==="youtube"?src.embed+(src.embed.includes("?")?"&":"?")+"autoplay=1":src.embed;iframe.height=String(src.kind==="youtube"?Math.max(220,src.height):src.height);iframe.allow="autoplay; encrypted-media; fullscreen; picture-in-picture";iframe.allowFullscreen=true;iframe.referrerPolicy="strict-origin-when-cross-origin";
 const link=make("a","radio-provider-link","Mở trên "+provider+" ↗");link.href=src.src;link.target="_blank";link.rel="noopener noreferrer";
 providerBox.append(note,iframe,link);providerBox.hidden=false;external=true;setRadio(true);status.textContent="Đã mở "+provider+". Có thể chỉ phát bản xem trước hoặc cần đăng nhập.";updatePlaying();
}
async function start({automatic=false,gesture=false}={}){
 const src=source();if(!src||loading)return;
 // Third-party frames require a deliberate music interaction and are never
 // opened silently in the background. The official provider controls playback.
 if(src.kind!=="audio"){
  if(!gesture){autoPending=autoEnabled;status.textContent="Ấn Tiny Radio để bắt đầu "+(src.kind==="spotify"?"Spotify":"YouTube")+".";return}
  autoPending=false;openProvider(src);return;
 }
 autoPending=false;const run=serial;loading=true;
 try{if(audio.getAttribute("src")!==src.src)audio.src=src.src;await audio.play();if(run===serial)status.textContent="Chúc bạn có một chuyến đi thật vui!"}
 catch(err){if(run===serial){if(err?.name==="NotAllowedError"){autoPending=autoEnabled;status.textContent="Trình duyệt chặn tự phát. Chạm vào trang để nghe nhạc nhé!";$("radio-mini").textContent="Chạm để nghe nhạc ♫"}else{status.textContent="Không phát được nhạc. Kiểm tra link hoặc tệp âm thanh."}}}
 finally{if(run===serial){loading=false;updatePlaying();if(autoPending)$("radio-mini").textContent="Chạm để nghe nhạc ♫"}}
}
function switchTrack(delta,resume=true,gesture=false){
 if(!playlists.length)return;
 t+=delta;if(t>=playlists[p].tracks.length){p=(p+1)%playlists.length;playlistSel.value=String(p);fillTracks()}else if(t<0){p=(p-1+playlists.length)%playlists.length;playlistSel.value=String(p);fillTracks();t=playlists[p].tracks.length-1;loadTrack()}else loadTrack();if(resume)start({gesture});
}
function syncPlaylists(data,force=false,chooseLocal=false){
 const signature=JSON.stringify(data||[]);if(!force&&signature===lastSignature)return;
 lastSignature=signature;const old=playlists[p]?.tracks[t]?.src;
 playlists=(data||[]).map(pl=>({...pl,tracks:(pl.tracks||[]).filter(track=>sourceOf(track))})).filter(pl=>pl.tracks.length);
 if(localTracks.length)playlists.push({name:"Nhạc của tôi",icon:"♫",mood:"Tệp được chọn trên thiết bị này",tracks:localTracks,local:true});
 playlistSel.replaceChildren();playlists.forEach((pl,i)=>{const opt=make("option","",pl.name||"Playlist "+(i+1));opt.value=String(i);playlistSel.append(opt)});playlistSel.disabled=!playlists.length;
 p=chooseLocal?playlists.length-1:Math.max(0,playlists.findIndex(pl=>pl.tracks.some(track=>track.src===old)));playlistSel.value=String(p);fillTracks();
 if(!chooseLocal&&old&&playlists[p]){const idx=playlists[p].tracks.findIndex(track=>track.src===old);if(idx>0){t=idx;loadTrack()}}
}
audio.preload="none";
$("local-music").addEventListener("change",event=>{
 const files=[...event.target.files];if(!files.length)return;
 const tracks=files.filter(file=>file.type.startsWith("audio/")||/\.(mp3|wav|m4a|ogg|aac|flac|opus)$/i.test(file.name)).map(file=>{const src=URL.createObjectURL(file);localURLs.push(src);return {title:file.name.replace(/\.[^.]+$/,""),src};});
 if(!tracks.length){status.textContent="Không tìm thấy tệp âm thanh phù hợp.";return;}
 localTracks.push(...tracks);syncPlaylists(config.playlists,true,true);status.textContent="Đã thêm "+tracks.length+" bản nhạc từ thiết bị. Nhấn Play để nghe.";event.target.value="";
});
window.addEventListener("pagehide",()=>localURLs.forEach(url=>URL.revokeObjectURL(url)));
playlistSel.onchange=()=>{p=Number(playlistSel.value);fillTracks();start({gesture:true})};
trackSel.onchange=()=>{t=Number(trackSel.value);loadTrack();start({gesture:true})};
play.onclick=()=>{autoPending=false;if(external){closeProvider();status.textContent="Đã đóng trình phát."}else if(audio.paused)start({gesture:true});else{audio.pause();status.textContent="Đã tạm dừng."}};
$("prev").onclick=()=>switchTrack(-1,true,true);$("next").onclick=()=>switchTrack(1,true,true);
audio.addEventListener("timeupdate",updateProgress);audio.addEventListener("loadedmetadata",updateProgress);audio.addEventListener("play",updatePlaying);audio.addEventListener("pause",updatePlaying);audio.addEventListener("ended",()=>switchTrack(1,true));audio.addEventListener("error",()=>{if(audio.getAttribute("src")&&source()?.kind==="audio")status.textContent="Tệp nhạc chưa có hoặc không đọc được."});
$("seek").oninput=()=>{if(Number.isFinite(audio.duration))audio.currentTime=audio.duration*Number($("seek").value)/100;};
const initialVolume=Number(getPreference("wonderland-volume",".45"));audio.volume=Number.isFinite(initialVolume)?Math.max(0,Math.min(1,initialVolume)):.45;$("volume").value=String(audio.volume);
$("volume").oninput=()=>{audio.volume=Number($("volume").value);setPreference("wonderland-volume",$("volume").value)};
syncPlaylists(config.playlists,true);
// Only attempt sound on public pages. Browsers may require the first gesture.
function publicPage(){return document.body?.dataset.page!=="admin"&&!liveChild}
function firstGesture(event){
 if(!event.isTrusted||!autoEnabled||!autoPending||loading||!publicPage()||source()?.kind!=="audio")return;
 if(event.target?.closest?.("#tiny-welcome, #radio, input, textarea, select, [contenteditable]"))return;
 if(event.type==="keydown"&&!["Enter"," "].includes(event.key))return;
 start({automatic:true,gesture:true});
}
// Tiny Radio – YouTube IFrame API
const originalOpen = openProvider;
const originalUpdatePlaying = updatePlaying;
const originalClose = closeProvider;
const originalRadio = setRadio;
const originalPlay = play.onclick;
const originalSwitch = switchTrack;
const originalTrackChange = trackSel.onchange;
let ytPlayer = null, ytReady = false, ytState = -1;
let ytSession = 0, ytApi = null;

const ytId = src => {
  if (src?.kind !== "youtube") return "";
  try {
    const id = new URL(src.src).searchParams.get("v");
    return /^[\w-]{11}$/.test(id || "") ? id : "";
  } catch { return ""; }
};

function loadYouTubeAPI() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (ytApi) return ytApi;
  ytApi = new Promise((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      try { previous?.(); } finally { resolve(window.YT); }
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => reject(new Error("API unavailable"));
    document.head.append(script);
    setTimeout(() => reject(new Error("API timeout")), 15000);
  });
  return ytApi;
}

closeProvider = function () {
  ytSession++;
  const old = ytPlayer;
  ytPlayer = null; ytReady = false; ytState = -1;
  try { old?.destroy(); } catch {}
  originalClose();
};

function showYouTubeState(state) {
  ytState = state;
  play.textContent = state === 1 ? "Ⅱ" : "▶";
  play.setAttribute("aria-label", state === 1 ? "Tạm dừng nhạc" : "Phát nhạc");
  $("play-hint").textContent = state === 1 ? "Ấn để tạm dừng" : "Ấn để phát nhạc";
  $("radio-mini").textContent = $("track-title").textContent;
  document.querySelector(".record").classList.toggle("playing", state === 1);
}

updatePlaying = function () {
  if (external && ytPlayer) showYouTubeState(ytState);
  else originalUpdatePlaying();
};

function moveYouTube(index) {
  const track = playlists[p]?.tracks[index];
  const id = ytId(sourceOf(track));
  if (!ytReady || !id) return false;
  t = index;
  trackSel.value = String(t);
  $("track-title").textContent = track.title || "Bản nhạc";
  const link = providerBox.querySelector("a");
  if (link) link.href = sourceOf(track).src;
  showYouTubeState(3);
  status.textContent = "Đang chuyển bài…";
  ytPlayer.loadVideoById(id);
  return true;
}

function nextYouTube(delta) {
  const tracks = playlists[p]?.tracks || [];
  for (let step = 1; step <= tracks.length; step++) {
    const index = (t + delta * step + tracks.length) % tracks.length;
    if (moveYouTube(index)) return true;
  }
  return false;
}

openProvider = function (src) {
  const id = ytId(src);
  if (!id) return originalOpen(src);

  closeProvider();
  audio.pause();
  const session = ytSession;
  const frame = make("iframe", "radio-provider-frame");
  frame.title = "Trình phát YouTube chính thức";
  frame.height = "220";
  frame.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
  frame.allowFullscreen = true;
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  const url = new URL(src.embed);
  url.searchParams.set("enablejsapi", "1");
  url.searchParams.set("origin", location.origin);
  url.searchParams.set("playsinline", "1");
  url.searchParams.set("autoplay", "1");
  frame.src = url.href;

  const link = make("a", "radio-provider-link", "Mở trên YouTube ↗");
  link.href = src.src;
  link.target = "_blank";
  link.rel = "noopener noreferrer";

  providerBox.append(frame, link);
  providerBox.hidden = false;
  external = true;
  setRadio(true);
  status.textContent = "Đang mở trình phát YouTube…";
  showYouTubeState(3);

  loadYouTubeAPI().then(YT => {
    if (session !== ytSession) return;
    ytPlayer = new YT.Player(frame, {
      events: {
        onReady(e) {
          if (session !== ytSession) return;
          ytReady = true;
          if (!radio.hidden) e.target.playVideo();
        },
        onStateChange(e) {
          if (session !== ytSession) return;
          showYouTubeState(e.data);
          if (e.data === 0 && !radio.hidden) {
            nextYouTube(1);
          } else if (e.data === 1) {
            status.textContent = "Đang phát cùng Tiny Radio ♫";
          }
        },
        onAutoplayBlocked() {
          if (session !== ytSession) return;
          showYouTubeState(2);
          status.textContent = "Trình duyệt chặn tự phát. Nhấn Play trong khung YouTube nhé!";
        },
        onError() {
          if (session !== ytSession) return;
          showYouTubeState(2);
          status.textContent = "Video không phát được. Hãy chọn bài khác.";
        }
      }
    });
  }).catch(() => {
    if (session === ytSession) {
      status.textContent = "API chưa sẵn sàng. Dùng nút Play trong khung YouTube.";
    }
  });
};

play.onclick = function () {
  if (ytReady) {
    if (ytState === 1) ytPlayer.pauseVideo();
    else { setRadio(true); ytPlayer.playVideo(); }
  } else if (external && source()?.kind === "youtube") {
    status.textContent = "Nhấn Play trong khung YouTube nhé!";
  } else originalPlay();
};

switchTrack = function (delta, resume = true, gesture = false) {
  if (ytReady && resume && nextYouTube(delta)) return;
  originalSwitch(delta, resume, gesture);
};

trackSel.onchange = function () {
  if (moveYouTube(Number(trackSel.value))) return;
  originalTrackChange();
};

setRadio = function (open) {
  if (!open && external && source()?.kind === "youtube") {
    closeProvider();
    status.textContent = "Đã đóng trình phát YouTube.";
  }
  originalRadio(open);
};

document.addEventListener("click",firstGesture,true);document.addEventListener("keydown",firstGesture,true);
// A single welcome card per tab. Deliberate music choice and a silent alternative.
function showWelcome(){
 if(!publicPage())return false;
 try{if(sessionStorage.getItem("tiny-world-welcome")==="seen")return false}catch{}
 const style=make("style");style.textContent=`
 #tiny-welcome{width:min(520px,calc(100vw - 32px));max-width:none;max-height:calc(100dvh - 32px);border-radius:24px 24px 36px 24px;padding:0;overflow:auto;text-align:center;box-shadow:0 24px 80px #11241960;animation:tiny-welcome-in .45s ease both}
 #tiny-welcome::backdrop{background:#172b23a3;backdrop-filter:blur(5px)}
 #tiny-welcome .tiny-welcome-art{height:clamp(130px,27vh,210px);position:relative;background-color:#d3dfc0;background-size:cover;background-position:center 50%;overflow:hidden;display:flex;align-items:flex-end;justify-content:center}
 #tiny-welcome .tiny-welcome-art::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 50%,#172b233b);pointer-events:none}
 #tiny-welcome .tiny-welcome-spark{position:absolute;color:#fff8c9;text-shadow:0 0 10px #ffdd78;font-size:1.8rem;z-index:1;animation:tiny-welcome-glow 2s infinite alternate}
 #tiny-welcome .tiny-welcome-copy{padding:25px 25px 22px}
 #tiny-welcome .tiny-welcome-kicker{font:italic .9rem var(--serif);color:var(--gold);margin-bottom:10px}
 #tiny-welcome h2{font:400 clamp(1.8rem,6vw,2.8rem)/1.13 var(--serif);letter-spacing:-.035em;margin:0 0 14px}
 #tiny-welcome h2 em{color:var(--sage);font-weight:400}
 #tiny-welcome .tiny-welcome-message{font-size:.94rem;margin:0 auto 18px;max-width:330px}
 #tiny-welcome .tiny-welcome-action{width:100%;max-width:330px;min-height:48px;gap:8px;transition:transform .2s,box-shadow .2s}
 #tiny-welcome .tiny-welcome-action:hover{transform:translateY(-3px);box-shadow:0 0 24px #d3b56a88}
 #tiny-welcome .tiny-welcome-silent{display:block;margin:12px auto 0;padding:8px 14px;border:0;background:transparent;color:var(--muted);text-decoration:underline;text-underline-offset:4px;font-size:.83rem}
 #tiny-welcome .tiny-welcome-hint{display:block;color:var(--muted);font-size:.73rem;margin:13px auto 0;max-width:330px}
 @keyframes tiny-welcome-in{from{opacity:0;transform:translateY(15px) scale(.96)}to{opacity:1;transform:none}}
 @keyframes tiny-welcome-glow{from{opacity:.45;transform:scale(.7) rotate(-15deg)}to{opacity:1;transform:scale(1.15) rotate(15deg)}}
 @media(prefers-reduced-motion:reduce){#tiny-welcome,#tiny-welcome .tiny-welcome-spark{animation:none}#tiny-welcome .tiny-welcome-action{transition:none}}
 `;
 document.head.append(style);
 const dlg=make("dialog");dlg.id="tiny-welcome";dlg.setAttribute("aria-labelledby","tiny-welcome-title");
 const art=make("div","tiny-welcome-art");art.setAttribute("aria-hidden","true");
 const hero=document.querySelector(".hero-art");
 art.style.backgroundImage=hero?getComputedStyle(hero).backgroundImage:"url('assets/landscape.webp')";
 if(root.dataset.theme==="dark")art.style.filter="brightness(.65) saturate(.8)";
 for(const [x,y,d] of [[12,23,0],[35,51,.8],[68,20,.3],[85,56,1.2]]){const sparkle=make("span","tiny-welcome-spark","✦");sparkle.style.left=x+"%";sparkle.style.top=y+"%";sparkle.style.animationDelay=d+"s";art.append(sparkle)}
 const copy=make("div","tiny-welcome-copy");
 const title=make("h2","", "Chào mừng đến ");title.id="tiny-welcome-title";title.append(make("em","","Xứ Sở Tí Hon!"));
 const yes=make("button","button primary tiny-welcome-action","✧ Mở cửa & nghe nhạc");yes.type="button";
 const no=make("button","tiny-welcome-silent","Vào mà không bật nhạc");no.type="button";
 const hint=make("small","tiny-welcome-hint",source()?.kind==="audio"?"Một chạm nhỏ, một chuyến phiêu lưu lớn!":"Tiny Radio sẽ mở trình phát chính thức. Nếu trình duyệt chặn phát tự động, hãy chạm Play trong khung nhé!");
 copy.append(make("p","tiny-welcome-kicker","My Tiny World · Một chút phép thuật"),title,make("p","tiny-welcome-message","Những điều kỳ diệu đang đợi bạn ở phía bên kia cánh cửa."),yes,no,hint);
 dlg.append(art,copy);document.body.append(dlg);
 function enter(withMusic){
  try{sessionStorage.setItem("tiny-world-welcome","seen")}catch{}
  autoEnabled=withMusic;autoCheck.checked=withMusic;autoPending=withMusic;setPreference("wonderland-autoplay",String(withMusic));
  dlg.close();dlg.remove();style.remove();
  if(withMusic&&source()?.kind==="audio"){start({automatic:true,gesture:true})}
  else if(withMusic&&source()){start({automatic:true,gesture:true})}
  else{autoPending=false;audio.pause();closeProvider();status.textContent=withMusic?"Chưa có bản nhạc hợp lệ.":"Đã vào xứ sở mà không bật nhạc."}
  (withMusic&&source()?.kind!=="audio"&&source()?play:$("main"))?.focus({preventScroll:true});
 }
 yes.onclick=()=>enter(true);no.onclick=()=>enter(false);
 dlg.addEventListener("cancel",e=>{e.preventDefault();enter(false)});
 try{dlg.showModal();yes.focus();return true}catch{dlg.remove();style.remove();return false}
}
if(publicPage() && source()?.kind==="youtube") loadYouTubeAPI().catch(()=>{});
if(!showWelcome()&&autoEnabled&&publicPage()&&source())start({automatic:true});
function applyPortfolioUpdate(updated){
 for(const key of ["home","design","profile","works","reflections","socials","canvases","playlists","roadmap","creativeMap","reflectionBook","magic","companions","explorationGift"])config[key]=updated[key];
 renderProfile();buildFilters();renderWorks();renderReflections();renderAdventure();syncPlaylists(config.playlists);if(document.body.dataset.page==="lesson")renderLesson();
 const view=document.body.dataset.page;if(view!=="admin")window.TinyBuilder.renderPublic(config,view,view==="lesson"?lessonId():"");applyMagic();refreshSecrets();
}
window.WonderlandAdmin.mount(config,applyPortfolioUpdate);
if(liveChild){
 document.body.classList.add("tiny-live-child");
 const parentOrigin=location.protocol==="file:"?"*":location.origin;
 function editable(el,group,key,id){
  if(!el||el.dataset.liveEditable)return;el.dataset.liveEditable="1";el.contentEditable="plaintext-only";el.spellcheck=true;el.setAttribute("aria-label","Sửa trực tiếp: "+key);
  el.addEventListener("pointerdown",e=>e.stopPropagation());el.addEventListener("click",e=>e.stopPropagation());
  el.addEventListener("blur",()=>window.parent.postMessage({type:"tinyworld-preview-edit",group,key,id,value:el.innerText},parentOrigin));
 }
 function addLiveFields(){
  const view=document.body.dataset.page;
  if(view==="home"){for(const [id,key] of [["home-title","title"],["home-accent","accent"],["home-intro","intro"],["footer-text","footer"]])editable($(id),"home",key)}
  if(view==="about"){for(const [id,key] of [["profile-name","name"],["profile-bio","bio"],["profile-extra","extra"],["portfolio-purpose","portfolioPurpose"]])editable($(id),"profile",key)}
  if(view==="lesson"){const id=lessonId();editable($("lesson-title"),"work","title",id);editable($("lesson-description"),"work","description",id);editable(document.querySelector(".lesson-text > p"),"work","body",id)}
  if(view==="journey"){editable(document.querySelector(".storybook-cover-title"),"book","title");editable(document.querySelector(".storybook-cover-subtitle"),"book","subtitle")}
 }
 window.addEventListener("message",e=>{if(e.source!==window.parent||(location.protocol!=="file:"&&e.origin!==location.origin)||e.data?.type!=="tinyworld-preview-data"||!e.data.data)return;try{applyPortfolioUpdate(e.data.data);addLiveFields()}catch(err){console.warn("Không thể nạp bản xem trước",err)}});
 const changed=magicPageChanged;magicPageChanged=view=>{changed(view);addLiveFields()};addLiveFields();window.parent.postMessage({type:"tinyworld-preview-ready"},parentOrigin);
}

})();
