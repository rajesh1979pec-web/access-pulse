/* =========================================================
   ACCESS PULSE
   Corrected browser-only JavaScript
   Map: OpenStreetMap + Leaflet
   Storage: Browser localStorage
========================================================= */

"use strict";

/* -------------------- HELPERS -------------------- */

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

const KEYS = {
  reports: "ap_reports_v1",
  prefs: "ap_preferences_v1",
  venue: "ap_venue_v1"
};

function on(selector, event, callback) {
  const element = $(selector);
  if (element) element.addEventListener(event, callback);
}

function setText(selector, value) {
  const element = $(selector);
  if (element) element.textContent = value;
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
  } catch (error) {
    console.error("Storage error:", error);
    return false;
  }
}

function toast(message) {
  const element = $("#toast");
  if (!element) return;

  element.textContent = message;
  element.classList.add("show");

  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => {
    element.classList.remove("show");
  }, 2600);
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

/* -------------------- NAVIGATION -------------------- */

function openPage(id) {
  $$(".page").forEach(page => {
    page.classList.toggle("active", page.id === id);
  });

  $$(".nav-link").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === id
    );
  });

  $("#sidebar")?.classList.remove("open");

  if (id === "discover" && map) {
    setTimeout(() => map.invalidateSize(), 150);
  }

  window.scrollTo({
    top: 0,
    behavior: document.documentElement.classList.contains("reduce-motion")
      ? "auto"
      : "smooth"
  });
}

$$(".nav-link").forEach(button => {
  button.addEventListener("click", () => {
    openPage(button.dataset.page);
  });
});

$$("[data-open]").forEach(button => {
  button.addEventListener("click", () => {
    openPage(button.dataset.open);
  });
});

on("#menuButton", "click", () => {
  $("#sidebar")?.classList.toggle("open");
});

/* -------------------- TRANSLATIONS -------------------- */

