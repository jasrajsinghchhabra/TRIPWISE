# ✈️ TripWise — Smart Travel Planner

<p align="center">
  <strong>Plan smarter. Travel better. Explore further.</strong>
</p>

<p align="center">
  A modern, interactive travel planning application built with HTML, CSS and Vanilla JavaScript.
</p>

---

## 📌 About the Project

**TripWise** is a smart, data-driven travel planning web application designed to make trip planning easier and more organised.

It brings together destination discovery, real-time weather information, currency conversion, itinerary management and budget tracking in one place.

The application uses asynchronous JavaScript to retrieve information from external APIs and dynamically updates the interface without requiring full-page reloads.

## 🎯 Problem Statement

Planning a trip often involves switching between multiple platforms to research destinations, check weather conditions, calculate expenses and organise activities.

TripWise aims to simplify this process by providing a unified platform where users can research destinations, organise their itineraries and manage their travel budgets.

## ✨ Features

### Core Features

- 🌍 **Destination Search** — Search and explore destinations.
- 🌦️ **Weather Dashboard** — View current weather conditions and forecasts.
- 💱 **Currency Converter** — Convert travel budgets between currencies.
- 🗓️ **Itinerary Builder** — Organise travel activities day by day.
- 💰 **Budget Management** — Track expenses and monitor travel budgets.
- 💾 **Local Storage** — Preserve saved trip information across browser sessions.
- 📱 **Responsive Interface** — Designed for desktop and mobile devices.

## 🚀 Advanced Features

- Dynamic weather updates and destination search.
- Live currency conversion using external APIs.
- Interactive itinerary management (CRUD operations).
- Automatic itinerary sorting and filtering.
- Budget analytics with category-wise expense tracking.
- Daily average expense calculation.
- Persistent data storage using LocalStorage.
- API error handling and retry mechanism.
- Responsive design for multiple devices.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive design |
| JavaScript (ES6+) | Application logic and interactivity |
| Fetch API | Communication with external APIs |
| Async/Await | Asynchronous operations |
| LocalStorage | Client-side data persistence |
| DOM API | Dynamic interface rendering |

## 🌐 APIs Used

The project specification identifies these APIs:

| API | Purpose |
|---|---|
| [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) | Destination search and location information |
| [Open-Meteo Weather API](https://open-meteo.com/en/docs) | Current weather and forecasts |
| [Frankfurter API](https://www.frankfurter.dev/) | Currency exchange rates |

## ⚙️ How to Run Locally

No framework or build process is required for the standard HTML, CSS and JavaScript version.

1. Clone or download this repository.
2. Open the project folder.
3. Locate `index.html`.
4. Open it in your browser.

Alternatively, use the **Live Server** extension in Visual Studio Code.

## 📸 Screenshots

Add screenshots of your actual application here.

Suggested screenshots:

| Screenshot | Description |
|---|---|
|<img width="1470" height="831" alt="DASHBOARD" src="https://github.com/user-attachments/assets/dcae9c2e-f7e7-4446-8d73-fed4c89cd65d" />|Main dashboard|
|<img width="1151" height="479" alt="DESTINATION WEATHER" src="https://github.com/user-attachments/assets/3e06bf55-16d3-45d0-8b08-d3169513dea7" />|Destination weather|
|<img width="1470" height="831" alt="ITINERARY MANAGEMENT" src="https://github.com/user-attachments/assets/ac748edc-052d-43b8-8012-210cf9ffa5a8" />|Itinerary management|
|<img width="1181" height="243" alt="BUDGET MANAGEMENT" src="https://github.com/user-attachments/assets/f20d6931-06a2-491a-bb89-1cc4f8cd9f0c" />|Budget management|

## 🧠 Technical Implementation

### 1. DOM Manipulation

JavaScript DOM methods are used to dynamically create, update and remove interface elements based on user interactions and API responses.

### 2. Asynchronous JavaScript

The Fetch API and `async/await` are used to handle asynchronous requests.

Promises are handled using appropriate error-handling mechanisms so that the application can respond to failed requests.

### 3. LocalStorage

Browser LocalStorage is used to persist user-created information.

Data is serialised into JSON before storage and parsed when retrieved, allowing saved information to remain available after refreshing the browser.

### 4. Validation and Error Handling

Input validation helps prevent invalid user data.

Asynchronous operations should provide appropriate loading indicators, error messages and empty states to improve the user experience.

## 📱 Responsive Behaviour

The interface is designed to adapt to different screen sizes.

- Flexible layouts for desktop and mobile.
- Responsive cards and content sections.
- Adaptable navigation.
- Mobile-friendly interactive elements.

## ⚠️ Known Limitations

- Application data is stored locally in the browser.
- Saved information is not automatically synchronised across devices.
- Weather and currency information depend on external API availability.
- Currency exchange rates are informational and may not represent the final rate offered by financial institutions.

Update these limitations according to your actual implementation.

## 🚀 Future Improvements

- User authentication and cloud-based synchronisation.
- Interactive destination maps.
- Integration with flight and hotel services.
- Collaborative trip planning.
- More detailed budget analytics.
- Exportable travel itineraries.

## 👨‍💻 Author

**Jasraj Singh Chhabra**

Built as part of the Scaler School of Technology Web Development project.

---

<p align="center">
  <strong>TripWise — Plan smarter. Travel better. ✈️</strong>
</p>
