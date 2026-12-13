/* Panneaux de l'interface (techniques du TP « Fenêtre modale ») :
 * 1) volet déroulant du pied de page ; 2) fenêtre modale « méthode de calcul » avec zoom sur un schéma SVG.
 * Dépend de app.js (ICON et layers pour dessiner les pictogrammes). */
(function(){
  // ---------- 1) Volet déroulant : on bascule les classes volet-visible / volet-invisible ----------
  const volet=document.querySelector('#volet'),btn=volet.querySelector('.volet-btn'),contenu=document.querySelector('#volet-c');
  btn.addEventListener('click',()=>{
    const ouvert=volet.classList.toggle('volet-visible');
    volet.classList.toggle('volet-invisible',!ouvert);
    btn.setAttribute('aria-expanded',ouvert);
    contenu.inert=!ouvert; // le contenu masqué ne reçoit plus le focus clavier
  });

  // ---------- 2) Fenêtre modale avec zoom ----------
  const dlg=document.querySelector('#meth'),schema=document.querySelector('#mschema');
  const ZOOM_STEP=.5,MIN_ZOOM=1,MAX_ZOOM=4; // constantes plutôt que « nombres magiques »
  const zin=document.querySelector('#mzin'),zout=document.querySelector('#mzout');
  let zoom=MIN_ZOOM;

  // Schéma : 1 g de chaque nutriment = X kcal, avec des barres proportionnelles (4 / 9 / 4)
  function construitSchema(){
    const lignes=[
      {y:30, nom:'Protéines', kcal:4, icones:['a','p'], couleurs:['#FF7A59','#B4E717']},
      {y:95, nom:'Lipides',   kcal:9, icones:['f'],      couleurs:['#FFC531']},
      {y:160,nom:'Glucides',  kcal:4, icones:['c'],      couleurs:['#5EC8E5']}];
    const u=28; // largeur d'une kcal
    const corps=lignes.map(l=>{
      const ic=l.icones.map((k,i)=>`<g class="sym" fill="${l.couleurs[i]}" transform="translate(${34+i*34} ${l.y+22}) scale(1.35)">${layers(k)}</g>`).join('');
      const w=l.kcal*u,part=w/l.couleurs.length;
      const barre=l.couleurs.map((c,i)=>`<rect x="${200+i*part}" y="${l.y}" width="${part}" height="44" fill="${c}"/>`).join('');
      return `${ic}<text x="${l.icones.length>1?100:70}" y="${l.y+28}">${l.nom}</text>${barre}<text class="ink" x="${206}" y="${l.y+28}">${l.kcal} kcal / g</text>`}).join('');
    return `<svg viewBox="0 0 480 252" role="img" aria-label="Protéines et glucides : 4 kcal par gramme ; lipides : 9 kcal par gramme">${corps}
      <text x="0" y="222">Calories totales = 4 × protéines + 9 × lipides + 4 × glucides</text><text x="0" y="244">(protéines, lipides et glucides en grammes)</text></svg>`;
  }
  schema.innerHTML=construitSchema();

  // Zoom : variable CSS --zoom lue par la feuille de style ; les boutons se désactivent aux limites
  function applique(z){
    zoom=Math.min(MAX_ZOOM,Math.max(MIN_ZOOM,z));
    schema.style.setProperty('--zoom',zoom);
    zin.disabled=zoom>=MAX_ZOOM;zout.disabled=zoom<=MIN_ZOOM;
  }
  zin.addEventListener('click',()=>applique(zoom+ZOOM_STEP));
  zout.addEventListener('click',()=>applique(zoom-ZOOM_STEP));
  document.querySelector('#openMeth').addEventListener('click',()=>{applique(MIN_ZOOM);dlg.showModal()});
  document.querySelector('#mclose').addEventListener('click',()=>dlg.close());
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()}); // clic sur le fond = fermeture
})();
