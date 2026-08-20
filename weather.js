// ================================
// API KEY
// ================================

const API_KEY = "57823d5ea0d44c07ea3079a76a95e900";


// ================================
// GET CURRENT WEATHER
// ================================

async function getWeather(city) {

    const url =
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("City not found");
    }

    const data = await response.json();

    return {
        city: data.name,
        temp: Math.round(data.main.temp),
        feelsLike: Math.round(data.main.feels_like),
        description: data.weather[0].description,
        humidity: data.main.humidity,
        windSpeed: data.wind.speed
    };
}


// ================================
// GET 5-DAY FORECAST
// ================================

async function getForecast(city) {

    const url =
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Forecast not found");
    }

    const data = await response.json();

    return data.list;
}


// ================================
// SEARCH WEATHER
// ================================

async function searchWeather(city) {

    city = city || document.getElementById("cityInput").value.trim();

    if (!city) {
        alert("Please enter a city name");
        return;
    }

    const loading = document.getElementById("loading");
    const weatherCard = document.getElementById("weatherCard");
    const errorMsg = document.getElementById("errorMsg");

    loading.style.display = "block";
    weatherCard.style.display = "none";
    errorMsg.textContent = "";

    try {

        const weather = await getWeather(city);

        const forecast = await getForecast(city);


        // ================================
        // CURRENT WEATHER
        // ================================

        weatherCard.innerHTML = `

            <h2>${weather.city}</h2>

            <p>🌡️ Temperature: ${weather.temp}°C</p>

            <p>🤔 Feels Like: ${weather.feelsLike}°C</p>

            <p>🌤️ Condition: ${weather.description}</p>

            <p>💧 Humidity: ${weather.humidity}%</p>

            <p>💨 Wind Speed: ${weather.windSpeed} m/s</p>

            <button id="favoriteBtn">
                ⭐ Add to Favorites
            </button>

        `;

        weatherCard.style.display = "block";


        // ================================
        // FAVORITE BUTTON
        // ================================

        document
            .getElementById("favoriteBtn")
            .addEventListener("click", function () {

                addFavorite(weather.city);

            });


        // ================================
        // FORECAST
        // ================================

        showForecast(forecast);

    } catch (error) {

        errorMsg.textContent = "❌ " + error.message;

    }

    loading.style.display = "none";
}


// ================================
// SHOW FORECAST
// ================================

function showForecast(forecast) {

    const forecastContainer =
        document.getElementById("forecastContainer");

    forecastContainer.innerHTML = "";

    const days = [];

    forecast.forEach(function (item) {

        const date = item.dt_txt.split(" ")[0];

        if (!days.includes(date) && days.length < 5) {

            days.push(date);

            forecastContainer.innerHTML += `

                <div class="forecast-card">

                    <h3>${date}</h3>

                    <p>🌡️ ${Math.round(item.main.temp)}°C</p>

                    <p>${item.weather[0].description}</p>

                </div>

            `;
        }

    });
}


// ================================
// ADD FAVORITE
// ================================

function addFavorite(city) {

    let favorites =
        JSON.parse(localStorage.getItem("favorites")) || [];

    const exists = favorites.some(function (favorite) {

        return favorite.toLowerCase() === city.toLowerCase();

    });

    if (exists) {

        alert("City is already in favorites!");

        return;
    }

    favorites.push(city);

    localStorage.setItem(
        "favorites",
        JSON.stringify(favorites)
    );

    loadFavorites();
}


// ================================
// LOAD FAVORITES
// ================================

function loadFavorites() {

    const favorites =
        JSON.parse(localStorage.getItem("favorites")) || [];

    const favoritesList =
        document.getElementById("favoritesList");

    favoritesList.innerHTML = "";

    favorites.forEach(function (city) {

        const div = document.createElement("div");

        div.className = "favorite-item";

        div.innerHTML = `

            <span class="favorite-city">
                ⭐ ${city}
            </span>

            <button class="remove-btn">
                ❌
            </button>

        `;


        // Search favorite

        div.querySelector(".favorite-city")
            .addEventListener("click", function () {

                searchWeather(city);

            });


        // Remove favorite

        div.querySelector(".remove-btn")
            .addEventListener("click", function () {

                removeFavorite(city);

            });


        favoritesList.appendChild(div);

    });
}


// ================================
// REMOVE FAVORITE
// ================================

function removeFavorite(city) {

    let favorites =
        JSON.parse(localStorage.getItem("favorites")) || [];

    favorites = favorites.filter(function (favorite) {

        return favorite !== city;

    });

    localStorage.setItem(
        "favorites",
        JSON.stringify(favorites)
    );

    loadFavorites();
}


// ================================
// DEBOUNCE
// ================================

let debounceTimer;

function debounceSearch() {

    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(function () {

        const city =
            document.getElementById("cityInput").value.trim();

        if (city) {
            searchWeather(city);
        }

    }, 500);
}


// ================================
// DARK / LIGHT MODE
// ================================

function toggleTheme() {

    document.body.classList.toggle("dark");

    const themeBtn =
        document.getElementById("themeBtn");

    if (document.body.classList.contains("dark")) {

        themeBtn.textContent = "☀️ Light";

    } else {

        themeBtn.textContent = "🌙 Dark";

    }
}


// ================================
// EVENT LISTENERS
// ================================

document.addEventListener("DOMContentLoaded", function () {

    // Load favorites

    loadFavorites();


    // Search button

    document
        .getElementById("searchBtn")
        .addEventListener("click", function () {

            searchWeather();

        });


    // Press Enter

    document
        .getElementById("cityInput")
        .addEventListener("keydown", function (event) {

            if (event.key === "Enter") {

                searchWeather();

            }

        });


    // Debounced search

    document
        .getElementById("cityInput")
        .addEventListener("input", function () {

            debounceSearch();

        });


    // Dark / Light button

    document
        .getElementById("themeBtn")
        .addEventListener("click", function () {

            toggleTheme();

        });

});