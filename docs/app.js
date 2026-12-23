(function(){
'use strict';
/* Zelfde online lijst als de Android-app: groeit automatisch mee met elke push naar main */
var BRON='https://raw.githubusercontent.com/Craptainzoom/docu-app/main/data/data.json';
var st={tegel:'alle',muziek:'',docs:[],versie:'',bron:''};
var $=function(id){return document.getElementById(id)};
function t(k){return WD.T[WD.taal][k]}

function laad(){
  var c=null;
  try{c=JSON.parse(localStorage.getItem('docs')||'null')}catch(e){}
  if(c&&c.docs&&c.docs.length)zet(c);
  fetch(BRON,{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(n){
    if(n&&n.docs&&n.docs.length&&(!st.versie||n.versie>=st.versie)){
      try{localStorage.setItem('docs',JSON.stringify(n))}catch(e){}
      zet(n);
    }
  }).catch(function(){
    if(!st.docs.length)$('grid').innerHTML='<p class="leeg">'+esc(t('nietGeladen'))+'</p>';
  });
}
function zet(d){st.docs=d.docs;st.versie=d.versie;st.bron=d.bron;alles();vanHash()}
/* Alles opnieuw tekenen, bijvoorbeeld na een andere taal */
function alles(){
  WD.vertaal();tegels();vulGenres();toon();
  if(st.versie)$('voet').textContent=t('lijstVan')+st.versie+' · '+st.docs.length+' '+t('titels')+' · '+t('bron')+(st.bron||'FMT Documentaires en FMT Muziekdocs (Erwin Blom)');
  if(!$('detail').hidden&&st.open)open(st.open);
}

function telling(k,m){var n=0;st.docs.forEach(function(x){if(WD.past(x,k,m))n++});return n}
function tegel(k,naam,aan,n,soort){return '<button class="tegel t-'+k+(aan?' aan':'')+'" data-'+soort+'="'+k+'" aria-pressed="'+aan+'"><span>'+esc(naam)+'</span><small>'+n+'</small></button>'}
function tegels(){
  var taal=WD.taal;
  $('tegels').innerHTML=tegel('alle',t('alles'),st.tegel==='alle',st.docs.length,'k')
    +WD.ONDERWERPEN.concat(WD.EXTRA).map(function(o){return tegel(o[0],WD.label(WD.ONDERWERPEN.concat(WD.EXTRA),o[0],taal),st.tegel===o[0],telling(o[0]),'k')}).join('');
  [].forEach.call($('tegels').children,function(b){b.onclick=function(){
    st.tegel=st.tegel===b.dataset.k&&b.dataset.k!=='alle'?'alle':b.dataset.k;st.muziek='';tegels();vulGenres();toon()}});
  var m=$('muziektegels');m.hidden=st.tegel!=='muziek';
  if(!m.hidden){
    m.innerHTML=tegel('',t('alleMuziek'),!st.muziek,telling('muziek'),'m')
      +WD.MUZIEKGENRES.map(function(g){return tegel(g[0],WD.label(WD.MUZIEKGENRES,g[0],taal),st.muziek===g[0],telling('muziek',g[0]),'m')}).join('');
    [].forEach.call(m.children,function(b){b.onclick=function(){st.muziek=b.dataset.m;tegels();vulGenres();toon()}});
  }
}
function inTegel(x){return WD.past(x,st.tegel,st.muziek)}
function vulGenres(){
  var s=$('genre'),oud=s.value,set={};
  st.docs.forEach(function(x){if(inTegel(x))WD.genres(x).forEach(function(g){set[g]=(set[g]||0)+1})});
  var gs=Object.keys(set).sort(function(a,b){return WD.genreNaam(a,WD.taal).localeCompare(WD.genreNaam(b,WD.taal),WD.taal)});
  s.innerHTML='<option value="">'+esc(t('alleGenres'))+'</option>'+gs.map(function(g){return '<option value="'+esc(g)+'">'+esc(WD.genreNaam(g,WD.taal))+' ('+set[g]+')</option>'}).join('');
  if(set[oud])s.value=oud;
}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}

function lijst(){
  var q=norm($('q').value).trim(),g=$('genre').value,min=parseFloat($('minimdb').value)||0,so=$('sort').value;
  var r=st.docs.filter(function(x){
    if(!inTegel(x))return false;
    if(g&&WD.genres(x).indexOf(g)<0)return false;
    if(min&&!(x.imdb>=min))return false;
    if(q&&norm([x.titel,x.onderwerp,x.onderwerp_en,x.genre,(x.labels||[]).join(' '),x.tip_van,x.kort,x.kort_en,x.beschrijving,x.beschrijving_en].join(' ')).indexOf(q)<0)return false;
    return true});
  var f={imdb:function(a,b){return (b.imdb||0)-(a.imdb||0)},nieuw:function(a,b){return (b.jaar||0)-(a.jaar||0)},
    oud:function(a,b){return (a.jaar||9999)-(b.jaar||9999)},titel:function(a,b){return a.titel.localeCompare(b.titel,WD.taal)},
    kort:function(a,b){return (a.duur||999)-(b.duur||999)}}[so];
  return r.sort(f);
}
function meta(x){return [x.jaar,x.imdb?'IMDb '+(WD.taal==='nl'?String(x.imdb).replace('.',','):x.imdb):'',x.rt?'RT '+x.rt+'%':'',x.duur?x.duur+' min':''].filter(Boolean).join(' · ')}
function thumb(id){return 'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'}
function toon(){
  var r=lijst();$('telling').textContent=r.length+' '+t('titels');
  $('grid').innerHTML=r.length?r.map(function(x){return '<a class="kaart" href="#v='+encodeURIComponent(x.id)+'" data-id="'+esc(x.id)+'"><img loading="lazy" src="'+thumb(x.id)+'" alt=""><div class="t">'+esc(x.titel)+'</div><div class="m">'+esc(meta(x))+'</div><p class="k">'+esc(WD.kort(x,WD.taal))+'</p></a>'}).join('')
    :'<p class="leeg">'+esc(t('niets'))+'</p>';
}
var terugNaar=null;
function open(id){
  var x=st.docs.filter(function(d){return d.id===id})[0];if(!x)return false;st.open=id;
  terugNaar=document.querySelector('.kaart[data-id="'+id.replace(/"/g,'')+'"]');
  var src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(x.id)+'?autoplay=1&playsinline=1&rel=0&modestbranding=1&hl='+WD.taal+(x.playlist?'&list='+encodeURIComponent(x.playlist):'');
  if($('detail').hidden||$('d-video').src.indexOf(encodeURIComponent(x.id))<0)$('d-video').src=src;
  $('d-titel').textContent=x.titel;$('d-meta').textContent=[meta(x),WD.veld(x,'onderwerp',WD.taal)].filter(Boolean).join(' · ');
  $('d-tekst').textContent=WD.veld(x,'beschrijving',WD.taal);
  $('d-extra').textContent=[x.tip_van?t('tipVan')+x.tip_van:'',x.taal?t('taal')+WD.veld(x,'taal',WD.taal):'',WD.streaming(x,WD.taal)?t('ookVia')+WD.streaming(x,WD.taal):''].filter(Boolean).join(' · ');
  $('d-yt').href='https://www.youtube.com/watch?v='+encodeURIComponent(x.id)+(x.playlist?'&list='+encodeURIComponent(x.playlist):'');
  document.title=x.titel+' · Watch Doc';
  $('detail').hidden=false;document.body.classList.add('open');
  return true;
}
function dicht(){
  if($('detail').hidden)return;st.open=null;
  $('d-video').src='about:blank';$('detail').hidden=true;document.body.classList.remove('open');document.title='Watch Doc';
  if(terugNaar)terugNaar.focus({preventScroll:true});
}
function vanHash(){var m=location.hash.match(/^#v=([\w-]+)/);if(m&&open(m[1])){$('detail').querySelector('.paneel').scrollTop=0;return}dicht()}
function sluit(){if(/^#v=/.test(location.hash))history.back();else dicht()}
window.addEventListener('hashchange',vanHash);
$('d-sluit').onclick=sluit;
$('detail').addEventListener('click',function(e){if(e.target===$('detail'))sluit()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('detail').hidden)sluit()});
['genre','minimdb','sort'].forEach(function(i){$(i).onchange=toon});
$('q').oninput=toon;
$('q').addEventListener('keydown',function(e){if(e.key==='Enter')$('q').blur()});
WD.vlaggen($('vlaggen'),alles);
WD.vertaal();laad();
})();
