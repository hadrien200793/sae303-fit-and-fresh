/* Fit&Fresh · « Que mange le monde ? »
 * Visualisation interactive des calories disponibles par habitant (FAO / Our World in Data, 1961-2024).
 * Sections : 1) données et état · 2) filtres et interface · 3) carte (D3 : projection, zoom, focus) · 4) fiche pays · 5) démarrage.
 * Dépendance : D3 v7 (chargé dans index.html). Données : data/donnees.json. */

// ---------- Données et état ----------
const CATS=[{k:'a',n:'Protéines animales',c:'#FF7A59'},{k:'p',n:'Protéines végétales',c:'#B4E717'},
            {k:'f',n:'Lipides (gras)',c:'#FFC531'},{k:'c',n:'Glucides',c:'#5EC8E5'}];
const COL=Object.fromEntries(CATS.map(c=>[c.k,c.c])), NAME=Object.fromEntries(CATS.map(c=>[c.k,c.n]));
const fmt=new Intl.NumberFormat('fr-FR');
// Fond de carte : fichier hébergé dans le dépôt (180 pays, identifiés par leur code ISO à trois lettres)
const GEO_LOCAL='data/countries.geo.json';
// Adaptation à l'appareil : sur petit écran le classement est réduit à 5 pays (lecture plus simple)
const PETIT=matchMedia('(max-width:700px)');const nTop=()=>PETIT.matches?5:10;
let view='color',ZK=1,ig=null,syms=null,symEv=null;const CEN={},RANK={};
// Échelle de couleur NON LINÉAIRE : 6 classes définies par des quantiles de toutes les valeurs (tous pays, toutes années).
// 40 % des valeurs sont dans la classe la plus sombre, seulement 4 % dans la plus vive : les teintes sombres dominent
// et les pays du haut du classement ressortent nettement.
let TH=[];const QP=[.4,.65,.8,.9,.96],OP=[.2,.34,.5,.68,.85,1];
let seuilOn=false,seuilTouched=false; // « mettre en valeur les pays ≥ seuil » (TP SVG)
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches; // pas d'animation si l'utilisateur les déconseille
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(); // recherche sans accents
let D,Y0,sel=new Set(['a']),mode='top',year=2024,lo=0,hi=1,timer=null,paths=null,cc=null,cyear=2024;
const $=s=>document.querySelector(s);

// Valeur d'un pays pour l'année : somme des catégories sélectionnées (null si donnée absente)
function val(code,y){const c=D[code],i=y-Y0;if(!c)return null;let s=0;
  for(const k of sel){const v=c[k][i];if(v==null)return null;s+=v}return s}
// Catégorie dominante parmi la sélection

// Bornes de l'échelle de couleur sur toutes les années, pour comparer les années entre elles
function bounds(){lo=Infinity;hi=-Infinity;const all=[];
  for(const code in D)for(let y=Y0;y<=2024;y++){const v=val(code,y);if(v!=null){if(v<lo)lo=v;if(v>hi)hi=v;all.push(v)}}
  all.sort(d3.ascending);TH=QP.map(p=>d3.quantile(all,p))}

// Teinte de base : couleur de la catégorie, ou mélange (moyenne des couleurs) si plusieurs sont cochées
let BASE='#FF7A59';
function mixColor(){const cs=[...sel].map(k=>d3.lab(COL[k]));
  const h=d3.hcl(d3.lab(d3.mean(cs,c=>c.l),d3.mean(cs,c=>c.a),d3.mean(cs,c=>c.b))); // mélange perceptuel (Lab)
  h.l=Math.max(h.l,72);return d3.rgb(h).formatHex()} // mélange gardé lumineux pour ressortir sur le fond
// Opacité de 10 % (peu de kcal) à 100 % (beaucoup de kcal) ; hachures si pas de donnée
function color(code){const v=val(code,year);if(v==null)return 'url(#hatch)';
  if(view==='sym')return '#26332C'; // en vue Symboles, les pays restent neutres
  const c=d3.rgb(BASE);c.opacity=OP[d3.bisect(TH,v)];return c.formatRgb()}
