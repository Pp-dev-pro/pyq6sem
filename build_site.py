import re,json,subprocess
from keys import K
OK=set("ϕ’‘“”–—×²³°√φ≤≥·±≈→µΩ…")
SKIP=("Roll No","Sem","[Time","[Full","Group","- All","- Marks","(1)","(2)","(3)","(Civil","-----","(2x10","Marks CO","Answer all","(All")
MK=re.compile(r"\s*\b\d\s+(?:CO)?[\d-]\s+\d\s*$")
def lines(f):
    t=subprocess.run(["pdftotext","-raw","/mnt/user-data/uploads/DOC-20261216-WA%04d.pdf"%f,"-"],capture_output=True,text=True).stdout
    o=[]
    for l in t.split("\n"):
        l=l.strip()
        if re.match(r"^OR\b",l): o.append("OR"); continue
        if not l or any(ord(c)>127 and c not in OK for c in l) or re.match(r"^Page \d+ of",l) or l.startswith(SKIP): continue
        if re.fullmatch(r"\d\s+(?:CO)?[\d-]\s+\d",l): o.append("§"); continue
        l2=MK.sub("",l)
        if l2!=l and l2: o.append(l2); o.append("§"); continue
        if l and not re.fullmatch(r"[\d\s.-]+",l): o.append(l)
    return o
def parse(f):
    L=lines(f); i1=next(i for i,l in enumerate(L) if l.startswith("Q.1")); i2=next(i for i,l in enumerate(L) if re.match(r"Q\.2\b",l))
    # group A: split by label sequence
    A=[];cur=None;exp=0;prev="§"
    for l in L[i1+1:i2]:
        m=re.match(r"^([a-j])\)\s*",l)
        if l=="§": prev="§"; continue
        if m and ord(m.group(1))-97==exp and (prev=="§" or exp==0): cur=[l];A.append(cur);exp+=1
        elif cur is not None: cur.append(l)
        prev=l
    A=["\n".join(a) for a in A]
    ok=len(A)==10
    rows=K[f][1]
    Aq=[{"l":chr(97+i),"t":re.sub(r"^[a-j]\)\s*","",A[i].replace("\n§","").replace("§","")) if ok else "","a":rows[i][1],"e":rows[i][2]} for i in range(10)] if ok else [{"l":"","t":"\n".join(x for x in L[i1+1:i2] if x!="§"),"a":"; ".join(r[0]+": "+r[1] for r in rows),"e":""}]
    Q=[];n=None
    for l in L[i2:]:
        m=re.match(r"^Q\.(\d+)\s*(.*)",l)
        if m: n=int(m.group(1));Q.append([n,[m.group(2)]])
        elif n: Q[-1][1].append(l)
    out=[]
    for n,ls in Q:
        alts=[a.strip() for a in re.split(r"\s*\bOR\b\s*"," ".join(ls).replace(" OR "," \nOR\n ").replace("\nOR\n","|OR|").replace("|OR|","|")) if False] 
        txt=" ".join(x for x in ls if x!="§"); alts=[a.strip() for a in re.split(r"(?:^|\s)OR(?:\s|$)",txt) if a.strip()]
        out.append({"n":n,"m":4 if n<7 else 6,"alts":[a.replace("§","").strip() for a in alts]})
    return Aq,out,ok
P={ # id: (subject, file, label)
}
S=[("phe","Public Health Engineering","2015602",[(4,"2024 Even · Set 1"),(7,"2024 Even · Set 2"),(9,"2025 Even")]),
("ads","Advanced Design of Structures","2015603",[(3,"2024 Even · Set 1"),(6,"2024 Even · Set 2"),(12,"2025 Even")]),
("env","Environmental Engineering","1615603",[(5,"2024 Even · Set 1"),(8,"2024 Even · Set 2"),(10,"2025 Even")]),
("dos","Design of Structures","1615604",[(13,"2025 Even")]),
("src","Design of Steel & RCC Structure","2015501",[(11,"2025 Even")])]
D=[]
for sid,nm,code,ps in S:
    pl=[]
    for f,lab in ps:
        A,Q,ok=parse(f); print(f,lab,ok,len(A),[len(q["alts"]) for q in Q])
        pl.append({"id":"p%d"%f,"label":lab,"A":A,"Q":Q})
    D.append({"id":sid,"name":nm,"code":code,"papers":pl})
json.dump(D,open("data.json","w"),ensure_ascii=False)
