const API_KEY = 'bd5e378503939ddaee76f12ad7a97608';
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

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
        const response = await fetch(`${BASE_URL}?q=${city}&appid=${API_KEY}&units=metric`);
        const data = await response.json();
        response.ok ? displayWeather(data) : showError(data.message || 'City not found');
    } catch (error) {
        showError('Unable to fetch weather. Check your internet connection.');
    }
}

async function fetchWeatherByCoords(lat, lon) {
    try {
        const response = await fetch(`${BASE_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
        const data = await response.json();
        response.ok ? displayWeather(data) : showError('Unable to fetch weather for your location.');
    } catch (error) {
        showError('Unable to fetch weather. Check your internet connection.');
    } finally {
        locationBtn.disabled = false;
        locationBtn.innerHTML = '<i class="fas fa-location-dot"></i> Use My Live Location';
    }
}

function displayWeather(data) {
    const { name, sys: { country }, main: { temp, feels_like, temp_max, temp_min, humidity, pressure }, weather: [{ description, icon, main: weatherMain }], wind: { speed }, visibility } = data;

    document.getElementById('cityName').innerHTML = `<i class="fas fa-map-marker-alt"></i> ${name}, ${country}`;
    document.getElementById('dateTime').textContent = new Date().toLocaleString('en-US', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
    
    document.getElementById('weatherIcon').src = `https://openweathermap.org/img/wn/${icon}@2x.png`;
    document.getElementById('temperature').textContent = Math.round(temp);
    document.getElementById('description').textContent = description;
    document.getElementById('feelsLike').textContent = `Feels like ${Math.round(feels_like)}°C`;
    document.getElementById('maxTemp').textContent = `${Math.round(temp_max)}°C`;
    document.getElementById('minTemp').textContent = `${Math.round(temp_min)}°C`;
    document.getElementById('humidity').textContent = `${humidity}%`;
    document.getElementById('windSpeed').textContent = `${(speed * 3.6).toFixed(1)} km/h`;
    document.getElementById('pressure').textContent = `${pressure} hPa`;
    document.getElementById('visibility').textContent = `${(visibility / 1000).toFixed(1)} km`;

    const gradients = {
        Clear: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
        Clouds: 'linear-gradient(135deg, #89b8c2 0%, #667db6 100%)',
        Rain: 'linear-gradient(135deg, #6b8ca9 0%, #4a6b8a 100%)',
        Drizzle: 'linear-gradient(135deg, #a8c0c0 0%, #7090a0 100%)',
        Thunderstorm: 'linear-gradient(135deg, #4b5d6b 0%, #2c3e50 100%)',
        Snow: 'linear-gradient(135deg, #e6e9f0 0%, #c3cfe2 100%)',
        Mist: 'linear-gradient(135deg, #d7d2cc 0%, #b2b8c9 100%)',
        Haze: 'linear-gradient(135deg, #d7d2cc 0%, #b2b8c9 100%)',
        Fog: 'linear-gradient(135deg, #d7d2cc 0%, #b2b8c9 100%)'
    };
    document.querySelector('.weather-main').style.background = gradients[weatherMain] || gradients.Clouds;

    hideLoader();
    hideError();
    weatherInfo.style.display = 'block';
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
