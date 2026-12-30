const categories = ["Sightseeing", "Food", "Shopping", "Adventure", "Transport", "Hotel", "Other"];

// All app data is kept in one object
const state = {
  place: null,      // selected destination
  results: [],      // search results
  trips: [],
  activeId: null,   // trip that is open
  editTripId: null,
  editActivityId: null
};

const $ = (selector) => document.querySelector(selector);

// Create an element with text and a class
function make(tag, text = "", className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

function makeButton(text, action, id, className = "") {
  const button = make("button", text, className);
  button.type = "button";
  button.dataset.action = action;
  button.dataset.id = id;
  return button;
}

function showMessage(box, text) {
  box.replaceChildren(make("p", text));
}

function showError(box, text, retry) {
  const button = make("button", "Retry");
  button.type = "button";
  button.addEventListener("click", retry);
  box.replaceChildren(make("p", text, "error"), button);
}

function toast(text) {
  $("#toast").textContent = text;
  $("#toast").hidden = false;
  setTimeout(() => ($("#toast").hidden = true), 2500);
}

let requests = 0; // number of requests still running

async function getData(url) {
  requests++;
  $("#loading").hidden = false;
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Request failed");
    return await response.json();
  } finally {
    requests--;
    $("#loading").hidden = requests === 0;
  }
}

function showView(name) {
  const view = name === "search" ? "dashboard" : name;
  document.querySelectorAll(".view").forEach((section) => (section.hidden = section.id !== view));
  document.querySelectorAll("#nav button").forEach((b) => b.classList.toggle("active", b.dataset.view === name));
  if (name === "search") $("#searchInput").focus();
}

// ---------- Destination search ----------
async function searchCity() {
  const name = $("#searchInput").value.trim();
  const box = $("#results");
  showView("dashboard");
  if (name.length < 2) return showError(box, "Type at least 2 characters.", () => $("#searchInput").focus());

  showMessage(box, "Searching destinations...");
  $("#searchButton").disabled = true;
  try {
    const data = await getData(`https://geocoding-api.open-meteo.com/v1/search?count=6&name=${encodeURIComponent(name)}`);
    state.results = data.results || [];
    if (state.results.length === 0) {
      showMessage(box, "No destinations found. Try another name.");
    } else {
      box.replaceChildren();
      box.className = "grid";
      state.results.forEach((city) => {
        const card = make("div", "", "card");
        card.append(make("h3", city.name), make("p", [city.admin1, city.country].filter(Boolean).join(", ")), makeButton("Select", "select", city.id));
        box.appendChild(card);
      });
    }
  } catch (error) {
    showError(box, "Could not reach the destination service.", searchCity);
  }
  $("#searchButton").disabled = false;
}

function selectPlace(place) {
  state.place = place;
  $("#results").replaceChildren();
  $("#results").className = "";
  showPlace();
  loadWeather();
  if ($("#from").value) convertCurrency();
}

function localTime() {
  return new Date().toLocaleString("en-IN", { timeZone: state.place.timezone, dateStyle: "medium", timeStyle: "short" });
}

function showPlace() {
  const p = state.place;
  $("#selected").textContent = p ? `📍 ${p.name}` : "No destination selected";
  if (!p) return showMessage($("#info"), "Search for a city to start planning.");
  const time = make("p", "Local time: " + localTime());
  time.id = "localTime";
  $("#info").replaceChildren(
    make("h2", `${p.name}, ${p.country || ""}`),
    make("p", `Region: ${p.admin1 || "Not available"} | Timezone: ${p.timezone}`),
    make("p", `Latitude: ${p.latitude} | Longitude: ${p.longitude}`),
    make("p", `Population: ${p.population ? p.population.toLocaleString() : "Not available"}`),
    time
  );
}

// ---------- Weather ----------
function weatherName(code) {
  if (code === 0) return ["Clear sky", "sunny"];
  if (code <= 3) return ["Partly cloudy", "cloudy"];
  if (code <= 48) return ["Foggy", "cloudy"];
  if (code <= 67) return ["Rain", "rainy"];
  if (code <= 77) return ["Snow", "cloudy"];
  if (code <= 82) return ["Rain showers", "rainy"];
  if (code <= 86) return ["Snow showers", "cloudy"];
  return ["Thunderstorm", "rainy"];
}

