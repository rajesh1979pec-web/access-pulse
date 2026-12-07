/* ACCESS PULSE — browser-only frontend
   Optional cloud reporting/authentication is documented in backend/README.md.
   This file uses OpenStreetMap, Nominatim and public Overpass services.
*/

"use strict";

/* -------------------- HELPERS -------------------- */

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

const KEYS = {
  reports: "ap_reports_v1",
  prefs: "ap_preferences_v1",
  venue: "ap_venue_v1"
};

function on(selector, eventName, handler) {
  const element = $(selector);
  if (element) element.addEventListener(eventName, handler);
}

function setText(selector, value) {
  const element = $(selector);
  if (element) element.textContent = String(value ?? "");
}

function setHTML(selector, value) {
  const element = $(selector);
  if (element) element.innerHTML = value;
}

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function toast(message) {
  const element = $("#toast");
  if (!element) {
    console.info(message);
    return;
  }

  element.textContent = message;
  element.classList.add("show");
  window.setTimeout(() => element.classList.remove("show"), 2600);
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

/* -------------------- NAVIGATION -------------------- */

function openPage(id) {
  $$(".page").forEach(page => {
    page.classList.toggle("active", page.id === id);
  });

  $$(".nav-link").forEach(button => {
    button.classList.toggle("active", button.dataset.page === id);
  });

  $("#sidebar")?.classList.remove("open");

  if (id === "discover" && map) {
    window.setTimeout(() => map.invalidateSize(), 120);
  }

  window.scrollTo({
    top: 0,
    behavior: document.documentElement.classList.contains("reduce-motion")
      ? "auto"
      : "smooth"
  });
}

$$(".nav-link").forEach(button => {
  button.addEventListener("click", () => openPage(button.dataset.page));
});

$$("[data-open]").forEach(button => {
  button.addEventListener("click", () => openPage(button.dataset.open));
});

on("#menuButton", "click", () => {
  $("#sidebar")?.classList.toggle("open");
});

/* -------------------- TRANSLATIONS -------------------- */

const translations = {
  en: {
    overview: "Overview", discover: "Discover places",
    assistant: "Voice assistant", report: "Report a barrier",
    profile: "My accessibility", business: "Venue checklist",
    heroTitle: "A more accessible world starts with better information.",
    heroText: "Discover places, identify access barriers and personalise your experience.",
    exploreNow: "Explore places"
  },
  hi: {
    overview: "अवलोकन", discover: "स्थान खोजें",
    assistant: "वॉइस सहायक", report: "बाधा की रिपोर्ट",
    profile: "मेरी सुलभता", business: "स्थान चेकलिस्ट",
    heroTitle: "बेहतर जानकारी से अधिक सुलभ दुनिया शुरू होती है।",
    heroText: "स्थान खोजें, बाधाओं की पहचान करें और अपना अनुभव अनुकूलित करें।",
    exploreNow: "स्थान खोजें"
  },
  pa: {
    overview: "ਸੰਖੇਪ ਜਾਣਕਾਰੀ", discover: "ਥਾਵਾਂ ਲੱਭੋ",
    assistant: "ਆਵਾਜ਼ ਸਹਾਇਕ", report: "ਰੁਕਾਵਟ ਦੀ ਰਿਪੋਰਟ",
    profile: "ਮੇਰੀ ਪਹੁੰਚਯੋਗਤਾ", business: "ਸਥਾਨ ਜਾਂਚ-ਸੂਚੀ",
    heroTitle: "ਵਧੇਰੇ ਪਹੁੰਚਯੋਗ ਦੁਨੀਆ ਦੀ ਸ਼ੁਰੂਆਤ ਬਿਹਤਰ ਜਾਣਕਾਰੀ ਨਾਲ ਹੁੰਦੀ ਹੈ।",
    heroText: "ਥਾਵਾਂ ਲੱਭੋ, ਰੁਕਾਵਟਾਂ ਦੀ ਪਛਾਣ ਕਰੋ ਅਤੇ ਆਪਣਾ ਅਨੁਭਵ ਬਦਲੋ।",
    exploreNow: "ਥਾਵਾਂ ਲੱਭੋ"
  },
  bn: {
    overview: "সংক্ষিপ্ত বিবরণ", discover: "স্থান খুঁজুন",
    assistant: "ভয়েস সহায়ক", report: "বাধা জানান",
    profile: "আমার অ্যাক্সেস", business: "স্থান চেকলিস্ট",
    heroTitle: "আরও সহজলভ্য পৃথিবী শুরু হয় আরও ভালো তথ্য দিয়ে।",
    heroText: "স্থান খুঁজুন, বাধা চিহ্নিত করুন এবং অভিজ্ঞতা নিজের মতো করুন।",
    exploreNow: "স্থান খুঁজুন"
  },
  ta: {
    overview: "கண்ணோட்டம்", discover: "இடங்களைக் கண்டறி",
    assistant: "குரல் உதவியாளர்", report: "தடையைப் புகாரளி",
    profile: "எனது அணுகல்தன்மை", business: "இடச் சரிபார்ப்பு",
    heroTitle: "மேலும் அணுகக்கூடிய உலகம் சிறந்த தகவலுடன் தொடங்குகிறது.",
    heroText: "இடங்களைக் கண்டறிந்து தடைகளைப் பதிவு செய்து அனுபவத்தை மாற்றுங்கள்.",
    exploreNow: "இடங்களைக் கண்டறி"
  },
  te: {
    overview: "అవలోకనం", discover: "ప్రదేశాలను కనుగొనండి",
    assistant: "వాయిస్ సహాయకుడు", report: "అడ్డంకిని నివేదించండి",
    profile: "నా యాక్సెసిబిలిటీ", business: "ప్రదేశం చెక్‌లిస్ట్",
    heroTitle: "మరింత అందుబాటులో ఉండే ప్రపంచం మెరుగైన సమాచారంతో ప్రారంభమవుతుంది.",
    heroText: "ప్రదేశాలను కనుగొనండి, అడ్డంకులను గుర్తించండి, మీ అనుభవాన్ని మార్చుకోండి.",
    exploreNow: "ప్రదేశాలను చూడండి"
  },
  es: {
    overview: "Resumen", discover: "Descubrir lugares",
    assistant: "Asistente de voz", report: "Informar de una barrera",
    profile: "Mi accesibilidad", business: "Lista del establecimiento",
    heroTitle: "Un mundo más accesible comienza con mejor información.",
    heroText: "Descubre lugares, identifica barreras y personaliza tu experiencia.",
    exploreNow: "Explorar lugares"
  },
  fr: {
    overview: "Aperçu", discover: "Découvrir des lieux",
    assistant: "Assistant vocal", report: "Signaler un obstacle",
    profile: "Mon accessibilité", business: "Liste du lieu",
    heroTitle: "Un monde plus accessible commence par de meilleures informations.",
    heroText: "Découvrez des lieux, signalez les obstacles et personnalisez votre expérience.",
    exploreNow: "Explorer les lieux"
  },
  de: {
    overview: "Übersicht", discover: "Orte entdecken",
    assistant: "Sprachassistent", report: "Barriere melden",
    profile: "Meine Barrierefreiheit", business: "Checkliste für Orte",
    heroTitle: "Eine barrierefreiere Welt beginnt mit besseren Informationen.",
    heroText: "Orte entdecken, Barrieren erkennen und die Nutzung anpassen.",
    exploreNow: "Orte entdecken"
  },
  ar: {
    overview: "نظرة عامة", discover: "اكتشاف الأماكن",
    assistant: "المساعد الصوتي", report: "الإبلاغ عن عائق",
    profile: "إمكانية الوصول", business: "قائمة فحص المكان",
    heroTitle: "عالم أكثر سهولة يبدأ بمعلومات أفضل.",
    heroText: "اكتشف الأماكن وحدد العوائق وخصص تجربتك.",
    exploreNow: "استكشف الأماكن"
  }
};

const speechLocales = {
  en: "en-US", hi: "hi-IN", pa: "pa-IN", bn: "bn-IN",
  ta: "ta-IN", te: "te-IN", es: "es-ES", fr: "fr-FR",
  de: "de-DE", ar: "ar-SA"
};

let language = "en";
let recognition = null;

on("#language", "change", event => {
  language = event.target.value;
  const selected = translations[language] || translations.en;

  $$("[data-i18n]").forEach(element => {
    const key = element.dataset.i18n;
    if (selected[key]) element.textContent = selected[key];
  });

  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";

  if (recognition) recognition.lang = speechLocales[language] || "en-US";
});

/* -------------------- MAP SETUP -------------------- */

let map = null;
let markerLayer = null;
let userMarker = null;
let currentCenter = null;
let activeFilter = "all";
let lastPlaces = [];
let searchSequence = 0;

function initializeMap() {
  const mapElement = $("#map");
  if (!mapElement) return;

  if (!window.L) {
    setText("#mapStatus", "Map library did not load. Check the Leaflet script and your internet connection.");
    return;
  }

  if (map) return;

  map = L.map(mapElement).setView([28.6139, 77.2090], 12);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(map);

  markerLayer = L.layerGroup().addTo(map);
}

function makeQuery(lat, lon) {
  const around = `(around:4500,${lat},${lon})`;
  let clauses = [];

  if (activeFilter === "health") {
    clauses = [
      `node["amenity"~"hospital|clinic|doctors"]${around};`,
      `way["amenity"~"hospital|clinic"]${around};`,
      `relation["amenity"~"hospital|clinic"]${around};`
    ];
  } else if (activeFilter === "toilet") {
    clauses = [
      `node["amenity"="toilets"]${around};`,
      `way["amenity"="toilets"]${around};`
    ];
  } else if (activeFilter === "transport") {
    clauses = [
      `node["public_transport"]${around};`,
      `node["railway"="station"]${around};`,
      `node["highway"="bus_stop"]${around};`,
      `way["railway"="station"]${around};`
    ];
  } else if (activeFilter === "parking") {
    clauses = [
      `node["amenity"="parking"]${around};`,
      `way["amenity"="parking"]${around};`
    ];
  } else if (activeFilter === "public") {
    clauses = [
      `node["amenity"~"library|community_centre|social_facility"]${around};`,
      `way["amenity"~"library|community_centre"]${around};`
    ];
  } else {
    clauses = [
      `node["wheelchair"~"yes|limited"]${around};`,
      `way["wheelchair"~"yes|limited"]${around};`,
      `node["amenity"~"hospital|clinic|library|community_centre"]${around};`,
      `way["amenity"~"hospital|clinic|library|community_centre"]${around};`
    ];
  }

  return `[out:json][timeout:25];(${clauses.join("")});out center 70;`;
}
/* -------------------- SEARCH NEARBY PLACES -------------------- */

async function searchNearby(lat, lon) {
  if (!map || !markerLayer) {
    setText("#mapStatus", "The map is not ready. Please refresh the page.");
    return;
  }

  const thisSearch = ++searchSequence;

  setHTML("#placeResults", '<p class="empty">Searching nearby places...</p>');
  setText("#mapStatus", "Searching nearby places...");
  setText("#resultSummary", "Searching OpenStreetMap...");

  const query = makeQuery(lat, lon);

  // If one public Overpass service is unavailable, try the next.
  const endpoints = [
    "https://overpass.private.coffee/api/interpreter",
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter"
  ];

  let data = null;
  let lastError = null;

  for (const endpoint of endpoints) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
          "Accept": "application/json"
        },
        body: new URLSearchParams({ data: query }),
        signal: controller.signal
      });

      const responseText = await response.text();

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      let result;
      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error("The server returned a non-JSON response.");
      }

      if (!result || !Array.isArray(result.elements)) {
        throw new Error("The server response did not contain map elements.");
      }

      data = result;
      console.info("ACCESS PULSE: Overpass response received from", endpoint);
      break;
    } catch (error) {
      lastError = error;
      console.warn("ACCESS PULSE: Overpass endpoint failed:", endpoint, error.message);
    } finally {
      window.clearTimeout(timeout);
    }
  }

  // Ignore an older search if the user has started a newer one.
  if (thisSearch !== searchSequence) return;

  if (!data) {
    setHTML(
      "#placeResults",
      '<p class="empty">Nearby search is temporarily unavailable. Please try again shortly.</p>'
    );
    setText("#resultSummary", "No results loaded.");
    setText("#mapStatus", "Nearby search servers could not be reached. The base map can still be used.");
    console.error("ACCESS PULSE: all Overpass endpoints failed.", lastError);
    return;
  }

  lastPlaces = data.elements.map(element => {
    const tags = element.tags || {};
    const center = element.center || {};

    const latitude = Number(element.lat ?? center.lat);
    const longitude = Number(element.lon ?? center.lon);

    return {
      name:
        tags.name ||
        tags.amenity ||
        tags.public_transport ||
        tags.railway ||
        "Unnamed place",
      lat: latitude,
      lon: longitude,
      type:
        tags.amenity ||
        tags.public_transport ||
        tags.railway ||
        "Place",
      wheelchair: tags.wheelchair || tags["toilets:wheelchair"] || "Not specified"
    };
  }).filter(place =>
    Number.isFinite(place.lat) &&
    Number.isFinite(place.lon) &&
    Math.abs(place.lat) <= 90 &&
    Math.abs(place.lon) <= 180
  );

  markerLayer.clearLayers();

  lastPlaces.forEach(place => {
    L.marker([place.lat, place.lon])
      .addTo(markerLayer)
      .bindPopup(
        `<strong>${escapeHTML(place.name)}</strong><br>` +
        `Wheelchair access: ${escapeHTML(place.wheelchair)}`
      );
  });

  renderPlaces();

  setText("#statPlaces", lastPlaces.length);
  setText(
    "#mapStatus",
    lastPlaces.length
      ? `Found ${lastPlaces.length} mapped places. Accessibility details may be incomplete.`
      : "No matching places found nearby. Try another category or location."
  );
}

