
const menuIcon = document.getElementById("menuIcon");
const navLinks = document.getElementById("navLinks");

menuIcon.addEventListener("click", () => {
    navLinks.classList.toggle("active");
});

document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("active");
    });
});

const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");

async function getWeather() {
    const cityName = cityInput.value.trim();
    const error = document.getElementById("error");

    if (!cityName) {
        error.textContent = "Please enter a city name.";
        return;
    }

    error.textContent = "";

    try {
        searchBtn.disabled = true;
        searchBtn.textContent = "Searching...";

        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`
        );

        if (!geoResponse.ok) {
            throw new Error("Unable to find the city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please try another name.");
        }

        const place = geoData.results[0];

        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m`
        );

        if (!weatherResponse.ok) {
            throw new Error("Unable to get weather information.");
        }

        const weatherData = await weatherResponse.json();
        const current = weatherData.current;

        document.getElementById("city").textContent =
            `${place.name}, ${place.country}`;

        document.getElementById("temperature").textContent =
            `${Math.round(current.temperature_2m)}°C`;

        document.getElementById("humidity").textContent =
            `${current.relative_humidity_2m}%`;

        document.getElementById("wind").textContent =
            `${current.wind_speed_10m} km/h`;

        document.getElementById("feelsLike").textContent =
            `${Math.round(current.apparent_temperature)}°C`;

        const weatherInfo = getWeatherDescription(
            current.weather_code,
            current.is_day
        );

        document.getElementById("description").textContent =
            weatherInfo.description;

        document.getElementById("weatherIcon").className =
            `fa-solid ${weatherInfo.icon}`;

    } catch (err) {
        error.textContent = err.message;
    } finally {
        searchBtn.disabled = false;
        searchBtn.innerHTML =
            '<i class="fa-solid fa-magnifying-glass"></i> Search';
    }
}

function getWeatherDescription(code, isDay) {
    if (code === 0) {
        return {
            description: "Clear Sky",
            icon: isDay ? "fa-sun" : "fa-moon"
        };
    }

    if ([1, 2].includes(code)) {
        return {
            description: "Partly Cloudy",
            icon: "fa-cloud-sun"
        };
    }

    if (code === 3) {
        return {
            description: "Overcast",
            icon: "fa-cloud"
        };
    }

    if ([45, 48].includes(code)) {
        return {
            description: "Foggy",
            icon: "fa-smog"
        };
    }

    if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
        return {
            description: "Rainy",
            icon: "fa-cloud-rain"
        };
    }

    if ([71, 73, 75, 77, 85, 86].includes(code)) {
        return {
            description: "Snowy",
            icon: "fa-snowflake"
        };
    }

    if ([95, 96, 99].includes(code)) {
        return {
            description: "Thunderstorm",
            icon: "fa-cloud-bolt"
        };
    }

    return {
        description: "Weather Update",
        icon: "fa-cloud"
    };
}

searchBtn.addEventListener("click", getWeather);

cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        getWeather();
    }
});
