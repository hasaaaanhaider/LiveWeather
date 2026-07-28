// Live Weather Dashboard — data layer
// Reads OPENWEATHER_API_KEY from config.js (not committed to git, see README).

const els = {
  city: document.getElementById('city'),
  date: document.getElementById('date'),
  badge: document.getElementById('badge'),
  temp: document.getElementById('temp'),
  cond: document.getElementById('cond'),
  feels: document.getElementById('feels'),
  humidity: document.getElementById('humidity'),
  wind: document.getElementById('wind'),
  feelsValue: document.getElementById('feels-value'),
  iconSlot: document.getElementById('icon-slot'),
  forecast: document.getElementById('forecast'),
  error: document.getElementById('error'),
  form: document.getElementById('search-form'),
  input: document.getElementById('city-input'),
};

// Flat, single-ink line icons — no fills, no glow — to match the ledger's
// monochrome aesthetic. Stroke uses currentColor so it inherits the
// surrounding text color automatically.
const ICONS = {
  rain: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
    <path d="M7 15a4 4 0 0 1-.5-8 5 5 0 0 1 9.6-1.6A4.5 4.5 0 0 1 17 15H7z"/>
    <line x1="9" y1="18" x2="8" y2="21"/><line x1="13" y1="18" x2="12" y2="21"/><line x1="17" y1="18" x2="16" y2="21"/>
  </svg>`,
  clear: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="4.2"/>
    <line x1="12" y1="2.5" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="21.5"/>
    <line x1="2.5" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="21.5" y2="12"/>
    <line x1="5" y1="5" x2="6.8" y2="6.8"/><line x1="17.2" y1="17.2" x2="19" y2="19"/>
    <line x1="19" y1="5" x2="17.2" y2="6.8"/><line x1="6.8" y1="17.2" x2="5" y2="19"/>
  </svg>`,
  clouds: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
    <path d="M6.8 17a4 4 0 0 1-.3-8 5 5 0 0 1 9.7-1.7A4.4 4.4 0 0 1 17 17H6.8z"/>
  </svg>`,
  snow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
    <path d="M7 14a3.6 3.6 0 0 1-.4-7.2A4.6 4.6 0 0 1 15.6 5 4 4 0 0 1 16 14H7z"/>
    <line x1="8" y1="18" x2="8" y2="20"/><line x1="12" y1="18.5" x2="12" y2="21"/><line x1="16" y1="18" x2="16" y2="20"/>
  </svg>`,
  thunderstorm: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
    <path d="M7 13a3.6 3.6 0 0 1-.4-7.2A4.6 4.6 0 0 1 15.6 4 4 4 0 0 1 16 13H7z"/>
    <path d="M13 15l-3 4h2.4l-1.4 4L15 18h-2.4l0.4-3z"/>
  </svg>`,
  drizzle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
    <path d="M7 13a3.4 3.4 0 0 1-.4-6.8A4.4 4.4 0 0 1 14 4.8 3.8 3.8 0 0 1 14.6 13H7z"/>
    <line x1="8.5" y1="17" x2="8" y2="19"/><line x1="12" y1="17" x2="11.5" y2="19"/>
  </svg>`,
};

const smallIcon = (main) => ICONS[main] || ICONS.clouds;

function iconKeyFor(owmMain){
  const map = {
    Rain: 'rain', Drizzle: 'drizzle', Thunderstorm: 'thunderstorm',
    Snow: 'snow', Clear: 'clear', Clouds: 'clouds',
    Mist: 'clouds', Fog: 'clouds', Haze: 'clouds',
  };
  return map[owmMain] || 'clouds';
}

function showError(message){
  els.error.hidden = false;
  els.error.textContent = message;
  els.badge.textContent = 'ERROR';
  els.badge.className = 'badge error';
}

function clearError(){
  els.error.hidden = true;
  els.error.textContent = '';
}

async function fetchWeather(city){
  if (!window.OPENWEATHER_API_KEY || window.OPENWEATHER_API_KEY === 'YOUR_API_KEY_HERE'){
    showError('Add your OpenWeatherMap API key in config.js to load live data.');
    return;
  }

  clearError();
  els.badge.textContent = 'LOADING';
  els.badge.className = 'badge';

  const key = window.OPENWEATHER_API_KEY;
  const base = 'https://api.openweathermap.org/data/2.5';

  try {
    const [currentRes, forecastRes] = await Promise.all([
      fetch(`${base}/weather?q=${encodeURIComponent(city)}&units=metric&appid=${key}`),
      fetch(`${base}/forecast?q=${encodeURIComponent(city)}&units=metric&appid=${key}`),
    ]);

    if (!currentRes.ok) throw new Error(currentRes.status === 401
      ? 'Invalid API key.'
      : `City not found (${currentRes.status}).`);
    if (!forecastRes.ok) throw new Error('Could not load forecast data.');

    const current = await currentRes.json();
    const forecast = await forecastRes.json();

    renderCurrent(current);
    renderForecast(forecast);

    els.badge.textContent = 'LIVE';
    els.badge.className = 'badge live';
  } catch (err) {
    showError(err.message || 'Something went wrong fetching the weather.');
  }
}

function renderCurrent(data){
  els.city.textContent = `${data.name}, ${data.sys.country}`;
  els.date.textContent = new Date().toLocaleDateString(undefined, {
    weekday: 'long', day: 'numeric', month: 'long',
  }) + ' · Updated just now';

  els.temp.textContent = `${Math.round(data.main.temp)}°`;
  els.cond.textContent = data.weather[0].description
    .replace(/^\w/, c => c.toUpperCase());
  els.feels.textContent =
    `Feels like ${Math.round(data.main.feels_like)}° · H:${Math.round(data.main.temp_max)}° L:${Math.round(data.main.temp_min)}°`;

  els.humidity.textContent = `${data.main.humidity}%`;
  els.wind.textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
  els.feelsValue.textContent = `${Math.round(data.main.feels_like)}°`;

  els.iconSlot.innerHTML = smallIcon(iconKeyFor(data.weather[0].main));
}

function renderForecast(data){
  // API returns 3-hour steps; sample the reading closest to midday for each of the next 5 days.
  const byDay = {};
  data.list.forEach(entry => {
    const day = entry.dt_txt.split(' ')[0];
    const hour = entry.dt_txt.split(' ')[1];
    if (!byDay[day] || Math.abs(parseInt(hour) - 12) < Math.abs(parseInt(byDay[day].dt_txt.split(' ')[1]) - 12)) {
      byDay[day] = entry;
    }
  });

  const today = new Date().toISOString().split('T')[0];
  const days = Object.keys(byDay).filter(d => d !== today).slice(0, 5);

  els.forecast.innerHTML = days.map((day, i) => {
    const entry = byDay[day];
    const dname = new Date(day).toLocaleDateString(undefined, { weekday: 'short' });
    return `
      <div class="day-card ${i === 0 ? 'active' : ''}">
        <div class="dname">${dname}</div>
        ${smallIcon(iconKeyFor(entry.weather[0].main))}
        <div class="dtemp">${Math.round(entry.main.temp_max)}°</div>
        <div class="dtemp-low">${Math.round(entry.main.temp_min)}°</div>
      </div>`;
  }).join('');
}

els.form.addEventListener('submit', (e) => {
  e.preventDefault();
  const city = els.input.value.trim();
  if (city) fetchWeather(city);
});

// Initial load
fetchWeather('London');