/* -------------------- DISPLAY PLACE RESULTS -------------------- */

function renderPlaces() {
  setText("#resultSummary", `${lastPlaces.length} results from OpenStreetMap`);

  if (!lastPlaces.length) {
    setHTML(
      "#placeResults",
      '<p class="empty">No matching places found. Try another category or a different location.</p>'
    );
    return;
  }

  setHTML(
    "#placeResults",
    lastPlaces.slice(0, 70).map((place, index) => `
      <article class="place-item">
        <strong>${escapeHTML(place.name)}</strong>
        <small>
          ${escapeHTML(place.type)} · Wheelchair access:
          ${escapeHTML(place.wheelchair)}
        </small>
        <br>
        <button
          class="button secondary small-button"
          data-place-index="${index}"
          type="button"
        >Show on map</button>
      </article>
    `).join("")
  );
}

on("#placeResults", "click", event => {
  const button = event.target.closest("[data-place-index]");
  if (!button) return;

  const place = lastPlaces[Number(button.dataset.placeIndex)];
  if (!place || !map || !window.L) return;

  map.setView([place.lat, place.lon], 17);

  L.popup()
    .setLatLng([place.lat, place.lon])
    .setContent(escapeHTML(place.name))
    .openOn(map);
});

/* -------------------- LOCATION AND GEOCODING -------------------- */

