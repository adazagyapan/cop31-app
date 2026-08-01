
/* --------------------------------------------------------------------------
   1. The session so who is signed in right now
   -------------------------------------------------------------------------- */

/* Returns { email, name, role } or null if nobody is signed in. */
function getSession() {
  return readStore(STORE.session, null);
}

function isAdmin() {
  const s = getSession();
  return s !== null && s.role === "admin";
}

/* --------------------------------------------------------------------------
   2. Signing in and out
   -------------------------------------------------------------------------- */

/* Check the details against the account list. Returns true if they match. */
function login(email, password) {
  const found = USERS.find(function (u) {
    return u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password;
  });

  if (!found) return false;

  writeStore(STORE.session, { email: found.email, name: found.name, role: found.role });
  return true;
}

function logout() {
  localStorage.removeItem(STORE.session);
  window.location.href = "index.html";
}

/* --------------------------------------------------------------------------
   3. Page guards
   -------------------------------------------------------------------------- */

/* Any signed-in user may continue */
function requireLogin() {
  if (getSession() === null) {
    window.location.href = "index.html";
    return false;
  }
  return true;
}

/* Only admins may continue. */
function requireAdmin() {
  if (!requireLogin()) return false;

  if (!isAdmin()) {
    alert("That page is for moderators only.");
    window.location.href = "map.html";
    return false;
  }
  return true;
}

/* --------------------------------------------------------------------------
   4. The header
   -------------------------------------------------------------------------- */
function renderHeader(currentPage) {
  const session = getSession();
  if (!session) return;

  const header = document.getElementById("siteHeader");
  if (!header) return;

  /* Moderators get an extra link; ordinary users don't see it at all. */
  const adminLink = session.role === "admin" && currentPage !== "admin"
    ? '<a href="admin.html">Moderation</a>'
    : "";

  const mapLink = currentPage !== "map"
    ? '<a href="map.html">Map</a>'
    : "";

  header.innerHTML =
    '<span class="brand">COP31 Türkiye</span>' +
    '<nav>' +
      mapLink +
      adminLink +
      '<span class="who">' + session.name +
        ' <span class="role-tag">' + session.role + '</span></span>' +
      '<button class="ghost small" onclick="logout()">Sign out</button>' +
    '</nav>';
}

/* --------------------------------------------------------------------------
   5. a short message at the bottom of the screen
   -------------------------------------------------------------------------- */
let toastTimer = null;

function showToast(message) {
  let el = document.getElementById("toast");

  /* Create the toast element the first time it's needed. */
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    document.body.appendChild(el);
  }

  el.textContent = message;
  el.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2600);
}
