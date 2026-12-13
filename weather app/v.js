const searchButton = document.getElementById('search');
const cityInput = document.getElementById('city');
const weatherInfo = document.getElementById('weather-info');

async function getJson(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Weather service request failed.');
    return response.json();
}

searchButton.addEventListener('click', async function () {
    const cityName = cityInput.value.trim();
    if (!cityName) {
        weatherInfo.textContent = 'Please enter a city name.';
        return;
    }

    try {
        const geocodingUrl = new URL('https://geocoding-api.open-meteo.com/v1/search');
        geocodingUrl.search = new URLSearchParams({
            name: cityName,
            count: '1',
            language: 'en',
            format: 'json'
        }).toString();
        const locations = await getJson(geocodingUrl);
        const location = locations.results?.[0];
        if (!location) {
            weatherInfo.textContent = 'City not found. Please try again.';
            return;
        }

        const forecastUrl = new URL('https://api.open-meteo.com/v1/forecast');
        forecastUrl.search = new URLSearchParams({
            latitude: location.latitude,
            longitude: location.longitude,
            current: 'temperature_2m,weather_code',
            temperature_unit: 'celsius',
            timezone: 'auto'
        }).toString();
        const forecast = await getJson(forecastUrl);
        const current = forecast.current;
        if (!current) throw new Error('Current weather is unavailable.');

        weatherInfo.innerHTML = `
            <h2>Weather in ${location.name}</h2>
            <p>Temperature: ${Math.round(current.temperature_2m)}°C</p>
        `;
    } catch (error) {
        weatherInfo.textContent = 'An error occurred. Please try again.';
    }
});