on("#locateButton", "click", () => {
  if (!navigator.geolocation) {
    toast("Location is not supported by this browser.");
    return;
  }

  if (!map) {
    toast("The map is not ready yet.");
    return;
  }

  setText("#mapStatus", "Requesting location permission...");

  navigator.geolocation.getCurrentPosition(
    async position => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      currentCenter = [lat, lon];
      map.setView(currentCenter, 14);

      if (userMarker) map.removeLayer(userMarker);

      userMarker = L.marker(currentCenter)
        .addTo(map)
        .bindPopup("Your selected location");

      await searchNearby(lat, lon);
    },
    () => {
      setText("#mapStatus", "Could not access location. Search for a city or area instead.");
      toast("Location permission was not available.");
    },
    {
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 60000
    }
  );
});

async function geocode() {
  const searchInput = $("#placeSearch");
  const query = searchInput?.value.trim();

  if (!query) {
    toast("Enter a city, area or landmark.");
    return;
  }

  if (!map) {
    toast("The map is not ready yet.");
    return;
  }

  setText("#mapStatus", "Finding location...");

  try {
    const url =
      "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" +
      encodeURIComponent(query);

    const response = await fetch(url, {
      headers: { "Accept": "application/json" }
    });

    if (!response.ok) throw new Error(`Geocoding HTTP ${response.status}`);

    const results = await response.json();
    if (!Array.isArray(results) || !results.length) {
      throw new Error("No matching location found.");
    }

    const lat = Number(results[0].lat);
    const lon = Number(results[0].lon);

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      throw new Error("The location coordinates were invalid.");
    }

    currentCenter = [lat, lon];
    map.setView(currentCenter, 14);
    await searchNearby(lat, lon);
  } catch (error) {
    console.error("ACCESS PULSE: location search failed.", error);
    setText("#mapStatus", "Location not found or search service unavailable. Try another search.");
    toast("Could not find that location.");
  }
}

