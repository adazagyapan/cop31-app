/* ==========================================================================
   admin.js — the moderator's page.

   Two jobs: decide on notes waiting for review, and keep the place
   catalogue up to date.
   ========================================================================== */

/* Ordinary users who type the address get sent back to the map. */
if (requireAdmin()) {
  renderHeader("admin");
}

/* --------------------------------------------------------------------------
   1. Tabs
   -------------------------------------------------------------------------- */
function openTab(name) {
  const views = { queue: "viewQueue", places: "viewPlaces", all: "viewAll" };
  const tabs  = { queue: "tabQueue",  places: "tabPlaces",  all: "tabAll"  };

  for (const key in views) {
    document.getElementById(views[key]).style.display = key === name ? "block" : "none";
    document.getElementById(tabs[key]).classList.toggle("active", key === name);
  }
}

/* --------------------------------------------------------------------------
   2. Shared bits
   -------------------------------------------------------------------------- */
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function starsFor(rating) {
  return "★★★★★".slice(0, rating) + "☆☆☆☆☆".slice(0, 5 - rating);
}

function placeName(placeId) {
  const p = getPlace(placeId);
  return p ? p.name : "(place removed)";
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString() + " " + d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/* One note, drawn as a card also adds the approve/reject buttons. */
function noteCard(note, withActions) {
  const flag = note.flagReason
    ? '<div style="margin-top:8px;"><span class="pill pill-flagged">flagged</span> ' +
      '<span class="hint">' + escapeHtml(note.flagReason) + '</span></div>'
    : "";

  const actions = withActions
    ? '<div class="actions">' +
        '<button class="small" onclick="decide(\'' + note.id + '\', \'approved\')">Approve</button>' +
        '<button class="small danger" onclick="decide(\'' + note.id + '\', \'rejected\')">Reject</button>' +
      '</div>'
    : '<div class="actions">' +
        (note.status === "approved"
          ? '<button class="small ghost" onclick="decide(\'' + note.id + '\', \'pending\')">Pull back for review</button>'
          : '') +
      '</div>';

  return '<div class="card">' +
    '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">' +
      '<b>' + escapeHtml(placeName(note.placeId)) + '</b>' +
      '<span class="pill pill-' + note.status + '">' + note.status + '</span>' +
      '<span class="stars">' + starsFor(note.rating) + '</span>' +
    '</div>' +
    '<p style="margin-top:10px;">' + escapeHtml(note.text) + '</p>' +
    flag +
    '<div class="meta hint" style="margin-top:8px;">' +
      escapeHtml(note.author) + ' &middot; ' + note.lang.toUpperCase() +
      ' &middot; audience: ' + note.visibility +
      ' &middot; ' + formatDate(note.createdAt) +
    '</div>' +
    actions +
  '</div>';
}

/* --------------------------------------------------------------------------
   3. The moderation queue
   -------------------------------------------------------------------------- */
function renderQueue() {
  const pending = getPendingNotes();
  const box = document.getElementById("queueList");

  if (pending.length === 0) {
    box.innerHTML = '<div class="empty">Nothing waiting. New notes will appear here.</div>';
    return;
  }

  /* Flagged notes first — they need attention soonest. */
  pending.sort(function (a, b) {
    if (a.flagReason && !b.flagReason) return -1;
    if (!a.flagReason && b.flagReason) return 1;
    return 0;
  });

  box.innerHTML = pending.map(function (n) { return noteCard(n, true); }).join("");
}

/* Approve, reject, or pull a note back. */
function decide(noteId, status) {
  setNoteStatus(noteId, status, "");
  renderQueue();
  renderAll();

  const words = { approved: "Published.", rejected: "Rejected.", pending: "Back in the queue." };
  showToast(words[status]);
}

/* --------------------------------------------------------------------------
   4. Every note, whatever its status
   -------------------------------------------------------------------------- */
function renderAll() {
  const notes = getNotes();
  const box = document.getElementById("allList");

  if (notes.length === 0) {
    box.innerHTML = '<div class="empty">No notes yet. Leave one on the map to see it here.</div>';
    return;
  }

  /* Newest first. */
  const sorted = notes.slice().reverse();
  box.innerHTML = sorted.map(function (n) { return noteCard(n, false); }).join("");
}

/* --------------------------------------------------------------------------
   5. Places
   -------------------------------------------------------------------------- */
function renderPlaces() {
  const places = getPlaces();

  let rows = "";
  places.forEach(function (p) {
    rows +=
      '<tr>' +
        '<td><b>' + escapeHtml(p.name) + '</b><br><span class="hint">' + escapeHtml(p.type) + '</span></td>' +
        '<td>' + (p.layer === "cop31" ? "COP31" : "Tourism") + '</td>' +
        '<td>' + (p.eco ? "Yes" : "—") + '</td>' +
        '<td class="hint">' + p.lat.toFixed(4) + ', ' + p.lng.toFixed(4) + '</td>' +
        '<td><button class="small danger" onclick="handleDeletePlace(\'' + p.id + '\')">Remove</button></td>' +
      '</tr>';
  });

  document.getElementById("placeList").innerHTML =
    '<table class="table">' +
      '<tr><th>Place</th><th>Layer</th><th>Climate-friendly</th><th>Coordinates</th><th></th></tr>' +
      rows +
    '</table>';
}

function handleAddPlace() {
  const name = document.getElementById("pName").value.trim();
  const type = document.getElementById("pType").value.trim();
  const lat  = parseFloat(document.getElementById("pLat").value);
  const lng  = parseFloat(document.getElementById("pLng").value);
  const info = document.getElementById("pInfo").value.trim();

  if (name === "" || type === "") {
    showToast("A place needs a name and a type.");
    return;
  }

  if (isNaN(lat) || isNaN(lng)) {
    showToast("Enter both coordinates as numbers.");
    return;
  }

  /* Keep new places inside Turkey — a rough sanity check. */
  if (lat < 35.8 || lat > 42.1 || lng < 25.6 || lng > 44.8) {
    showToast("Those coordinates fall outside Turkey.");
    return;
  }

  addPlace({
    name: name,
    type: type,
    layer: document.getElementById("pLayer").value,
    eco: document.getElementById("pEco").value === "yes",
    info: info,
    lat: lat,
    lng: lng
  });

  /* Clear the form. */
  ["pName", "pType", "pLat", "pLng", "pInfo"].forEach(function (id) {
    document.getElementById(id).value = "";
  });

  renderPlaces();
  showToast("Added. It's on the map now.");
}

function handleDeletePlace(id) {
  if (!confirm("Remove this place from the map?")) return;
  deletePlace(id);
  renderPlaces();
  renderQueue();
  renderAll();
  showToast("Removed.");
}

/* --------------------------------------------------------------------------
   6. Reset
   -------------------------------------------------------------------------- */
function handleReset() {
  if (!confirm("Put the demo back to its starting places and clear every note?")) return;
  resetDemoData();
  renderQueue();
  renderAll();
  renderPlaces();
  showToast("Demo data reset.");
}

/* --------------------------------------------------------------------------
   7. Start
   -------------------------------------------------------------------------- */
renderQueue();
renderAll();
renderPlaces();
