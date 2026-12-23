/* Taalkeuze op de website: vlaggetjes bovenin. Keuze wordt onthouden; zonder keuze volgt de site de taal van de browser. */
(function(){
'use strict';
var SVG={
  nl:'<svg viewBox="0 0 9 6" aria-hidden="true"><rect width="9" height="6" fill="#21468B"/><rect width="9" height="4" fill="#fff"/><rect width="9" height="2" fill="#AE1C28"/></svg>',
  en:'<svg viewBox="0 0 60 30" aria-hidden="true"><clipPath id="vk"><path d="M30,15h30v15zv15h-30zh-30v-15zv-15h30z"/></clipPath><path d="M0,0v30h60v-30z" fill="#012169"/><path d="M0,0 60,30M60,0 0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 60,30M60,0 0,30" clip-path="url(#vk)" stroke="#C8102E" stroke-width="4"/><path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/><path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/></svg>'
};
function kies(){var m=location.search.match(/[?&]taal=(nl|en)/);if(m)return m[1];var t=null;try{t=localStorage.getItem('taal')}catch(e){}
  if(t==='nl'||t==='en')return t;return /^nl\b/i.test(navigator.language||'')?'nl':'en'}
window.WD.taal=kies();
window.WD.vlaggen=function(el,opZet){
  function teken(){el.innerHTML=['nl','en'].map(function(t){return '<button class="vlag'+(WD.taal===t?' aan':'')+'" data-taal="'+t+'" lang="'+t+'" aria-pressed="'+(WD.taal===t)+'" aria-label="'+(t==='nl'?'Nederlands':'English')+'" title="'+(t==='nl'?'Nederlands':'English')+'">'+SVG[t]+'</button>'}).join('');
    [].forEach.call(el.children,function(b){b.onclick=function(){WD.taal=b.dataset.taal;try{localStorage.setItem('taal',WD.taal)}catch(e){}teken();opZet()}})}
  teken();
};
/* Vaste teksten in de pagina: data-t (tekst), data-tp (placeholder), data-ta (aria-label) */
window.WD.vertaal=function(root){var t=WD.T[WD.taal];document.documentElement.lang=WD.taal;
  [].forEach.call((root||document).querySelectorAll('[data-t]'),function(e){if(t[e.dataset.t])e.textContent=t[e.dataset.t]});
  [].forEach.call((root||document).querySelectorAll('[data-tp]'),function(e){if(t[e.dataset.tp])e.placeholder=t[e.dataset.tp]});
  [].forEach.call((root||document).querySelectorAll('[data-ta]'),function(e){if(t[e.dataset.ta])e.setAttribute('aria-label',t[e.dataset.ta])});
};
})();
