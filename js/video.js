/* Lecteur vidéo personnalisé (techniques du TP « Vidéo ») :
 * lecture/pause, rejouer, son, ±5 s, vitesse, barre de progression et capture d'une image dans un canvas.
 * Le fichier à placer : media/presentation.mp4 (et/ou .webm), sous-titres media/presentation.fr.vtt. */
(function(){
  const v=document.querySelector('#vid');if(!v)return;
  const q=s=>document.querySelector(s);
  const SAUT=5,PAS_VITESSE=.25,VITESSE_MIN=.25,VITESSE_MAX=2; // constantes
  const commandes=[...document.querySelectorAll('.controls button'),q('#vseek')];
  const active=on=>commandes.forEach(c=>c.disabled=!on);
  active(false); // désactivées tant que la vidéo n'est pas chargée

  // mm:ss avec padStart pour toujours avoir deux chiffres
  const temps=s=>{s=isFinite(s)?s:0;return String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0')};

  v.addEventListener('loadedmetadata',()=>{
    active(true);q('#vseek').max=v.duration;q('#vtot').textContent=temps(v.duration);q('#vmsg').textContent='';
  });
  // Les erreurs de chargement arrivent sur les <source> : on écoute en phase de capture et on attend le dernier format
  v.addEventListener('error',e=>{
    const sources=v.querySelectorAll('source');
    if(e.target===sources[sources.length-1])q('#vmsg').textContent='La vidéo n\'a pas pu être chargée. La transcription ci-dessous reprend son contenu.';
  },true);

  q('#vplay').onclick=()=>v.paused?v.play():v.pause();
  v.addEventListener('play',()=>q('#vplay').textContent='❚❚ Pause');
  v.addEventListener('pause',()=>q('#vplay').textContent='▶ Lecture');
  q('#vreplay').onclick=()=>{v.currentTime=0;v.play()};
  q('#vmute').onclick=()=>{v.muted=!v.muted;q('#vmute').textContent=v.muted?'Remettre le son':'Couper le son'};
  const saute=d=>{v.currentTime=Math.min(Math.max(v.currentTime+d,0),v.duration||0)};
  q('#vback').onclick=()=>saute(-SAUT);q('#vfwd').onclick=()=>saute(SAUT);

  // Vitesse de lecture bornée entre VITESSE_MIN et VITESSE_MAX
  const vitesse=r=>{if(isNaN(r))return;v.playbackRate=Math.min(Math.max(r,VITESSE_MIN),VITESSE_MAX);
    q('#vrate').textContent='x'+v.playbackRate.toFixed(2).replace('.',',')};
  q('#vslow').onclick=()=>vitesse(v.playbackRate-PAS_VITESSE);
  q('#vfast').onclick=()=>vitesse(v.playbackRate+PAS_VITESSE);

  // Progression : la barre suit la lecture, et déplacer le curseur déplace la lecture
  v.addEventListener('timeupdate',()=>{q('#vseek').value=v.currentTime;q('#vcur').textContent=temps(v.currentTime)});
  q('#vseek').addEventListener('input',e=>{v.currentTime=+e.target.value});

  // Capture : drawImage copie l'image courante de la vidéo dans le canvas, puis on propose le téléchargement
  q('#vsnap').onclick=()=>{
    const c=q('#snap');c.width=v.videoWidth;c.height=v.videoHeight;
    c.getContext('2d').drawImage(v,0,0,c.width,c.height);c.hidden=false;
    c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='fitnfresh-capture.png';a.click();URL.revokeObjectURL(a.href)});
  };
})();