async function loadWeather() {
  const place = state.place;
  showMessage($("#weather"), "Loading weather information...");
  $("#forecast").replaceChildren();
  try {
    const data = await getData(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
      "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m" +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset" +
      "&timezone=auto&forecast_days=7"
    );
    if (place !== state.place) return; // user picked another city meanwhile

    const now = data.current;
    const daily = data.daily;
    $("#weather").replaceChildren(
      make("p", `${now.temperature_2m}°C`, "big"),
      make("p", weatherName(now.weather_code)[0]),
      make("p", `Wind: ${now.wind_speed_10m} km/h | Humidity: ${now.relative_humidity_2m}% | Rain chance today: ${daily.precipitation_probability_max[0] ?? "-"}%`),
      make("p", `Sunrise: ${daily.sunrise[0].slice(11)} | Sunset: ${daily.sunset[0].slice(11)}`)
    );
    daily.time.forEach((date, i) => {
      const [label, type] = weatherName(daily.weather_code[i]);
      const card = make("div", "", "card " + type);
      card.append(
        make("h3", new Date(date + "T00:00").toLocaleDateString("en-IN", { weekday: "long" })),
        make("p", label),
        make("p", `${daily.temperature_2m_max[i]}° / ${daily.temperature_2m_min[i]}°`),
        make("p", `Rain: ${daily.precipitation_probability_max[i] ?? "-"}%`)
      );
      $("#forecast").appendChild(card);
    });
  } catch (error) {
    if (place === state.place) showError($("#weather"), "Weather information could not be loaded.", loadWeather);
  }
}

// ---------- Currency ----------
async function loadCurrencies() {
  const box = $("#currencyResult");
  showMessage(box, "Loading currencies...");
  try {
    const data = await getData("https://api.frankfurter.dev/v1/currencies");
    for (const select of [$("#from"), $("#to")]) {
      select.replaceChildren(new Option("Select currency", ""));
      for (const code in data) select.add(new Option(`${code} - ${data[code]}`, code));
    }
    $("#from").value = "INR";
    $("#to").value = "EUR";
    showMessage(box, "Enter an amount and press Convert.");
  } catch (error) {
    showError(box, "Could not load currencies.", loadCurrencies);
  }
}

async function convertCurrency() {
  const amount = Number($("#amount").value);
  const from = $("#from").value;
  const to = $("#to").value;
  const box = $("#currencyResult");

  let problem = "";
  if (!(amount > 0)) problem = "Enter a number greater than 0.";
  else if (!from || !to) problem = "Select both currencies.";
  else if (from === to) problem = "Choose two different currencies.";
  if (problem) return box.replaceChildren(make("p", problem, "error"));

  showMessage(box, "Calculating exchange rate...");
  $("#convertButton").disabled = true;
  try {
    const data = await getData(`https://api.frankfurter.dev/v1/latest?base=${from}&symbols=${to}`);
    const rate = data.rates[to];
    box.replaceChildren(
      make("p", `${amount} ${from} = ${(amount * rate).toFixed(2)} ${to}`, "big"),
      make("p", `1 ${from} = ${rate} ${to} | Last updated: ${data.date}`)
    );
  } catch (error) {
    showError(box, "Currency conversion failed.", convertCurrency);
  }
  $("#convertButton").disabled = false;
}

// ---------- Trips and LocalStorage ----------
function loadTrips() {
  try {
    const saved = JSON.parse(localStorage.getItem("trips")) || [];
    state.trips = saved.filter((t) => t && t.place && Array.isArray(t.activities));
    state.activeId = Number(localStorage.getItem("activeId"));
  } catch (error) {
    state.trips = [];
    toast("Saved data was damaged, so it could not be loaded.");
  }
}

function saveData() {
  try {
    localStorage.setItem("trips", JSON.stringify(state.trips));
    localStorage.setItem("activeId", state.activeId);
  } catch (error) {
    toast("Could not save to LocalStorage.");
  }
  renderTrips();
  renderItinerary();
}

const activeTrip = () => state.trips.find((t) => t.id === state.activeId);

function saveTrip(event) {
  event.preventDefault();
  const name = $("#tripName").value.trim();
  const start = $("#startDate").value;
  const end = $("#endDate").value;
  const budget = Number($("#budget").value);
  const old = state.trips.find((t) => t.id === state.editTripId);

  let problem = "";
  if (!old && !state.place) problem = "Select a destination first (use Search).";
  else if (!name || !start || !end) problem = "Trip name, start date and end date are required.";
  else if (end < start) problem = "End date cannot be before start date.";
  else if (!(budget > 0)) problem = "Budget must be greater than 0.";
  else if (old && old.activities.some((a) => a.date < start || a.date > end)) problem = "Some activities are outside these dates.";
  $("#tripError").textContent = problem;
  if (problem) return;

  const details = { name, start, end, budget, notes: $("#tripNotes").value.trim() };
  if (old) {
    Object.assign(old, details);
  } else {
    const trip = { id: Date.now(), ...details, place: state.place, activities: [], created: new Date().toLocaleDateString("en-IN") };
    state.trips.push(trip);
    state.activeId = trip.id;
  }
  clearTripForm();
  saveData();
  toast("Trip saved");
}

