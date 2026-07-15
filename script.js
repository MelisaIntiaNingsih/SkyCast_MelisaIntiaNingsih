// ==========================================
// SkyCast - Application Logic & Event Handlers
// ==========================================

let activeLang = "id";
let activeTheme = "light";
let currentCity = { lat: -6.2088, lon: 106.8456, name: "Jakarta" }; // Default Jakarta
let favorites = JSON.parse(localStorage.getItem("skycast_favs")) || [];
let tempChartInstance = null;

// Translation Library
const langLib = {
    id: {
        navHome: "Beranda",
        navFav: "Favorit",
        navMap: "Peta",
        navContact: "Kontak",
        placeholderSearch: "Cari Kota...",
        txtUseLocation: "Gunakan Lokasi Saya",
        txtAddFav: "Tambah Favorit",
        txtShare: "Bagikan",
        lblFeelsLike: "Terasa Seperti",
        lblHumidity: "Kelembaban",
        lblWind: "Kecepatan Angin",
        lblUV: "Index UV",
        lblAQI: "Kualitas Udara",
        lblVisibility: "Visibilitas",
        titleHourly: "Suhu 24 Jam Terakhir",
        titleForecast: "Prakiraan 7 Hari",
        titleFav: "Kota Favorit Saya",
        titleMap: "Peta Interaktif",
        titleContact: "Hubungi Kami",
        lblContactName: "Nama",
        lblContactEmail: "Email",
        lblContactMsg: "Pesan",
        btnSubmitContact: "Kirim Pesan",
        txtOffline: "Koneksi internet Anda terputus!",
        msgOfflineAction: "Aksi tidak bisa dijalankan saat offline.",
        msgAddFavSuccess: "Berhasil ditambahkan ke kota favorit!",
        msgRemoveFavSuccess: "Kota favorit berhasil dihapus.",
        msgContactSuccess: "Terima kasih! Pesan Anda berhasil dikirim.",
        msgShareSuccess: "Info cuaca berhasil disalin!",
        msgLocationError: "Gagal mendapatkan lokasi Anda."
    },
    en: {
        navHome: "Home",
        navFav: "Favorites",
        navMap: "Map",
        navContact: "Contact",
        placeholderSearch: "Search City...",
        txtUseLocation: "Use My Location",
        txtAddFav: "Add to Favs",
        txtShare: "Share",
        lblFeelsLike: "Feels Like",
        lblHumidity: "Humidity",
        lblWind: "Wind Speed",
        lblUV: "UV Index",
        lblAQI: "Air Quality",
        lblVisibility: "Visibility",
        titleHourly: "Temperature Last 24 Hours",
        titleForecast: "7-Days Forecast",
        titleFav: "My Favorite Cities",
        titleMap: "Interactive Map",
        titleContact: "Contact Us",
        lblContactName: "Name",
        lblContactEmail: "Email",
        lblContactMsg: "Message",
        btnSubmitContact: "Send Message",
        txtOffline: "Your internet connection is offline!",
        msgOfflineAction: "Action cannot be performed while offline.",
        msgAddFavSuccess: "Successfully added to favorite cities!",
        msgRemoveFavSuccess: "Favorite city removed successfully.",
        msgContactSuccess: "Thank you! Your message has been sent.",
        msgShareSuccess: "Weather info copied to clipboard!",
        msgLocationError: "Failed to get your location."
    }
};

// Document Init
document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initLanguage();
    initNetworkCheck();
    initAutocomplete();
    
    // Load default weather data
    updateUI(currentCity.lat, currentCity.lon, currentCity.name);
    renderFavorites();

    // Event Listeners
    document.getElementById("useLocationBtn").addEventListener("click", useMyLocation);
    document.getElementById("addFavBtn").addEventListener("click", addCurrentToFav);
    document.getElementById("shareBtn").addEventListener("click", shareWeather);
    document.getElementById("contactForm").addEventListener("submit", handleContactSubmit);
});

