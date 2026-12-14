const seedQuotes = [
 {id:"p1",quote:"There is nothing like looking, if you want to find something.",source:"The Hobbit — J. R. R. Tolkien",affirmation:"I stay curious. Wonder can lead me somewhere wonderful."},
 {id:"p2",quote:"I am no bird; and no net ensnares me.",source:"Jane Eyre — Charlotte Brontë",affirmation:"I belong to myself. I can choose the shape of my own life."},
 {id:"p3",quote:"The world is full of magic things, patiently waiting for our senses to grow sharper.",source:"The Secret Garden — Frances Hodgson Burnett",affirmation:"I make room for wonder and notice the beauty around me."},
 {id:"p4",quote:"It is a truth universally acknowledged...",source:"Pride and Prejudice — Jane Austen",affirmation:"I can meet each day with openness, humour and confidence."},
 {id:"p5",quote:"I have been bent and broken, but—I hope—into a better shape.",source:"Great Expectations — Charles Dickens",affirmation:"What I have lived through does not diminish me; I can grow through it."},
 {id:"p6",quote:"We are all in the gutter, but some of us are looking at the stars.",source:"Lady Windermere's Fan — Oscar Wilde",affirmation:"Even in difficult moments, I can keep looking towards possibility."}
];
// The library contains a mixture of public-domain texts and one clearly labelled modern-title example.
// Replace or remove any sample entry as desired. User-added passages are stored only on this device.
const $ = id => document.getElementById(id);
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
let custom = read("ep-custom", []);
let favourites = read("ep-favs", []);
let current = null;
let deferredInstall = null;
const allQuotes = () => [...seedQuotes, ...custom];
function dailyIndex(){ const d=new Date(); const n=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000); return n % allQuotes().length; }
const dragonStages = [
 {name:"The Hatchling",threshold:0,next:5,description:"Every great story begins with a little spark. Your dragon is just beginning its journey."},
 {name:"The Young Wyrm",threshold:5,next:15,description:"A curious young dragon has found its wings. New treasures are helping its magic awaken."},
 {name:"The Moonlit Guardian",threshold:15,next:30,description:"Moonlight gathers around your guardian. It is growing wiser with every passage you treasure."},
 {name:"The Starbound Dragon",threshold:30,next:50,description:"Constellations shimmer across your dragon's magic. Your growing collection has given it a place among the stars."},
 {name:"The Ancient Midnight Dragon",threshold:50,next:null,description:"An ancient guardian has awakened. Your treasured collection has helped its magic reach its fullest form."}
];
function renderDragon(){
 const total=favourites.length+custom.length;
 const stageIndex=dragonStages.reduce((idx,stage,i)=>total>=stage.threshold?i:idx,0);
 const stage=dragonStages[stageIndex];
 const progress=stage.next===null?100:Math.max(0,Math.min(100,((total-stage.threshold)/(stage.next-stage.threshold))*100));
 const sanctuary=$("dragonSanctuary");
 if(sanctuary){
  sanctuary.dataset.stage=String(stageIndex+1);
  $("dragonStageTitle").textContent=stage.name;
  $("dragonStageText").textContent=stage.description;
  $("collectionCount").textContent=`${total} ${total===1?"treasure":"treasures"} collected`;
  $("nextMilestone").textContent=stage.next===null?"All forms awakened":`${stage.next-total} to the next form`;
  $("growthFill").style.width=`${progress}%`;
  $("growthProgress").setAttribute("aria-valuenow",String(Math.round(progress/20)));
  $("growthHint").textContent=stage.next===null?"Your Midnight Dragon has reached its ancient form. Keep collecting to fill your library.":"Save favourite passages or add books to your library to help your dragon grow.";
  document.querySelectorAll(".milestone").forEach((el,i)=>el.classList.toggle("active",i<=stageIndex));
 }
}
function showQuote(q){ current=q; $("quoteText").textContent=`“${q.quote}”`; $("quoteSource").textContent=`— ${q.source}`; $("affirmation").textContent=q.affirmation || "I carry this thought with me today."; $("favouriteBtn").textContent=favourites.some(x=>x.id===q.id)?"♥ Saved to favourites":"♡ Save to favourites"; }
function renderFavourites(){ $("favCount").textContent=favourites.length; const el=$("favouritesList"); el.innerHTML=""; if(!favourites.length){el.innerHTML='<p class="muted">Your saved passages will appear here.</p>';return;} favourites.forEach(q=>el.append(card(q,true))); }
function renderLibrary(){ const el=$("myLibraryList");el.innerHTML="";if(!custom.length){el.innerHTML='<p class="muted">Your own passages will appear here after you add one.</p>';return;}custom.forEach(q=>el.append(card(q,false))); }
function card(q,isFav){const div=document.createElement("article");div.className="quote-card";const b=document.createElement("blockquote");b.textContent=`“${q.quote}”`;const s=document.createElement("p");s.className="source";s.textContent=`— ${q.source}`;const btn=document.createElement("button");btn.textContent=isFav?"Remove from favourites":"Delete from my library";btn.addEventListener("click",()=>{if(isFav){favourites=favourites.filter(x=>x.id!==q.id);localStorage.setItem("ep-favs",JSON.stringify(favourites));renderFavourites();if(current?.id===q.id)showQuote(current);}else{custom=custom.filter(x=>x.id!==q.id);localStorage.setItem("ep-custom",JSON.stringify(custom));renderLibrary();}});div.append(b,s,btn);return div;}
$("anotherBtn").addEventListener("click",()=>{const list=allQuotes();let q=list[Math.floor(Math.random()*list.length)];if(list.length>1&&q.id===current?.id)q=list[(list.indexOf(q)+1)%list.length];showQuote(q);});
$("favouriteBtn").addEventListener("click",()=>{if(!current)return;const exists=favourites.some(x=>x.id===current.id);favourites=exists?favourites.filter(x=>x.id!==current.id):[current,...favourites];localStorage.setItem("ep-favs",JSON.stringify(favourites));showQuote(current);renderFavourites();});
document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===btn));["today","favourites","library"].forEach(t=>$(`${t}Panel`).hidden=t!==btn.dataset.tab);}));
$("quoteForm").addEventListener("submit",e=>{e.preventDefault();const q={id:"c"+Date.now(),quote:$("newQuote").value.trim(),source:$("newSource").value.trim(),affirmation:$("newAffirmation").value.trim()};if(!q.quote||!q.source)return;custom.unshift(q);localStorage.setItem("ep-custom",JSON.stringify(custom));e.target.reset();renderLibrary();});
$("notifyBtn").addEventListener("click",async()=>{if(!("Notification"in window)){$("notifyStatus").textContent="Notifications are not supported by this browser.";return;}const p=await Notification.requestPermission();$("notifyStatus").textContent=p==="granted"?"Notifications enabled. A reminder can appear while the app is open.": "Notification permission was not granted.";if(p==="granted")new Notification("Enchanted Pages",{body:"A little moment of inspiration is waiting for you. ✦"});});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("installBtn").hidden=false;});
$("installBtn").addEventListener("click",async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$("installBtn").hidden=true;});
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
showQuote(allQuotes()[dailyIndex()]);renderFavourites();renderLibrary();renderDragon();