// Détail de la somme : « 1 200 kcal de lipides + 795 kcal de protéines animales »
function detail(code,y){return [...sel].map(k=>`${fmt.format(D[code][k][y-Y0])} kcal de ${NAME[k].toLowerCase()}`).join(' + ')}

// ---------- Interface ----------
function buildControls(){
  const box=$('#cats');
  CATS.forEach(c=>{const b=document.createElement('button');b.className='chip';b.dataset.k=c.k;
    b.setAttribute('aria-pressed',sel.has(c.k));b.innerHTML=`<i></i><span>${c.n}</span>`;
    b.onclick=()=>{if(sel.has(c.k)){if(sel.size>1)sel.delete(c.k)}else sel.add(c.k);
      b.setAttribute('aria-pressed',sel.has(c.k));
      document.querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed',sel.has(x.dataset.k)));refresh(true)};
    box.append(b)});
  // Recherche avec autocomplétion (datalist) : la sélection ouvre la fiche et zoome sur le pays
  const pick=$('#pick'),byName=Object.entries(D).sort((a,b)=>a[1].n.localeCompare(b[1].n,'fr'));
  $('#countries').innerHTML=byName.map(([k,c])=>`<option value="${c.n}"></option>`).join('');
  pick.onchange=()=>{const q=norm(pick.value.trim());if(!q)return;
    // on accepte le nom français ou anglais, sans tenir compte des accents
    const names=c=>[norm(c.n),norm(c.en)],hit=byName.find(([k,c])=>names(c).includes(q))||byName.find(([k,c])=>names(c).some(n=>n.startsWith(q)))||byName.find(([k,c])=>names(c).some(n=>n.includes(q)));
    $('#smsg').textContent=hit?'':'Aucun pays trouvé.';if(hit){pick.value=hit[1].n;openCountry(hit[0],true)}};
  $('#mtop').onclick=()=>{mode='top';$('#mtop').setAttribute('aria-pressed',true);$('#mbot').setAttribute('aria-pressed',false);refresh()};
  // Seuil : case à cocher + champ numérique ; modifier le champ active la case
  $('#seuilOn').onchange=e=>{seuilOn=e.target.checked;refresh()};
  $('#seuil').oninput=()=>{seuilTouched=true;seuilOn=true;$('#seuilOn').checked=true;refresh()};
  $('#vcol').onclick=()=>setView('color');$('#vsym').onclick=()=>setView('sym');
  $('#mbot').onclick=()=>{mode='bot';$('#mbot').setAttribute('aria-pressed',true);$('#mtop').setAttribute('aria-pressed',false);refresh()};
  $('#yr').oninput=e=>{year=+e.target.value;refresh()};
  $('#play').onclick=()=>{
    if(timer){clearInterval(timer);timer=null;$('#play').textContent='▶ Lecture';return}
    $('#play').textContent='❚❚ Pause';if(year>=2024)year=1961;
    timer=setInterval(()=>{year=year>=2024?1961:year+1;refresh()},350)};
}

function ranking(){
  const list=Object.keys(D).map(k=>[k,val(k,year)]).filter(x=>x[1]!=null).sort((a,b)=>mode==='top'?b[1]-a[1]:a[1]-b[1]).slice(0,nTop());
  return list}

function refresh(rescale){
  if(rescale)bounds();BASE=mixColor();
  $('#bigyear').textContent=year;$('#yr').value=year;
  const label=[...sel].map(k=>NAME[k].toLowerCase()).join(' + ');
  const rk=ranking(),set=new Set(rk.map(x=>x[0]));
  $('#rkt').textContent=`Les ${nTop()} apports les plus ${mode==='top'?'élevés':'faibles'} en ${year} : ${label}`;
  $('#rkn').textContent=sel.size===1?'':'Total en kcal des catégories cochées ; le détail apparaît au survol.';
  const max=Math.max(...rk.map(x=>x[1]));
  $('#rank').innerHTML=rk.map(([k,v],i)=>{const dt=detail(k,year);return `<li><button data-k="${k}" title="${dt}" aria-label="${D[k].n} : ${fmt.format(v)} kcal (${dt})"><span class="fill" style="width:${100*v/max}%;background:${BASE}"></span><span>${i+1}</span><span>${D[k].n}${sel.size>1?`<small class="det">${dt}</small>`:''}</span><span>${fmt.format(v)} kcal</span></button></li>`}).join('');
  document.querySelectorAll('#rank button').forEach(b=>b.onclick=()=>openCountry(b.dataset.k,true));
  // Seuil proposé par défaut : le 80e centile des valeurs, tant que l'utilisateur n'a pas saisi le sien
  if(!seuilTouched&&TH.length)$('#seuil').value=Math.round(TH[2]);
  $('#seuilN').textContent=seuilOn?`${Object.keys(D).filter(k=>!below(k)).length} pays`:'';
  if(paths)paths.attr('fill',d=>color(d.id)).classed('rk',d=>set.has(d.id)).classed('below',d=>below(d.id));
  // Légende
  // Légende : les 6 classes avec leurs bornes en kcal
  const r0=x=>fmt.format(Math.round(x));
  const cls=OP.map((o,i)=>{const c=d3.rgb(BASE);c.opacity=o;
    const t=i===0?`< ${r0(TH[0])}`:i===OP.length-1?`≥ ${r0(TH[i-1])}`:`${r0(TH[i-1])} à ${r0(TH[i])}`;
    return `<span style="display:inline-flex;align-items:center;gap:.3rem"><i style="width:1.1em;height:.9em;border-radius:.2em;background:${c.formatRgb()};border:1px solid #55675C"></i>${t}</span>`}).join('');
  $('#legend').innerHTML=`<span>kcal par jour, en 6 classes :</span>${cls}`
    +(sel.size>1?`<span>Couleur mélangée : ${[...sel].map(k=>`<b style="color:${COL[k]}">●</b> ${NAME[k]}`).join(' + ')}</span>`:'')
    +`<span><i style="display:inline-block;width:1.4em;height:.8em;vertical-align:middle;background:repeating-linear-gradient(45deg,#1B2420 0 3px,#55675C 3px 5px)"></i> Pas de donnée</span><span>Contour blanc : les ${nTop()} du classement</span>`;
  drawSymbols();
  if(!timer)$('#yearlive').textContent=`Année ${year}`; // annonce aux lecteurs d'écran (pas pendant l'animation)
  if($('#alt').open)buildTable();
}

// ---------- Alternative textuelle à la carte : tableau de toutes les valeurs de l'année ----------
function buildTable(){
  const SHORT={a:'Prot. animales',p:'Prot. végétales',f:'Lipides',c:'Glucides'}; // intitulés courts pour le téléphone
  const rows=Object.entries(D).filter(([k,c])=>c.a[year-Y0]!=null)
    .map(([k,c])=>({n:c.n,v:CATS.map(x=>c[x.k][year-Y0])})).map(r=>({...r,t:d3.sum(r.v)})).sort((a,b)=>b.t-a.t);
  $('#alttitle').textContent=`Calories par personne et par jour en ${year} (kcal), classées du total le plus élevé au plus bas.`;
  // Le total (critère de tri) est placé juste après le nom du pays, pour rester visible sans défilement
  $('#alttab').innerHTML=`<thead><tr><th scope="col">Pays</th><th scope="col">Total</th>${CATS.map(x=>`<th scope="col"><span class="l">${x.n}</span><span class="s">${SHORT[x.k]}</span></th>`).join('')}</tr></thead><tbody>`
    +rows.map(r=>`<tr><th scope="row">${r.n}</th><td><b>${fmt.format(r.t)}</b></td>${r.v.map(v=>`<td>${fmt.format(v)}</td>`).join('')}</tr>`).join('')+'</tbody>';
}
$('#alt').addEventListener('toggle',()=>{if($('#alt').open)buildTable()});
PETIT.addEventListener('change',()=>{if(D)refresh()});

// ---------- Vue « Symboles » : une icône par pays, taille proportionnelle aux kcal ----------
// Icônes en formes pleines dessinées dans un carré de ±12, centrées sur (0,0)
const ICON={
  a:'<g transform="rotate(45) translate(-1.2 0)"><path d="M-12 0C-12 -6 -7 -9 -2 -8.2C2 -7.6 5 -4.5 6.5 -2L9 -1.5V1.5L6.5 2C5 4.5 2 7.6 -2 8.2C-7 9 -12 6 -12 0Z"/><rect x="8" y="-1.6" width="4.6" height="3.2"/><circle cx="12.6" cy="-2.3" r="2.3"/><circle cx="12.6" cy="2.3" r="2.3"/><path d="M-9 -3.4C-8.4 -5.6 -6.2 -6.8 -3.8 -6.4" fill="none" style="stroke:var(--bg)" stroke-width="1.3" stroke-linecap="round"/></g>', // pilon de poulet,
  p:'<path d="M-8.5 8.5C-11.5 -2.5 -4 -11 10.5 -10.5C11 2.5 3 11.5 -8.5 8.5Z"/><rect x="-12.4" y="8.2" width="6" height="2.2" rx="1.1" transform="rotate(-45 -9.5 9.3)"/><path d="M-8 8C-3 2.5 2 -2.5 7.5 -7.5M-3.5 3.5L-3.2 -1.5M0.5 -0.5L0.8 -5.2M-1 1.8L4 1.6" fill="none" style="stroke:var(--bg)" stroke-width="1.3" stroke-linecap="round"/>', // feuille,
  f:'<path d="M0 -12C6 -4.5 9.5 0 9.5 4.8A9.5 9.5 0 0 1 -9.5 4.8C-9.5 0 -6 -4.5 0 -12Z"/><path d="M-5.2 5.5C-5.4 3 -4.2 0.8 -2.4 -1.2" fill="none" style="stroke:var(--bg)" stroke-width="1.6" stroke-linecap="round"/>', // goutte d'huile,
  c:'<rect x="-1" y="-2" width="2" height="14" rx="1"/><ellipse cx="0" cy="-8.8" rx="2.3" ry="4"/><ellipse cx="-3.9" cy="-3.6" rx="2.2" ry="4" transform="rotate(-32 -3.9 -3.6)"/><ellipse cx="3.9" cy="-3.6" rx="2.2" ry="4" transform="rotate(32 3.9 -3.6)"/><ellipse cx="-3.9" cy="1.6" rx="2.2" ry="4" transform="rotate(-32 -3.9 1.6)"/><ellipse cx="3.9" cy="1.6" rx="2.2" ry="4" transform="rotate(32 3.9 1.6)"/>', // épi de blé,
  all:'<circle r="11"/>' // rond : toute association de plusieurs catégories
};
// Chaque icône est dessinée deux fois : une couche de contour (couleur du fond) sous la couche colorée
const layers=k=>`<g class="o">${ICON[k]}</g><g class="f">${ICON[k]}</g>`;
// Position et taille d'une icône (d.r, calculée d'après le rang) ; elle rétrécit un peu au zoom
function symT(d){const [x,y]=CEN[d.id],s=d.r/12/Math.pow(ZK,.65);return `translate(${x},${y}) scale(${s})`}
// Opacité d'après le rang ; les autres pays sont estompés quand un pays est en focus
function symOp(d){return d.o*(focusId&&d.id!==focusId?.5:1)*(below(d.id)?.25:1)}
// Vrai si le pays est sous le seuil (ou sans donnée) alors que la mise en valeur est active
function below(id){if(!seuilOn)return false;const v=val(id,year);return v==null||v<+$('#seuil').value}
function setView(v){view=v;
  $('#vcol').setAttribute('aria-pressed',v==='color');$('#vsym').setAttribute('aria-pressed',v==='sym');refresh()}

// Taille et opacité selon le RANG (et non les kcal) : le 1er est le plus gros, puis chaque pays est un peu plus petit
// que le précédent, jusqu'au dernier qui est minuscule. La courbe est « concave » (puissance 2,6) : seuls les
// premiers rangs sont grands, la grande majorité des pays reste petite, ce qui garde la carte lisible.
// « Les plus élevés » : rang 1 = apport le plus fort ; « Les plus bas » : rang 1 = apport le plus faible.
function drawSymbols(){
  if(!ig)return;
  ig.style('display',view==='sym'?null:'none');
  if(view!=='sym')return;
  const items=Object.keys(D).filter(k=>CEN[k]&&val(k,year)!=null).map(k=>({id:k,v:val(k,year)}))
    .sort((a,b)=>mode==='top'?b.v-a.v:a.v-b.v);
  const N=items.length,f=rank=>Math.pow(1-(rank-1)/(N-1),2.6); // 1 pour le rang 1, 0 pour le dernier
  const size=rank=>3+15*f(rank),opac=rank=>.35+.65*Math.pow(f(rank),.8);
  for(const k in RANK)delete RANK[k];
  items.forEach((d,i)=>{d.r=size(i+1);d.o=opac(i+1);RANK[d.id]=i+1});
  items.reverse(); // les petites icônes sont dessinées au-dessus des grandes
  // 1 catégorie : son icône ; 2, 3 ou 4 catégories : un simple rond de la couleur mélangée
  const kind=sel.size===1?[...sel][0]:'all';
  syms=ig.selectAll('g.sym').data(items,d=>d.id).join('g').attr('class','sym').html(layers(kind)).attr('fill',BASE)
    .attr('opacity',symOp)
    .on('pointermove',(e,d)=>symEv.move(e,d.id)).on('pointerleave',()=>symEv.hide()).on('click',(e,d)=>symEv.pick(d.id))
    .attr('transform',symT).order();
  // Légende : rang 1, rang du milieu, dernier rang
  const ref=(rank,txt)=>`<span style="display:inline-flex;align-items:center;gap:.4rem"><svg class="sym" viewBox="-12 -12 24 24" width="${2*size(rank)+2}" height="${2*size(rank)+2}" fill="${BASE}" opacity="${opac(rank)}" aria-hidden="true">${layers(kind)}</svg>${txt}</span>`;
  $('#legend').innerHTML=`<span>Taille = rang ${mode==='top'?'(du plus élevé au plus bas)':'(du plus bas au plus élevé)'} :</span>`
    +ref(1,'1er')+ref(Math.round(N/2),`${Math.round(N/2)}e`)+ref(N,`${N}e (dernier)`)
    +(sel.size>1?`<span>Rond = ${[...sel].map(k=>`<b style="color:${COL[k]}">●</b> ${NAME[k]}`).join(' + ')} additionnés</span>`:'')
    +`<span><i style="display:inline-block;width:1.4em;height:.8em;vertical-align:middle;background:repeating-linear-gradient(45deg,#1B2420 0 3px,#55675C 3px 5px)"></i> Pas de donnée</span>`;
}

// ---------- Carte ----------
function drawMap(geo){
  const feats=geo.features.filter(f=>f.id!=='ATA').map(f=>{
    // d3 suit l'orientation sphérique : si l'aire dépasse un hémisphère, on inverse le sens des anneaux
    if(d3.geoArea(f)>2*Math.PI)f.geometry.coordinates=f.geometry.type==='Polygon'?f.geometry.coordinates.map(r=>r.slice().reverse()):f.geometry.coordinates.map(p=>p.map(r=>r.slice().reverse()));
    return f});
  const proj=d3.geoNaturalEarth1().fitSize([960,500],{type:'FeatureCollection',features:feats});
  const pt=d3.select('#map').append('defs').append('pattern').attr('id','hatch').attr('width',6).attr('height',6).attr('patternUnits','userSpaceOnUse').attr('patternTransform','rotate(45)');
  pt.append('rect').attr('width',6).attr('height',6).attr('fill','#1B2420');
  pt.append('line').attr('y2',6).attr('stroke','#55675C').attr('stroke-width',2);
  const path=d3.geoPath(proj),tt=$('#tt');
  // Info-bulle et clic, partagés par les pays et les icônes
  const tipMove=(e,id)=>{if(e.pointerType!=='mouse'||!D[id])return;const v=val(id,year);
    tt.style.display='block';tt.style.left=e.clientX+14+'px';tt.style.top=e.clientY+14+'px';
    tt.textContent=`${D[id].n} : ${v==null?'pas de donnée':fmt.format(v)+' kcal'+(sel.size>1&&v!=null?' ('+detail(id,year)+')':'')}${view==='sym'&&RANK[id]?' · rang '+RANK[id]:''}`};
  const tipHide=()=>tt.style.display='none';
  const pick=id=>{tipHide();if(D[id])openCountry(id)};
  symEv={move:tipMove,hide:tipHide,pick};
  const svg=d3.select('#map'),vp=svg.append('g'),pg=vp.append('g');
  ig=vp.append('g').attr('class','symbols'); // icônes au-dessus des pays
  paths=pg.selectAll('path').data(feats).join('path').attr('class','country').attr('d',path)
    .on('pointermove',(e,d)=>tipMove(e,d.id)).on('pointerleave',tipHide).on('click',(e,d)=>pick(d.id));
  // Zoom molette / pincement / glisser (d3.zoom), limité aux bords de la carte
  const FEAT=Object.fromEntries(feats.map(f=>[f.id,f]));
  // Centre de chaque pays (sur sa plus grande île/portion) pour placer les icônes
  for(const f of feats){let g=f.geometry;
    if(g.type==='MultiPolygon')g=g.coordinates.map(c=>({type:'Polygon',coordinates:c})).reduce((a,b)=>d3.geoArea(b)>d3.geoArea(a)?b:a);
    CEN[f.id]=path.centroid(g)}
  const zoom=d3.zoom().scaleExtent([1,14]).extent([[0,0],[960,500]]).translateExtent([[0,0],[960,500]]).on('zoom',e=>{vp.attr('transform',e.transform);ZK=e.transform.k;if(syms)syms.attr('transform',symT)});
  svg.call(zoom);
  // Zoom animé sur l'emprise d'un pays ; renvoie false si le pays n'est pas dans le fond de carte
  zoomTo=id=>{const f=FEAT[id];if(!f)return false;const [[x0,y0],[x1,y1]]=path.bounds(f);
    const k=Math.max(1,Math.min(14,.7/Math.max((x1-x0)/960,(y1-y0)/500)));
    svg.transition().duration(750).call(zoom.transform,d3.zoomIdentity.translate(480-k*(x0+x1)/2,250-k*(y0+y1)/2).scale(k));return true};
  $('#zin').onclick=()=>svg.transition().duration(300).call(zoom.scaleBy,1.6);
  $('#zout').onclick=()=>svg.transition().duration(300).call(zoom.scaleBy,1/1.6);
  $('#resetview').onclick=()=>{setFocus(null);$('#smsg').textContent='';svg.transition().duration(500).call(zoom.transform,d3.zoomIdentity)};
  $('#mapmsg').remove();refresh();
}

// ---------- Fiche pays ----------
let zoomTo=()=>false,focusId=null;
// Mise en valeur : contour pêche, pays au premier plan, autres pays estompés
function setFocus(id){focusId=id;if(!paths)return;
  paths.classed('focus',d=>d.id===id).classed('fade',d=>!!id&&d.id!==id);
  if(syms)syms.attr('opacity',symOp);
  if(id)paths.filter(d=>d.id===id).raise()}
// Point d'entrée : met en valeur le pays, zoome si demandé, puis ouvre la fiche
function openCountry(code,withZoom){setFocus(code);
  if(withZoom&&zoomTo(code))setTimeout(()=>showCountry(code),800);
  else{if(withZoom)$('#smsg').textContent='Territoire absent du fond de carte : pas de zoom possible.';showCountry(code)}}
function showCountry(code){cc=code;cyear=year;$('#dt').textContent=D[code].n;$('#cy').value=cyear;cur=[0,0,0,0];stopReplay();buildGauges();drawChart(true);drawGauges(true);
  const c=D[code],tot=y=>CATS.reduce((s,x)=>s+(c[x.k][y-Y0]||0),0);
  $('#dsum').textContent=`Entre 1961 et 2024, l'apport total est passé de ${fmt.format(tot(1961))} à ${fmt.format(tot(2024))} kcal par personne et par jour.`;
  if(!$('#dlg').open)$('#dlg').showModal()}

// Jauges en demi-cercle : un arc tracé en « stroke », dont la longueur visible (stroke-dasharray) est animée avec
// element.animate() à l'ouverture de la fiche (technique du TP SVG), puis mise à jour directement.
const ARC='M-45 0A45 45 0 0 1 45 0';
function buildGauges(){
  $('#gauges').innerHTML=CATS.map(x=>`<div class="g"><svg viewBox="-60 -58 120 66" aria-hidden="true"><path d="${ARC}" pathLength="100" fill="none" stroke="#2E3B34" stroke-width="14"/><path class="gv" d="${ARC}" pathLength="100" fill="none" stroke="${x.c}" stroke-width="14" stroke-dasharray="0 100"/></svg><b style="color:${x.c}"></b><span>${x.n}</span><br><small></small></div>`).join('')}
function drawGauges(anim){
  const c=D[cc],i=cyear-Y0,vals=CATS.map(x=>c[x.k][i]),tot=d3.sum(vals);
  $('#cyo').textContent=cyear;
  document.querySelectorAll('#gauges .g').forEach((g,j)=>{
    const v=vals[j],sh=tot?v/tot:0,gv=g.querySelector('.gv'),to=`${sh*100} 100`;
    gv.setAttribute('stroke-dasharray',to);
    if(anim&&!REDUCED)gv.animate([{strokeDasharray:'0 100'},{strokeDasharray:to}],{duration:900,easing:'ease-out'});
    g.querySelector('b').textContent=`${v==null?'–':fmt.format(v)} kcal`;
    g.querySelector('small').textContent=`${Math.round(sh*100)} % du total`});
  d3.select('#cur').attr('transform',`translate(${X(cyear)},0)`);
  setPlate();
}

// ---------- Assiette (canvas) : technique du TP Canvas ----------
// Les parts se rapprochent de leur cible avec une atténuation (x += (cible - x) * 0,12) à chaque image
// (requestAnimationFrame), et l'animation s'arrête quand l'écart passe sous un seuil.
const plate=$('#plate'),pctx=plate.getContext('2d'),ATTENUATION=.12,SEUIL_ARRET=.0005;
let cur=[0,0,0,0],tgt=[0,0,0,0],plateTot=0,plateRaf=null;
function setPlate(){
  const c=D[cc],i=cyear-Y0,v=CATS.map(x=>c[x.k][i]||0);
  plateTot=d3.sum(v);tgt=v.map(x=>plateTot?x/plateTot:0);
  plate.setAttribute('aria-label',`Assiette en ${cyear} : `+CATS.map((x,j)=>`${x.n} ${Math.round(tgt[j]*100)} %`).join(', '));
  if(REDUCED){cur=[...tgt];drawPlate();return}
  if(plateRaf===null)plateRaf=requestAnimationFrame(drawPlate)}
function drawPlate(){
  const W=plate.width,R=W/2;let a=-Math.PI/2,moving=false;
  pctx.clearRect(0,0,W,W);
  pctx.beginPath();pctx.arc(R,R,R-3,0,2*Math.PI);pctx.fillStyle='#111815';pctx.fill();pctx.lineWidth=6;pctx.strokeStyle='#34443B';pctx.stroke();
  cur=cur.map((c,i)=>{const d=tgt[i]-c;if(Math.abs(d)>SEUIL_ARRET){moving=true;return c+d*ATTENUATION}return tgt[i]});
  cur.forEach((p,i)=>{if(p<.0005)return;
    pctx.beginPath();pctx.moveTo(R,R);pctx.arc(R,R,R*.8,a,a+p*2*Math.PI);pctx.closePath();
    pctx.fillStyle=CATS[i].c;pctx.fill();pctx.lineWidth=3;pctx.strokeStyle='#111815';pctx.stroke();a+=p*2*Math.PI});
  pctx.beginPath();pctx.arc(R,R,R*.45,0,2*Math.PI);pctx.fillStyle='#1B2420';pctx.fill();
  pctx.textAlign='center';pctx.fillStyle='#F4EFE0';pctx.font=`700 ${W*.11}px "DM Sans",sans-serif`;pctx.fillText(fmt.format(plateTot),R,R+W*.02);
  pctx.fillStyle='#B3C2B8';pctx.font=`400 ${W*.05}px "DM Sans",sans-serif`;pctx.fillText('kcal / jour',R,R+W*.09);
  plateRaf=moving?requestAnimationFrame(drawPlate):null}

// Rejouer l'évolution 1961 → 2024 dans la fiche : une année toutes les ~130 ms, avec bouton Pause
let rp=null,rpLast=0;
function stopReplay(){if(rp)cancelAnimationFrame(rp);rp=null;$('#rep').textContent='▶ Rejouer 1961 → 2024'}
function replayStep(ts){
  if(ts-rpLast>130){rpLast=ts;if(cyear>=2024){stopReplay();return}cyear++;$('#cy').value=cyear;drawGauges()}
  rp=requestAnimationFrame(replayStep)}
$('#rep').onclick=()=>{if(rp){stopReplay();return}
  cyear=Y0;$('#cy').value=cyear;drawGauges();$('#rep').textContent='❚❚ Pause';rp=requestAnimationFrame(replayStep)};
$('#dlg').addEventListener('close',stopReplay);

let X;
function drawChart(anim){
  const c=D[cc],W=640,H=300,m={l:46,r:10,t:10,b:26},keys=['c','f','p','a'];
  const rows=d3.range(Y0,2025).filter(y=>keys.every(k=>c[k][y-Y0]!=null)).map(y=>({y,...Object.fromEntries(keys.map(k=>[k,c[k][y-Y0]]))}));
  X=d3.scaleLinear([Y0,2024],[m.l,W-m.r]);
  const Yt=d3.scaleLinear([0,d3.max(rows,r=>keys.reduce((s,k)=>s+r[k],0))*1.05],[H-m.b,m.t]);
  const area=d3.area().x(d=>X(d.data.y)).y0(d=>Yt(d[0])).y1(d=>Yt(d[1]));
  const svg=d3.select('#chart').html('');
  const areas=svg.selectAll('.s').data(d3.stack().keys(keys)(rows)).join('path').attr('class','area').attr('d',area).attr('fill',s=>COL[s.key]).attr('opacity',.9);
  // Les aires « poussent » depuis l'axe des abscisses à l'ouverture (animate, comme les barres du TP SVG)
  if(anim&&!REDUCED)areas.each(function(){this.animate([{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{duration:800,easing:'ease-out'})});
  svg.append('g').attr('transform',`translate(0,${H-m.b})`).call(d3.axisBottom(X).ticks(7).tickFormat(d3.format('d'))).attr('color','#A9C7B4');
  svg.append('g').attr('transform',`translate(${m.l},0)`).call(d3.axisLeft(Yt).ticks(5).tickFormat(d=>fmt.format(d))).attr('color','#A9C7B4');
  svg.append('g').attr('id','cur').append('line').attr('y1',m.t).attr('y2',H-m.b).attr('stroke','#F4EFE0').attr('stroke-width',2);
  const move=e=>{const r=$('#chart').getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W;
    cyear=Math.round(Math.min(2024,Math.max(Y0,X.invert(x))));$('#cy').value=cyear;drawGauges()};
  svg.on('pointermove',move).on('pointerdown',move);
}
$('#cy')&&($('#cy').oninput=e=>{cyear=+e.target.value;drawGauges()});
$('#dclose').onclick=()=>$('#dlg').close();
$('#dlg').addEventListener('click',e=>{if(e.target===$('#dlg'))$('#dlg').close()});

// ---------- Démarrage ----------
fetch('data/donnees.json').then(r=>r.json()).then(j=>{
  D=j.countries;Y0=j.years[0];buildControls();bounds();refresh();
  fetch(GEO_LOCAL).then(r=>{if(!r.ok)throw new Error('absent');return r.json()}).then(drawMap).catch(()=>{$('#mapmsg').textContent='Le fond de carte n\'a pas pu être chargé. Le classement et la liste de pays restent utilisables.'});
}).catch(()=>{$('#mapmsg').textContent='Les données n\'ont pas pu être chargées. Ouvrez le site via un serveur (GitHub Pages ou « python -m http.server »).'});