const translations = {
  en: {
    overview: "Overview",
    discover: "Discover places",
    assistant: "Voice assistant",
    report: "Report a barrier",
    profile: "My accessibility",
    business: "Venue checklist",
    heroTitle: "A more accessible world starts with better information.",
    heroText: "Discover places, identify access barriers and personalise your experience.",
    exploreNow: "Explore places"
  },

  hi: {
    overview: "अवलोकन",
    discover: "स्थान खोजें",
    assistant: "वॉइस सहायक",
    report: "बाधा की रिपोर्ट",
    profile: "मेरी सुलभता",
    business: "स्थान चेकलिस्ट",
    heroTitle: "बेहतर जानकारी से अधिक सुलभ दुनिया शुरू होती है।",
    heroText: "स्थान खोजें, बाधाओं की पहचान करें और अपना अनुभव अनुकूलित करें।",
    exploreNow: "स्थान खोजें"
  },

  pa: {
    overview: "ਸੰਖੇਪ ਜਾਣਕਾਰੀ",
    discover: "ਥਾਵਾਂ ਲੱਭੋ",
    assistant: "ਆਵਾਜ਼ ਸਹਾਇਕ",
    report: "ਰੁਕਾਵਟ ਦੀ ਰਿਪੋਰਟ",
    profile: "ਮੇਰੀ ਪਹੁੰਚਯੋਗਤਾ",
    business: "ਸਥਾਨ ਜਾਂਚ-ਸੂਚੀ",
    heroTitle: "ਵਧੇਰੇ ਪਹੁੰਚਯੋਗ ਦੁਨੀਆ ਦੀ ਸ਼ੁਰੂਆਤ ਬਿਹਤਰ ਜਾਣਕਾਰੀ ਨਾਲ ਹੁੰਦੀ ਹੈ।",
    heroText: "ਥਾਵਾਂ ਲੱਭੋ, ਰੁਕਾਵਟਾਂ ਦੀ ਪਛਾਣ ਕਰੋ ਅਤੇ ਆਪਣਾ ਅਨੁਭਵ ਬਦਲੋ।",
    exploreNow: "ਥਾਵਾਂ ਲੱਭੋ"
  },

  bn: {
    overview: "সংক্ষিপ্ত বিবরণ",
    discover: "স্থান খুঁজুন",
    assistant: "ভয়েস সহায়ক",
    report: "বাধা জানান",
    profile: "আমার অ্যাক্সেস",
    business: "স্থান চেকলিস্ট",
    heroTitle: "আরও সহজলভ্য পৃথিবী শুরু হয় আরও ভালো তথ্য দিয়ে।",
    heroText: "স্থান খুঁজুন, বাধা চিহ্নিত করুন এবং অভিজ্ঞতা নিজের মতো করুন।",
    exploreNow: "স্থান খুঁজুন"
  },

  ta: {
    overview: "கண்ணோட்டம்",
    discover: "இடங்களைக் கண்டறி",
    assistant: "குரல் உதவியாளர்",
    report: "தடையைப் புகாரளி",
    profile: "எனது அணுகல்தன்மை",
    business: "இடச் சரிபார்ப்பு",
    heroTitle: "மேலும் அணுகக்கூடிய உலகம் சிறந்த தகவலுடன் தொடங்குகிறது.",
    heroText: "இடங்களைக் கண்டறிந்து தடைகளைப் பதிவு செய்து அனுபவத்தை மாற்றுங்கள்.",
    exploreNow: "இடங்களைக் கண்டறி"
  },

  te: {
    overview: "అవలోకనం",
    discover: "ప్రదేశాలను కనుగొనండి",
    assistant: "వాయిస్ సహాయకుడు",
    report: "అడ్డంకిని నివేదించండి",
    profile: "నా యాక్సెసిబిలిటీ",
    business: "ప్రదేశం చెక్‌లిస్ట్",
    heroTitle: "మరింత అందుబాటులో ఉండే ప్రపంచం మెరుగైన సమాచారంతో ప్రారంభమవుతుంది.",
    heroText: "ప్రదేశాలను కనుగొనండి, అడ్డంకులను గుర్తించండి, మీ అనుభవాన్ని మార్చుకోండి.",
    exploreNow: "ప్రదేశాలను చూడండి"
  },

  es: {
    overview: "Resumen",
    discover: "Descubrir lugares",
    assistant: "Asistente de voz",
    report: "Informar de una barrera",
    profile: "Mi accesibilidad",
    business: "Lista del establecimiento",
    heroTitle: "Un mundo más accesible comienza con mejor información.",
    heroText: "Descubre lugares, identifica barreras y personaliza tu experiencia.",
    exploreNow: "Explorar lugares"
  },

  fr: {
    overview: "Aperçu",
    discover: "Découvrir des lieux",
    assistant: "Assistant vocal",
    report: "Signaler un obstacle",
    profile: "Mon accessibilité",
    business: "Liste du lieu",
    heroTitle: "Un monde plus accessible commence par de meilleures informations.",
    heroText: "Découvrez des lieux, signalez les obstacles et personnalisez votre expérience.",
    exploreNow: "Explorer les lieux"
  },

  de: {
    overview: "Übersicht",
    discover: "Orte entdecken",
    assistant: "Sprachassistent",
    report: "Barriere melden",
    profile: "Meine Barrierefreiheit",
    business: "Checkliste für Orte",
    heroTitle: "Eine barrierefreiere Welt beginnt mit besseren Informationen.",
    heroText: "Orte entdecken, Barrieren erkennen und die Nutzung anpassen.",
    exploreNow: "Orte entdecken"
  },

  ar: {
    overview: "نظرة عامة",
    discover: "اكتشاف الأماكن",
    assistant: "المساعد الصوتي",
    report: "الإبلاغ عن عائق",
    profile: "إمكانية الوصول",
    business: "قائمة فحص المكان",
    heroTitle: "عالم أكثر سهولة يبدأ بمعلومات أفضل.",
    heroText: "اكتشف الأماكن وحدد العوائق وخصص تجربتك.",
    exploreNow: "استكشف الأماكن"
  }
};

const speechLocales = {
  en: "en-US",
  hi: "hi-IN",
  pa: "pa-IN",
  bn: "bn-IN",
  ta: "ta-IN",
  te: "te-IN",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  ar: "ar-SA"
};

let language = "en";

on("#language", "change", event => {
  language = event.target.value;

  const dictionary = translations[language] || translations.en;

  $$("[data-i18n]").forEach(element => {
    const key = element.dataset.i18n;

    if (dictionary[key]) {
      element.textContent = dictionary[key];
    }
  });

  document.documentElement.lang = language;
  document.documentElement.dir =
    language === "ar" ? "rtl" : "ltr";

  if (recognition) {
    recognition.lang = speechLocales[language] || "en-US";
  }
});

/* -------------------- MAP INITIALIZATION -------------------- */

let map = null;
let markerLayer = null;
let userMarker = null;
let currentCenter = null;
let activeFilter = "all";
let lastPlaces = [];

if (window.L && $("#map")) {
  map = L.map("map").setView([28.6139, 77.2090], 12);

  L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
      maxZoom: 19,
      attribution: "© OpenStreetMap contributors"
    }
  ).addTo(map);

  markerLayer = L.layerGroup().addTo(map);

} else {
  setText(
    "#mapStatus",
    "Map library did not load. Please check your internet connection."
  );
}

