(function(){
'use strict';
/* Zelfde online lijst als de Android-app: groeit automatisch mee met elke push naar main */
var BRON='https://raw.githubusercontent.com/Craptainzoom/docu-app/main/data/data.json';
var LIJSTEN=[['alle','Alles'],['docu','Documentaires'],['muziek',"Muziekdocu's"],['nl','Nederlands']];
function inLijst(x){return st.lijst==='alle'||(st.lijst==='nl'?genres(x).indexOf('nederlands')>=0:x.lijst===st.lijst)}
var st={lijst:'alle',docs:[],versie:''};
var $=function(id){return document.getElementById(id)};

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
    if(!st.docs.length)$('grid').innerHTML='<p class="leeg">De lijst kon niet worden geladen. Controleer je internetverbinding en probeer het opnieuw.</p>';
  });
}
function zet(d){st.docs=d.docs;st.versie=d.versie;vulGenres();toon();
  $('voet').textContent='Lijst van '+d.versie+' · '+d.docs.length+' titels · bron: '+(d.bron||'FMT Documentaires en FMT Muziekdocs (Erwin Blom)');
  vanHash();}

/* Hoofdgenre = eerste deel van 'genre'; 'labels' geeft extra genres, bijv. 'tip van gebruiker' */
function genres(x){var g=[(x.genre||'').split('/')[0].trim().toLowerCase()];(x.labels||[]).forEach(function(l){l=String(l).trim().toLowerCase();if(l&&g.indexOf(l)<0)g.push(l)});return g.filter(Boolean)}
function vulGenres(){
  var s=$('genre'),oud=s.value,set={};
  st.docs.forEach(function(x){if(inLijst(x))genres(x).forEach(function(g){set[g]=(set[g]||0)+1})});
  var gs=Object.keys(set).sort(function(a,b){return a.localeCompare(b,'nl')});
  s.innerHTML='<option value="">Alle genres</option>'+gs.map(function(g){return '<option value="'+esc(g)+'">'+esc(g.charAt(0).toUpperCase()+g.slice(1))+' ('+set[g]+')</option>'}).join('');
  if(set[oud])s.value=oud;
}
function chips(){
  $('lijsten').innerHTML=LIJSTEN.map(function(l){return '<button class="chip'+(st.lijst===l[0]?' aan':'')+'" data-l="'+l[0]+'">'+l[1]+'</button>'}).join('');
  [].forEach.call($('lijsten').children,function(b){b.onclick=function(){st.lijst=b.dataset.l;chips();vulGenres();toon()}});
}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}

function lijst(){
  var q=norm($('q').value).trim(),g=$('genre').value,min=parseFloat($('minimdb').value)||0,so=$('sort').value;
  var r=st.docs.filter(function(x){
    if(!inLijst(x))return false;
    if(g&&genres(x).indexOf(g)<0)return false;
    if(min&&!(x.imdb>=min))return false;
    if(q&&norm([x.titel,x.onderwerp,x.genre,(x.labels||[]).join(' '),x.tip_van,x.beschrijving].join(' ')).indexOf(q)<0)return false;
    return true});
  var f={imdb:function(a,b){return (b.imdb||0)-(a.imdb||0)},nieuw:function(a,b){return (b.jaar||0)-(a.jaar||0)},
    oud:function(a,b){return (a.jaar||9999)-(b.jaar||9999)},titel:function(a,b){return a.titel.localeCompare(b.titel,'nl')},
    kort:function(a,b){return (a.duur||999)-(b.duur||999)}}[so];
  return r.sort(f);
}
function meta(x){return [x.jaar,x.imdb?'IMDb '+String(x.imdb).replace('.',','):'',x.rt?'RT '+x.rt+'%':'',x.duur?x.duur+' min':''].filter(Boolean).join(' · ')}
function thumb(id){return 'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'}
function toon(){
  var r=lijst();$('telling').textContent=r.length+' titels';
  $('grid').innerHTML=r.length?r.map(function(x){return '<a class="kaart" href="#v='+encodeURIComponent(x.id)+'" data-id="'+esc(x.id)+'"><img loading="lazy" src="'+thumb(x.id)+'" alt=""><div class="t">'+esc(x.titel)+'</div><div class="m">'+esc(meta(x))+'</div></a>'}).join('')
    :'<p class="leeg">Niets gevonden. Probeer een ander zoekwoord of genre.</p>';
}
var terugNaar=null;
function open(id){
  var x=st.docs.filter(function(d){return d.id===id})[0];if(!x)return false;
  terugNaar=document.querySelector('.kaart[data-id="'+id.replace(/"/g,'')+'"]');
  $('d-video').src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(x.id)+'?autoplay=1&playsinline=1&rel=0&modestbranding=1'+(x.playlist?'&list='+encodeURIComponent(x.playlist):'');
  $('d-titel').textContent=x.titel;$('d-meta').textContent=[meta(x),x.onderwerp].filter(Boolean).join(' · ');
  $('d-tekst').textContent=x.beschrijving||'';
  $('d-extra').textContent=[x.tip_van?'Tip van '+x.tip_van:'',x.taal?'Taal: '+x.taal:'',x.streaming?'Ook te zien via: '+x.streaming:''].filter(Boolean).join(' · ');
  $('d-yt').href='https://www.youtube.com/watch?v='+encodeURIComponent(x.id)+(x.playlist?'&list='+encodeURIComponent(x.playlist):'');
  document.title=x.titel+' · Watch Doc';
  $('detail').hidden=false;document.body.classList.add('open');$('detail').querySelector('.paneel').scrollTop=0;
  return true;
}
function dicht(){
  if($('detail').hidden)return;
  $('d-video').src='about:blank';$('detail').hidden=true;document.body.classList.remove('open');document.title='Watch Doc';
  if(terugNaar)terugNaar.focus({preventScroll:true});
}
function vanHash(){var m=location.hash.match(/^#v=([\w-]+)/);if(m&&open(m[1]))return;dicht()}
function sluit(){if(/^#v=/.test(location.hash))history.back();else dicht()}
window.addEventListener('hashchange',vanHash);
$('d-sluit').onclick=sluit;
$('detail').addEventListener('click',function(e){if(e.target===$('detail'))sluit()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('detail').hidden)sluit()});
['genre','minimdb','sort'].forEach(function(i){$(i).onchange=toon});
$('q').oninput=toon;
$('q').addEventListener('keydown',function(e){if(e.key==='Enter')$('q').blur()});
chips();laad();
})();
