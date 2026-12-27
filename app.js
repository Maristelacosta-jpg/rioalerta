const cities = {
  "porto-alegre": { name: "Porto Alegre", center: [-30.0346, -51.2177] },
  "recife": { name: "Recife", center: [-8.0476, -34.8770] },
  "manaus": { name: "Manaus", center: [-3.1190, -60.0217] },
  "sao-paulo": { name: "Sao Paulo", center: [-23.5505, -46.6333] },
  "brasilia": { name: "Brasilia", center: [-15.7939, -47.8828] }
};

const labels = {
  danger: "Risco imediato",
  rising: "Agua subindo rapido",
  blocked: "Rua alagada",
  safe: "Area segura"
};

const portoAlegreNeighborhoods = [
  { name: "Praia de Belas", note: "Perto da Orla do Guaíba." },
  { name: "Menino Deus", note: "Próximo à orla." },
  { name: "Cristal", note: "Às margens do Guaíba." },
  { name: "Tristeza", note: "Bairro da Zona Sul próximo à água." },
  { name: "Vila Assunção", note: "Bairro residencial junto ao Guaíba." },
  { name: "Ipanema", note: "Possui praia de água doce." },
  { name: "Espírito Santo", note: "Próximo à orla da Zona Sul." },
  { name: "Guarujá", note: "Região residencial próxima ao Guaíba." }
];

let selectedType = null;
let selectedPosition = null;
let installPrompt = null;
const citySelect = document.getElementById("citySelect");

const savedCity = localStorage.getItem("rioalerta-city");
if (savedCity && cities[savedCity]) citySelect.value = savedCity;

const map = document.getElementById("map");

function renderNeighborhoods() {
  const list = document.getElementById("neighborhoodList");
  list.replaceChildren();
  for (const neighborhood of portoAlegreNeighborhoods) {
    const item = document.createElement("article");
    item.className = "neighborhood-item";
    const name = document.createElement("strong");
    name.textContent = neighborhood.name;
    const note = document.createElement("small");
    note.textContent = neighborhood.note;
    item.append(name, note);
    list.append(item);
  }
}

function mapPoint(alert) {
  const city = cities[citySelect.value];
  const deltaLat = (alert.lat - city.center[0]) * 5500;
  const deltaLng = (alert.lng - city.center[1]) * 3600;
  return {
    x: Math.max(24, Math.min(map.clientWidth - 24, map.clientWidth / 2 + deltaLng)),
    y: Math.max(24, Math.min(map.clientHeight - 24, map.clientHeight / 2 - deltaLat))
  };
}

function alertIcon(type) {
  const colors = { danger: "#d95b4b", rising: "#ef8a32", blocked: "#6487ad", safe: "#18a999" };
  const symbols = { danger: "!", rising: "↑", blocked: "×", safe: "✓" };
  const marker = document.createElement("button");
  marker.className = "map-marker";
  marker.style.background = colors[type];
  marker.title = labels[type];
  marker.setAttribute("aria-label", labels[type]);
  const symbol = document.createElement("span");
  symbol.textContent = symbols[type];
  marker.append(symbol);
  return marker;
}

function showCurrentPosition(lat, lng) {
  map.querySelectorAll(".map-current").forEach(marker => marker.remove());
  const point = mapPoint({ lat, lng });
  const marker = document.createElement("span");
  marker.className = "map-current";
  marker.style.left = point.x + "px";
  marker.style.top = point.y + "px";
  map.append(marker);
}

function getAlerts() {
  try { return JSON.parse(localStorage.getItem("rioalerta-alerts") || "[]"); }
  catch { return []; }
}

function saveAlerts(alerts) {
  localStorage.setItem("rioalerta-alerts", JSON.stringify(alerts));
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => { toast.hidden = true; }, 3500);
}

function seedAlerts(cityId) {
  const existing = getAlerts();
  if (existing.some(alert => alert.city === cityId)) return;
  const city = cities[cityId];
  const seed = {
    id: "seed-" + cityId,
    type: "rising",
    city: cityId,
    location: "Proximo ao rio",
    details: "Relato comunitario de exemplo",
    lat: city.center[0] + 0.004,
    lng: city.center[1] + 0.006,
    createdAt: Date.now() - 12 * 60 * 1000
  };
  existing.push(seed);
  saveAlerts(existing);
}

function formatTime(timestamp) {
  const minutes = Math.max(1, Math.floor((Date.now() - timestamp) / 60000));
  if (minutes < 60) return "Ha " + minutes + " min";
  return "Ha " + Math.floor(minutes / 60) + " h";
}

