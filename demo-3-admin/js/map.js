/* ==========================================================================
   map.js — everything the map page does.

   Reads places and notes through data.js, and the signed-in user through
   auth.js. Nothing in here talks to storage directly.
   ========================================================================== */

/* Nobody sees this page without signing in first. */
if (requireLogin()) {
  renderHeader("map");
}

/* --------------------------------------------------------------------------
   1. Things we need to remember while the page is open
   -------------------------------------------------------------------------- */
let selectedPlaceId = null;   /* which place is showing in the right panel */
let noteMode = false;         /* true when the user is about to drop a note */
let markerLayer = null;       /* the cluster group holding all the pins */

/* --------------------------------------------------------------------------
   2. Build the map
   -------------------------------------------------------------------------- */
const map = L.map("map", {
  minZoom: 6,                                 /* can't zoom out past Turkey */
  maxBounds: [[35.8, 25.6], [42.1, 44.8]],    /* and can't pan away from it */
  maxBoundsViscosity: 1.0
}).setView([36.9402, 30.8164], 15);           /* opens on the Antalya Expo Center */

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "© OpenStreetMap"
}).addTo(map);

/* The venue zones from the report: coloured areas rather than pins. */
const venueZones = [
  { name: "Blue Zone — plenary",  bounds: [[36.9392, 30.8148], [36.9412, 30.8178]], colour: "#3b82f6" },
  { name: "Green Zone — side events", bounds: [[36.9410, 30.8180], [36.9426, 30.8205]], colour: "#22c55e" }
];

venueZones.forEach(function (zone) {
  L.rectangle(zone.bounds, { color: zone.colour, weight: 1, fillOpacity: 0.12 })
    .bindTooltip(zone.name)
    .addTo(map);
});

/* --------------------------------------------------------------------------
   3. Pins

   Each place gets a small coloured dot. Blue means it's part of the COP31
   venue, green means it's a city place, and a dark ring marks the ones
   scored as climate-friendly.
   -------------------------------------------------------------------------- */
function makeIcon(place) {
  const colour = place.layer === "cop31" ? "#3b82f6" : "#22c55e";
  const ring = place.eco ? "3px solid #14532d" : "2px solid #ffffff";

  return L.divIcon({
    className: "",                     /* no default Leaflet styling */
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    html: '<div style="width:18px;height:18px;border-radius:50%;background:' +
          colour + ';border:' + ring + ';box-shadow:0 1px 3px rgba(0,0,0,0.4);"></div>'
  });
}

/* whşch layers are ticked in the sidebar right now */
function activeFilters() {
  return {
    tourism: document.getElementById("layerTourism").checked,
    cop31:   document.getElementById("layerCop31").checked,
    ecoOnly: document.getElementById("layerEco").checked
  };
}

/* draw the pins that match the current filters. called on load and whenever
   a filter changes or a place is added. */
