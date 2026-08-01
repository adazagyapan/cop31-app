/* --------------------------------------------------------------------------
   1. Storage keys and helpers
   -------------------------------------------------------------------------- */
const STORE = {
  places:  "cop31_places",
  notes:   "cop31_notes",
  session: "cop31_session"
};

/* read a value from storage, return fallback if nothing is saved yet. */
function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.error("Could not read storage:", err);
    return fallback;
  }
}

/* write a value to storage */
function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error("Could not write storage:", err);
  }
}

/* make a simple unique id */
function makeId(prefix) {
  return prefix + "_" + Math.random().toString(36).slice(2, 8);
}

/* --------------------------------------------------------------------------
   2. Accounts but only on frontend for le demo
   -------------------------------------------------------------------------- */
const USERS = [
  { email: "admin@cop31.org", password: "admin123", name: "Moderator",   role: "admin" },
  { email: "user@cop31.org",  password: "user123",  name: "Delegate",    role: "user"  },
  { email: "press@cop31.org", password: "press123", name: "Press Badge", role: "user"  }
];

/* --------------------------------------------------------------------------
   3. Core places which i added for reference for now, will be expanded by admins
   -------------------------------------------------------------------------- */
const SEED_PLACES = [
  { id: "p_expo",   name: "Antalya Expo Center",  type: "COP31 venue",      layer: "cop31",
    info: "Main venue. Plenary sessions and daily briefings.", lat: 36.9402, lng: 30.8164, eco: true },

  { id: "p_hallb",  name: "Side Event Kinda Venue", type: "COP31 venue",      layer: "cop31",
    info: "Side events and NGO pavilions.",                    lat: 36.9418, lng: 30.8188, eco: true },

  { id: "p_press",  name: "Another Kinda Venue IDK",         type: "COP31 venue",      layer: "cop31",
    info: "Accreditation desk and briefing room.",             lat: 36.9389, lng: 30.8145, eco: false },

  { id: "p_cafe",   name: "Cart Curt Café",      type: "Vegan restaurant", layer: "tourism",
    info: "Plant-based menu, ten minutes from the venue.",     lat: 36.9365, lng: 30.8210, eco: true },

  { id: "p_hotel",  name: "Zart Zurt Stay",        type: "Eco-hotel",        layer: "tourism",
    info: "Low-energy certified hotel with transit access.",   lat: 36.9440, lng: 30.8100, eco: true },

  { id: "p_museum", name: "Bişey Museum", type: "Museum",           layer: "tourism",
    info: "Regional history and culture exhibits.",            lat: 36.9330, lng: 30.8180, eco: false },

  { id: "p_market", name: "Market", type: "Local business",   layer: "tourism",
    info: "Local produce, mornings only.",                     lat: 36.9375, lng: 30.8125, eco: true }
];

/* --------------------------------------------------------------------------
   4. Reading and writing places
   -------------------------------------------------------------------------- */
function getPlaces() {
  return readStore(STORE.places, SEED_PLACES);
}

function savePlaces(places) {
  writeStore(STORE.places, places);
}

function getPlace(id) {
  return getPlaces().find(function (p) { return p.id === id; }) || null;
}

function addPlace(place) {
  const places = getPlaces();
  place.id = makeId("p");
  places.push(place);
  savePlaces(places);
  return place;
}

function deletePlace(id) {
  savePlaces(getPlaces().filter(function (p) { return p.id !== id; }));
}

/* --------------------------------------------------------------------------
   5. Reading and writing notes
   -------------------------------------------------------------------------- */
function getNotes() {
  return readStore(STORE.notes, []);
}

function saveNotes(notes) {
  writeStore(STORE.notes, notes);
}

/* All approved notes for one place which is what visitors see */
function getApprovedNotes(placeId) {
  return getNotes().filter(function (n) {
    return n.placeId === placeId && n.status === "approved";
  });
}

/* Everything waiting for a moderator, newest last */
function getPendingNotes() {
  return getNotes().filter(function (n) { return n.status === "pending"; });
}

