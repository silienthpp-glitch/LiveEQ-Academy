'use strict';
/* LiveEQ Academy – Design-Auswahl. Wird ohne defer im <head> geladen, damit beim Seitenaufbau nichts flackert. */
(function(){
  const KEY='liveeq-theme-v1';
  const THEMES=[
    {id:'studio',label:'Modern',hint:'Klar und aufgeräumt'},
    {id:'hardware',label:'Pult',hint:'Hardware-Look mit Fadern und LEDs'},
    {id:'tablet',label:'Tablet',hint:'Große Touch-Flächen wie eine iPad-App'}
  ];
  const ids=THEMES.map(t=>t.id);
  let current='studio';
  try{const saved=localStorage.getItem(KEY);if(ids.includes(saved))current=saved;}catch(e){}
  document.documentElement.dataset.theme=current;
  window.LiveEQTheme={
    themes:THEMES,
    get(){return document.documentElement.dataset.theme;},
    set(id){
      if(!ids.includes(id))return;
      document.documentElement.dataset.theme=id;
      try{localStorage.setItem(KEY,id);}catch(e){}
      document.dispatchEvent(new CustomEvent('liveeq-theme',{detail:id}));
    }
  };
})();