function clearTripForm() {
  state.editTripId = null;
  $("#tripForm").reset();
  $("#tripButton").textContent = "Save trip";
  $("#tripError").textContent = "";
}

function renderTrips() {
  const list = $("#tripList");
  if (state.trips.length === 0) return showMessage(list, "You have not created any trips yet.");
  list.replaceChildren();
  state.trips.forEach((trip) => {
    const card = make("div", "", "card");
    card.append(
      make("h3", trip.name),
      make("p", `${trip.place.name}, ${trip.place.country || ""}`),
      make("p", `${trip.start} to ${trip.end}`),
      make("p", `Budget: ₹${trip.budget}`),
      make("p", trip.notes),
      make("small", "Created: " + trip.created),
      make("br"),
      makeButton("Open", "open", trip.id),
      makeButton("Edit", "edit", trip.id, "light"),
      makeButton("Delete", "delete", trip.id, "light")
    );
    list.appendChild(card);
  });
}

function handleTripClick(event) {
  const { action, id } = event.target.dataset;
  const trip = state.trips.find((t) => t.id === Number(id));
  if (!trip) return;

  if (action === "open") {
    state.activeId = trip.id;
    $("#amount").value = trip.budget;
    $("#filterDate").value = "";
    $("#filterCategory").value = "";
    saveData();
    selectPlace(trip.place);
    showView("itinerary");
  } else if (action === "edit") {
    state.editTripId = trip.id;
    $("#tripName").value = trip.name;
    $("#startDate").value = trip.start;
    $("#endDate").value = trip.end;
    $("#budget").value = trip.budget;
    $("#tripNotes").value = trip.notes;
    $("#tripButton").textContent = "Update trip";
    $("#tripName").focus();
  } else if (action === "delete" && confirm(`Delete "${trip.name}"?`)) {
    state.trips = state.trips.filter((t) => t !== trip);
    if (state.editTripId === trip.id) clearTripForm();
    saveData();
  }
}

// ---------- Itinerary ----------
const totalCost = (list) => list.reduce((sum, a) => sum + a.cost, 0);

function renderItinerary() {
  const trip = activeTrip();
  const list = $("#activityList");
  $("#addButton").disabled = !trip;
  $("#itineraryTitle").textContent = trip ? `Itinerary: ${trip.name}` : "Itinerary";
  $("#summary").hidden = !trip;
  if (!trip) return showMessage(list, "Create or open a trip in Saved Trips first.");

  // budget summary
  const spent = totalCost(trip.activities);
  const days = (new Date(trip.end) - new Date(trip.start)) / 86400000 + 1;
  const percent = Math.round((spent / trip.budget) * 100);
  const bar = make("progress");
  bar.max = trip.budget;
  bar.value = spent;
  const byCategory = categories
    .map((c) => [c, totalCost(trip.activities.filter((a) => a.category === c))])
    .filter(([, total]) => total > 0)
    .map(([c, total]) => `${c}: ₹${total}`)
    .join(", ");
  $("#summary").replaceChildren(
    make("p", `Budget: ₹${trip.budget} | Spent: ₹${spent} | Remaining: ₹${trip.budget - spent}`),
    bar,
    make("p", `${percent}% used | Daily average: ₹${(spent / days).toFixed(0)} | Activities: ${trip.activities.length}`),
    make("p", "By category: " + (byCategory || "nothing spent yet"))
  );

  // filter, then sort by date and start time
  const date = $("#filterDate").value;
  const category = $("#filterCategory").value;
  const shown = trip.activities
    .filter((a) => (!date || a.date === date) && (!category || a.category === category))
    .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
  if (shown.length === 0) return showMessage(list, "No activities to show. Add one or change the filters.");

  list.replaceChildren();
  let lastDate = "";
  shown.forEach((a) => {
    if (a.date !== lastDate) {
      const dayTotal = totalCost(trip.activities.filter((x) => x.date === a.date));
      list.appendChild(make("h3", `${a.date} (day total: ₹${dayTotal})`));
      lastDate = a.date;
    }
    const card = make("div", "", "card");
    const details = make("details");
    details.append(make("summary", "View details"), make("p", "Location: " + a.location), make("p", "Notes: " + (a.notes || "None")));
    card.append(
      make("h4", `${a.start} - ${a.end}: ${a.title}`),
      make("p", `${a.category} | ₹${a.cost}`),
      details,
      makeButton("Edit", "edit", a.id, "light"),
      makeButton("Delete", "delete", a.id, "light")
    );
    list.appendChild(card);
  });
}