/* Change one note's status. Used by the admin page. */
function setNoteStatus(noteId, status, reason) {
  const notes = getNotes();
  const note = notes.find(function (n) { return n.id === noteId; });
  if (!note) return;
  note.status = status;
  note.decisionReason = reason || "";
  saveNotes(notes);
}

/* --------------------------------------------------------------------------
   6. Auto pre-screening for bad bad words
   -------------------------------------------------------------------------- */
const BLOCK_WORDS = ["idiot", "hate", "kill", "aptal", "salak"];  /* clear violations */
const FLAG_WORDS  = ["scam", "fake", "stupid", "dolandırıcı"];    /* needs a closer look */

/* Very rough language guess: Turkish-only letters mean Turkish. */
function detectLanguage(text) {
  return /[çğıöşüÇĞİÖŞÜ]/.test(text) ? "tr" : "en";
}

function screenNote(text) {
  const lower = text.toLowerCase();

  /* Looks like contact details being shared publicly. */
  if (/\b[\w.+-]+@[\w-]+\.[\w.]+\b/.test(text) || /\+?\d[\d\s-]{8,}/.test(text)) {
    return { action: "block", reason: "Contains what looks like personal contact details." };
  }

  for (let i = 0; i < BLOCK_WORDS.length; i++) {
    if (lower.includes(BLOCK_WORDS[i])) {
      return { action: "block", reason: "Contains language that breaks the community rules." };
    }
  }

  for (let i = 0; i < FLAG_WORDS.length; i++) {
    if (lower.includes(FLAG_WORDS[i])) {
      return { action: "flag", reason: "Wording flagged for a closer look." };
    }
  }

  /* Same character repeated many times, or all capitals — usually spam. */
  if (/(.)\1{6,}/.test(text) || (text.length > 20 && text === text.toUpperCase())) {
    return { action: "flag", reason: "Looks like spam." };
  }

  return { action: "pass", reason: "" };
}

/* --------------------------------------------------------------------------
   7. Creating a note (the signature feature)
   -------------------------------------------------------------------------- */
function createNote(placeId, text, rating, visibility, authorName) {
  const screen = screenNote(text);

  if (screen.action === "block") {
    return { ok: false, reason: screen.reason };
  }

  const note = {
    id:         makeId("note"),
    placeId:    placeId,
    text:       text,
    rating:     rating,
    visibility: visibility,          /* "public" or "limited" */
    status:     "pending",           /* always starts pending */
    flagReason: screen.action === "flag" ? screen.reason : "",
    author:     authorName,
    lang:       detectLanguage(text),
    createdAt:  new Date().toISOString()
  };

  const notes = getNotes();
  notes.push(note);
  saveNotes(notes);

  return { ok: true, note: note };
}

/* --------------------------------------------------------------------------
   8. Distance between two points in metres
   -------------------------------------------------------------------------- */
function distanceMetres(lat1, lng1, lat2, lng2) {
  const R = 6371000;                                   /* Earth's radius */
  const toRad = Math.PI / 180;
  const x = (lng2 - lng1) * toRad * Math.cos((lat1 + lat2) / 2 * toRad);
  const y = (lat2 - lat1) * toRad;
  return Math.sqrt(x * x + y * y) * R;
}

/* Nearest place to a point, but only if it's within maxMetres */
function findNearestPlace(lat, lng, maxMetres) {
  let best = null;
  let bestDistance = Infinity;

  getPlaces().forEach(function (p) {
    const d = distanceMetres(lat, lng, p.lat, p.lng);
    if (d < bestDistance) {
      bestDistance = d;
      best = p;
    }
  });

  return bestDistance <= maxMetres ? best : null;
}

/* --------------------------------------------------------------------------
   9. Reset demo data
   -------------------------------------------------------------------------- */
function resetDemoData() {
  localStorage.removeItem(STORE.places);
  localStorage.removeItem(STORE.notes);
}
