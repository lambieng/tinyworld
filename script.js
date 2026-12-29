(async () => {
"use strict";
const config = await window.WonderlandAdmin.read();
const $ = id => document.getElementById(id);
const make = (tag, cls, text) => {const el = document.createElement(tag); if(cls) el.className=cls; if(text != null) el.textContent=text; return el;};
const getPreference=(key,fallback)=>{try{return localStorage.getItem(key)??fallback}catch{return fallback}};
const setPreference=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
const safeURL=(value)=>{if(!value)return "";try{const url=new URL(value,location.href);return ["https:","http:","file:","data:"].includes(url.protocol)?value:""}catch{return ""}};
$("year").textContent = new Date().getFullYear();
const root=document.documentElement;
function setTheme(theme){root.dataset.theme=theme;const dark=theme==="dark";$("theme-icon").textContent=dark?"☀":"☾";$("theme-toggle").setAttribute("aria-label",dark?"Chuyển sang chế độ ngày":"Chuyển sang chế độ đêm");setPreference("wonderland-theme",theme);}
setTheme(getPreference("wonderland-theme","light")==="dark"?"dark":"light");
$("theme-toggle").onclick=()=>setTheme(root.dataset.theme==="dark"?"light":"dark");
const menu=$("navigation"), menuButton=$("menu-toggle");
const setMenu=open=>{menu.classList.toggle("open",open);menuButton.setAttribute("aria-expanded",String(open));menuButton.setAttribute("aria-label",open?"Đóng menu":"Mở menu");};
menuButton.onclick=()=>setMenu(!menu.classList.contains("open"));
// Chapter navigation: real GitHub Pages URLs with seamless client navigation.
const pages={home:"index.html",about:"about.html",learning:"learning.html",journey:"journey.html",admin:"admin.html",lesson:"learning.html"};
const pageTitles={home:"Trang chủ",about:"About me",learning:"Học tập & Sáng tạo",journey:"Tổng kết hành trình",admin:"Quản trị",lesson:"Bài tập"};
const preview=document.body.dataset.preview==="true";
function pageFromURL(){
 if(preview){if(location.hash.startsWith("#lesson="))return "lesson";const match=location.hash.match(/^#(about|learning|journey|home|admin)$/);return match?match[1]:"home";}
 const name=location.pathname.split("/").pop();if(name==="learning.html"&&new URLSearchParams(location.search).has("bai"))return "lesson";return Object.keys(pages).find(k=>k!=="lesson"&&pages[k]===name)||"home";
}
function renderPage(view,{scroll=true}={}){
 if(!pages[view]) view="home";
 if(document.body.dataset.page==="lesson"&&view!=="lesson")$("lesson-content").replaceChildren();
 document.body.dataset.page=view;
 if(view==="lesson")renderLesson();
 if(view!=="admin")window.TinyBuilder.renderPublic(config,view,view==="lesson"?lessonId():"");
 if(view!=="lesson")document.title=pageTitles[view]+" • My Tiny World";
 document.querySelectorAll("[data-view]").forEach(el=>{el.classList.toggle("entering",el.dataset.view===view);if(el.dataset.view===view){el.classList.remove("entering");void el.offsetWidth;el.classList.add("entering");}});
 menu.querySelectorAll("[data-route]").forEach(a=>{const active=a.dataset.route===(view==="lesson"?"learning":view);a.classList.toggle("active",active);if(active)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
 setMenu(false);
 if(scroll){window.scrollTo({top:0,behavior:"instant"});$("main").focus({preventScroll:true});}
}
document.querySelectorAll("[data-route]").forEach(a=>{
 if(preview)a.href="#"+a.dataset.route;
 a.addEventListener("click",event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
  const view=a.dataset.route;if(!pages[view])return;event.preventDefault();
  const target=preview?"#"+view:pages[view];
  try{if(document.body.dataset.page!==view)history.pushState({view},"",target);}catch{if(preview)location.hash=view;else{location.href=target;return;}}
  renderPage(view);
 });
});
window.addEventListener("popstate",()=>renderPage(pageFromURL()));
if(preview)window.addEventListener("hashchange",()=>{if(/^#(about|learning|journey|home|admin)$/.test(location.hash)||location.hash.startsWith("#lesson="))renderPage(pageFromURL());});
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
 const target=event.target.closest?.(".button,.magic-cta,.little-note,.magic-control,.radio-tab,.filter,.chapter-card,.work-card,.menu-toggle");
 if(!target||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)return;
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
 if(!item){$("lesson-label").textContent="Học tập & Sáng tạo";$("lesson-title").textContent="Không tìm thấy sản phẩm";$("lesson-description").textContent="Quay về để chọn một bài khác.";document.title="Không tìm thấy bài • My Tiny World";container.className="lesson-content";return}
 $("lesson-label").textContent=item.label||item.type;$("lesson-title").textContent=item.title||"Bài tập chưa đặt tên";$("lesson-description").textContent=item.description||"";document.title=(item.title||"Bài tập")+" • My Tiny World";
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
 const siblings=config.works.filter(x=>x.type===item.type),i=siblings.findIndex(x=>x.id===item.id);if(i>0)nav.append(lessonLink(siblings[i-1],"← Bài trước"));if(i<siblings.length-1)nav.append(lessonLink(siblings[i+1],"Bài tiếp theo →","button primary"));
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
 const grid=$("work-grid");grid.replaceChildren();$("no-results").hidden=filtered.length>0;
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
function renderReflections(){$("reflection-list").replaceChildren();config.reflections.forEach(item=>{const card=make("article","reflection-card");const symbol=make("span","reflection-symbol",item.symbol);symbol.setAttribute("aria-hidden","true");const copy=make("div","reflection-copy");copy.append(make("h3","",item.title),make("p","",item.body));card.append(symbol,copy);$("reflection-list").append(card);});}
renderReflections();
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
function publicPage(){return document.body?.dataset.page!=="admin"}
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
window.WonderlandAdmin.mount(config,updated=>{
 for(const key of ["home","design","profile","works","reflections","socials","canvases","playlists"])config[key]=updated[key];
 renderProfile();buildFilters();renderWorks();renderReflections();syncPlaylists(config.playlists);if(document.body.dataset.page==="lesson")renderLesson();
 const view=document.body.dataset.page;if(view!=="admin")window.TinyBuilder.renderPublic(config,view,view==="lesson"?lessonId():"");
});

})();