// 🌓 Theme Logic (Dengan Sinkronisasi Chart & Text)
function initTheme() {
    activeTheme = localStorage.getItem("skycast_theme") || "light";
    applyTheme(activeTheme);

    document.getElementById("themeToggleBtn").addEventListener("click", () => {
        activeTheme = activeTheme === "light" ? "dark" : "light";
        localStorage.setItem("skycast_theme", activeTheme);
        applyTheme(activeTheme);
        // Render ulang chart agar warna garis menyatu dengan mode gelap/terang
        updateUI(currentCity.lat, currentCity.lon, currentCity.name);
    });
}

function applyTheme(theme) {
    const body = document.body;
    const themeIcon = document.querySelector("#themeToggleBtn i");
    if (theme === "dark") {
        body.classList.remove("light-mode");
        body.classList.add("dark-mode");
        themeIcon.className = "fa-solid fa-sun";
    } else {
        body.classList.remove("dark-mode");
        body.classList.add("light-mode");
        themeIcon.className = "fa-solid fa-moon";
    }
}

// 🌐 Language Logic
function initLanguage() {
    activeLang = localStorage.getItem("skycast_lang") || "id";
    document.getElementById("langSelect").value = activeLang;
    applyLanguage(activeLang);

    document.getElementById("langSelect").addEventListener("change", (e) => {
        activeLang = e.target.value;
        localStorage.setItem("skycast_lang", activeLang);
        applyLanguage(activeLang);
        updateUI(currentCity.lat, currentCity.lon, currentCity.name);
        renderFavorites();
    });
}

function applyLanguage(lang) {
    const dict = langLib[lang];
    for (let key in dict) {
        const el = document.getElementById(key);
        if (el) {
            if (el.tagName === "INPUT" && el.id === "cityInput") {
                el.placeholder = dict[key];
            } else {
                el.innerText = dict[key];
            }
        }
    }
}

// 🌐 Online/Offline Check
function initNetworkCheck() {
    const offlineAlert = document.getElementById("offlineAlert");
    window.addEventListener("online", () => offlineAlert.classList.add("d-none"));
    window.addEventListener("offline", () => {
        document.getElementById("txtOffline").innerText = langLib[activeLang].txtOffline;
        offlineAlert.classList.remove("d-none");
    });
}

// 🔍 Autocomplete Search Logic
function initAutocomplete() {
    const input = document.getElementById("cityInput");
    const box = document.getElementById("autocomplete");

    input.addEventListener("input", async () => {
        const query = input.value.trim();
        if (query.length < 2) {
            box.classList.add("d-none");
            return;
        }

        try {
            const list = await getGeocodingAutocomplete(query);
            if (list.length === 0) {
                box.classList.add("d-none");
                return;
            }

            box.innerHTML = "";
            list.forEach(item => {
                const button = document.createElement("button");
                button.type = "button";
                button.className = "list-group-item list-group-item-action text-start text-body";
                button.innerHTML = `<strong>${item.name}</strong>, <span class="text-muted small">${item.admin1 || ""}, ${item.country}</span>`;
                button.addEventListener("click", () => {
                    currentCity = { lat: item.latitude, lon: item.longitude, name: item.name };
                    updateUI(item.latitude, item.longitude, item.name);
                    box.classList.add("d-none");
                    input.value = "";
                });
                box.appendChild(button);
            });
            box.classList.remove("d-none");
        } catch (e) {
            console.error(e);
        }
    });

    document.addEventListener("click", (e) => {
        if (!input.contains(e.target) && !box.contains(e.target)) {
            box.classList.add("d-none");
        }
    });
}

