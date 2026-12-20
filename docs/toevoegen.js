(function(){
'use strict';
var BRON='https://raw.githubusercontent.com/Craptainzoom/docu-app/main/data/data.json';
var $=function(id){return document.getElementById(id)};
var docs=[];
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function hoofd(g){return g.charAt(0).toUpperCase()+g.slice(1)}

/* Genres uit de bestaande lijst, zodat de keuzes altijd aansluiten op de filters van de site */
function vulGenres(lijst){
  var set={};lijst.forEach(function(x){var g=(x.genre||'').split('/')[0].trim().toLowerCase();if(g)set[g]=1;
    (x.labels||[]).forEach(function(l){set[String(l).toLowerCase()]=1})});
  delete set['tip van gebruiker'];
  var gs=Object.keys(set).sort(function(a,b){return a.localeCompare(b,'nl')});
  $('f-genres-lijst').innerHTML=gs.map(function(g){return '<label class="optie"><input type="checkbox" value="'+esc(g)+'"> '+esc(hoofd(g))+'</label>'}).join('');
}
function gekozen(){return [].map.call(document.querySelectorAll('#f-genres-lijst input:checked'),function(i){return i.value})}
$('f-genres-lijst').addEventListener('change',function(){var g=gekozen();
  $('f-genres-tekst').textContent=g.length?g.map(hoofd).join(', '):'Kies een of meer genres'});
document.addEventListener('click',function(e){var d=$('f-genres');if(d.open&&!d.contains(e.target))d.open=false});

function laad(){
  var c=null;try{c=JSON.parse(localStorage.getItem('docs')||'null')}catch(e){}
  if(c&&c.docs){docs=c.docs;vulGenres(docs)}
  fetch(BRON,{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(n){
    if(n&&n.docs){docs=n.docs;var g=gekozen();vulGenres(docs);
      [].forEach.call(document.querySelectorAll('#f-genres-lijst input'),function(i){i.checked=g.indexOf(i.value)>=0})}
  }).catch(function(){});
}

/* Haalt het video-ID uit alle gangbare YouTube-links */
function videoId(u){
  u=String(u||'').trim();
  var m=u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/|youtube-nocookie\.com\/embed\/)([\w-]{11})/);
  return m?m[1]:(/^[\w-]{11}$/.test(u)?u:null);
}
function fout(t){$('f-fout').textContent=t;$('f-fout').hidden=!t}

$('tip').addEventListener('submit',function(e){
  e.preventDefault();fout('');
  var naam=$('f-naam').value.trim(),titel=$('f-titel').value.trim(),link=$('f-link').value.trim(),g=gekozen(),id=videoId(link);
  if(!naam)return fout('Vul je naam in.'),$('f-naam').focus();
  if(!titel)return fout('Vul de titel van de documentaire in.'),$('f-titel').focus();
  if(!id)return fout('Dit lijkt geen YouTube-link. Plak de link van de video, bijvoorbeeld https://www.youtube.com/watch?v=…'),$('f-link').focus();
  if(!g.length)return fout('Kies minstens één genre.'),$('f-genres').open=true;
  var al=docs.filter(function(d){return d.id===id})[0];
  if(al)return fout('Deze video staat al op Watch Doc: '+al.titel+'.');
  var F=window.TIPS_FORMULIER||{};
  if(!F.actie)return fout('Het formulier is nog niet gekoppeld. Probeer het later nog eens.');
  var data=new URLSearchParams();
  data.append(F.naam,naam);data.append(F.titel,titel);data.append(F.link,'https://www.youtube.com/watch?v='+id);
  data.append(F.genres,g.map(hoofd).join(', '));
  $('f-verstuur').disabled=true;$('f-verstuur').textContent='Bezig…';
  /* Google Formulieren geeft geen CORS-antwoord: 'no-cors' verstuurt wel, maar we kunnen het antwoord niet lezen */
  fetch(F.actie,{method:'POST',mode:'no-cors',body:data}).then(function(){
    $('tip').hidden=true;$('bedankt').hidden=false;window.scrollTo(0,0);
  }).catch(function(){
    fout('Versturen lukte niet. Controleer je internetverbinding en probeer het opnieuw.');
  }).then(function(){$('f-verstuur').disabled=false;$('f-verstuur').textContent='Versturen'});
});
laad();
})();
