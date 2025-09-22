function findLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(success, error);
  } else {
    showUserInput("Geolocation not supported.");
  }
}

function userInput() {
  const latitude = document.getElementById("latitude").value.trim();
  const longitude = document.getElementById("longitude").value.trim();

  document.getElementById("output").innerText =
      `Manual Location: Latitude ${latitude}, Longitude ${longitude}`;
  currentTemp(latitude, longitude);
  fetchWeatherData(latitude, longitude);
} 

function success(position) {
  document.getElementById('manualInput').innerText = '';
  const latitude = position.coords.latitude;
  const longitude = position.coords.longitude;
  currentTemp(latitude, longitude);
  fetchWeatherData(latitude, longitude);
  document.getElementById("output").innerText =
    `Your Location: Latitude ${latitude}, Longitude ${longitude}`;
}

function error(error) {
  console.warn("Geolocation error:", error.message);
  showUserInput("Geolocation failed or was denied. Please use the boxes below to enter your location:");
}

function showUserInput(message) {
  document.getElementById("manualInput").style.display = "block";
  document.getElementById("output").innerText = message;
}


async function fetchWeatherData(latitude, longitude) {
  const baseUrl = 'https://api.open-meteo.com/v1/forecast';
  const params = new URLSearchParams({
    latitude,
    longitude,
    daily: 'temperature_2m_max,temperature_2m_min',
    temperature_unit: 'fahrenheit',
    wind_speed_unit: 'mph',
    precipitation_unit: 'inch',
    timezone: 'auto'
  });

  const response = await fetch(`${baseUrl}?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  const data = await response.json();

  if (!data.daily || !data.daily.time) {
    throw new Error('Unexpected API response format.');
  }

  const newDiv = document.getElementById('Forecast');
  newDiv.innerHTML = '';

   for (let i = 0; i < 5; i++) {
    const high = data.daily.temperature_2m_max[i];
    const low = data.daily.temperature_2m_min[i];

    const entry = document.createElement('p');
    entry.textContent = `High ${high}°F / Low ${low}°F`;
    newDiv.append(entry);
  };
}

async function currentTemp(latitude, longitude) {

  document.getElementById("Temperature").innerText = "";

  const apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m,weather_code&current_weather=true`; 
  
    try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        
        const temperatureNumber = parseInt(data.current_weather.temperature)
        const temperatureF = temperatureNumber * 9/5 + 32;

        document.getElementById("Temperature").innerText = `Current temperature: ${temperatureF}°F`;
        
        
    } catch (error) {
        console.error('Error fetching weather data:', error);
        locationElement.textContent = 'Error fetching weather data.';
}
};

export {
  findLocation,
  userInput,
}