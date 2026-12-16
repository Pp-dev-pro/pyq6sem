// Options for questions whose text has no simple list. First option = correct.
const P=s=>s.split("|"),TF=P("True|False");
const O={
phe:{0:P("Turbidity ; odour|Dissolved solids ; colour|Colour ; turbidity|Odour ; turbidity"),1:P("Aerobic ; anaerobic|Anaerobic ; aerobic|Facultative ; aerobic|Aerobic ; facultative"),5:P("45 ; 300|15 ; 200|200 ; 45|15 ; 300"),9:P("Intercepting ; 100|Gully ; 100|Intercepting ; 200|Gully ; 200"),13:P("Settleable solids|Dissolved solids|Volatile solids"),14:P("A-4, B-1, C-3, D-2|A-1, B-4, C-2, D-3|A-4, B-2, C-1, D-3|A-2, B-1, C-4, D-3"),15:P("Calcium and magnesium|Chloride and sulphate|Nitrites and nitrates|Sodium and potassium"),16:P("1-4-2-3-5|1-2-4-3-5|4-1-2-3-5|1-4-3-2-5"),17:P("Check valve: checks flow in all directions|Sluice valve: controls flow in pipelines|Air valve: releases accumulated air|Scour valve: removes silt"),18:P("Biochemical Oxygen Demand|Biological Oxygen Deficit|Basic Oxygen Demand|Biochemical Organic Deposit"),19:P("Skimming|Grit|Digestion|Aeration"),20:P("Heavy metals ; fertilizers|Methane ; phosphates|Fertilizers ; methane|Phosphates ; methane"),21:P("Urinal ; wash basin|Sink ; urinal|Flushing cistern ; sink|Wash basin ; urinal"),24:P("Incinerator ; sorting facility|Landfill ; recycling bin|Sorting facility ; incinerator|Recycling bin ; landfill")},
ads:{3:P("1-b, 2-c, 3-a|1-a, 2-b, 3-c|1-c, 2-a, 3-b|1-b, 2-a, 3-c"),5:TF,6:P("1-b, 2-a, 3-c|1-a, 2-b, 3-c|1-c, 2-a, 3-b|1-b, 2-c, 3-a"),8:P("False|True"),12:P("(iii) only|(i) only|(ii) only|(iv) only"),13:P("A-4, B-2, C-3|A-1, B-2, C-3|A-4, B-3, C-1|A-2, B-4, C-3"),14:P("(i), (ii) and (iii)|(i) and (ii) only|(ii) and (iii) only|(i) only"),18:P("(ii) and (v)|(i) and (iii)|(ii) and (iv)|(iii) and (v)"),19:P("Load on column ; bearing capacity of soil|Effective depth ; grade of steel|Grade of concrete ; bending moment|Bending moment ; grade of steel"),20:P("2.5 × nominal diameter|1.5 × nominal diameter|3 × nominal diameter|4 × nominal diameter"),22:P("All of these|Angle section|I-beam|H-beam"),23:P("To increase the strength of the section|To reduce its weight|To prevent rusting|To improve appearance"),24:P("Higher bending resistance|Better shear strength|Reduced construction time|Increased durability"),26:P("All of the above|Compressive stress|Shear stress|Bending stress"),28:P("Greater of L/500 or 20 mm|20 mm|30 mm|Greater of L/400 or 30 mm")},
env:{0:P("Pollution|Contamination control|Conservation|Eutrophication"),1:P("A-1, B-2, C-3, D-4, E-5|A-2, B-1, C-3, D-5, E-4|A-1, B-3, C-2, D-4, E-5|A-5, B-2, C-3, D-4, E-1"),4:P("P-trap|S-trap|Gully trap|Bottle trap"),6:P("Biological|Physical|Thermal|Mechanical"),7:P("Renewable|Fossil|Non-renewable|Nuclear")},
src:{3:P("(i)-(b), (ii)-(a)|(i)-(a), (ii)-(b)"),6:P("Equating total compressive and tensile force|Adding the two forces|Subtracting the two forces|None of these")}};
const norm=s=>s.toLowerCase().replace(/ϕ/g,"phi").replace(/[^a-z0-9.%\/]/g,"").replace(/\.+$/,"");
function mcq(a,id,i){
 let t=a.t,o=O[id]&&O[id][i],c=o&&o[0];
 const g=[...t.matchAll(/\(([^()]*[\/,][^()]*)\)/g)].pop();
 if(!o){
  if(/true\s*\/\s*false/i.test(t))o=TF;
  else if(g)o=g[1].split(g[1].includes("/")&&!/^\s*1\/\d/.test(g[1])?"/":",").map(x=>x.trim());
  if(!o)return;
  const k=norm(a.a),f=x=>norm(x.replace("ϕ"," phi"));
  c=o.find(x=>f(x)===k)||o.find(x=>f(x).includes(k)||k.includes(f(x)));
  if(!c)return;
 }
 t=t.replace(/\(\s*true\s*\/\s*false\s*\)/ig,"").replace(/\([^()]*\/[^()]*\)/g,m=>m.length>8?"":m);
 return{t:t.trim(),o:[...o],c,e:a.e||""};
}