// 🛰️ Core UI Updater
async function updateUI(lat, lon, name) {
    try {
        const data = await fetchCompleteWeatherData(lat, lon);
        currentCity = { lat, lon, name };

        // City & Time Info
        document.getElementById("cityName").innerText = name;
        const now = new Date();
        const options = { weekday: 'long', hour: '2-digit', minute: '2-digit' };
        document.getElementById("dateTime").innerText = now.toLocaleDateString(activeLang === "id" ? "id-ID" : "en-US", options);

        // Core Current Weather Info
        const weather = data.weather.current;
        const wmo = parseWMOCode(weather.weather_code);
        
        document.getElementById("tempValue").innerText = Math.round(weather.temperature_2m);
        document.getElementById("weatherDesc").innerText = activeLang === "id" ? wmo.textId : wmo.textEn;
        document.getElementById("weatherIcon").className = `fa-solid ${wmo.icon} text-warning my-3 animate__animated animate__pulse animate__infinite`;

        // Update Weather details
        document.getElementById("feelsLikeValue").innerText = `${Math.round(weather.apparent_temperature)}°C`;
        document.getElementById("humidityValue").innerText = `${weather.relative_humidity_2m}%`;
        document.getElementById("windValue").innerText = `${weather.wind_speed_10m} km/h`;
        document.getElementById("uvValue").innerText = weather.uv_index;
        document.getElementById("visibilityValue").innerText = `${(weather.visibility / 1000).toFixed(1)} km`;

        // AQI Handler
        const aqi = data.aqi;
        let aqiText = activeLang === "id" ? "Baik" : "Good";
        if (aqi !== "N/A") {
            if (aqi > 20 && aqi <= 40) aqiText = activeLang === "id" ? "Sedang" : "Fair";
            if (aqi > 40) aqiText = activeLang === "id" ? "Buruk" : "Poor";
        }
        document.getElementById("aqiValue").innerText = `${aqiText} (AQI: ${aqi})`;

        // Build Suhu 24 Jam (Chart.js)
        renderHourlyChart(data.weather.hourly);

        // Build Prakiraan 7 Hari
        renderForecast(data.weather.daily);
        
        // Update Fav Button state
        updateFavBtnState();
    } catch (err) {
        showToast(langLib[activeLang].msgOfflineAction);
    }
}

// 📈 Hourly Chart Handler (Akurasi Visual Mode Terang/Gelap)
function renderHourlyChart(hourly) {
    const ctx = document.getElementById("tempChart").getContext("2d");
    const labels = hourly.time.slice(0, 24).map(t => {
        const date = new Date(t);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    });
    const temps = hourly.temperature_2m.slice(0, 24);

    if (tempChartInstance) {
        tempChartInstance.destroy();
    }

    const gridColor = activeTheme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)";
    const textColor = activeTheme === "dark" ? "#cbd5e1" : "#475569";

    tempChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: activeLang === "id" ? 'Suhu (°C)' : 'Temp (°C)',
                data: temps,
                borderColor: '#3b82f6',
                backgroundColor: activeTheme === "dark" ? 'rgba(59, 130, 246, 0.25)' : 'rgba(59, 130, 246, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { labels: { color: textColor } }
            },
            scales: {
                y: { 
                    beginAtZero: false,
                    grid: { color: gridColor },
                    ticks: { color: textColor }
                },
                x: {
                    grid: { color: gridColor },
                    ticks: { color: textColor }
                }
            }
        }
    });
}

// 🗓️ Forecast Handler
function renderForecast(daily) {
    const container = document.getElementById("forecastContainer");
    container.innerHTML = "";

    for (let i = 0; i < 7; i++) {
        const date = new Date(daily.time[i]);
        const dayName = date.toLocaleDateString(activeLang === "id" ? "id-ID" : "en-US", { weekday: 'long' });
        const wmo = parseWMOCode(daily.weather_code[i]);
        const maxTemp = Math.round(daily.temperature_2m_max[i]);
        const minTemp = Math.round(daily.temperature_2m_min[i]);

        const row = document.createElement("div");
        row.className = "d-flex justify-content-between align-items-center py-2 border-bottom forecast-row text-body";
        row.innerHTML = `
            <span class="fw-medium" style="width: 120px;">${dayName}</span>
            <div class="d-flex align-items-center gap-2">
                <i class="fa-solid ${wmo.icon} text-primary fs-5"></i>
                <span class="small">${activeLang === "id" ? wmo.textId : wmo.textEn}</span>
            </div>
            <span class="font-monospace fw-bold text-end" style="width: 80px;">${maxTemp}°/ ${minTemp}°C</span>
        `;
        container.appendChild(row);
    }
}

