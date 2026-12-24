/* Gedeeld door de website (docs/) en de Android-app (tools/bouw_data.py kopieert dit bestand naar app/src/main/assets/).
   Bevat de onderwerpen (tegels), de muziekgenres en alle teksten in het Nederlands en Engels. */
(function(){
'use strict';
var ONDERWERPEN=[
  ['maatschappij','Maatschappij','Society'],
  ['geschiedenis','Geschiedenis & oorlog','History & war'],
  ['politiek','Politiek & economie','Politics & economy'],
  ['natuur','Natuur & milieu','Nature & environment'],
  ['wetenschap','Wetenschap & technologie','Science & technology'],
  ['sport','Sport & avontuur','Sports & adventure'],
  ['kunst','Kunst & cultuur','Art & culture'],
  ['truecrime','True crime & recht','True crime & justice'],
  ['mensen','Mensen & portretten','People & portraits'],
  ['muziek','Muziek','Music']
];
/* Extra tegels naast de onderwerpen */
var EXTRA=[['nl','Nederlands','Dutch'],['tip','Tip van gebruiker','User tips']];
var MUZIEKGENRES=[
  ['rock','Rock','Rock'],
  ['punk','Punk & new wave','Punk & new wave'],
  ['pop','Pop','Pop'],
  ['soul','Soul, funk & gospel','Soul, funk & gospel'],
  ['hiphop','Hiphop','Hip-hop'],
  ['jazz','Jazz & blues','Jazz & blues'],
  ['folk','Folk & country','Folk & country'],
  ['metal','Metal & hardcore','Metal & hardcore'],
  ['dance','Elektronisch & dance','Electronic & dance'],
  ['wereld','Wereld, klassiek & film','World, classical & film']
];
/* Genre-namen in de dropdown die in het Engels anders zijn */
var GENRE_EN={'maatschappij':'Society','geschiedenis':'History','politiek':'Politics','natuur':'Nature','wetenschap':'Science',
  'sport':'Sports','kunst':'Art','true crime':'True crime','biografie':'Biography','economie':'Economy','oorlog':'War',
  'filmgeschiedenis':'Film history','experimenteel':'Experimental','cultuur':'Culture','technologie':'Technology','familie':'Family',
  'media':'Media','eten':'Food','religie':'Religion','mode':'Fashion','muziek':'Music','pseudowetenschap':'Pseudoscience',
  'film':'Film','humor':'Comedy','reizen':'Travel','ruimtevaart':'Space','gezondheid':'Health','nederlands':'Dutch',
  'tip van gebruiker':'User tip','elektronische muziek':'Electronic music','cubaanse muziek':'Cuban music','filmmuziek':'Film music',
  'wereldmuziek':'World music','klassiek':'Classical','volksmuziek (turkije)':'Folk music (Turkey)','new orleans-muziek':'New Orleans music',
  'documentaire':'Documentary','dans':'Dance','alternatieve rock':'Alternative rock'};

var T={
  nl:{zoek:'Zoek titel, artiest of onderwerp',toevoegen:'Toevoegen',over:'Over deze site',overKort:'Over',overRest:' deze site',terug:'Terug',alles:'Alles',alleMuziek:'Alle muziek',
    alleGenres:'Alle genres',alleScores:'Alle IMDb-scores',sortImdb:'Beste IMDb eerst',sortNieuw:'Nieuwste eerst',sortOud:'Oudste eerst',
    sortTitel:'Titel A-Z',sortKort:'Kortste eerst',titels:'titels',laden:'De lijst wordt geladen…',
    nietGeladen:'De lijst kon niet worden geladen. Controleer je internetverbinding en probeer het opnieuw.',
    niets:'Niets gevonden. Probeer een ander zoekwoord, onderwerp of genre.',tipVan:'Tip van ',taal:'Taal: ',ookVia:'Ook te zien via: ',
    nietSpelen:'Speelt hij niet? Open op YouTube',upload:'Dit is een upload op YouTube. Die kan zonder waarschuwing verdwijnen.',
    afspelen:'▶ Afspelen',sluiten:'Sluiten',lijstVan:'Lijst van ',bron:'bron: ',app:'app ',onderwerpen:'Onderwerpen',muziekgenres:'Muziekgenres',
    taalKnop:'English',taalLabel:'Switch to English',
    fIntro:'Heb jij een gouden docu tip en staat de docu op YouTube? Vul dan het formulier in om deze toe te voegen.',fNaam:'Jouw naam',
    fTitel:'Titel documentaire',fLink:'YouTube-link',fGenre:'Genre',fMeer:'(meerdere mogelijk)',fKies:'Kies een of meer genres',fVerstuur:'Versturen',
    fBezig:'Bezig…',fBedankt:'Bedankt voor je tip!',fUitleg:'We kijken of de video de juiste en volledige docu is. Daarna verschijnt hij op Watch Doc met het label Tip van gebruiker.',
    fNog:'Nog een tip',fNaarLijst:'Naar de lijst',eNaam:'Vul je naam in.',eTitel:'Vul de titel van de documentaire in.',
    eLink:'Dit lijkt geen YouTube-link. Plak de link van de video, bijvoorbeeld https://www.youtube.com/watch?v=…',eGenre:'Kies minstens één genre.',
    eAl:'Deze video staat al op Watch Doc: ',eNiet:'Het formulier is nog niet gekoppeld. Probeer het later nog eens.',
    eMislukt:'Versturen lukte niet. Controleer je internetverbinding en probeer het opnieuw.'},
  en:{zoek:'Search title, artist or subject',toevoegen:'Suggest',over:'About this site',overKort:'About',overRest:' this site',terug:'Back',alles:'All',alleMuziek:'All music',
    alleGenres:'All genres',alleScores:'All IMDb scores',sortImdb:'Best IMDb first',sortNieuw:'Newest first',sortOud:'Oldest first',
    sortTitel:'Title A-Z',sortKort:'Shortest first',titels:'titles',laden:'Loading the list…',
    nietGeladen:'The list could not be loaded. Check your internet connection and try again.',
    niets:'Nothing found. Try another search term, subject or genre.',tipVan:'Suggested by ',taal:'Language: ',ookVia:'Also available on: ',
    nietSpelen:'Not playing? Open on YouTube',upload:'This is a YouTube upload. It may disappear without warning.',
    afspelen:'▶ Play',sluiten:'Close',lijstVan:'List of ',bron:'source: ',app:'app ',onderwerpen:'Subjects',muziekgenres:'Music genres',
    taalKnop:'Nederlands',taalLabel:'Schakel naar Nederlands',
    fIntro:'Know a great documentary that is on YouTube? Fill in the form to suggest it.',fNaam:'Your name',
    fTitel:'Documentary title',fLink:'YouTube link',fGenre:'Genre',fMeer:'(choose one or more)',fKies:'Choose one or more genres',fVerstuur:'Send',
    fBezig:'Sending…',fBedankt:'Thanks for your tip!',fUitleg:'We check whether the video is the right and complete documentary. Then it appears on Watch Doc with the label User tip.',
    fNog:'Another tip',fNaarLijst:'Back to the list',eNaam:'Please enter your name.',eTitel:'Please enter the title of the documentary.',
    eLink:'This does not look like a YouTube link. Paste the link of the video, for example https://www.youtube.com/watch?v=…',eGenre:'Choose at least one genre.',
    eAl:'This video is already on Watch Doc: ',eNiet:'The form is not connected yet. Please try again later.',
    eMislukt:'Sending failed. Check your internet connection and try again.'}
};

function genres(x){var g=[(x.genre||'').split('/')[0].trim().toLowerCase()];
  (x.labels||[]).forEach(function(l){l=String(l).trim().toLowerCase();if(l&&g.indexOf(l)<0)g.push(l)});return g.filter(Boolean)}
/* Past titel x bij tegel t ('alle', een onderwerp, 'nl' of 'tip') en muziekgenre m? */
function past(x,t,m){
  if(t==='nl'&&genres(x).indexOf('nederlands')<0)return false;
  if(t==='tip'&&genres(x).indexOf('tip van gebruiker')<0)return false;
  if(t&&t!=='alle'&&t!=='nl'&&t!=='tip'&&(x.onderwerpen||[]).indexOf(t)<0)return false;
  if(t==='muziek'&&m&&x.muziekgenre!==m)return false;
  return true;
}
function label(lijst,k,taal){for(var i=0;i<lijst.length;i++)if(lijst[i][0]===k)return lijst[i][taal==='en'?2:1];return k}
function genreNaam(g,taal){var n=taal==='en'&&GENRE_EN[g]?GENRE_EN[g]:g;return n.charAt(0).toUpperCase()+n.slice(1)}
/* Tekstvelden: Engels als dat er is, anders Nederlands */
function veld(x,v,taal){return (taal==='en'&&x[v+'_en'])||x[v]||''}
/* Korte tekst voor het overzicht: 'kort', of de eerste twee zinnen van de beschrijving */
function kort(x,taal){var k=veld(x,'kort',taal);if(k)return k;
  var b=veld(x,'beschrijving',taal),z=b.match(/[^.!?]+[.!?]+(\s|$)/g);return z?z.slice(0,2).join('').trim():b}

/* Streaminginfo: 'niet beschikbaar' weglaten, in het Engels de vaste woorden vertalen */
function streaming(x,taal){var s=x.streaming||'';if(/niet beschikbaar/i.test(s))return '';
  if(taal==='en')s=s.replace(/Alleen huur\/koop/g,'Rent/buy only').replace(/huur\/koop/g,'rent/buy').replace(/gratis met reclame/g,'free with ads').replace(/ en /g,' and ');
  return s}
window.WD={streaming:streaming,ONDERWERPEN:ONDERWERPEN,EXTRA:EXTRA,MUZIEKGENRES:MUZIEKGENRES,T:T,genres:genres,past:past,label:label,
  genreNaam:genreNaam,veld:veld,kort:kort};
})();
