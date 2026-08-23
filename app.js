/* Live weather data from the free, no-key-required Open-Meteo REST API. */
const $ = (selector) => document.querySelector(selector);
const elements = {
  form: $('#search-form'), input: $('#city-input'), card: $('#weather-card'), status: $('#status'), content: $('#weather-content'),
  location: $('#location-name'), updated: $('#updated-at'), icon: $('#condition-icon'), temp: $('#temperature'), condition: $('#condition-label'), feels: $('#feels-like'),
  humidity: $('#humidity'), wind: $('#wind-speed'), precipitation: $('#precipitation'), visibility: $('#visibility'), forecast: $('#forecast-section'), forecastList: $('#forecast-list'), template: $('#forecast-template')
};

const weatherCodes = {
  0: ['\u2600\uFE0F', 'Clear sky'], 1: ['\uD83C\uDF24\uFE0F', 'Mostly clear'], 2: ['\u26C5', 'Partly cloudy'], 3: ['\u2601\uFE0F', 'Overcast'], 45: ['\uD83C\uDF2B\uFE0F', 'Foggy'], 48: ['\uD83C\uDF2B\uFE0F', 'Icy fog'],
  51: ['\uD83C\uDF26\uFE0F', 'Light drizzle'], 53: ['\uD83C\uDF26\uFE0F', 'Drizzle'], 55: ['\uD83C\uDF26\uFE0F', 'Heavy drizzle'], 61: ['\uD83C\uDF27\uFE0F', 'Light rain'], 63: ['\uD83C\uDF27\uFE0F', 'Rain'], 65: ['\uD83C\uDF27\uFE0F', 'Heavy rain'],
  71: ['\uD83C\uDF28\uFE0F', 'Light snow'], 73: ['\uD83C\uDF28\uFE0F', 'Snow'], 75: ['\uD83C\uDF28\uFE0F', 'Heavy snow'], 80: ['\uD83C\uDF26\uFE0F', 'Rain showers'], 81: ['\uD83C\uDF26\uFE0F', 'Rain showers'], 82: ['\uD83C\uDF26\uFE0F', 'Heavy showers'], 95: ['\u26C8\uFE0F', 'Thunderstorm'], 96: ['\u26C8\uFE0F', 'Thunderstorm'], 99: ['\u26C8\uFE0F', 'Thunderstorm']
};
const codeInfo = (code) => weatherCodes[code] || ['\uD83C\uDF24\uFE0F', 'Variable conditions'];
let activeRequest;

function showStatus(message) { elements.status.textContent = message; elements.status.hidden = false; elements.content.hidden = true; elements.forecast.hidden = true; elements.card.setAttribute('aria-busy', 'true'); }
function showError(message) { showStatus(message); elements.card.setAttribute('aria-busy', 'false'); }

async function fetchJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(response.status === 404 ? 'The requested service could not be reached.' : 'Weather data is temporarily unavailable. Please try again.');
  return response.json();
}

async function getWeather(city) {
  activeRequest?.abort();
  activeRequest = new AbortController();
  const { signal } = activeRequest;
  showStatus(`Finding the latest weather for ${city}\u2026`);
  try {
    const geoData = await fetchJson(`https://geocoding-api.open-meteo.com/v1/search?${new URLSearchParams({ name: city, count: '1', language: 'en', format: 'json' })}`, signal);
    const place = geoData.results?.[0];
    if (!place) throw new Error(`We couldn't find "${city}". Try a nearby city instead.`);
    const query = new URLSearchParams({ latitude: place.latitude, longitude: place.longitude, current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,visibility', daily: 'weather_code,temperature_2m_max,temperature_2m_min', timezone: 'auto', forecast_days: '5' });
    renderWeather(await fetchJson(`https://api.open-meteo.com/v1/forecast?${query}`, signal), place);
  } catch (error) {
    if (error.name !== 'AbortError') showError(error.message || 'Something went wrong. Check your connection and try again.');
  }
}

function renderWeather(data, place) {
  const current = data.current;
  if (!current || !data.daily) throw new Error('The weather service returned incomplete data. Please try again.');
  const [icon, label] = codeInfo(current.weather_code), round = Math.round;
  elements.location.textContent = `${place.name}, ${place.country_code}`;
  elements.updated.textContent = `Updated ${new Date(current.time).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}`;
  elements.icon.textContent = icon; elements.temp.textContent = round(current.temperature_2m); elements.condition.textContent = label; elements.feels.textContent = `Feels like ${round(current.apparent_temperature)}\u00B0C`;
  elements.humidity.textContent = current.relative_humidity_2m; elements.wind.textContent = round(current.wind_speed_10m); elements.precipitation.textContent = Number(current.precipitation).toFixed(1); elements.visibility.textContent = (current.visibility / 1000).toFixed(1);
  elements.forecastList.replaceChildren();
  data.daily.time.forEach((date, index) => {
    const card = elements.template.content.cloneNode(true);
    card.querySelector('.forecast-name').textContent = index ? new Date(`${date}T12:00:00`).toLocaleDateString([], { weekday: 'short' }) : 'Today';
    card.querySelector('.forecast-icon').textContent = codeInfo(data.daily.weather_code[index])[0];
    card.querySelector('.forecast-high').textContent = `${round(data.daily.temperature_2m_max[index])}\u00B0`;
    card.querySelector('.forecast-low').textContent = `${round(data.daily.temperature_2m_min[index])}\u00B0`;
    elements.forecastList.append(card);
  });
  elements.status.hidden = true; elements.content.hidden = false; elements.forecast.hidden = false; elements.card.setAttribute('aria-busy', 'false');
}

elements.form.addEventListener('submit', (event) => { event.preventDefault(); const city = elements.input.value.trim(); if (city) getWeather(city); });
$('#today').textContent = new Intl.DateTimeFormat([], { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());
getWeather('New Delhi');
