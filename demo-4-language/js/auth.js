
function getSession() {
  return readStore(STORE.session, null);
}

function isAdmin() {
  const s = getSession();
  return s !== null && s.role === "admin";
}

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

function requireLogin() {
  if (getSession() === null) {
    window.location.href = "index.html";
    return false;
  }
  return true;
}

function requireAdmin() {
  if (!requireLogin()) return false;

  if (!isAdmin()) {
    alert(t("admin_only"));
    window.location.href = "map.html";
    return false;
  }
  return true;
}

function renderHeader(currentPage) {
  const session = getSession();
  if (!session) return;

  const header = document.getElementById("siteHeader");
  if (!header) return;

  const adminLink = session.role === "admin" && currentPage !== "admin"
    ? '<a href="admin.html">' + t("nav_moderation") + '</a>'
    : "";

  const mapLink = currentPage !== "map"
    ? '<a href="map.html">' + t("nav_map") + '</a>'
    : "";

  const otherLang = getLang() === "en" ? "TR" : "EN";

  header.innerHTML =
    '<span class="brand">' + t("brand") + '</span>' +
    '<nav>' +
      mapLink +
      adminLink +
      '<span class="who">' + session.name +
        ' <span class="role-tag">' + t("role_" + session.role) + '</span></span>' +
      '<button class="ghost small" onclick="toggleLang()" title="English / Türkçe">' + otherLang + '</button>' +
      '<button class="ghost small" onclick="logout()">' + t("nav_signout") + '</button>' +
    '</nav>';
}

let toastTimer = null;

function showToast(message) {
  let el = document.getElementById("toast");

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