/* -------------------- LOCATION -------------------- */

on("#locateButton", "click", () => {
  if (!navigator.geolocation) {
    toast("Location is not supported by this browser.");
    return;
  }

  setText("#mapStatus", "Requesting location permission...");

  navigator.geolocation.getCurrentPosition(
    async position => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      currentCenter = [lat, lon];

      if (map) {
        map.setView(currentCenter, 14);

        if (userMarker) {
          map.removeLayer(userMarker);
        }

        userMarker = L.marker(currentCenter)
          .addTo(map)
          .bindPopup("Your selected location");
      }

      await searchNearby(lat, lon);
    },

    () => {
      setText(
        "#mapStatus",
        "Could not access location. Search for a city or area instead."
      );

      toast("Location permission was not available.");
    },

    {
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 60000
    }
  );
});

/* -------------------- SEARCH LOCATION -------------------- */

async function geocode() {
  const input = $("#placeSearch");
  if (!input) return;

  const query = input.value.trim();

  if (!query) {
    toast("Enter a city, area or landmark.");
    return;
  }

  setText("#mapStatus", "Finding location...");

  try {
    const url =
      "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" +
      encodeURIComponent(query);

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Location service unavailable");
    }

    const results = await response.json();

    if (!results.length) {
      throw new Error("Location not found");
    }

    const lat = Number(results[0].lat);
    const lon = Number(results[0].lon);

    currentCenter = [lat, lon];

    if (map) {
      map.setView(currentCenter, 14);
    }

    await searchNearby(lat, lon);

  } catch (error) {
    console.error("Geocoding error:", error);

    setText(
      "#mapStatus",
      "Location not found or search service unavailable. Try another search."
    );
  }
}

on("#searchButton", "click", geocode);

on("#placeSearch", "keydown", event => {
  if (event.key === "Enter") {
    geocode();
  }
});

/* -------------------- OVERPASS QUERY -------------------- */

function makeQuery(lat, lon) {
  const around = `(around:4500,${lat},${lon})`;

  const filters = {
    health: [
      `node["amenity"~"hospital|clinic|doctors"]${around};`,
      `way["amenity"~"hospital|clinic"]${around};`
    ],

    toilet: [
      `node["amenity"="toilets"]${around};`,
      `way["amenity"="toilets"]${around};`
    ],

    transport: [
      `node["public_transport"]${around};`,
      `way["public_transport"]${around};`,
      `node["railway"="station"]${around};`,
      `node["highway"="bus_stop"]${around};`
    ],

    parking: [
      `node["amenity"="parking"]${around};`,
      `way["amenity"="parking"]${around};`
    ],

    public: [
      `node["amenity"~"library|community_centre|social_facility"]${around};`,
      `way["amenity"~"library|community_centre"]${around};`
    ],

    all: [
      `node["wheelchair"~"yes|limited"]${around};`,
      `way["wheelchair"~"yes|limited"]${around};`,
      `node["amenity"~"hospital|clinic|library|community_centre"]${around};`
    ]
  };

  const clauses = filters[activeFilter] || filters.all;

  return `[out:json][timeout:25];(${clauses.join("")});out center 70;`;
}

/* -------------------- RENDER PLACES -------------------- */

function renderPlaces() {
  const summary = $("#resultSummary");
  const results = $("#placeResults");

  if (summary) {
    summary.textContent =
      `${lastPlaces.length} results from OpenStreetMap`;
  }

  if (!results) return;

  if (!lastPlaces.length) {
    results.innerHTML =
      '<p class="empty">No matching places found. Try another category or a different location.</p>';
    return;
  }

  results.innerHTML = lastPlaces
    .slice(0, 70)
    .map((place, index) => `
      <article class="place-item">
        <strong>${escapeHTML(place.name)}</strong>

        <small>
          ${escapeHTML(place.type)}
          · Wheelchair access:
          ${escapeHTML(place.wheelchair)}
        </small>

        <br>

        <button
          class="button secondary small-button"
          data-place-index="${index}"
          type="button">
          Show on map
        </button>
      </article>
    `)
    .join("");
}

/* -------------------- SEARCH NEARBY PLACES -------------------- */

