// ==========================================
// SkyCast API Module - Core Service Handler
// ==========================================

const GEO_API = "https://geocoding-api.open-meteo.com/v1/search";
const REVERSE_API = "https://geocoding-api.open-meteo.com/v1/reverse";
const WEATHER_BASE_API = "https://api.open-meteo.com/v1/forecast";
const AQI_API = "https://air-quality-api.open-meteo.com/v1/air-quality";

/**
 * Mendapatkan daftar kota berdasarkan nama (Autocomplete)
 */
async function getGeocodingAutocomplete(cityName) {
    if (!navigator.onLine) throw new Error("network-offline");
    const res = await fetch(`${GEO_API}?name=${encodeURIComponent(cityName)}&count=5&language=id&format=json`);
    if (!res.ok) throw new Error("api-error");
    const data = await res.json();
    return data.results || [];
}

/**
 * Reverse Geocoding untuk melacak nama kota berdasarkan koordinat GPS
 */
async function reverseGeocode(lat, lon) {
    const res = await fetch(`${REVERSE_API}?latitude=${lat}&longitude=${lon}`);
    if (!res.ok) return null;
    const data = await res.json();
    return data.results ? data.results[0] : null;
}

/**
 * Mengambil paket data cuaca & AQI komprehensif (Akurasi Tinggi: Wind Speed & Timezone Otomatis)
 */
async function fetchCompleteWeatherData(lat, lon) {
    if (!navigator.onLine) throw new Error("network-offline");
    
    // Penambahan unit kecepatan angin "kmh" agar setara dengan standar real-life Google Weather
    const weatherUrl = `${WEATHER_BASE_API}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index,visibility&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&wind_speed_unit=kmh&timezone=auto`;
    const aqiUrl = `${AQI_API}?latitude=${lat}&longitude=${lon}&current=european_aqi`;

    const [weatherRes, aqiRes] = await Promise.all([
        fetch(weatherUrl),
        fetch(aqiUrl).catch(() => null)
    ]);

    if (!weatherRes.ok) throw new Error("api-error");

    const weatherData = await weatherRes.json();
    let aqiData = null;
    
    if (aqiRes && aqiRes.ok) {
        aqiData = await aqiRes.json();
    }

    return {
        weather: weatherData,
        aqi: aqiData ? aqiData.current.european_aqi : "N/A"
    };
}

/**
 * Mapping Kode Cuaca WMO ke Icon FontAwesome & Kelas Latar Belakang Kartu
 */
function parseWMOCode(code) {
    const map = {
        0: { textId: "Cerah", textEn: "Clear Sky", icon: "fa-sun", bg: "bg-sunny" },
        1: { textId: "Cerah Berawan", textEn: "Mainly Clear", icon: "fa-cloud-sun", bg: "bg-sunny" },
        2: { textId: "Berawan Sebagian", textEn: "Partly Cloudy", icon: "fa-cloud-sun", bg: "bg-cloudy" },
        3: { textId: "Berawan", textEn: "Overcast", icon: "fa-cloud", bg: "bg-cloudy" },
        45: { textId: "Kabut", textEn: "Fog", icon: "fa-smog", bg: "bg-cloudy" },
        48: { textId: "Kabut Rime", textEn: "Depositing Rime Fog", icon: "fa-smog", bg: "bg-cloudy" },
        51: { textId: "Gerimis Ringan", textEn: "Light Drizzle", icon: "fa-cloud-rain", bg: "bg-rainy" },
        53: { textId: "Gerimis Sedang", textEn: "Moderate Drizzle", icon: "fa-cloud-rain", bg: "bg-rainy" },
        55: { textId: "Gerimis Lebat", textEn: "Dense Drizzle", icon: "fa-cloud-rain", bg: "bg-rainy" },
        61: { textId: "Hujan Ringan", textEn: "Slight Rain", icon: "fa-cloud-showers-heavy", bg: "bg-rainy" },
        63: { textId: "Hujan Sedang", textEn: "Moderate Rain", icon: "fa-cloud-showers-heavy", bg: "bg-rainy" },
        65: { textId: "Hujan Lebat", textEn: "Heavy Rain", icon: "fa-cloud-showers-heavy", bg: "bg-rainy" },
        71: { textId: "Salju Ringan", textEn: "Slight Snow Fall", icon: "fa-snowflake", bg: "bg-rainy" },
        80: { textId: "Hujan Pancar Ringan", textEn: "Slight Rain Showers", icon: "fa-cloud-showers-water", bg: "bg-rainy" },
        95: { textId: "Badai Petir", textEn: "Thunderstorm", icon: "fa-cloud-bolt", bg: "bg-stormy" }
    };

    return map[code] || { textId: "Berawan", textEn: "Cloudy", icon: "fa-cloud", bg: "bg-cloudy" };
}