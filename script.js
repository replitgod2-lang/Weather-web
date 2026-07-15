// Using Open-Meteo API - Completely FREE, no API key required!
const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const locationBtn = document.getElementById('locationBtn');
const weatherInfo = document.getElementById('weatherInfo');
const loader = document.getElementById('loader');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');

searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) fetchWeatherByCity(city);
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) fetchWeatherByCity(city);
    }
});

locationBtn.addEventListener('click', getLiveLocation);

function getLiveLocation() {
    if (!navigator.geolocation) {
        showError('Geolocation is not supported by your browser');
        return;
    }

    showLoader();
    locationBtn.disabled = true;
    locationBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Getting location...';

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const { latitude, longitude } = position.coords;
            fetchWeatherByCoords(latitude, longitude);
        },
        (error) => {
            hideLoader();
            locationBtn.disabled = false;
            locationBtn.innerHTML = '<i class="fas fa-location-dot"></i> Use My Live Location';
            
            const errorMessages = {
                1: 'Location access denied. Please enable location in browser settings.',
                2: 'Location information is unavailable.',
                3: 'Location request timed out.'
            };
            showError(errorMessages[error.code] || 'Error getting location.');
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
}

async function fetchWeatherByCity(city) {
    showLoader();
    try {
        // First get coordinates
        const geoResponse = await fetch(`${GEO_URL}?name=${city}&count=1&language=en&format=json`);
        const geoData = await geoResponse.json();
        
        if (geoData.results && geoData.results.length > 0) {
            const { latitude, longitude, name, country } = geoData.results[0];
            fetchWeatherData(latitude, longitude, name, country);
        } else {
            showError('City not found. Please try again.');
        }
    } catch (error) {
        showError('Unable to fetch weather. Check your internet connection.');
    }
}

async function fetchWeatherByCoords(lat, lon) {
    try {
        // Get location name from coordinates
        const geoResponse = await fetch(`${GEO_URL}?latitude=${lat}&longitude=${lon}&count=1&language=en&format=json`);
        const geoData = await geoResponse.json();
        
        const name = geoData.results?.[0]?.name || 'Your Location';
        const country = geoData.results?.[0]?.country || '';
        
        fetchWeatherData(lat, lon, name, country);
    } catch (error) {
        showError('Unable to fetch weather. Check your internet connection.');
    } finally {
        locationBtn.disabled = false;
        locationBtn.innerHTML = '<i class="fas fa-location-dot"></i> Use My Live Location';
    }
}

