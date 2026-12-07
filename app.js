/* ACCESS PULSE - browser-only frontend.
   Optional cloud reporting/authentication is documented in backend/README.md. */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const KEYS = {reports:"ap_reports_v1",prefs:"ap_preferences_v1",venue:"ap_venue_v1"};
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key)) ?? fallback}catch{return fallback}}
function write(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
function toast(message){const t=$("#toast");t.textContent=message;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}

/* Navigation */
function openPage(id){$$(".page").forEach(p=>p.classList.toggle("active",p.id===id));$$(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===id));$("#sidebar").classList.remove("open");if(id==="discover"&&map)setTimeout(()=>map.invalidateSize(),120);window.scrollTo({top:0,behavior:document.documentElement.classList.contains("reduce-motion")?"auto":"smooth"})}
$$(".nav-link").forEach(b=>b.addEventListener("click",()=>openPage(b.dataset.page)));
$$("[data-open]").forEach(b=>b.addEventListener("click",()=>openPage(b.dataset.open)));
$("#menuButton").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));

/* Translation for key navigation and dashboard content */
const translations={
en:{overview:"Overview",discover:"Discover places",assistant:"Voice assistant",report:"Report a barrier",profile:"My accessibility",business:"Venue checklist",heroTitle:"A more accessible world starts with better information.",heroText:"Discover places, identify access barriers and personalise your experience.",exploreNow:"Explore places"},
hi:{overview:"अवलोकन",discover:"स्थान खोजें",assistant:"वॉइस सहायक",report:"बाधा की रिपोर्ट",profile:"मेरी सुलभता",business:"स्थान चेकलिस्ट",heroTitle:"बेहतर जानकारी से अधिक सुलभ दुनिया शुरू होती है।",heroText:"स्थान खोजें, बाधाओं की पहचान करें और अपना अनुभव अनुकूलित करें।",exploreNow:"स्थान खोजें"},
pa:{overview:"ਸੰਖੇਪ ਜਾਣਕਾਰੀ",discover:"ਥਾਵਾਂ ਲੱਭੋ",assistant:"ਆਵਾਜ਼ ਸਹਾਇਕ",report:"ਰੁਕਾਵਟ ਦੀ ਰਿਪੋਰਟ",profile:"ਮੇਰੀ ਪਹੁੰਚਯੋਗਤਾ",business:"ਸਥਾਨ ਜਾਂਚ-ਸੂਚੀ",heroTitle:"ਵਧੇਰੇ ਪਹੁੰਚਯੋਗ ਦੁਨੀਆ ਦੀ ਸ਼ੁਰੂਆਤ ਬਿਹਤਰ ਜਾਣਕਾਰੀ ਨਾਲ ਹੁੰਦੀ ਹੈ।",heroText:"ਥਾਵਾਂ ਲੱਭੋ, ਰੁਕਾਵਟਾਂ ਦੀ ਪਛਾਣ ਕਰੋ ਅਤੇ ਆਪਣਾ ਅਨੁਭਵ ਬਦਲੋ।",exploreNow:"ਥਾਵਾਂ ਲੱਭੋ"},
bn:{overview:"সংক্ষিপ্ত বিবরণ",discover:"স্থান খুঁজুন",assistant:"ভয়েস সহায়ক",report:"বাধা জানান",profile:"আমার অ্যাক্সেস",business:"স্থান চেকলিস্ট",heroTitle:"আরও সহজলভ্য পৃথিবী শুরু হয় আরও ভালো তথ্য দিয়ে।",heroText:"স্থান খুঁজুন, বাধা চিহ্নিত করুন এবং অভিজ্ঞতা নিজের মতো করুন।",exploreNow:"স্থান খুঁজুন"},
ta:{overview:"கண்ணோட்டம்",discover:"இடங்களைக் கண்டறி",assistant:"குரல் உதவியாளர்",report:"தடையைப் புகாரளி",profile:"எனது அணுகல்தன்மை",business:"இடச் சரிபார்ப்பு",heroTitle:"மேலும் அணுகக்கூடிய உலகம் சிறந்த தகவலுடன் தொடங்குகிறது.",heroText:"இடங்களைக் கண்டறிந்து தடைகளைப் பதிவு செய்து அனுபவத்தை மாற்றுங்கள்.",exploreNow:"இடங்களைக் கண்டறி"},
te:{overview:"అవలోకనం",discover:"ప్రదేశాలను కనుగొనండి",assistant:"వాయిస్ సహాయకుడు",report:"అడ్డంకిని నివేదించండి",profile:"నా యాక్సెసిబిలిటీ",business:"ప్రదేశం చెక్‌లిస్ట్",heroTitle:"మరింత అందుబాటులో ఉండే ప్రపంచం మెరుగైన సమాచారంతో ప్రారంభమవుతుంది.",heroText:"ప్రదేశాలను కనుగొనండి, అడ్డంకులను గుర్తించండి, మీ అనుభవాన్ని మార్చుకోండి.",exploreNow:"ప్రదేశాలను చూడండి"},
es:{overview:"Resumen",discover:"Descubrir lugares",assistant:"Asistente de voz",report:"Informar de una barrera",profile:"Mi accesibilidad",business:"Lista del establecimiento",heroTitle:"Un mundo más accesible comienza con mejor información.",heroText:"Descubre lugares, identifica barreras y personaliza tu experiencia.",exploreNow:"Explorar lugares"},
fr:{overview:"Aperçu",discover:"Découvrir des lieux",assistant:"Assistant vocal",report:"Signaler un obstacle",profile:"Mon accessibilité",business:"Liste du lieu",heroTitle:"Un monde plus accessible commence par de meilleures informations.",heroText:"Découvrez des lieux, signalez les obstacles et personnalisez votre expérience.",exploreNow:"Explorer les lieux"},
de:{overview:"Übersicht",discover:"Orte entdecken",assistant:"Sprachassistent",report:"Barriere melden",profile:"Meine Barrierefreiheit",business:"Checkliste für Orte",heroTitle:"Eine barrierefreiere Welt beginnt mit besseren Informationen.",heroText:"Orte entdecken, Barrieren erkennen und die Nutzung anpassen.",exploreNow:"Orte entdecken"},
ar:{overview:"نظرة عامة",discover:"اكتشاف الأماكن",assistant:"المساعد الصوتي",report:"الإبلاغ عن عائق",profile:"إمكانية الوصول",business:"قائمة فحص المكان",heroTitle:"عالم أكثر سهولة يبدأ بمعلومات أفضل.",heroText:"اكتشف الأماكن وحدد العوائق وخصص تجربتك.",exploreNow:"استكشف الأماكن"}
};
const speechLocales={en:"en-US",hi:"hi-IN",pa:"pa-IN",bn:"bn-IN",ta:"ta-IN",te:"te-IN",es:"es-ES",fr:"fr-FR",de:"de-DE",ar:"ar-SA"};
let language="en";
$("#language").addEventListener("change",e=>{language=e.target.value;const t=translations[language];$$("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(t[key])el.textContent=t[key]});document.documentElement.lang=language;document.documentElement.dir=language==="ar"?"rtl":"ltr";if(recognition)recognition.lang=speechLocales[language];});

/* Map and OpenStreetMap queries */
let map=null,markerLayer=null,userMarker=null,currentCenter=null,activeFilter="all",lastPlaces=[];
if(window.L){map=L.map("map").setView([28.6139,77.2090],12);L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap contributors"}).addTo(map);markerLayer=L.layerGroup().addTo(map)}else{$("#mapStatus").textContent="Map library did not load. Check your internet connection."}
$("#locateButton").addEventListener("click",()=>{if(!navigator.geolocation){toast("Location is not supported by this browser.");return}$("#mapStatus").textContent="Requesting location permission...";navigator.geolocation.getCurrentPosition(async pos=>{const lat=pos.coords.latitude,lon=pos.coords.longitude;currentCenter=[lat,lon];map.setView(currentCenter,14);if(userMarker)map.removeLayer(userMarker);userMarker=L.marker(currentCenter).addTo(map).bindPopup("Your selected location");await searchNearby(lat,lon)},()=>{$("#mapStatus").textContent="Could not access location. Search for a city or area instead.";toast("Location permission was not available.")},{enableHighAccuracy:true,timeout:12000,maximumAge:60000})});
async function geocode(){const q=$("#placeSearch").value.trim();if(!q){toast("Enter a city, area or landmark.");return}$("#mapStatus").textContent="Finding location...";try{const response=await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&q="+encodeURIComponent(q));if(!response.ok)throw Error();const data=await response.json();if(!data.length)throw Error();const lat=+data[0].lat,lon=+data[0].lon;currentCenter=[lat,lon];map.setView(currentCenter,14);await searchNearby(lat,lon)}catch{$("#mapStatus").textContent="Location not found or search service unavailable. Try a different search."}}
$("#searchButton").addEventListener("click",geocode);$("#placeSearch").addEventListener("keydown",e=>{if(e.key==="Enter")geocode()});
function makeQuery(lat,lon){let clauses=[];const around=`(around:4500,${lat},${lon})`;if(activeFilter==="health")clauses=[`node["amenity"~"hospital|clinic|doctors"]${around};`,`way["amenity"~"hospital|clinic"]${around};`];else if(activeFilter==="toilet")clauses=[`node["amenity"="toilets"]${around};`,`node["toilets:wheelchair"~"yes|designated"]${around};`];else if(activeFilter==="transport")clauses=[`node["public_transport"]${around};`,`node["railway"="station"]${around};`,`node["highway"="bus_stop"]${around};`];else if(activeFilter==="parking")clauses=[`node["amenity"="parking"]${around};`,`way["amenity"="parking"]${around};`];else if(activeFilter==="public")clauses=[`node["amenity"~"library|community_centre|social_facility"]${around};`,`way["amenity"~"library|community_centre"]${around};`];else clauses=[`node["wheelchair"~"yes|limited"]${around};`,`way["wheelchair"~"yes|limited"]${around};`,`node["amenity"~"hospital|clinic|library|community_centre"]${around};`];return `[out:json][timeout:25];(${clauses.join("")});out center 70;`}

async function searchNearby(lat, lon) {
  $("#placeResults").innerHTML =
    '<p class="empty">Searching nearby places...</p>';

  const query = makeQuery(lat, lon);
const endpoints = [
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass-api.de/api/interpreter",
  "https://overpass.nchc.org.tw/api/interpreter"
];

  let data = null;

  for (const endpoint of endpoints) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
        },
        body: "data=" + encodeURIComponent(query),
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error("Server response: " + response.status);
      }

      const result = await response.json();

      if (!Array.isArray(result.elements)) {
        throw new Error("Invalid map data");
      }

      data = result;
      break;

    } catch (error) {
      console.warn("Map server unavailable:", endpoint, error);
    } finally {
      clearTimeout(timeout);
    }
  }

  if (!data) {
  $("#placeResults").innerHTML =
    '<p class="empty">Nearby search servers are busy or unavailable. Please wait a minute and try again.</p>';

  $("#mapStatus").textContent =
    "Search temporarily unavailable. Your map is still accessible.";

  toast("Nearby search is temporarily unavailable.");
  return;
}

  lastPlaces = data.elements.map(el => {
    const tags = el.tags || {};
    const center = el.center || {};

    return {
      name: tags.name || tags.amenity ||
        tags.public_transport || tags.railway || "Unnamed place",
      lat: el.lat ?? center.lat,
      lon: el.lon ?? center.lon,
      type: tags.amenity || tags.public_transport ||
        tags.railway || "Place",
      wheelchair: tags.wheelchair || "Not specified"
    };
  }).filter(p =>
    Number.isFinite(Number(p.lat)) &&
    Number.isFinite(Number(p.lon))
  );

  markerLayer.clearLayers();

  lastPlaces.forEach(p => {
    L.marker([p.lat, p.lon])
      .addTo(markerLayer)
      .bindPopup(
        `<strong>${escapeHTML(p.name)}</strong><br>
        Wheelchair access: ${escapeHTML(p.wheelchair)}`
      );
  });

  renderPlaces();

  $("#statPlaces").textContent = lastPlaces.length;

  $("#mapStatus").textContent =
    `Found ${lastPlaces.length} mapped results. Access details may be incomplete.`;
}
function renderPlaces(){
$("#resultSummary").textContent=`${lastPlaces.length} results from OpenStreetMap`;$("#placeResults").innerHTML=lastPlaces.length?lastPlaces.slice(0,70).map((p,i)=>`<article class="place-item"><strong>${escapeHTML(p.name)}</strong><small>${escapeHTML(p.type)} · Wheelchair access: ${escapeHTML(p.wheelchair)}</small><br><button class="button secondary small-button" data-place-index="${i}">Show on map</button></article>`).join(""):'<p class="empty">No matching places found. Try another category or a different location.</p>'}
$("#placeResults").addEventListener("click",e=>{const b=e.target.closest("[data-place-index]");if(!b)return;const p=lastPlaces[Number(b.dataset.placeIndex)];map.setView([p.lat,p.lon],17);L.popup().setLatLng([p.lat,p.lon]).setContent(escapeHTML(p.name)).openOn(map)});
$("#filters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;$$(".filter").forEach(x=>x.classList.toggle("active",x===b));activeFilter=b.dataset.filter;if(currentCenter)searchNearby(...currentCenter);else toast("Choose a location or search for a city first.")});

/* Local reports */
function renderReports(){const reports=read(KEYS.reports,[]);$("#statReports").textContent=reports.length;$("#reportSummary").textContent=`${reports.length} report${reports.length===1?"":"s"} saved in this browser`;$("#reportList").innerHTML=reports.length?reports.map(r=>`<article class="report-item"><strong>${escapeHTML(r.venue)} — ${escapeHTML(r.type)}</strong><small>${escapeHTML(r.address)}<br>${escapeHTML(r.date)}</small><p>${escapeHTML(r.details)}</p></article>`).join(""):'<p class="empty">No reports saved yet.</p>'}
$("#reportForm").addEventListener("submit",e=>{e.preventDefault();const reports=read(KEYS.reports,[]);reports.unshift({type:$("#barrierType").value,venue:$("#venueName").value.trim(),address:$("#venueAddress").value.trim(),details:$("#barrierDetails").value.trim(),date:new Date().toLocaleString()});if(!write(KEYS.reports,reports)){toast("Could not save report. Browser storage may be full.");return}e.target.reset();renderReports();toast("Report saved on this device.")});
$("#exportReports").addEventListener("click",()=>{const rows=read(KEYS.reports,[]);if(!rows.length){toast("There are no reports to export.");return}const csv=[["Date","Venue","Barrier type","Address","Details"],...rows.map(r=>[r.date,r.venue,r.type,r.address,r.details])].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\r\n");const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="access-pulse-reports.csv";a.click();URL.revokeObjectURL(url)});

/* Accessibility preferences */
function loadPrefs(){const prefs=read(KEYS.prefs,[]);$$('#preferences input').forEach(c=>c.checked=prefs.includes(c.value));$("#statPrefs").textContent=prefs.length;$("#highContrast").checked=localStorage.getItem("ap_high_contrast")==="1";$("#largeText").checked=localStorage.getItem("ap_large_text")==="1";$("#reduceMotion").checked=localStorage.getItem("ap_reduce_motion")==="1";document.body.classList.toggle("high-contrast",$("#highContrast").checked);document.body.classList.toggle("large-text",$("#largeText").checked);document.documentElement.classList.toggle("reduce-motion",$("#reduceMotion").checked)}
$("#savePreferences").addEventListener("click",()=>{const prefs=$$("#preferences input:checked").map(c=>c.value);write(KEYS.prefs,prefs);$("#statPrefs").textContent=prefs.length;toast("Preferences saved.")});
$("#highContrast").addEventListener("change",e=>{document.body.classList.toggle("high-contrast",e.target.checked);localStorage.setItem("ap_high_contrast",e.target.checked?"1":"0")});
$("#largeText").addEventListener("change",e=>{document.body.classList.toggle("large-text",e.target.checked);localStorage.setItem("ap_large_text",e.target.checked?"1":"0")});
$("#reduceMotion").addEventListener("change",e=>{document.documentElement.classList.toggle("reduce-motion",e.target.checked);localStorage.setItem("ap_reduce_motion",e.target.checked?"1":"0")});

/* Help assistant and browser speech */
function helpAnswer(text){const q=text.toLowerCase();if(/toilet|washroom|restroom/.test(q))return"Open Discover places, choose a location and select Toilets. The map may not contain complete accessibility information, so confirm with the venue.";if(/hospital|clinic|doctor/.test(q))return"Open Discover places and select Healthcare. Search your area or use your current location.";if(/location|nearby|map|place/.test(q))return"Open Discover places and choose Use my location, or type a city or area in the search field.";if(/report|barrier|ramp|lift/.test(q))return"Open Report a barrier, fill in the form and select Save report. In this version the report stays in this browser.";if(/language|voice|microphone|speak/.test(q))return"Choose a language from the top-right menu. Press MIC to use speech recognition if your browser supports it.";if(/preference|accessibility|contrast|text/.test(q))return"Open My accessibility to save access preferences and change contrast, text size and motion settings.";return"I can explain how to find places, use location, change accessibility settings or save a barrier report. Which feature do you need help with?"}
let lastAnswer="";function ask(text){if(!text.trim()){toast("Type or speak a question first.");return}lastAnswer=helpAnswer(text);$("#answer").textContent=lastAnswer}
$("#askButton").addEventListener("click",()=>ask($("#question").value));$("#speakButton").addEventListener("click",()=>{if(!lastAnswer){toast("Ask a question first.");return}if(!("speechSynthesis"in window)){toast("Speech output is not supported by this browser.");return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(lastAnswer);u.lang=speechLocales[language]||"en-US";speechSynthesis.speak(u)});
const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;let recognition=null;if(Recognition){recognition=new Recognition();recognition.continuous=false;recognition.interimResults=false;recognition.onstart=()=>$("#micStatus").textContent="Listening...";recognition.onend=()=>$("#micStatus").textContent="Microphone is ready.";recognition.onerror=()=>$("#micStatus").textContent="Speech recognition could not start.";recognition.onresult=e=>{$("#question").value=e.results[0][0].transcript;ask($("#question").value)}}$("#micButton").addEventListener("click",()=>{if(!recognition){toast("Speech recognition is not available in this browser. Try Chrome.");return}recognition.lang=speechLocales[language]||"en-US";try{recognition.start()}catch{toast("Microphone may already be active.")}});

/* Venue checklist */
function updateVenue(){const boxes=$$("#venueChecks input"),done=boxes.filter(b=>b.checked).length,pct=Math.round(done/boxes.length*100);$("#venueProgress").style.width=pct+"%";$("#venuePercent").textContent=`${done} of ${boxes.length} items checked · ${pct}%`;$("#statChecklist").textContent=pct+"%";write(KEYS.venue,boxes.map(b=>b.checked));return{boxes,done,pct}}
$("#venueChecks").addEventListener("change",updateVenue);$("#makeSummary").addEventListener("click",()=>{const s=updateVenue(),items=s.boxes.filter(b=>b.checked).map(b=>b.parentElement.textContent.trim());$("#venueSummary").innerHTML=`<strong>${s.done} of ${s.boxes.length} checklist items marked (${s.pct}%).</strong><p>${items.length?items.map(escapeHTML).join(", "):"No items marked yet."}</p><small>This is a self-assessment, not an independent audit.</small>`});
function initVenue(){const saved=read(KEYS.venue,[]);$$("#venueChecks input").forEach((b,i)=>b.checked=!!saved[i]);updateVenue()}
renderReports();loadPrefs();initVenue();