on("#searchButton", "click", geocode);
on("#placeSearch", "keydown", event => {
  if (event.key === "Enter") geocode();
});

/* -------------------- FILTER BUTTONS -------------------- */

on("#filters", "click", event => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;

  $$(".filter").forEach(filter => {
    filter.classList.toggle("active", filter === button);
  });

  activeFilter = button.dataset.filter || "all";

  if (currentCenter) {
    searchNearby(...currentCenter);
  } else {
    toast("Choose a location or search for a city first.");
  }
});
/* -------------------- LOCAL REPORTS -------------------- */

function renderReports() {
  const reports = read(KEYS.reports, []);

  setText("#statReports", reports.length);
  setText(
    "#reportSummary",
    `${reports.length} report${reports.length === 1 ? "" : "s"} saved in this browser`
  );

  const container = $("#reportList");
  if (!container) return;

  if (!reports.length) {
    container.innerHTML = '<p class="empty">No reports saved yet.</p>';
    return;
  }

  container.innerHTML = reports.map(report => `
    <article class="report-item">
      <strong>${escapeHTML(report.venue)} — ${escapeHTML(report.type)}</strong>
      <small>
        ${escapeHTML(report.address)}<br>
        ${escapeHTML(report.date)}
      </small>
      <p>${escapeHTML(report.details)}</p>
    </article>
  `).join("");
}

