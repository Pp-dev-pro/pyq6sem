const $=s=>document.querySelector(s),app=$("#app");
const esc=s=>s.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
const cnt=s=>s.papers.reduce((a,p)=>a+p.A.length+p.Q.reduce((b,q)=>b+q.alts.length,0),0);
const tot=D.reduce((a,s)=>a+cnt(s),0),np=D.reduce((a,s)=>a+s.papers.length,0);
const qA=(a,t)=>`<div class="q"><div class="t"><span class="n">${a.l?a.l+")":"Q.1"}</span>${esc(a.t)}</div><button class="rv">Show answer</button><div class="ans"><b>${esc(a.a)}</b><em>${esc(a.e||"")}</em></div></div>`;
const qB=q=>`<div class="q"><span class="tag">Q.${q.n} · ${q.m} marks</span>${q.alts.map((t,i)=>(i?'<div class="or">OR</div>':"")+`<div class="t">${esc(t)}</div>`).join("")}</div>`;
function home(q){
 document.title="CivilQuiz · Semester 6 PYQ";
 let h=`<h1>Semester 6 <span>PYQ</span><br>every question, one place.</h1><p class="sub">Diploma Civil Engineering previous year papers, 2024–2025. Browse by subject, reveal answers, practise in sets of 10.</p>
 <div class="stats"><div class="stat"><b>${D.length}</b><span>Subjects</span></div><div class="stat"><b>${np}</b><span>Papers</span></div><div class="stat"><b>${tot}</b><span>Questions</span></div></div>
 <input class="s" id="sr" placeholder="Search all questions…" value="${esc(q||"")}" autocomplete="off"><div id="out"></div>`;
 app.innerHTML=h;const sr=$("#sr");sr.oninput=()=>list(sr.value);list(sr.value);
}
function list(q){
 const o=$("#out");q=q.trim().toLowerCase();
 if(!q){o.innerHTML=`<div class="grid">${D.map(s=>`<a class="card" href="#${s.id}"><span class="chip">${s.code}</span><span class="chip g">${s.papers.length} paper${s.papers.length>1?"s":""}</span><h3>${s.name}</h3><p>${cnt(s)} questions · 2024–2025</p></a>`).join("")}</div>`;return}
 let r=[];D.forEach(s=>s.papers.forEach(p=>{p.A.forEach(a=>a.t.toLowerCase().includes(q)&&r.push(`<div class="tag">${s.name} · ${p.label}</div>`+qA(a)));p.Q.forEach(x=>x.alts.some(t=>t.toLowerCase().includes(q))&&r.push(`<div class="tag">${s.name} · ${p.label}</div>`+qB(x)))}));
 o.innerHTML=r.length?`<p class="sub">${r.length} match${r.length>1?"es":""}</p>`+r.slice(0,40).join(""):`<p class="sub">No questions match.</p>`;
}
function subj(s){
 document.title=s.name+" · CivilQuiz";
 app.innerHTML=`<a class="back" href="#">← All subjects</a><h1>${s.name}</h1><p class="sub"><span class="chip">${s.code}</span>${cnt(s)} questions across ${s.papers.length} paper${s.papers.length>1?"s":""}</p>
 <div class="row"><a class="btn p" href="#test-${s.id}">Take mock test</a></div>`+
 s.papers.map((p,i)=>`<details class="pp" ${i==s.papers.length-1?"open":""}><summary><span>${p.label}</span><span class="tag">${p.A.length+p.Q.length*2} questions</span></summary><div class="body">
 <div class="gh">Group A · Q.1 · 2 marks each</div>${p.A.map(qA).join("")}
 <div class="gh">Group B · 4 marks (attempt one from each pair)</div>${p.Q.filter(q=>q.n<7).map(qB).join("")}
 <div class="gh">Group C · 6 marks (attempt one from each pair)</div>${p.Q.filter(q=>q.n>=7).map(qB).join("")}</div></details>`).join("");
}
let T;
function quiz(s){
 T={s,qs:s.papers.flatMap(p=>p.A.map(a=>({...a,p:p.label}))).sort(()=>Math.random()-.5).slice(0,10),i:0,ok:0};show();
}
function show(){
 const{s,qs,i}=T;document.title="Practice · "+s.name;
 if(i>=qs.length){app.innerHTML=`<a class="back" href="#${s.id}">← ${s.name}</a><h1>Done!</h1><div class="res">${T.ok}/${qs.length}</div><p class="sub">Self-marked score. Revise the ones you missed from the paper list.</p><div class="row"><button class="btn p" id="again">New random 10</button><a class="btn" href="#${s.id}">Back to papers</a></div>`;$("#again").onclick=()=>quiz(s);return}
 const c=qs[i];
 app.innerHTML=`<a class="back" href="#${s.id}">← ${s.name}</a><div class="bar"><i style="width:${i/qs.length*100}%"></i></div><div class="tag">Question ${i+1} of ${qs.length} · ${c.p}</div><div class="qq">${esc(c.t)}</div>
 <button class="btn" id="rv">Show answer</button><div class="ans" id="an"><b>${esc(c.a)}</b><em>${esc(c.e)}</em></div><div class="row" id="jr" style="display:none"><button class="btn p" id="y">I got it</button><button class="btn" id="n">I missed it</button></div>`;
 $("#rv").onclick=()=>{$("#an").classList.add("on");$("#rv").style.display="none";$("#jr").style.display="flex"};
 $("#y").onclick=()=>{T.ok++;T.i++;show()};$("#n").onclick=()=>{T.i++;show()};
}
function route(){
 clearInterval(clock);const h=location.hash.slice(1),m=h.match(/^([a-z]+)(-quiz)?$/),s=m&&D.find(x=>x.id===m[1]);
 const t=h.match(/^test(?:-([a-z]+))?$/);if(t){setup(t[1]);return scrollTo(0,0)}
 if(!s)return home();m[2]?quiz(s):subj(s);scrollTo(0,0);
}
app.addEventListener("click",e=>{const b=e.target.closest(".rv");if(b){const a=b.nextElementSibling;a.classList.toggle("on");b.textContent=a.classList.contains("on")?"Hide answer":"Show answer"}});
$("#th").onclick=()=>{const r=document.documentElement;r.dataset.theme=r.dataset.theme==="dark"?"light":"dark"};
addEventListener("hashchange",route);route();