async function searchNearby(lat, lon) {
  setHTML(
    "#placeResults",
    '<p class="empty">Searching nearby places...</p>'
  );

  const query = makeQuery(lat, lon);

  const endpoints = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass.nchc.org.tw/api/interpreter"
  ];

  let data = null;

  for (const endpoint of endpoints) {
    const controller = new AbortController();

    const timeout = setTimeout(
      () => controller.abort(),
      30000
    );

    try {
      const response = await fetch(endpoint, {
        method: "POST",

        headers: {
          "Content-Type":
            "application/x-www-form-urlencoded;charset=UTF-8"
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
    setHTML(
      "#placeResults",
      '<p class="empty">Nearby search is temporarily unavailable. Please try again later.</p>'
    );

    setText(
      "#mapStatus",
      "Nearby search servers are unavailable."
    );

    return;
  }

  lastPlaces = data.elements.map(element => {
    const tags = element.tags || {};
    const center = element.center || {};

    return {
      name:
        tags.name ||
        tags.amenity ||
        tags.public_transport ||
        tags.railway ||
        "Unnamed place",

      lat: Number(element.lat ?? center.lat),
      lon: Number(element.lon ?? center.lon),

      type:
        tags.amenity ||
        tags.public_transport ||
        tags.railway ||
        "Place",

      wheelchair: tags.wheelchair || "Not specified"
    };

  }).filter(place =>
    Number.isFinite(place.lat) &&
    Number.isFinite(place.lon)
  );

  if (markerLayer) {
    markerLayer.clearLayers();

    lastPlaces.forEach(place => {
      L.marker([place.lat, place.lon])
        .addTo(markerLayer)
        .bindPopup(`
          <strong>${escapeHTML(place.name)}</strong>
          <br>
          Wheelchair access:
          ${escapeHTML(place.wheelchair)}
        `);
    });
  }

  renderPlaces();

  setText("#statPlaces", lastPlaces.length);

  setText(
    "#mapStatus",
    `Found ${lastPlaces.length} mapped results. Accessibility details may be incomplete.`
  );
}

/* -------------------- PLACE RESULT CLICKS -------------------- */

on("#placeResults", "click", event => {
  const button = event.target.closest("[data-place-index]");

  if (!button) return;

  const place = lastPlaces[
    Number(button.dataset.placeIndex)
  ];

  if (!place) return;

  if (map && window.L) {
    map.setView([place.lat, place.lon], 17);

    L.popup()
      .setLatLng([place.lat, place.lon])
      .setContent(escapeHTML(place.name))
      .openOn(map);
  }
});

/* -------------------- FILTER BUTTONS -------------------- */

on("#filters", "click", event => {
  const button = event.target.closest("[data-filter]");

  if (!button) return;

  $$(".filter").forEach(filter => {
    filter.classList.toggle("active", filter === button);
  });

  activeFilter = button.dataset.filter;

  if (currentCenter) {
    searchNearby(...currentCenter);
  } else {
    toast("Choose a location or search for a city first.");
  }
});

/* -------------------- REPORTS -------------------- */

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
    container.innerHTML =
      '<p class="empty">No reports saved yet.</p>';
    return;
  }

  container.innerHTML = reports.map(report => `
    <article class="report-item">
      <strong>
        ${escapeHTML(report.venue)}
        — ${escapeHTML(report.type)}
      </strong>

      <small>
        ${escapeHTML(report.address)}
        <br>
        ${escapeHTML(report.date)}
      </small>

      <p>${escapeHTML(report.details)}</p>
    </article>
  `).join("");
}

on("#reportForm", "submit", event => {
  event.preventDefault();

  const form = event.target;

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

  form.reset();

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

  const blob = new Blob(
    ["\uFEFF" + csv],
    { type: "text/csv;charset=utf-8" }
  );

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = "access-pulse-reports.csv";

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

/* -------------------- ACCESSIBILITY PREFERENCES -------------------- */

function loadPrefs() {
  const prefs = read(KEYS.prefs, []);

  $$("#preferences input").forEach(checkbox => {
    checkbox.checked = prefs.includes(checkbox.value);
  });

  setText("#statPrefs", prefs.length);

  const highContrast =
    localStorage.getItem("ap_high_contrast") === "1";

  const largeText =
    localStorage.getItem("ap_large_text") === "1";

  const reduceMotion =
    localStorage.getItem("ap_reduce_motion") === "1";

  if ($("#highContrast")) {
    $("#highContrast").checked = highContrast;
  }

  if ($("#largeText")) {
    $("#largeText").checked = largeText;
  }

  if ($("#reduceMotion")) {
    $("#reduceMotion").checked = reduceMotion;
  }

  document.body.classList.toggle("high-contrast", highContrast);
  document.body.classList.toggle("large-text", largeText);

  document.documentElement.classList.toggle(
    "reduce-motion",
    reduceMotion
  );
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
  document.body.classLi
