
if (requireLogin()) {
  applyTranslations();      
  renderHeader("map");
}


let selectedPlaceId = null;   
let noteMode = false;         
let markerLayer = null;       


const map = L.map("map", {
  minZoom: 6,                                 
  maxBounds: [[35.8, 25.6], [42.1, 44.8]],   
  maxBoundsViscosity: 1.0
}).setView([36.9402, 30.8164], 15);         

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "© OpenStreetMap"
}).addTo(map);


const venueZones = [
  { key: "zone_blue",  bounds: [[36.9392, 30.8148], [36.9412, 30.8178]], colour: "#3b82f6" },
  { key: "zone_green", bounds: [[36.9410, 30.8180], [36.9426, 30.8205]], colour: "#22c55e" }
];

venueZones.forEach(function (zone) {
  L.rectangle(zone.bounds, { color: zone.colour, weight: 1, fillOpacity: 0.12 })
    .bindTooltip(t(zone.key))
    .addTo(map);
});


function makeIcon(place) {
  const colour = place.layer === "cop31" ? "#3b82f6" : "#22c55e";
  const ring = place.eco ? "3px solid #14532d" : "2px solid #ffffff";

  return L.divIcon({
    className: "",                    
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    html: '<div style="width:18px;height:18px;border-radius:50%;background:' +
          colour + ';border:' + ring + ';box-shadow:0 1px 3px rgba(0,0,0,0.4);"></div>'
  });
}

function activeFilters() {
  return {
    tourism: document.getElementById("layerTourism").checked,
    cop31:   document.getElementById("layerCop31").checked,
    ecoOnly: document.getElementById("layerEco").checked
  };
}


function refreshMarkers() {
  const filters = activeFilters();

  if (markerLayer) map.removeLayer(markerLayer);
  markerLayer = L.markerClusterGroup({ maxClusterRadius: 45 });

  getPlaces().forEach(function (place) {
    if (place.layer === "tourism" && !filters.tourism) return;
    if (place.layer === "cop31" && !filters.cop31) return;
    if (filters.ecoOnly && !place.eco) return;

    const marker = L.marker([place.lat, place.lng], { icon: makeIcon(place) });
    marker.bindTooltip(place.name);
    marker.on("click", function () { showPlace(place.id); });
    markerLayer.addLayer(marker);
  });

  map.addLayer(markerLayer);
}


