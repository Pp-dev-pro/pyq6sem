let X,clock;
const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pool=id=>D.filter(s=>id==="all"||s.id===id).flatMap(s=>s.papers.flatMap(p=>p.A).map((a,i)=>{const m=mcq(a,s.id,i);return m&&{...m,s:s.name}}).filter(Boolean));
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
function setup(id){
 document.title="Mock test · CivilQuiz";
 const last=store("cq-last"),pill=(n,v,l,on)=>`<label class="pill"><input type="radio" name="${n}" value="${v}" ${on?"checked":""}><span>${l}</span></label>`;
 app.innerHTML=`<form class="sheet enter" id="f"><h1>Mock test</h1><p class="sub">Set up your paper like an exam form.${last?` Last score: <b>${last}</b>.`:""}</p>
 <label class="field">Your name<input class="s" name="who" maxlength="40" placeholder="Candidate name" value="${esc(store("cq-name")||"").replace(/"/g,"&quot;")}"></label>
 <fieldset><legend>Subject</legend>${pill("sub","all","All subjects",!id)}${D.map(s=>pill("sub",s.id,s.name,s.id===id)).join("")}</fieldset>
 <fieldset><legend>Questions</legend>${[10,20,30].map(n=>pill("n",n,n,n===10)).join("")}</fieldset>
 <fieldset><legend>Time per question</legend>${pill("sec",30,"30 sec")}${pill("sec",60,"1 minute",1)}${pill("sec",0,"No timer")}</fieldset>
 <button class="btn p big">Start test</button></form>`;
 $("#f").onsubmit=e=>{e.preventDefault();const d=new FormData(e.target);
  const q=mix(pool(d.get("sub"))).slice(0,+d.get("n")).map(x=>({...x,o:mix(x.o),pick:null,flag:false}));
  store("cq-name",d.get("who"));
  X={q,i:0,who:d.get("who")||"Candidate",end:+d.get("sec")?Date.now()+q.length*d.get("sec")*1000:0};
  clearInterval(clock);clock=setInterval(tick,500);paper("in")};
}
function tick(){
 const t=$("#time");if(!X.end||!t)return;
 const s=Math.max(0,Math.ceil((X.end-Date.now())/1000));
 t.textContent=`${s/60|0}:${String(s%60).padStart(2,"0")}`;t.classList.toggle("low",s<60);
 if(!s)result();
}
function paper(dir){
 const{q,i}=X,c=q[i];
 app.innerHTML=`<div class="hud"><b>${esc(X.who)}</b><span id="count"></span><span class="time" id="time">${X.end?"":"No timer"}</span></div><div class="bar"><i id="prog"></i></div>
 <div class="exam"><section class="sheet tilt ${dir}"><div class="tag">Question ${i+1} of ${q.length}, ${c.s}</div><div class="qq">${esc(c.t)}</div>
 <fieldset class="opts"><legend class="sr">Choose one answer</legend>${c.o.map((o,k)=>`<label class="opt" style="--k:${k}"><input type="radio" name="o" value="${k}" ${c.pick===o?"checked":""}><em>${"ABCDEFG"[k]}</em><span>${esc(o)}</span></label>`).join("")}</fieldset>
 <div class="row"><button class="btn" id="prev" ${i?"":"disabled"}>Previous</button><button class="btn" id="flag"></button><button class="btn" id="clr">Clear</button><button class="btn p" id="next">${i<q.length-1?"Save and next":"Submit test"}</button></div></section>
 <aside class="sheet side"><h3>Question palette</h3><div class="pal">${q.map((_,k)=>`<button data-k="${k}">${k+1}</button>`).join("")}</div><p class="key"><i class="d"></i>Answered <i class="f"></i>Marked</p><button class="btn p" id="sub">Submit test</button></aside></div>`;
 const sync=()=>{const n=q.filter(x=>x.pick!==null).length;$("#count").textContent=`${n}/${q.length} answered`;$("#prog").style.width=n/q.length*100+"%";$("#flag").textContent=c.flag?"Unmark":"Mark for review";
  app.querySelectorAll(".pal button").forEach((b,k)=>b.className=[q[k].pick!==null&&"d",q[k].flag&&"f",k===i&&"cur"].filter(Boolean).join(" "))};
 const go=k=>{if(k===X.i||k<0||k>=q.length)return;const d=k>X.i?"in":"back";X.i=k;paper(d)};
 app.querySelectorAll("[name=o]").forEach(r=>r.onchange=()=>{c.pick=c.o[r.value];sync()});
 app.querySelectorAll(".pal button").forEach(b=>b.onclick=()=>go(+b.dataset.k));
 $("#prev").onclick=()=>go(i-1);$("#next").onclick=()=>i<q.length-1?go(i+1):ask();$("#sub").onclick=ask;
 $("#flag").onclick=()=>{c.flag=!c.flag;sync()};
 $("#clr").onclick=()=>{c.pick=null;app.querySelectorAll("[name=o]").forEach(r=>r.checked=false);sync()};
 sync();tick();tilt();
}
function ask(){
 const left=X.q.filter(x=>x.pick===null).length,d=document.createElement("dialog");d.className="sheet";
 d.innerHTML=`<h3>Submit your test?</h3><p>${left?left+" question(s) still unanswered.":"All questions answered."}</p><div class="row"><button class="btn" value="n">Keep working</button><button class="btn p" value="y">Submit</button></div>`;
 app.append(d);d.showModal();d.onclick=e=>{const v=e.target.value;if(!v)return;d.close();d.remove();if(v==="y")result()};
}
function result(){
 clearInterval(clock);
 const q=X.q,ok=q.filter(x=>x.pick===x.c).length,skip=q.filter(x=>x.pick===null).length,pc=Math.round(ok/q.length*100);
 store("cq-last",`${ok}/${q.length}`);
 app.innerHTML=`<section class="sheet enter center"><h1>${pc>=75?"Great work":pc>=40?"Passed, keep revising":"Needs more practice"}, ${esc(X.who)}</h1>
 <div class="ring" style="--to:${pc}"><b>${pc}%</b></div><p>${ok} correct, ${q.length-ok-skip} wrong, ${skip} skipped</p><div class="row"><a class="btn p" href="#test" id="new">New test</a><a class="btn" href="#">Home</a></div></section><h2>Answer review</h2>`+
 q.map(x=>`<div class="q rev ${x.pick===x.c?"good":"bad"}"><div class="t">${esc(x.t)}</div><p>Your answer: <b>${esc(x.pick??"Skipped")}</b><br>Correct answer: <b>${esc(x.c)}</b></p><small>${esc(x.e)}</small></div>`).join("");
 $("#new").onclick=e=>{if(location.hash==="#test"){e.preventDefault();setup()}};scrollTo(0,0);
}
function tilt(){
 const c=$(".tilt");if(!c||matchMedia("(prefers-reduced-motion:reduce),(hover:none)").matches)return;
 c.onpointermove=e=>{const r=c.getBoundingClientRect();c.style.transform=`perspective(1200px) rotateY(${((e.clientX-r.left)/r.width-.5)*2}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*2}deg)`};
 c.onpointerleave=()=>c.style.transform="";
}
