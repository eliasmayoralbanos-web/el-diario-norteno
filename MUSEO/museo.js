
"use strict";
(() => {
  const d=window.MUSEO_DATA;if(!d)return;
  const $=q=>document.querySelector(q);
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const info=new Map(d.clubs.map(c=>[c.name,c]));
  const get=n=>info.get(n)||{color:"#888",slug:null,crest:null};
  const crest=n=>get(n).crest?'<img alt="" src="../assets/img/escudos/'+encodeURIComponent(get(n).crest)+'" loading="lazy" width="50" height="50">':'';
  const link=n=>get(n).slug?'<a href="../clubes/'+encodeURIComponent(get(n).slug)+'.html">'+esc(n)+'</a>':esc(n);
  const team=n=>'<span class="museo__equipo">'+crest(n)+'<span>'+link(n)+'</span></span>';
  const won=new Map();
  d.palmares.forEach(p=>won.set(p.champion,[...(won.get(p.champion)||[]),p.season]));
  const champions=[...won].sort((a,b)=>b[1].length-a[1].length||Number(a[1][0].slice(0,4))-Number(b[1][0].slice(0,4)));
  $("#museo-campeones").innerHTML=champions.map(([n,years],i)=>'<li class="museo__campeon"><span class="museo__campeon-pos">'+String(i+1).padStart(2,"0")+'</span><span class="museo__campeon-escudo">'+crest(n)+'</span><div><div class="museo__campeon-nombre">'+link(n)+'</div><div class="museo__campeon-temporadas">'+years.map(esc).join(" · ")+'</div></div><div class="museo__campeon-total">'+years.length+'<span>'+ (years.length===1?"LIGA":"LIGAS")+'</span></div></li>').join("");
  $("#museo-records").innerHTML=d.records.map(r=>'<article class="museo__record"><h4 class="museo__record-label">'+esc(r.name)+'</h4><div class="museo__record-numero">'+esc(r.value)+'</div><div class="museo__record-unidad">'+esc(r.unit)+'</div><div class="museo__record-equipo">'+crest(r.club)+'<span>'+link(r.club)+'</span></div><div class="museo__record-meta"><span>'+esc(r.season)+(r.round!==null?' · JORNADA '+r.round:'')+'</span><span class="museo__record-estado">'+esc(r.status)+'</span></div></article>').join("");
  const medals=[...d.medals].sort((a,b)=>b.titles-a.titles||b.runnerUps-a.runnerUps||b.thirds-a.thirds||a.name.localeCompare(b.name,"es"));
  $("#museo-medallero tbody").innerHTML=medals.map((m,i)=>'<tr><td>'+String(i+1).padStart(2,"0")+'</td><th scope="row">'+team(m.name)+'</th><td>'+m.titles+'</td><td>'+m.runnerUps+'</td><td>'+m.thirds+'</td><td><strong>'+m.podiums+'</strong></td></tr>').join("");
  const seasons=[...new Set(d.rankings.map(r=>r.season))].sort();
  const names=[...new Set(d.rankings.map(r=>r.club))];
  const checked=new Set(names);
  const options=$("#museo-clubes-selector");
  options.innerHTML=names.map(n=>'<label><input type="checkbox" checked value="'+esc(n)+'"><span class="museo__selector-color" style="background:'+get(n).color+'"></span><span>'+esc(n)+'</span></label>').join("");
  options.addEventListener("change",e=>{if(e.target.matches('input[type="checkbox"]')){e.target.checked?checked.add(e.target.value):checked.delete(e.target.value);plot();}});
  const toggle=all=>{checked.clear();options.querySelectorAll("input").forEach(i=>{i.checked=all;if(all)checked.add(i.value);});plot();};
  $("#museo-todos").addEventListener("click",()=>toggle(true));
  $("#museo-ninguno").addEventListener("click",()=>toggle(false));
  const from=$("#museo-desde"),to=$("#museo-hasta"),season=$("#museo-consulta-temporada");
  [from,to,season].forEach(e=>e.innerHTML=seasons.map(s=>'<option value="'+s+'">'+s+'</option>').join(""));
  from.value=seasons[0];to.value=seasons.at(-1);season.value=seasons.at(-1);
  function seasonTable(){const rows=d.rankings.filter(r=>r.season===season.value).sort((a,b)=>a.position-b.position);$("#museo-clasificacion-temporada tbody").innerHTML=rows.map(r=>'<tr><td>'+r.position+'</td><th scope="row">'+team(r.club)+'</th><td>'+r.points+'</td></tr>').join("");}
  season.addEventListener("change",seasonTable);seasonTable();
  const svg=$("#museo-grafico"),readout=$("#museo-lectura"),NS="http://www.w3.org/2000/svg";
  function elem(tag,attrs={},text){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=text;svg.append(n);return n;}
  function plot(){
    const metric=$('input[name="museo-metrica"]:checked').value;
    const a=seasons.indexOf(from.value),b=seasons.indexOf(to.value),years=seasons.slice(Math.min(a,b),Math.max(a,b)+1);
    $("#museo-grafico-titulo").textContent=metric==="position"?"EVOLUCIÓN DE POSICIONES":"EVOLUCIÓN DE PUNTOS";
    svg.replaceChildren();
    elem("title",{},"Histórico de la Liga Norteña — "+(metric==="position"?"posiciones":"puntos"));
    elem("desc",{},"Series temporales por equipo. Los datos no documentados no están unidos.");
    const W=1200,H=480,L=70,R=35,T=25,B=55,uw=W-L-R,uh=H-T-B;
    const visible=d.rankings.filter(r=>years.includes(r.season)&&checked.has(r.club));
    const maxPos=Math.max(12,...d.rankings.map(r=>r.position));
    const points=visible.map(r=>r.points),minPoints=points.length?Math.min(...points):0,maxPoints=points.length?Math.max(...points):100;
    const low=metric==="position"?1:Math.floor((minPoints-60)/100)*100,high=metric==="position"?maxPos:Math.max(low+100,Math.ceil((maxPoints+60)/100)*100);
    const x=i=>L+(years.length===1?uw/2:i*uw/(years.length-1));
    const y=v=>T+(metric==="position"?(v-low)/(high-low):1-(v-low)/(high-low))*uh;
    const ticks=metric==="position"?Array.from({length:maxPos},(_,i)=>i+1).filter(v=>v===1||v%2===0||v===maxPos):Array.from({length:6},(_,i)=>Math.round(low+(high-low)*i/5));
    ticks.forEach(v=>{elem("line",{x1:L,x2:W-R,y1:y(v),y2:y(v),stroke:"#d6d1c9","stroke-width":1});elem("text",{x:L-12,y:y(v)+5,"text-anchor":"end","font-size":15,fill:"#4b4945"},v);});
    years.forEach((s,i)=>elem("text",{x:x(i),y:H-18,"text-anchor":"middle","font-size":14,fill:"#4b4945"},s.replace("/20","/")));
    let n=0;
    for(const name of names){if(!checked.has(name))continue;const byYear=new Map(d.rankings.filter(r=>r.club===name).map(r=>[r.season,r])),color=get(name).color;let segment=[];
      const line=()=>{if(segment.length>1)elem("polyline",{points:segment.map(pt=>pt.join(",")).join(" "),fill:"none",stroke:color,"stroke-width":3.4,"stroke-linecap":"round","stroke-linejoin":"round",opacity:.88});segment=[];};
      years.forEach((s,i)=>{const r=byYear.get(s);if(!r){line();return;}const val=metric==="position"?r.position:r.points;segment.push([x(i),y(val)]);});line();
      years.forEach((s,i)=>{const r=byYear.get(s);if(!r)return;const val=metric==="position"?r.position:r.points;const label=name+" · "+s+" · "+(metric==="position"?r.position+"º puesto":r.points+" puntos");const dot=elem("circle",{cx:x(i),cy:y(val),r:5.7,fill:color,stroke:"#fff","stroke-width":1.5,tabindex:0,role:"button","aria-label":label});const tt=document.createElementNS(NS,"title");tt.textContent=label;dot.append(tt);dot.addEventListener("mouseenter",()=>readout.textContent=label);dot.addEventListener("focus",()=>readout.textContent=label);dot.addEventListener("click",()=>{readout.textContent=label;season.value=s;seasonTable();});dot.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();dot.dispatchEvent(new Event("click"));}});n++;});
    }
    readout.textContent=!checked.size?"Selecciona algún club para dibujar su trayectoria.":n?n+" registros representados · Pasa por los puntos o selecciónalos para consultar su detalle.":"No hay registros documentados en esta selección.";
  }
  from.addEventListener("change",plot);to.addEventListener("change",plot);
  document.querySelectorAll('input[name="museo-metrica"]').forEach(r=>r.addEventListener("change",plot));plot();
})();
