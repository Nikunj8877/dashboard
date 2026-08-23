# Atmos Weather Dashboard

A responsive, real-time weather dashboard built with vanilla HTML, CSS, and asynchronous JavaScript.

## Features

- City search powered by the Open-Meteo geocoding REST API
- Current temperature, feels-like temperature, humidity, wind, precipitation, and visibility
- Five-day local forecast rendered from nested JSON data
- `async`/`await`, Fetch API status validation, error messaging, and request cancellation for fast repeated searches
- Accessible semantic markup, live status announcements, and responsive layouts

## Run locally

Open `index.html` in a modern browser, or serve this folder with any static web server. The app uses Open-Meteo's public API and does not require an API key.

## Project structure

```
weather-dashboard/
├── index.html    # Semantic application layout
├── styles.css    # Responsive visual design
├── app.js        # API integration and DOM rendering
└── README.md     # Project documentation
```