function openActivityForm(activity) {
  const trip = activeTrip();
  const form = $("#activityForm");
  form.reset();
  form.elements.date.min = trip.start;
  form.elements.date.max = trip.end;
  state.editActivityId = activity ? activity.id : null;
  if (activity) {
    for (const key in activity) {
      if (form.elements[key]) form.elements[key].value = activity[key];
    }
  }
  $("#dialogTitle").textContent = activity ? "Edit activity" : "Add activity";
  $("#activityError").textContent = "";
  $("#dialog").showModal();
}

function saveActivity(event) {
  event.preventDefault();
  const trip = activeTrip();
  const data = Object.fromEntries(new FormData(event.target));
  data.title = data.title.trim();
  data.location = data.location.trim();

  let problem = "";
  if (!data.title || !data.location || !data.date || !data.start || !data.end) problem = "Title, location, date and times are required.";
  else if (data.date < trip.start || data.date > trip.end) problem = "Date must be within the trip dates.";
  else if (data.end <= data.start) problem = "End time must be after start time.";
  else if (data.cost === "" || Number(data.cost) < 0) problem = "Enter a cost of 0 or more.";
  $("#activityError").textContent = problem;
  if (problem) return;

  data.cost = Number(data.cost);
  const old = trip.activities.find((a) => a.id === state.editActivityId);
  if (old) Object.assign(old, data);
  else trip.activities.push({ id: Date.now(), ...data });
  $("#dialog").close();
  saveData();
  toast("Activity saved");
}

function handleActivityClick(event) {
  const { action, id } = event.target.dataset;
  const trip = activeTrip();
  if (!action || !trip) return;
  const activity = trip.activities.find((a) => a.id === Number(id));
  if (action === "edit") openActivityForm(activity);
  if (action === "delete" && confirm("Delete this activity?")) {
    trip.activities = trip.activities.filter((a) => a !== activity);
    saveData();
  }
}

// ---------- Event listeners ----------
$("#nav").addEventListener("click", (event) => {
  if (event.target.dataset.view) showView(event.target.dataset.view);
});
$("#searchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  searchCity();
});
// event delegation: one listener handles all the cards
$("#results").addEventListener("click", (event) => {
  const city = state.results.find((c) => c.id === Number(event.target.dataset.id));
  if (city) selectPlace(city);
});
$("#tripList").addEventListener("click", handleTripClick);
$("#activityList").addEventListener("click", handleActivityClick);
$("#currencyForm").addEventListener("submit", (event) => {
  event.preventDefault();
  convertCurrency();
});
$("#refreshButton").addEventListener("click", () => {
  if (!state.place) return toast("Select a destination first.");
  showPlace();
  loadWeather();
  convertCurrency();
});
$("#tripForm").addEventListener("submit", saveTrip);
$("#cancelTrip").addEventListener("click", clearTripForm);
$("#activityForm").addEventListener("submit", saveActivity);
$("#addButton").addEventListener("click", () => openActivityForm());
$("#closeDialog").addEventListener("click", () => $("#dialog").close());
$("#filterDate").addEventListener("change", renderItinerary);
$("#filterCategory").addEventListener("change", renderItinerary);
$("#clearFilters").addEventListener("click", () => {
  $("#filterDate").value = "";
  $("#filterCategory").value = "";
  renderItinerary();
});
setInterval(() => {
  if (state.place) $("#localTime").textContent = "Local time: " + localTime();
}, 30000);

// ---------- Start the app ----------
async function start() {
  categories.forEach((c) => {
    $("#category").add(new Option(c, c));
    $("#filterCategory").add(new Option(c, c));
  });
  loadTrips();
  renderTrips();
  renderItinerary();
  await loadCurrencies();
  const trip = activeTrip();
  if (trip) {
    $("#amount").value = trip.budget;
    selectPlace(trip.place);
  }
}

start();
