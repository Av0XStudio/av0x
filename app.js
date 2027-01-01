// Av0X — script de la page (déplacé hors de index.html pour une CSP sans 'unsafe-inline').
const O="#16161f", byName=Object.fromEntries(MASCOTS.map(m=>[m.n,m]));
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const paused=()=>document.documentElement.classList.contains("anim-off"); // bouton « Animations » (anim.js)

// Dessine une mascotte 12×12 ; closed = yeux fermés (couleur du corps)
function draw(cv,m,closed){
  const g=cv.getContext("2d");g.clearRect(0,0,12,12);
  m.s.forEach((row,y)=>[...row].forEach((ch,x)=>{
    if(ch===".")return;
    g.fillStyle=ch==="o"?O:ch==="e"?(closed?(m.c.b||"#888"):(m.c.e||O)):(m.c[ch]||m.c.b||"#888");
    g.fillRect(x,y,1,1);
  }));
}
const sprites=[];
function mount(el,m){
  if(!m)return;
  const cv=document.createElement("canvas");cv.width=cv.height=12;cv.setAttribute("aria-hidden","true");el.appendChild(cv);draw(cv,m);
  el.title=m.n;sprites.push({cv,m});
  if(!el.className.match(/bob|hop|float|sway|buzz|squish|flip/)&&!el.closest(".f,.brand"))el.classList.add(m.a);
}
document.querySelectorAll("[data-m]").forEach(el=>mount(el,byName[el.dataset.m]));

// Clignement aléatoire
if(!reduce)setInterval(()=>{if(paused())return;const s=sprites[Math.random()*sprites.length|0];if(!s)return;draw(s.cv,s.m,true);setTimeout(()=>draw(s.cv,s.m),140)},120);

// Saut au clic
function jump(el){el.classList.remove("jump");void el.offsetWidth;el.classList.add("jump");setTimeout(()=>el.classList.remove("jump"),600)}

// Octet parle
const star=document.querySelector(".star"),bubble=document.querySelector(".bubble");
const lines=["Salut !","Je surveille ton PC.","Bilan : 92/100 !","Clique sur Télécharger !","Ça lag ? On teste.","60 copains m'attendent.","0 € et zéro pub."];
let li=0,bt;
function talk(){jump(star.querySelector(".sp,.bob"));bubble.textContent=lines[li++%lines.length];bubble.classList.add("show");clearTimeout(bt);bt=setTimeout(()=>bubble.classList.remove("show"),2200)}
star.addEventListener("click",talk);star.addEventListener("click",()=>ECLAT(star));
star.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();talk()}});
setTimeout(talk,900);

// Défilé : la liste en double pour une boucle sans couture
const parade=document.getElementById("parade");
function mountParade(){[...MASCOTS,...MASCOTS].forEach(m=>{const s=document.createElement("span");s.className="sp";parade.appendChild(s);mount(s,m)})}
// Montage différé : après le premier affichage, quand le défilé entre à l'écran (repli : montage direct)
if("IntersectionObserver" in window){const io=new IntersectionObserver((es,o)=>{if(es.some(e=>e.isIntersecting)){o.disconnect();mountParade()}});io.observe(parade)}
else mountParade();

// Grille + filtres
const fams=["Toutes",...new Set(MASCOTS.map(m=>m.f))],grid=document.getElementById("mgrid"),info=document.getElementById("mInfo"),fil=document.getElementById("filters");
MASCOTS.forEach(m=>{
  const b=document.createElement("button");b.className="m";b.type="button";b.dataset.f=m.f;
  b.innerHTML=`<span class="sp"></span><b></b> <small></small>`;b.querySelector("b").textContent=m.n;b.querySelector("small").textContent=m.t;
  mount(b.querySelector(".sp"),m);
  b.addEventListener("click",()=>{jump(b.querySelector(".sp"));ECLAT(b.querySelector(".sp"));info.textContent=`> ${m.n} : ${m.d}`});
  grid.appendChild(b);
});
fams.forEach((f,i)=>{
  const b=document.createElement("button");b.type="button";b.textContent=f;b.setAttribute("aria-pressed",i===0);
  b.addEventListener("click",()=>{fil.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));
    grid.querySelectorAll(".m").forEach(c=>c.hidden=f!=="Toutes"&&c.dataset.f!==f)});
  fil.appendChild(b);
});

// Panneau d'exemple : horloge réelle (vue Développé), autres valeurs fixes et identiques dans les deux vues
const $=id=>document.getElementById(id);
const tick=()=>{$("clock").textContent=new Date().toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})};
tick();if(!reduce)setInterval(()=>paused()||tick(),15000);

// Pas sous Windows : on prévient sous le bouton
if(!/Windows/i.test(navigator.userAgent))$("osNote").hidden=false;

// Copier l'empreinte
$("copySha").addEventListener("click",async e=>{
  try{await navigator.clipboard.writeText($("sha").textContent);e.target.textContent="Copié";$("copyMsg").textContent="Empreinte copiée"}
  catch{getSelection().selectAllChildren($("sha"));e.target.textContent="Sélectionné, fais Ctrl+C";$("copyMsg").textContent="Empreinte sélectionnée, fais Ctrl+C"}
  setTimeout(()=>{e.target.textContent="Copier";$("copyMsg").textContent=""},2500);
});

// Thème de la page : un clic sur une pastille change la page (data-theme sur <html>), l'aperçu du panneau et la mascotte de l'en-tête.
// Le choix est mémorisé ; plus de défilement automatique, qui changerait la page sans que l'utilisateur l'ait demandé.
const panel=document.querySelector(".panel"),fx=panel.querySelector(".fx"),chips=[...document.querySelectorAll("#tchips button")];
const whos=[...panel.querySelectorAll(".sp"),...document.querySelectorAll(".brand .sp")]; // mascottes du panneau + en-tête
function setTheme(b){
  chips.forEach(x=>x.setAttribute("aria-pressed",x===b));panel.dataset.t=b.dataset.t;$("thDesc").textContent="> "+b.dataset.d;
  document.documentElement.dataset.theme=b.dataset.t;
  fx.classList.remove("fade");void fx.offsetWidth;fx.classList.add("fade");EFFETS.maj();
  const m=byName[b.dataset.m2];   // chaque thème a sa mascotte (présente dans les deux vues), comme dans l'appli
  if(m)whos.forEach(who=>{const sp=sprites.find(x=>x.cv.parentNode===who);if(sp){sp.m=m;draw(sp.cv,m);who.className="sp "+m.a;who.title=m.n}});
}
chips.forEach(b=>b.addEventListener("click",()=>{
  $("thDesc").setAttribute("aria-live","polite");setTheme(b);
  try{localStorage.setItem("av0x-gaming-theme",b.dataset.t)}catch{}
}));
let saved=null;try{saved=localStorage.getItem("av0x-gaming-theme")}catch{}
setTheme(chips.find(b=>b.dataset.t===saved)||chips.find(b=>b.dataset.t==="braise")); // valeur validée par la liste des pastilles
// Apparition des sections au défilement : voir anim.js


// Sélecteur d'affichage : Miniature (défaut) / Développé. Les thèmes s'appliquent aux deux vues.
const vbtns=[...document.querySelectorAll("#vsel button")];
vbtns.forEach(b=>b.addEventListener("click",()=>{
  vbtns.forEach(x=>x.setAttribute("aria-pressed",x===b));panel.dataset.v=b.dataset.v;
  panel.querySelector(".v-mini").hidden=b.dataset.v!=="mini";panel.querySelector(".v-dev").hidden=b.dataset.v!=="dev";
}));
