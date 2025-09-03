const temperatureField = document.querySelector(".temp p");
const locationField = document.querySelector(".time_location .city");
const regionField = document.querySelector(".time_location .region");
const dataField = document.querySelector(".time_location .localtime");
const weatherField = document.querySelector(".condition .condition_text");
const weatherIcon = document.querySelector(".condition_icon");
const searchField = document.querySelector(".search_area");
const form = document.querySelector("#searchForm");
const weatherAnimation = document.querySelector(".weather_animation");

let defaultLocation = "Kathmandu";
const API_KEY = "aa8c7346f2804a6ab7a144115250209";

form.addEventListener("submit", searchForLocation);

async function fetchWeather(locationName) {
  if (!locationName) {
    alert("Please enter a location.");
    return;
  }

  temperatureField.textContent = "Loading...";
  locationField.textContent = "Loading...";
  regionField.textContent = "---";
  dataField.textContent = "--:--";
  weatherField.textContent = "Loading...";
  weatherIcon.src = "";
  weatherAnimation.innerHTML = "";

  try {
    const searchUrl = `https://api.weatherapi.com/v1/search.json?key=${API_KEY}&q=${locationName}`;
    const searchRes = await fetch(searchUrl);
    const searchData = await searchRes.json();

    if (!searchData || searchData.length === 0) {
      alert("Location not found. Please try again.");
      return;
    }

    const location = searchData[0];
    const lat = location.lat;
    const lon = location.lon;

    const weatherUrl = `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${lat},${lon}&aqi=no`;
    const weatherRes = await fetch(weatherUrl);
    const weatherData = await weatherRes.json();

    const temp = weatherData.current.temp_c;
    const condition = weatherData.current.condition.text;
    const icon = weatherData.current.condition.icon;
    const city = weatherData.location.name;
    const region = weatherData.location.region;
    const localTimeStr = weatherData.location.localtime;

    // Format date and time
    const [datePart, timePart] = localTimeStr.split(" ");
    const dateObj = new Date(localTimeStr.replace(" ", "T"));
    const dateOptions = { weekday: "long", day: "2-digit", month: "short", year: "numeric" };
    const formattedDate = dateObj.toLocaleDateString("en-US", dateOptions);

    const [hour, minute] = timePart.split(":");
    let hour12 = hour % 12 || 12;
    let ampm = hour >= 12 ? "PM" : "AM";
    const formattedTime = `${hour12}:${minute} ${ampm}`;

    // Update DOM
    temperatureField.textContent = `${temp} °C`;
    locationField.textContent = city;
    regionField.textContent = region;
    dataField.textContent = `${formattedDate} | ${formattedTime}`;
    weatherField.textContent = condition;
    weatherIcon.src = "https:" + icon;
    weatherIcon.alt = condition;

    // Update weather animation
    updateWeatherAnimation(condition);

  } catch (error) {
    console.error("Error fetching weather data:", error);
    alert("Something went wrong. Please try again later.");
  }
}

function searchForLocation(e) {
  e.preventDefault();
  const locationName = searchField.value.trim();
  if (locationName) {
    fetchWeather(locationName);
    searchField.value = "";
  }
}

// Update weather animation based on condition
function updateWeatherAnimation(condition) {
  weatherAnimation.innerHTML = '';
  const cond = condition.toLowerCase();

  if (cond.includes("sun") || cond.includes("clear")) {
    weatherAnimation.innerHTML = '<div class="sun"></div>';
  } else if (cond.includes("cloud")) {
    weatherAnimation.innerHTML = '<div class="cloud"></div>';
  } else if (cond.includes("rain")) {
    weatherAnimation.innerHTML = '<div class="cloud"></div><div class="raindrops"></div>';
  } else if (cond.includes("snow")) {
    weatherAnimation.innerHTML = '<div class="cloud"></div><div class="snowflake"></div>';
  } else {
    weatherAnimation.innerHTML = '<div class="cloud" style="opacity:0.5;"></div>';
  }
}

// Load default location on start
fetchWeather(defaultLocation);