async function fetchWeatherData(lat, lon, cityName, country) {
    try {
        const response = await fetch(
            `${WEATHER_URL}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,pressure_msl,visibility&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
        );
        const data = await response.json();
        
        displayCurrentWeather(data, cityName, country);
        displayHourlyForecast(data);
        displayWeeklyForecast(data);
        
        hideLoader();
        hideError();
        weatherInfo.style.display = 'block';
    } catch (error) {
        showError('Unable to fetch weather data.');
    }
}

function getWeatherDescription(code) {
    const weatherCodes = {
        0: { desc: 'Clear sky', icon: '01d' },
        1: { desc: 'Mainly clear', icon: '02d' },
        2: { desc: 'Partly cloudy', icon: '03d' },
        3: { desc: 'Overcast', icon: '04d' },
        45: { desc: 'Foggy', icon: '50d' },
        48: { desc: 'Depositing rime fog', icon: '50d' },
        51: { desc: 'Light drizzle', icon: '09d' },
        53: { desc: 'Moderate drizzle', icon: '09d' },
        55: { desc: 'Dense drizzle', icon: '09d' },
        61: { desc: 'Slight rain', icon: '10d' },
        63: { desc: 'Moderate rain', icon: '10d' },
        65: { desc: 'Heavy rain', icon: '10d' },
        71: { desc: 'Slight snow', icon: '13d' },
        73: { desc: 'Moderate snow', icon: '13d' },
        75: { desc: 'Heavy snow', icon: '13d' },
        77: { desc: 'Snow grains', icon: '13d' },
        80: { desc: 'Slight rain showers', icon: '09d' },
        81: { desc: 'Moderate rain showers', icon: '09d' },
        82: { desc: 'Violent rain showers', icon: '09d' },
        85: { desc: 'Slight snow showers', icon: '13d' },
        86: { desc: 'Heavy snow showers', icon: '13d' },
        95: { desc: 'Thunderstorm', icon: '11d' },
        96: { desc: 'Thunderstorm with slight hail', icon: '11d' },
        99: { desc: 'Thunderstorm with heavy hail', icon: '11d' }
    };
    return weatherCodes[code] || { desc: 'Unknown', icon: '01d' };
}

function displayCurrentWeather(data, cityName, country) {
    const current = data.current;
    const weather = getWeatherDescription(current.weather_code);
    
    document.getElementById('cityName').innerHTML = `<i class="fas fa-map-marker-alt"></i> ${cityName}, ${country}`;
    document.getElementById('dateTime').textContent = new Date().toLocaleString('en-US', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
    
    document.getElementById('weatherIcon').src = `https://openweathermap.org/img/wn/${weather.icon}@2x.png`;
    document.getElementById('temperature').textContent = Math.round(current.temperature_2m);
    document.getElementById('description').textContent = weather.desc;
    document.getElementById('feelsLike').textContent = `Feels like ${Math.round(current.apparent_temperature)}°C`;
    
    document.getElementById('maxTemp').textContent = `${Math.round(data.daily.temperature_2m_max[0])}°C`;
    document.getElementById('minTemp').textContent = `${Math.round(data.daily.temperature_2m_min[0])}°C`;
    document.getElementById('humidity').textContent = `${current.relative_humidity_2m}%`;
    document.getElementById('windSpeed').textContent = `${Math.round(current.wind_speed_10m)} km/h`;
    document.getElementById('pressure').textContent = `${Math.round(current.pressure_msl)} hPa`;
    document.getElementById('visibility').textContent = `${(current.visibility / 1000).toFixed(1)} km`;
}

function displayHourlyForecast(data) {
    const hourlyContainer = document.getElementById('hourlyForecast');
    hourlyContainer.innerHTML = '';
    
    const now = new Date();
    const currentHour = now.getHours();
    
    // Show next 24 hours
    for (let i = currentHour; i < currentHour + 24; i++) {
        const hourIndex = i % 24;
        const time = data.hourly.time[i];
        const temp = Math.round(data.hourly.temperature_2m[i]);
        const weatherCode = data.hourly.weather_code[i];
        const weather = getWeatherDescription(weatherCode);
        
        const hour = new Date(time).getHours();
        const timeStr = hour === 0 ? '12 AM' : hour === 12 ? '12 PM' : hour < 12 ? `${hour} AM` : `${hour-12} PM`;
        
        const card = document.createElement('div');
        card.className = 'hourly-card';
        card.innerHTML = `
            <div class="hourly-time">${i === currentHour ? 'Now' : timeStr}</div>
            <img src="https://openweathermap.org/img/wn/${weather.icon}.png" alt="${weather.desc}">
            <div class="hourly-temp">${temp}°</div>
        `;
        hourlyContainer.appendChild(card);
    }
}

function displayWeeklyForecast(data) {
    const weeklyContainer = document.getElementById('weeklyForecast');
    weeklyContainer.innerHTML = '';
    
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const today = new Date().getDay();
    
    for (let i = 0; i < 7; i++) {
        const maxTemp = Math.round(data.daily.temperature_2m_max[i]);
        const minTemp = Math.round(data.daily.temperature_2m_min[i]);
        const weatherCode = data.daily.weather_code[i];
        const weather = getWeatherDescription(weatherCode);
        
        const dayName = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : days[(today + i) % 7];
        
        const card = document.createElement('div');
        card.className = 'weekly-card';
        card.innerHTML = `
            <div class="weekly-day">${dayName}</div>
            <div class="weekly-icon">
                <img src="https://openweathermap.org/img/wn/${weather.icon}.png" alt="${weather.desc}">
                <span>${weather.desc}</span>
            </div>
            <div class="weekly-temp">${maxTemp}° <span>${minTemp}°</span></div>
        `;
        weeklyContainer.appendChild(card);
    }
}

function showLoader() {
    loader.style.display = 'block';
    weatherInfo.style.display = 'none';
    hideError();
}

function hideLoader() {
    loader.style.display = 'none';
}

function showError(message) {
    errorText.textContent = message;
    errorMessage.style.display = 'block';
    weatherInfo.style.display = 'none';
    hideLoader();
}

function hideError() {
    errorMessage.style.display = 'none';
}
