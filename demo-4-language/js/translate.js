
const TRANSLATE_PROXY_URL = "";

const USE_MYMEMORY_FALLBACK = true;
const MYMEMORY_EMAIL = "";
 
async function onDeviceAvailable(source, target) {
  if (typeof self === "undefined" || !("Translator" in self)) return false;
  try {
    const status = await self.Translator.availability({
      sourceLanguage: source,
      targetLanguage: target
    });
    return status === "available";
  } catch (err) {
    return false;
  }
}
 
async function translateOnDevice(text, source, target) {
  const translator = await self.Translator.create({
    sourceLanguage: source,
    targetLanguage: target
  });
  return await translator.translate(text);
}
 
/* cloud proxy */
async function translateViaProxy(text, source, target) {
  if (!TRANSLATE_PROXY_URL) return null;
  try {
    const res = await fetch(TRANSLATE_PROXY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text, source: source, target: target })
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.translation || null;
  } catch (err) {
    console.error("Translation proxy failed:", err);
    return null;
  }
}
 
async function translateViaMyMemory(text, source, target) {
  if (!USE_MYMEMORY_FALLBACK) return null;
  try {
    const params = new URLSearchParams({
      q: text.slice(0, 500),               /* the API takes up to 500 bytes */
      langpair: source + "|" + target
    });
    if (MYMEMORY_EMAIL) params.set("de", MYMEMORY_EMAIL);
 
    const res = await fetch("https://api.mymemory.translated.net/get?" + params.toString());
    if (!res.ok) return null;
 
    const data = await res.json();
    if (data.responseStatus !== 200) {
      console.warn("MyMemory said:", data.responseDetails);
      return null;                         
    }
    return data.responseData.translatedText || null;
  } catch (err) {
    console.error("MyMemory translation failed:", err);
    return null;
  }
}
 
async function translateText(text, source, target) {
  if (source === target) return text;
 
  if (await onDeviceAvailable(source, target)) {
    try {
      return await translateOnDevice(text, source, target);
    } catch (err) {
    }
  }
 
  const viaProxy = await translateViaProxy(text, source, target);
  if (viaProxy !== null) return viaProxy;
 
  const viaMyMemory = await translateViaMyMemory(text, source, target);
  if (viaMyMemory !== null) return viaMyMemory;
 
  console.warn("No translation method returned a result for " + source + " -> " + target + ".");
  return null;
}
 
async function translationPossible(source, target) {
  if (source === target) return false;
  if (await onDeviceAvailable(source, target)) return true;
  if (TRANSLATE_PROXY_URL) return true;
  return USE_MYMEMORY_FALLBACK;
}
 
async function translateDiagnostics() {
  const hasApi = typeof self !== "undefined" && "Translator" in self;
  console.log("Secure context:", window.isSecureContext, "| protocol:", location.protocol);
  console.log("Built-in Translator API present:", hasApi);
  console.log("Cloud proxy configured:", TRANSLATE_PROXY_URL || "no");
  console.log("MyMemory fallback on:", USE_MYMEMORY_FALLBACK);
  if (hasApi) {
    try {
      console.log("tr -> en on-device:", await self.Translator.availability({ sourceLanguage: "tr", targetLanguage: "en" }));
      console.log("en -> tr on-device:", await self.Translator.availability({ sourceLanguage: "en", targetLanguage: "tr" }));
    } catch (err) {
      console.log("on-device availability check failed:", err);
    }
  }
}