// 📍 Geolocator Function
function useMyLocation() {
    if (!navigator.geolocation) {
        showToast(langLib[activeLang].msgLocationError);
        return;
    }

    navigator.geolocation.getCurrentPosition(async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        let detectedName = `Lokasi Anda`;

        try {
            const geo = await reverseGeocode(lat, lon);
            if (geo) {
                detectedName = geo.name;
            }
        } catch (err) {
            console.error(err);
        }

        updateUI(lat, lon, detectedName);
    }, () => {
        showToast(langLib[activeLang].msgLocationError);
    });
}

// ⭐ Favorites Logic
function addCurrentToFav() {
    const isFav = favorites.some(fav => fav.name.toLowerCase() === currentCity.name.toLowerCase());
    if (isFav) {
        favorites = favorites.filter(fav => fav.name.toLowerCase() !== currentCity.name.toLowerCase());
        showToast(langLib[activeLang].msgRemoveFavSuccess);
    } else {
        favorites.push({ ...currentCity });
        showToast(langLib[activeLang].msgAddFavSuccess);
    }
    localStorage.setItem("skycast_favs", JSON.stringify(favorites));
    renderFavorites();
    updateFavBtnState();
}

function renderFavorites() {
    const container = document.getElementById("favoritesContainer");
    container.innerHTML = "";

    if (favorites.length === 0) {
        container.innerHTML = `<div class="col-12 text-center text-muted py-3">Belum ada kota favorit yang ditambahkan.</div>`;
        return;
    }

    favorites.forEach(city => {
        const col = document.createElement("div");
        col.className = "col";
        col.innerHTML = `
            <div class="card p-3 border-0 shadow-sm rounded-3 d-flex flex-row justify-content-between align-items-center glass-card text-body">
                <div style="cursor:pointer;" onclick="selectFavorite('${city.lat}', '${city.lon}', '${city.name}')">
                    <h5 class="fw-bold m-0 text-body">${city.name}</h5>
                    <small class="text-muted">Lat: ${city.lat.toFixed(2)}, Lon: ${city.lon.toFixed(2)}</small>
                </div>
                <button class="btn btn-outline-danger btn-sm border-0" onclick="removeFav('${city.name}')">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            </div>
        `;
        container.appendChild(col);
    });
}

window.selectFavorite = function(lat, lon, name) {
    updateUI(parseFloat(lat), parseFloat(lon), name);
    document.getElementById("home").scrollIntoView({ behavior: 'smooth' });
}

window.removeFav = function(cityName) {
    favorites = favorites.filter(fav => fav.name.toLowerCase() !== cityName.toLowerCase());
    localStorage.setItem("skycast_favs", JSON.stringify(favorites));
    renderFavorites();
    updateFavBtnState();
    showToast(langLib[activeLang].msgRemoveFavSuccess);
}

function updateFavBtnState() {
    const btnSpan = document.querySelector("#addFavBtn span");
    const btnIcon = document.querySelector("#addFavBtn i");
    const isFav = favorites.some(fav => fav.name.toLowerCase() === currentCity.name.toLowerCase());

    if (isFav) {
        btnIcon.className = "fa-solid fa-star text-warning";
        btnSpan.innerText = activeLang === "id" ? "Hapus Favorit" : "Remove Fav";
    } else {
        btnIcon.className = "fa-solid fa-star";
        btnSpan.innerText = langLib[activeLang].txtAddFav;
    }
}

// 📲 Social Share Logic
function shareWeather() {
    const temp = document.getElementById("tempValue").innerText;
    const desc = document.getElementById("weatherDesc").innerText;
    const text = `SkyCast Info - Cuaca di ${currentCity.name}: ${temp}°C, ${desc}. Dipantau via SkyCast App!`;
    
    navigator.clipboard.writeText(text).then(() => {
        showToast(langLib[activeLang].msgShareSuccess);
    });
}

// 📩 Contact Form Handler
function handleContactSubmit(e) {
    e.preventDefault();
    document.getElementById("contactName").value = "";
    document.getElementById("contactEmail").value = "";
    document.getElementById("contactMsg").value = "";
    showToast(langLib[activeLang].msgContactSuccess);
}

// 🍞 Toast Helper
function showToast(message) {
    document.getElementById("toastMessage").innerText = message;
    const toastEl = document.getElementById("liveToast");
    const toast = new bootstrap.Toast(toastEl);
    toast.show();
}