function refreshMarkers() {
  const filters = activeFilters();

  /* Start from a clean cluster group each time. */
  if (markerLayer) map.removeLayer(markerLayer);
  markerLayer = L.markerClusterGroup({ maxClusterRadius: 45 });

  getPlaces().forEach(function (place) {
    /* Skip anything the filters have switched off. */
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

/* --------------------------------------------------------------------------
   4. The details panel
   -------------------------------------------------------------------------- */

/* Turn a rating number into stars, e.g. 4 -> ★★★★☆ */
function starsFor(rating) {
  return "★★★★★".slice(0, rating) + "☆☆☆☆☆".slice(0, 5 - rating);
}

function showPlace(placeId) {
  selectedPlaceId = placeId;

  const place = getPlace(placeId);
  if (!place) return;

  const notes = getApprovedNotes(placeId);

  /* build the list of notes other people have left. */
  let noteHtml = "";
  if (notes.length === 0) {
    noteHtml = '<div class="empty">No notes here yet. Be the first.</div>';
  } else {
    notes.forEach(function (n) {
      noteHtml +=
        '<div class="note">' +
          '<div class="stars">' + starsFor(n.rating) + '</div>' +
          '<div>' + escapeHtml(n.text) + '</div>' +
          '<div class="meta">' +
            '<span>' + escapeHtml(n.author) + '</span>' +
            '<span>' + n.lang.toUpperCase() + '</span>' +
            (n.visibility === "limited" ? '<span class="pill pill-pending">limited</span>' : '') +
          '</div>' +
        '</div>';
    });
  }

  document.getElementById("panel").innerHTML =
    '<h2>' + escapeHtml(place.name) + '</h2>' +
    '<p><b>' + escapeHtml(place.type) + '</b>' +
      (place.eco ? ' &middot; <span style="color:#15803d;">climate-friendly</span>' : '') +
    '</p>' +
    '<p>' + escapeHtml(place.info) + '</p>' +

    '<h3 style="margin-top:18px;">Notes (' + notes.length + ')</h3>' +
    noteHtml +

    '<h3 style="margin-top:18px;">Add your note</h3>' +
    '<label for="noteRating">Rating</label>' +
    '<select id="noteRating">' +
      '<option value="5">★★★★★</option>' +
      '<option value="4" selected>★★★★☆</option>' +
      '<option value="3">★★★☆☆</option>' +
      '<option value="2">★★☆☆☆</option>' +
      '<option value="1">★☆☆☆☆</option>' +
    '</select>' +

    '<label for="noteText">Your note</label>' +
    '<textarea id="noteText" rows="3" placeholder="What should other participants know?"></textarea>' +

    '<label for="noteVisibility">Who can see it</label>' +
    '<select id="noteVisibility">' +
      '<option value="public">Everyone</option>' +
      '<option value="limited">Limited audience</option>' +
    '</select>' +

    '<button style="margin-top:12px;" onclick="submitNote()">Send for review</button>';
}

/* stop any html inside user text from being treated as markup */
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

/* --------------------------------------------------------------------------
   5. Sending a note
   -------------------------------------------------------------------------- */
function submitNote() {
  const text = document.getElementById("noteText").value.trim();

  if (text === "") {
    showToast("Write something first.");
    return;
  }

  const rating = parseInt(document.getElementById("noteRating").value, 10);
  const visibility = document.getElementById("noteVisibility").value;
  const author = getSession().name;

  const result = createNote(selectedPlaceId, text, rating, visibility, author);

  if (!result.ok) {
    /* The automatic screen rejected it outright. */
    showToast("Not sent: " + result.reason);
    return;
  }

  showToast("Sent. A moderator will review it shortly.");
  showPlace(selectedPlaceId);   /* redraw the panel, clearing the box */
}

/* --------------------------------------------------------------------------
   6. Dropping a note straight onto the map

   when u tap anywhere, the note attaches to the closest known place within 250 metres.
   -------------------------------------------------------------------------- */
function toggleNoteMode() {
  noteMode = !noteMode;

  const button = document.getElementById("noteModeBtn");
  button.textContent = noteMode ? "Cancel pinning" : "Start pinning";

  /* A crosshair cursor tells the user the map is waiting for a tap. */
  document.getElementById("map").style.cursor = noteMode ? "crosshair" : "";

  if (noteMode) showToast("Tap the map near the place you want to note.");
}

map.on("click", function (e) {
  if (!noteMode) return;

  const nearest = findNearestPlace(e.latlng.lat, e.latlng.lng, 250);

  if (nearest === null) {
    showToast("Nothing within 250 m. Tap closer to a pin.");
    return;
  }

  toggleNoteMode();              /* leave note mode */
  showPlace(nearest.id);         /* open that place, ready for a note */
  showToast("Snapped to " + nearest.name);
});

/* --------------------------------------------------------------------------
   7. Start
   -------------------------------------------------------------------------- */
refreshMarkers();