on("#reportForm", "submit", event => {
  event.preventDefault();

  const report = {
    type: $("#barrierType")?.value || "",
    venue: $("#venueName")?.value.trim() || "",
    address: $("#venueAddress")?.value.trim() || "",
    details: $("#barrierDetails")?.value.trim() || "",
    date: new Date().toLocaleString()
  };

  const reports = read(KEYS.reports, []);
  reports.unshift(report);

  if (!write(KEYS.reports, reports)) {
    toast("Could not save report. Browser storage may be full.");
    return;
  }

  event.target.reset();
  renderReports();
  toast("Report saved on this device.");
});

/* -------------------- EXPORT REPORTS TO CSV -------------------- */

on("#exportReports", "click", () => {
  const reports = read(KEYS.reports, []);

  if (!reports.length) {
    toast("There are no reports to export.");
    return;
  }

  const rows = [
    ["Date", "Venue", "Barrier type", "Address", "Details"],
    ...reports.map(report => [
      report.date,
      report.venue,
      report.type,
      report.address,
      report.details
    ])
  ];

  const csv = rows.map(row =>
    row.map(value =>
      '"' + String(value ?? "").replaceAll('"', '""') + '"'
    ).join(",")
  ).join("\r\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8"
  });

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = "access-pulse-reports.csv";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
});

/* -------------------- ACCESSIBILITY PREFERENCES -------------------- */

function loadPrefs() {
  const preferences = read(KEYS.prefs, []);

  $$("#preferences input").forEach(checkbox => {
    checkbox.checked = preferences.includes(checkbox.value);
  });

  setText("#statPrefs", preferences.length);

  const highContrast = localStorage.getItem("ap_high_contrast") === "1";
  const largeText = localStorage.getItem("ap_large_text") === "1";
  const reduceMotion = localStorage.getItem("ap_reduce_motion") === "1";

  if ($("#highContrast")) $("#highContrast").checked = highContrast;
  if ($("#largeText")) $("#largeText").checked = largeText;
  if ($("#reduceMotion")) $("#reduceMotion").checked = reduceMotion;

  document.body.classList.toggle("high-contrast", highContrast);
  document.body.classList.toggle("large-text", largeText);
  document.documentElement.classList.toggle("reduce-motion", reduceMotion);
}

on("#savePreferences", "click", () => {
  const preferences = $$("#preferences input:checked")
    .map(checkbox => checkbox.value);

  if (!write(KEYS.prefs, preferences)) {
    toast("Could not save preferences.");
    return;
  }

  setText("#statPrefs", preferences.length);
  toast("Preferences saved.");
});

on("#highContrast", "change", event => {
  document.body.classList.toggle("high-contrast", event.target.checked);
  localStorage.setItem("ap_high_contrast", event.target.checked ? "1" : "0");
});

on("#largeText", "change", event => {
  document.body.classList.toggle("large-text", event.target.checked);
  localStorage.setItem("ap_large_text", event.target.checked ? "1" : "0");
});

on("#reduceMotion", "change", event => {
  document.documentElement.classList.toggle("reduce-motion", event.target.checked);
  localStorage.setItem("ap_reduce_motion", event.target.checked ? "1" : "0");
});
/* -------------------- HELP ASSISTANT AND SPEECH -------------------- */

