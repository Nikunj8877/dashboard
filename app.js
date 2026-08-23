const elements = {
  form: document.querySelector('#search-form'), input: document.querySelector('#city-input'), status: document.querySelector('#status'), content: document.querySelector('#weather-content'),
  location: document.querySelector('#location-name'), updated: document.querySelector('#updated-at'), icon: document.querySelector('#condition-icon'), temp: document.querySelector('#temperature'),
  condition: document.querySelector('#condition-label'), feels: document.querySelector('#feels-like'), humidity: document.querySelector('#humidity'), wind: document.querySelector('#wind-speed'),
  precipitation: document.querySelector('#precipitation'), visibility: document.querySelector('#visibility'), forecast: document.querySelector('#forecast-section'), forecastList: document.querySelector('#forecast-list'), template: document.querySelector('#forecast-template')
};

const weatherCodes = { 0:['☀','Clear sky'], 1:['◔','Mostly clear'], 2:['☁','Partly cloudy'], 3:['☁','Overcast'], 45:['≋','Foggy'], 48:['≋','Icy fog'], 51:['☂','Light drizzle'], 53:['☂','Drizzle'], 55:['☂','Heavy drizzle'], 61:['☂','Light rain'], 63:['☂','Rain'], 65:['☂','Heavy rain'], 71:['❄','Light snow'], 73:['❄','Snow'], 75:['❄','Heavy snow'], 80:['☂','Rain showers'], 81:['☂','Rain showers'], 82:['☂','Heavy showers'], 95:['ϟ','Thunderstorm'], 96:['ϟ','Thunderstorm'], 99:['ϟ','Thunderstorm'] };
const codeInfo = (code) => weatherCodes[code] || ['◌','Variable conditions'];

function setLoading(message) { elements.status.textContent = message; elements.status.hidden = false; elements.content.hidden = true; elements.forecast.hidden = true; }
function showError(message) { elements.status.textContent = message; elements.status.hidden = false; elements.content.hidden = true; }

async function getWeather(city) {
  setLoading(`Finding the latest weather for ${city}…`);
  try {
    const geoResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
    if (!geoResponse.ok) throw new Error('The location service is unavailable.');
    const geoData = await geoResponse.json();
    const place = geoData.results?.[0];
    if (!place) throw new Error(`We couldn't find “${city}”. Try a nearby city instead.`);
    const params = new URLSearchParams({ latitude: place.latitude, longitude: place.longitude, current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,visibility', daily: 'weather_code,temperature_2m_max,temperature_2m_min', timezone: 'auto', forecast_days: '5' });
    const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
    if (!weatherResponse.ok) throw new Error('Weather data is temporarily unavailable. Please try again.');
    renderWeather(await weatherResponse.json(), place);
  } catch (error) {
    showError(error.message || 'Something went wrong. Check your connection and try again.');
  }
}

function renderWeather(data, place) {
  const current = data.current;
  const [icon, label] = codeInfo(current.weather_code);
  const rounded = (value) => Math.round(value);
  elements.location.textContent = `${place.name}, ${place.country_code}`;
  elements.updated.textContent = `Updated ${new Date(current.time).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}`;
  elements.icon.textContent = icon; elements.temp.textContent = rounded(current.temperature_2m); elements.condition.textContent = label;
  elements.feels.textContent = `Feels like ${rounded(current.apparent_temperature)}°C`;
  elements.humidity.textContent = current.relative_humidity_2m; elements.wind.textContent = rounded(current.wind_speed_10m); elements.precipitation.textContent = current.precipitation.toFixed(1); elements.visibility.textContent = (current.visibility / 1000).toFixed(1);
  elements.forecastList.replaceChildren();
  data.daily.time.forEach((date, index) => {
    const card = elements.template.content.cloneNode(true);
    card.querySelector('.forecast-name').textContent = index === 0 ? 'Today' : new Date(`${date}T12:00:00`).toLocaleDateString([], { weekday: 'short' });
    card.querySelector('.forecast-icon').textContent = codeInfo(data.daily.weather_code[index])[0];
    card.querySelector('.forecast-high').textContent = `${rounded(data.daily.temperature_2m_max[index])}°`;
    card.querySelector('.forecast-low').textContent = `${rounded(data.daily.temperature_2m_min[index])}°`;
    elements.forecastList.append(card);
  });
  elements.status.hidden = true; elements.content.hidden = false; elements.forecast.hidden = false;
}

elements.form.addEventListener('submit', event => { event.preventDefault(); const city = elements.input.value.trim(); if (city) getWeather(city); });
document.querySelector('#today').textContent = new Intl.DateTimeFormat([], { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());
getWeather('New Delhi');
