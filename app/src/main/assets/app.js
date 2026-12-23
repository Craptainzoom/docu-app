(function(){
'use strict';
var BRON='https://raw.githubusercontent.com/Craptainzoom/docu-app/main/data/data.json';
var st={tegel:'alle',muziek:'',docs:[],versie:''};
/* Taal volgt de taalinstelling van Android: Nederlands als het systeem op Nederlands staat, anders Engels */
var sys=(window.Android&&Android.language)?Android.language():(navigator.language||'');
WD.taal=/^nl/i.test(sys)?'nl':'en';
function t(k){return WD.T[WD.taal][k]}
function inLijst(x){return WD.past(x,st.tegel,st.muziek)}
var genres=WD.genres;
var $=function(id){return document.getElementById(id)};

function laad(){
  var d=window.DOCS_INGEBOUWD;
  try{var c=JSON.parse(localStorage.getItem('docs')||'null'); if(c&&c.docs&&c.versie>=d.versie) d=c;}catch(e){}
  zet(d);
  try{
    fetch(BRON,{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(n){
      if(n&&n.docs&&n.docs.length&&n.versie>st.versie){
        try{localStorage.setItem('docs',JSON.stringify(n))}catch(e){}
        zet(n);
      }
    }).catch(function(){});
  }catch(e){}
}
function zet(d){st.docs=d.docs;st.versie=d.versie;tegels();vulGenres();toon();
  var v=(window.Android&&Android.version)?Android.version():'';
  $('voet').textContent=t('lijstVan')+d.versie+' · '+d.docs.length+' '+t('titels')+' · '+t('bron')+(d.bron||'FMT Documentaires en FMT Muziekdocs (Erwin Blom)')+(v?' · '+t('app')+v:'');}
function vertaal(){var T=WD.T[WD.taal];document.documentElement.lang=WD.taal;
  [].forEach.call(document.querySelectorAll('[data-t]'),function(e){e.textContent=T[e.dataset.t]});
  [].forEach.call(document.querySelectorAll('[data-tp]'),function(e){e.placeholder=T[e.dataset.tp]});
  if(WD.taal==='en')$('toevoegen').href+='?taal=en';}
function telling(k,m){var n=0;st.docs.forEach(function(x){if(WD.past(x,k,m))n++});return n}
function tegel(k,naam,aan,n,soort){return '<button class="nav tegel t-'+(k||'alle')+(aan?' aan':'')+'" data-'+soort+'="'+k+'"><span>'+esc(naam)+'</span><small>'+n+'</small></button>'}
function tegels(){
  var alle=WD.ONDERWERPEN.concat(WD.EXTRA);
  $('tegels').innerHTML=tegel('alle',t('alles'),st.tegel==='alle',st.docs.length,'k')
    +alle.map(function(o){return tegel(o[0],WD.label(alle,o[0],WD.taal),st.tegel===o[0],telling(o[0]),'k')}).join('');
  [].forEach.call($('tegels').children,function(b){b.onclick=function(){var k=b.dataset.k;
    st.tegel=st.tegel===k&&k!=='alle'?'alle':k;st.muziek='';tegels();vulGenres();toon();
    var f=$('tegels').querySelector('[data-k="'+k+'"]');if(f)f.focus()}});
  var m=$('muziektegels');m.hidden=st.tegel!=='muziek';
  if(!m.hidden){
    m.innerHTML=tegel('',t('alleMuziek'),!st.muziek,telling('muziek'),'m')
      +WD.MUZIEKGENRES.map(function(g){return tegel(g[0],WD.label(WD.MUZIEKGENRES,g[0],WD.taal),st.muziek===g[0],telling('muziek',g[0]),'m')}).join('');
    [].forEach.call(m.children,function(b){b.onclick=function(){var k=b.dataset.m;st.muziek=k;tegels();vulGenres();toon();
      var f=m.querySelector('[data-m="'+k+'"]');if(f)f.focus()}});
  }
}

/* Hoofdgenre = eerste deel van 'genre'; 'labels' geeft extra genres, bijv. 'tip van gebruiker' */
function vulGenres(){
  var s=$('genre'),oud=s.value,set={};
  st.docs.forEach(function(x){if(inLijst(x))genres(x).forEach(function(g){set[g]=1})});
  var gs=Object.keys(set).sort(function(a,b){return WD.genreNaam(a,WD.taal).localeCompare(WD.genreNaam(b,WD.taal))});
  s.innerHTML='<option value="">'+esc(t('alleGenres'))+'</option>'+gs.map(function(g){return '<option value="'+esc(g)+'">'+esc(WD.genreNaam(g,WD.taal))+'</option>'}).join('');
  if(set[oud])s.value=oud;
}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}

function lijst(){
  var q=norm($('q').value).trim(),g=$('genre').value,min=parseFloat($('minimdb').value)||0,so=$('sort').value;
  var r=st.docs.filter(function(x){
    if(!inLijst(x))return false;
    if(g&&genres(x).indexOf(g)<0)return false;
    if(min&&!(x.imdb>=min))return false;
    if(q&&norm([x.titel,x.onderwerp,x.onderwerp_en,x.genre,(x.labels||[]).join(' '),x.tip_van,x.kort,x.kort_en,x.beschrijving,x.beschrijving_en].join(' ')).indexOf(q)<0)return false;
    return true});
  var f={imdb:function(a,b){return (b.imdb||0)-(a.imdb||0)},nieuw:function(a,b){return (b.jaar||0)-(a.jaar||0)},
    oud:function(a,b){return (a.jaar||9999)-(b.jaar||9999)},titel:function(a,b){return a.titel.localeCompare(b.titel)},
    kort:function(a,b){return (a.duur||999)-(b.duur||999)}}[so];
  return r.sort(f);
}
function meta(x){return [x.jaar,x.imdb?'IMDb '+(WD.taal==='nl'?String(x.imdb).replace('.',','):x.imdb):'',x.rt?'RT '+x.rt+'%':'',x.duur?x.duur+' min':''].filter(Boolean).join(' · ')}
function thumb(id){return 'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'}
function toon(){
  var r=lijst();$('telling').textContent=r.length+' '+t('titels');
  $('grid').innerHTML=r.length?r.map(function(x){return '<div class="kaart" tabindex="0" data-id="'+x.id+'"><img loading="lazy" src="'+thumb(x.id)+'" alt=""><div class="t">'+esc(x.titel)+'</div><div class="m">'+esc(meta(x))+'</div><p class="k">'+esc(WD.kort(x,WD.taal))+'</p></div>'}).join('')
    :'<p class="leeg">'+esc(t('niets'))+'</p>';
  [].forEach.call($('grid').children,function(k){k.onclick=function(){open(k.dataset.id,k)}});
}
var terugNaar=null;
function open(id,van){
  var x=st.docs.filter(function(d){return d.id===id})[0];if(!x)return;terugNaar=van;
  $('d-img').src=thumb(x.id);$('d-titel').textContent=x.titel;$('d-meta').textContent=[meta(x),WD.veld(x,'onderwerp',WD.taal)].filter(Boolean).join(' · ');
  $('d-tekst').textContent=WD.veld(x,'beschrijving',WD.taal);
  $('d-extra').textContent=[x.tip_van?t('tipVan')+x.tip_van:'',x.taal?t('taal')+WD.veld(x,'taal',WD.taal):'',WD.streaming(x,WD.taal)?t('ookVia')+WD.streaming(x,WD.taal):''].filter(Boolean).join(' · ');
  $('d-play').onclick=function(){speel(x.id,x.playlist)};
  $('detail').hidden=false;$('d-play').focus();
}
function sluit(){$('detail').hidden=true;if(terugNaar)terugNaar.focus()}
function speel(id,lijst){if(lijst&&window.Android&&Android.playList)Android.playList(id,lijst);else if(window.Android&&Android.play)Android.play(id);else location.href='https://www.youtube.com/watch?v='+id+(lijst?'&list='+encodeURIComponent(lijst):'')}
window.handleBack=function(){if(!$('detail').hidden){sluit();return true}
  if(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('main')){$('q').focus();window.scrollTo(0,0);return true}
  return false};
$('d-sluit').onclick=sluit;
['genre','minimdb','sort'].forEach(function(i){$(i).onchange=toon});
$('q').oninput=toon;

/* Bediening met de afstandsbediening: pijltjes kiezen het dichtstbijzijnde element in die richting */
function zichtbaar(){var root=$('detail').hidden?document:$('detail');
  return [].filter.call(root.querySelectorAll('.nav,.kaart'),function(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0})}
function stap(dir){
  var a=document.activeElement,els=zichtbaar();
  if(!a||els.indexOf(a)<0){if(els[0])els[0].focus();return true}
  var ra=a.getBoundingClientRect(),cx=ra.left+ra.width/2,cy=ra.top+ra.height/2,best=null,bs=1e9;
  els.forEach(function(e){if(e===a)return;var r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,dx=x-cx,dy=y-cy,hoofd,zij;
    if(dir==='ArrowRight'){if(dx<=5)return;hoofd=dx;zij=Math.abs(dy)}
    else if(dir==='ArrowLeft'){if(dx>=-5)return;hoofd=-dx;zij=Math.abs(dy)}
    else if(dir==='ArrowDown'){if(dy<=5)return;hoofd=dy;zij=Math.abs(dx)}
    else{if(dy>=-5)return;hoofd=-dy;zij=Math.abs(dx)}
    var s=hoofd+zij*3;if(s<bs){bs=s;best=e}});
  if(best){best.focus();best.scrollIntoView({block:'nearest',behavior:'smooth'});if(best.closest('header'))window.scrollTo(0,0)}
  return true;
}
document.addEventListener('keydown',function(e){
  var a=document.activeElement,k=e.key;
  if(k.indexOf('Arrow')===0){
    if(a&&a.tagName==='SELECT'&&(k==='ArrowUp'||k==='ArrowDown')&&a.dataset.open)return;
    if(a&&a.tagName==='INPUT'&&(k==='ArrowLeft'||k==='ArrowRight'))return;
    e.preventDefault();stap(k);
  } else if(k==='Enter'&&a&&a.classList.contains('kaart')){e.preventDefault();a.click()}
});
vertaal();laad();
setTimeout(function(){var k=document.querySelector('.kaart');(k||$('q')).focus()},50);
})();
