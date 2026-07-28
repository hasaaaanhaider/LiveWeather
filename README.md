# Live Weather Dashboard

A glassmorphism weather dashboard that pulls live current conditions and a
5-day forecast from the OpenWeatherMap API. No build step — plain HTML/CSS/JS,
so it's easy to host on GitHub Pages.

## File structure

```
weather-dashboard/
├── index.html          # markup
├── style.css            # glassmorphism theme
├── script.js             # fetches + renders live data
├── config.example.js  # template for your API key
├── config.js             # your real key — gitignored, never pushed
├── .gitignore
└── README.md
```

## 1. Get an API key

1. Create a free account at https://openweathermap.org/api
2. Grab your API key from the "API keys" tab (new keys can take up to an
   hour to activate).
3. Copy `config.example.js` to `config.js` and paste your key in:

```js
window.OPENWEATHER_API_KEY = 'paste-your-real-key-here';
```

`config.js` is already listed in `.gitignore`, so it stays on your machine
and never gets pushed to GitHub.

## 2. Run it locally

No build tools needed. Just open `index.html` in a browser, or serve it so
`fetch` behaves normally:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## 3. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: live weather dashboard"
git branch -M main
git remote add origin https://github.com/<your-username>/weather-dashboard.git
git push -u origin main
```

Double-check `config.js` did **not** get committed:

```bash
git ls-files | grep config.js
# should only show config.example.js
```

## 4. Deploy with GitHub Pages

1. Repo → Settings → Pages
2. Source: "Deploy from a branch" → branch `main`, folder `/ (root)`
3. Your site goes live at `https://<your-username>.github.io/weather-dashboard/`

**Important:** GitHub Pages serves static files publicly — anything in a
committed file is visible to anyone. Since `config.js` is gitignored, your
key won't be in the repo, but you'll still need to add it manually on
whatever machine deploys or reproduces the site. For a key that's exposed
client-side (which any browser-based fetch does, regardless of gitignore),
OpenWeatherMap lets you restrict a key to specific referring domains under
"API keys" — set that to your `github.io` URL so the key isn't usable
elsewhere if someone extracts it from the network tab.

## 5. Swapping in a different API

The fetch logic lives entirely in `script.js` (`fetchWeather`,
`renderCurrent`, `renderForecast`). If you use a different weather provider,
you'll mainly need to:
- change the two `fetch(...)` URLs in `fetchWeather`
- adjust the field names in `renderCurrent`/`renderForecast` to match that
  provider's JSON shape (e.g. `data.main.temp` → whatever that API calls it)

## Customizing

- Colors and blur amount: `:root` variables at the top of `style.css`
- Icon set: the `ICONS` object in `script.js` (add more conditions as needed)
- Default city on load: last line of `script.js` (`fetchWeather('London')`)