function render() {
  const cityId = citySelect.value;
  seedAlerts(cityId);
  const alerts = getAlerts().filter(alert => alert.city === cityId);
  map.querySelectorAll(".map-marker, .map-current").forEach(marker => marker.remove());

  for (const alert of alerts) {
    if (typeof alert.lat !== "number") continue;
    const point = mapPoint(alert);
    const marker = alertIcon(alert.type);
    marker.style.left = (point.x - 14) + "px";
    marker.style.top = (point.y - 14) + "px";
    marker.addEventListener("click", () => showToast(labels[alert.type] + " - " + (alert.location || "Local nao informado")));
    map.append(marker);
  }

  const feed = document.getElementById("alertFeed");
  feed.replaceChildren();
  if (!alerts.length) {
    const empty = document.createElement("p");
    empty.className = "feed-empty";
    empty.textContent = "Nenhum alerta nesta cidade.";
    feed.append(empty);
  }
  for (const alert of [...alerts].sort((a, b) => b.createdAt - a.createdAt).slice(0, 6)) {
    const item = document.createElement("article");
    item.className = "feed-item " + alert.type;
    const title = document.createElement("strong");
    title.textContent = labels[alert.type];
    const place = document.createElement("small");
    place.textContent = (alert.location || "Local nao informado") + " · " + formatTime(alert.createdAt);
    item.append(title, place);
    feed.append(item);
  }

  document.getElementById("activeAlerts").textContent = alerts.filter(a => a.type !== "safe").length + " na sua area";
  document.getElementById("communityCount").textContent = alerts.length + " relatando";
  localStorage.setItem("rioalerta-city", cityId);
}

citySelect.addEventListener("change", render);

document.querySelectorAll(".alert-action").forEach(button => {
  button.addEventListener("click", () => {
    selectedType = button.dataset.type;
    document.getElementById("modalTitle").textContent = labels[selectedType];
    document.getElementById("alertModal").hidden = false;
  });
});

document.getElementById("closeModal").addEventListener("click", () => {
  document.getElementById("alertModal").hidden = true;
});

document.getElementById("alertModal").addEventListener("click", event => {
  if (event.target.id === "alertModal") event.currentTarget.hidden = true;
});

function requestLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("Localizacao nao suportada"));
    navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000 });
  });
}

document.getElementById("sendAlert").addEventListener("click", async () => {
  const locationReference = document.getElementById("locationReference").value.trim();
  const details = document.getElementById("alertDetails").value.trim();
  let position = selectedPosition;
  if (!position) {
    try { position = await requestLocation(); }
    catch { position = null; }
  }
  const cityId = citySelect.value;
  const city = cities[cityId];
  const alert = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    type: selectedType,
    city: cityId,
    location: locationReference || "Local informado pela comunidade",
    details,
    lat: position ? position.coords.latitude : city.center[0] + (Math.random() - .5) * .012,
    lng: position ? position.coords.longitude : city.center[1] + (Math.random() - .5) * .012,
    createdAt: Date.now()
  };
  const alerts = getAlerts();
  alerts.push(alert);
  saveAlerts(alerts);
  document.getElementById("locationReference").value = "";
  document.getElementById("alertDetails").value = "";
  document.getElementById("alertModal").hidden = true;
  selectedPosition = null;
  render();
  showToast("Alerta enviado para esta comunidade.");

  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("RioAlerta", { body: labels[selectedType] + " · " + alert.location });
  }
});

document.getElementById("locateButton").addEventListener("click", async () => {
  try {
    const position = await requestLocation();
    selectedPosition = position;
    const latlng = [position.coords.latitude, position.coords.longitude];
    showCurrentPosition(latlng[0], latlng[1]);
    showToast("Sua localizacao foi encontrada.");
  } catch {
    showToast("Nao foi possivel acessar sua localizacao.");
  }
});

document.getElementById("shareLocationButton").addEventListener("click", async () => {
  try {
    const position = await requestLocation();
    selectedPosition = position;
    const latlng = [position.coords.latitude, position.coords.longitude];
    showCurrentPosition(latlng[0], latlng[1]);
    showToast("Localizacao pronta para um alerta.");
  } catch {
    showToast("Nao foi possivel compartilhar sua localizacao.");
  }
});

document.getElementById("enableNotifications").addEventListener("click", async () => {
  if (!("Notification" in window)) return showToast("Este navegador nao suporta notificacoes.");
  const permission = await Notification.requestPermission();
  showToast(permission === "granted" ? "Notificacoes ativadas." : "Notificacoes nao autorizadas.");
});

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
  document.getElementById("installButton").hidden = false;
});

document.getElementById("installButton").addEventListener("click", async () => {
  if (!installPrompt) return;
  await installPrompt.prompt();
  installPrompt = null;
  document.getElementById("installButton").hidden = true;
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

renderNeighborhoods();
render();