function helpAnswer(text) {
  const question = text.toLowerCase();

  if (/toilet|washroom|restroom/.test(question)) {
    return "Open Discover places, choose a location and select Toilets. The map may not contain complete accessibility information, so confirm with the venue.";
  }

  if (/hospital|clinic|doctor/.test(question)) {
    return "Open Discover places and select Healthcare. Search your area or use your current location.";
  }

  if (/location|nearby|map|place/.test(question)) {
    return "Open Discover places and choose Use my location, or type a city or area in the search field.";
  }

  if (/report|barrier|ramp|lift/.test(question)) {
    return "Open Report a barrier, fill in the form and select Save report. In this version the report stays in this browser.";
  }

  if (/language|voice|microphone|speak/.test(question)) {
    return "Choose a language from the top-right menu. Press MIC to use speech recognition if your browser supports it.";
  }

  if (/preference|accessibility|contrast|text/.test(question)) {
    return "Open My accessibility to save access preferences and change contrast, text size and motion settings.";
  }

  return "I can explain how to find places, use location, change accessibility settings or save a barrier report. Which feature do you need help with?";
}

let lastAnswer = "";

function ask(question) {
  if (!question.trim()) {
    toast("Type or speak a question first.");
    return;
  }

  lastAnswer = helpAnswer(question);
  setText("#answer", lastAnswer);
}

on("#askButton", "click", () => {
  ask($("#question")?.value || "");
});

on("#speakButton", "click", () => {
  if (!lastAnswer) {
    toast("Ask a question first.");
    return;
  }

  if (!("speechSynthesis" in window)) {
    toast("Speech output is not supported by this browser.");
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(lastAnswer);
  utterance.lang = speechLocales[language] || "en-US";
  window.speechSynthesis.speak(utterance);
});

const Recognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

if (Recognition) {
  recognition = new Recognition();
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => setText("#micStatus", "Listening...");
  recognition.onend = () => setText("#micStatus", "Microphone is ready.");
  recognition.onerror = () => setText("#micStatus", "Speech recognition could not start.");

  recognition.onresult = event => {
    const transcript = event.results[0][0].transcript;
    if ($("#question")) $("#question").value = transcript;
    ask(transcript);
  };
}

on("#micButton", "click", () => {
  if (!recognition) {
    toast("Speech recognition is not available in this browser. Try Chrome.");
    return;
  }

  recognition.lang = speechLocales[language] || "en-US";

  try {
    recognition.start();
  } catch {
    toast("Microphone may already be active.");
  }
});

/* -------------------- VENUE CHECKLIST -------------------- */

function updateVenue() {
  const boxes = $$("#venueChecks input");
  const done = boxes.filter(box => box.checked).length;
  const percent = boxes.length
    ? Math.round(done / boxes.length * 100)
    : 0;

  const progress = $("#venueProgress");
  if (progress) progress.style.width = percent + "%";

  setText("#venuePercent", `${done} of ${boxes.length} items checked · ${percent}%`);
  setText("#statChecklist", percent + "%");

  write(KEYS.venue, boxes.map(box => box.checked));

  return { boxes, done, percent };
}

on("#venueChecks", "change", updateVenue);

on("#makeSummary", "click", () => {
  const summary = updateVenue();
  const checkedItems = summary.boxes
    .filter(box => box.checked)
    .map(box => box.parentElement?.textContent.trim() || "");

  setHTML(
    "#venueSummary",
    `<strong>${summary.done} of ${summary.boxes.length} checklist items marked (${summary.percent}%).</strong>` +
    `<p>${checkedItems.length ? checkedItems.map(escapeHTML).join(", ") : "No items marked yet."}</p>` +
    "<small>This is a self-assessment, not an independent audit.</small>"
  );
});

function initVenue() {
  const saved = read(KEYS.venue, []);

  $$("#venueChecks input").forEach((checkbox, index) => {
    checkbox.checked = Boolean(saved[index]);
  });

  updateVenue();
}

/* -------------------- INITIALIZATION -------------------- */

function initializeApp() {
  initializeMap();
  renderReports();
  loadPrefs();
  initVenue();

  if ($("#language")) {
    language = $("#language").value || "en";
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeApp, { once: true });
} else {
  initializeApp();
}
