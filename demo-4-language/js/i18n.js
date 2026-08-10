
const LANG_KEY = "cop31_lang";

const TEXT = {
  /* --- shared --- */
  brand:            { en: "COP31 Türkiye",            tr: "COP31 Türkiye" },
  nav_map:          { en: "Map",                       tr: "Harita" },
  nav_moderation:   { en: "Moderation",                tr: "Moderasyon" },
  nav_signout:      { en: "Sign out",                  tr: "Çıkış yap" },
  role_admin:       { en: "moderator",                 tr: "moderatör" },
  role_user:        { en: "delegate",                  tr: "katılımcı" },

  /* --- login page --- */
  login_tagline:    { en: "Map-based guide to the conference and the city.",
                      tr: "Konferans ve şehir için harita tabanlı rehber." },
  login_email:      { en: "Email",                     tr: "E-posta" },
  login_password:   { en: "Password",                  tr: "Şifre" },
  login_submit:     { en: "Sign in",                   tr: "Giriş yap" },
  login_demo:       { en: "Demo accounts",             tr: "Demo hesaplar" },
  login_demo_admin: { en: "Moderator",                 tr: "Moderatör" },
  login_demo_user:  { en: "Delegate",                  tr: "Katılımcı" },
  login_err_empty:  { en: "Enter both your email and password.",
                      tr: "Hem e-postanızı hem şifrenizi girin." },
  login_err_wrong:  { en: "That email and password don't match an account.",
                      tr: "Bu e-posta ve şifre bir hesapla eşleşmiyor." },

  /* --- map page: sidebar --- */
  layers_title:     { en: "Layers",                    tr: "Katmanlar" },
  layer_tourism:    { en: "Tourism & city life",       tr: "Turizm ve şehir yaşamı" },
  layer_cop31:      { en: "COP31 operations",          tr: "COP31 operasyon hattı" },
  layer_eco:        { en: "Climate-friendly only",     tr: "Sadece iklim dostu" },
  note_section:     { en: "Leave a note",              tr: "Not bırak" },
  note_hint:        { en: "Pin your impression of a place or a session to the map.",
                      tr: "Bir mekan veya oturum hakkındaki izlenimini haritaya iğnele." },
  note_start:       { en: "Start pinning",             tr: "İğnelemeye başla" },
  note_cancel:      { en: "Cancel pinning",            tr: "İğnelemeyi iptal et" },
  moderation_hint:  { en: "Notes are checked by a moderator before anyone else sees them.",
                      tr: "Notlar, başkaları görmeden önce bir moderatör tarafından incelenir." },

  /* --- map page: panel --- */
  panel_empty:      { en: "Pick a pin on the map to see what's there.",
                      tr: "Ne olduğunu görmek için haritadan bir iğne seçin." },
  panel_eco:        { en: "climate-friendly",          tr: "iklim dostu" },
  panel_notes:      { en: "Notes",                     tr: "Notlar" },
  panel_no_notes:   { en: "No notes here yet. Be the first.",
                      tr: "Burada henüz not yok. İlk siz olun." },
  panel_add_note:   { en: "Add your note",             tr: "Notunu ekle" },
  panel_rating:     { en: "Rating",                    tr: "Puan" },
  panel_your_note:  { en: "Your note",                 tr: "Notunuz" },
  panel_note_ph:    { en: "What should other participants know?",
                      tr: "Diğer katılımcılar ne bilmeli?" },
  panel_audience:   { en: "Who can see it",            tr: "Kimler görebilir" },
  panel_everyone:   { en: "Everyone",                  tr: "Herkes" },
  panel_limited:    { en: "Limited audience",          tr: "Sınırlı kitle" },
  panel_send:       { en: "Send for review",           tr: "İncelemeye gönder" },
  pill_limited:     { en: "limited",                   tr: "sınırlı" },
  note_translate:   { en: "Translate",                 tr: "Çevir" },
  note_translated:  { en: "machine-translated",        tr: "makine çevirisi" },
  note_show_orig:   { en: "show original",             tr: "orijinali göster" },
  note_show_trans:  { en: "show translation",          tr: "çeviriyi göster" },
  note_translating: { en: "Translating…",              tr: "Çevriliyor…" },
  note_tr_unavail:  { en: "Automatic translation isn't available in this browser. Connect a translation service to enable it everywhere.",
                      tr: "Otomatik çeviri bu tarayıcıda kullanılamıyor. Her yerde etkinleştirmek için bir çeviri servisi bağlayın." },

  /* --- map page: messages --- */
  toast_empty_note: { en: "Write something first.",    tr: "Önce bir şeyler yazın." },
  toast_sent:       { en: "Sent. A moderator will review it shortly.",
                      tr: "Gönderildi. Bir moderatör kısa süre içinde inceleyecek." },
  toast_blocked:    { en: "Not sent:",                 tr: "Gönderilmedi:" },
  toast_tap_map:    { en: "Tap the map near the place you want to note.",
                      tr: "Not bırakmak istediğiniz yerin yakınına dokunun." },
  toast_too_far:    { en: "Nothing within 250 m. Tap closer to a pin.",
                      tr: "250 m içinde bir yer yok. Bir iğneye daha yakın dokunun." },
  toast_snapped:    { en: "Snapped to",                tr: "Şuraya bağlandı:" },

  /* --- automatic screening reasons --- */
  screen_contact:   { en: "Contains what looks like personal contact details.",
                      tr: "Kişisel iletişim bilgisi gibi görünen içerik var." },
  screen_language:  { en: "Contains language that breaks the community rules.",
                      tr: "Topluluk kurallarını ihlal eden ifadeler var." },
  screen_wording:   { en: "Wording flagged for a closer look.",
                      tr: "İfade, daha yakından bakılmak üzere işaretlendi." },
  screen_spam:      { en: "Looks like spam.",          tr: "Spam gibi görünüyor." },

  /* --- venue zones --- */
  zone_blue:        { en: "Blue Zone — plenary",       tr: "Mavi Bölge — genel kurul" },
  zone_green:       { en: "Green Zone — side events",  tr: "Yeşil Bölge — yan etkinlikler" },

  /* --- admin: tabs and sections --- */
  tab_queue:        { en: "Notes awaiting review",     tr: "İnceleme bekleyen notlar" },
  tab_places:       { en: "Places",                    tr: "Mekanlar" },
  tab_all:          { en: "All notes",                 tr: "Tüm notlar" },
  admin_queue_note: { en: "Notes reach this queue after the automatic screen. Anything it blocked outright never arrives here. Approving a note publishes it at the audience its author chose.",
                      tr: "Notlar otomatik taramadan sonra bu kuyruğa gelir. Doğrudan engellenenler buraya hiç ulaşmaz. Onaylanan not, yazarının seçtiği kitleye yayımlanır." },
  admin_all_note:   { en: "The full record, including notes already approved or rejected. Approved notes can be pulled back for review if someone reports them.",
                      tr: "Onaylanmış veya reddedilmiş notlar dahil tüm kayıt. Onaylı bir not şikayet edilirse yeniden incelemeye alınabilir." },
  admin_queue_empty:{ en: "Nothing waiting. New notes will appear here.",
                      tr: "Bekleyen yok. Yeni notlar burada görünecek." },
  admin_all_empty:  { en: "No notes yet. Leave one on the map to see it here.",
                      tr: "Henüz not yok. Haritada bir not bırakın, burada görünsün." },

  /* --- admin: place form --- */
  form_add_place:   { en: "Add a place",               tr: "Mekan ekle" },
  form_name:        { en: "Name",                      tr: "Ad" },
  form_type:        { en: "Type",                      tr: "Tür" },
  form_lat:         { en: "Latitude",                  tr: "Enlem" },
  form_lng:         { en: "Longitude",                 tr: "Boylam" },
  form_layer:       { en: "Layer",                     tr: "Katman" },
  form_eco:         { en: "Climate-friendly",          tr: "İklim dostu" },
  form_yes:         { en: "Yes",                       tr: "Evet" },
  form_no:          { en: "No",                        tr: "Hayır" },
  form_desc:        { en: "Description",               tr: "Açıklama" },
  form_desc_ph:     { en: "What should visitors know about it?",
                      tr: "Ziyaretçiler bu mekan hakkında ne bilmeli?" },
  form_submit:      { en: "Add place",                 tr: "Mekanı ekle" },
  form_catalogue:   { en: "Catalogue",                 tr: "Katalog" },
  col_place:        { en: "Place",                     tr: "Mekan" },
  col_coords:       { en: "Coordinates",               tr: "Koordinatlar" },
  btn_remove:       { en: "Remove",                    tr: "Kaldır" },

  /* --- admin: actions and messages --- */
  btn_approve:      { en: "Approve",                   tr: "Onayla" },
  btn_reject:       { en: "Reject",                    tr: "Reddet" },
  btn_pullback:     { en: "Pull back for review",      tr: "İncelemeye geri al" },
  status_pending:   { en: "pending",                   tr: "beklemede" },
  status_approved:  { en: "approved",                  tr: "onaylı" },
  status_rejected:  { en: "rejected",                  tr: "reddedildi" },
  status_flagged:   { en: "flagged",                   tr: "işaretli" },
  meta_audience:    { en: "audience:",                 tr: "kitle:" },
  toast_published:  { en: "Published.",                tr: "Yayımlandı." },
  toast_rejected:   { en: "Rejected.",                 tr: "Reddedildi." },
  toast_requeued:   { en: "Back in the queue.",        tr: "Kuyruğa geri alındı." },
  toast_place_added:{ en: "Added. It's on the map now.", tr: "Eklendi. Artık haritada." },
  toast_removed:    { en: "Removed.",                  tr: "Kaldırıldı." },
  err_place_fields: { en: "A place needs a name and a type.",
                      tr: "Bir mekanın adı ve türü olmalı." },
  err_coords_num:   { en: "Enter both coordinates as numbers.",
                      tr: "Her iki koordinatı da sayı olarak girin." },
  err_coords_range: { en: "Those coordinates fall outside Turkey.",
                      tr: "Bu koordinatlar Türkiye dışında kalıyor." },
  confirm_remove:   { en: "Remove this place from the map?",
                      tr: "Bu mekan haritadan kaldırılsın mı?" },
  confirm_reset:    { en: "Put the demo back to its starting places and clear every note?",
                      tr: "Demo başlangıç mekanlarına dönsün ve tüm notlar silinsin mi?" },
  reset_label:      { en: "Demo data lives in this browser only.",
                      tr: "Demo verileri yalnızca bu tarayıcıda tutulur." },
  reset_button:     { en: "Reset demo data",           tr: "Demo verilerini sıfırla" },
  toast_reset:      { en: "Demo data reset.",          tr: "Demo verileri sıfırlandı." },
  admin_only:       { en: "That page is for moderators only.",
                      tr: "Bu sayfa yalnızca moderatörler içindir." }
};


function getLang() {
  const saved = localStorage.getItem(LANG_KEY);
  if (saved === "en" || saved === "tr") return saved;
  return navigator.language && navigator.language.startsWith("tr") ? "tr" : "en";
}

function setLang(lang) {
  localStorage.setItem(LANG_KEY, lang);
  window.location.reload();   /* redraw the page in the new language */
}

function toggleLang() {
  setLang(getLang() === "en" ? "tr" : "en");
}

function t(key) {
  const entry = TEXT[key];
  if (!entry) return key;
  return entry[getLang()] || entry.en;
}

function applyTranslations() {
  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    el.textContent = t(el.getAttribute("data-i18n"));
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
    el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
  });

  document.documentElement.lang = getLang();
}