function starsFor(rating) {
  return "★★★★★".slice(0, rating) + "☆☆☆☆☆".slice(0, 5 - rating);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function showPlace(placeId) {
  selectedPlaceId = placeId;

  const place = getPlace(placeId);
  if (!place) return;

  const notes = getApprovedNotes(placeId);

  let noteHtml = "";
  if (notes.length === 0) {
    noteHtml = '<div class="empty">' + t("panel_no_notes") + '</div>';
  } else {
    const uiLang = getLang();
    notes.forEach(function (n) {
      noteHtml += renderNote(n, uiLang);
    });
  }

  document.getElementById("panel").innerHTML =
    '<h2>' + escapeHtml(place.name) + '</h2>' +
    '<p><b>' + escapeHtml(placeText(place, "type")) + '</b>' +
      (place.eco ? ' &middot; <span style="color:#15803d;">' + t("panel_eco") + '</span>' : '') +
    '</p>' +
    '<p>' + escapeHtml(placeText(place, "info")) + '</p>' +

    '<h3 style="margin-top:18px;">' + t("panel_notes") + ' (' + notes.length + ')</h3>' +
    noteHtml +

    '<h3 style="margin-top:18px;">' + t("panel_add_note") + '</h3>' +
    '<label for="noteRating">' + t("panel_rating") + '</label>' +
    '<select id="noteRating">' +
      '<option value="5">★★★★★</option>' +
      '<option value="4" selected>★★★★☆</option>' +
      '<option value="3">★★★☆☆</option>' +
      '<option value="2">★★☆☆☆</option>' +
      '<option value="1">★☆☆☆☆</option>' +
    '</select>' +

    '<label for="noteText">' + t("panel_your_note") + '</label>' +
    '<textarea id="noteText" rows="3" placeholder="' + t("panel_note_ph") + '"></textarea>' +

    '<label for="noteVisibility">' + t("panel_audience") + '</label>' +
    '<select id="noteVisibility">' +
      '<option value="public">' + t("panel_everyone") + '</option>' +
      '<option value="limited">' + t("panel_limited") + '</option>' +
    '</select>' +

    '<button style="margin-top:12px;" onclick="submitNote()">' + t("panel_send") + '</button>';

  autoTranslateVisible();
}

function escapeAttr(text) {
  return String(text)
    .replace(/&/g, "&amp;").replace(/"/g, "&quot;")
    .replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function renderNote(n, uiLang) {
  const foreign = n.lang !== uiLang;
  const cached = foreign ? getNoteTranslation(n.id, uiLang) : null;
  const shown = cached || n.text;

  let control = "";
  if (foreign && cached) {
    control =
      ' &middot; <span class="hint">' + t("note_translated") + ' ' +
      '<a href="#" id="tlink_' + n.id + '" onclick="return toggleOriginal(\'' + n.id + '\')">' +
      t("note_show_orig") + '</a></span>';
  } else if (foreign) {
    control =
      ' &middot; <a href="#" onclick="return translateNote(\'' + n.id + '\')">' +
      t("note_translate") + '</a>';
  }

  return '<div class="note">' +
    '<div class="stars">' + starsFor(n.rating) + '</div>' +
    '<div id="nb_' + n.id + '" data-orig="' + escapeAttr(n.text) + '"' +
      (cached ? ' data-trans="' + escapeAttr(cached) + '" data-showing="trans"' : '') + '>' +
      escapeHtml(shown) + '</div>' +
    '<div class="meta">' +
      '<span>' + escapeHtml(n.author) + '</span>' +
      '<span>' + n.lang.toUpperCase() + '</span>' +
      (n.visibility === "limited"
        ? '<span class="pill pill-pending">' + t("pill_limited") + '</span>'
        : '') +
      control +
    '</div>' +
  '</div>';
}

function toggleOriginal(noteId) {
  const body = document.getElementById("nb_" + noteId);
  const link = document.getElementById("tlink_" + noteId);
  if (!body) return false;

  const showingOriginal = body.getAttribute("data-showing") === "orig";
  if (showingOriginal) {
    body.textContent = body.getAttribute("data-trans");
    body.setAttribute("data-showing", "trans");
    if (link) link.textContent = t("note_show_orig");
  } else {
    body.textContent = body.getAttribute("data-orig");
    body.setAttribute("data-showing", "orig");
    if (link) link.textContent = t("note_show_trans");
  }
  return false;
}

async function translateNote(noteId) {
  const note = getNotes().find(function (n) { return n.id === noteId; });
  if (!note) return false;

  showToast(t("note_translating"));
  const out = await translateText(note.text, note.lang, getLang());

  if (!out) {
    showToast(t("note_tr_unavail"));
    return false;
  }

  setNoteTranslation(noteId, getLang(), out);
  showPlace(selectedPlaceId);
  return false;
}

async function autoTranslateVisible() {
  const uiLang = getLang();

  const todo = getApprovedNotes(selectedPlaceId).filter(function (n) {
    return n.lang !== uiLang && !getNoteTranslation(n.id, uiLang);
  });
  if (todo.length === 0) return;

  let changed = false;
  for (const n of todo) {
    if (!(await onDeviceAvailable(n.lang, uiLang))) return;   /* only the free tier */
    const out = await translateText(n.text, n.lang, uiLang);
    if (out) {
      setNoteTranslation(n.id, uiLang, out);
      changed = true;
    }
  }

  if (changed) showPlace(selectedPlaceId);
}


function submitNote() {
  const text = document.getElementById("noteText").value.trim();

  if (text === "") {
    showToast(t("toast_empty_note"));
    return;
  }

  const rating = parseInt(document.getElementById("noteRating").value, 10);
  const visibility = document.getElementById("noteVisibility").value;
  const author = getSession().name;

  const result = createNote(selectedPlaceId, text, rating, visibility, author);

  if (!result.ok) {
    showToast(t("toast_blocked") + " " + t(result.reasonKey));
    return;
  }

  showToast(t("toast_sent"));
  showPlace(selectedPlaceId);   
}

function toggleNoteMode() {
  noteMode = !noteMode;

  const button = document.getElementById("noteModeBtn");
  button.textContent = noteMode ? t("note_cancel") : t("note_start");

  document.getElementById("map").style.cursor = noteMode ? "crosshair" : "";

  if (noteMode) showToast(t("toast_tap_map"));
}

map.on("click", function (e) {
  if (!noteMode) return;

  const nearest = findNearestPlace(e.latlng.lat, e.latlng.lng, 250);

  if (nearest === null) {
    showToast(t("toast_too_far"));
    return;
  }

  toggleNoteMode();              
  showPlace(nearest.id);       
  showToast(t("toast_snapped") + " " + nearest.name);
});

refreshMarkers();
