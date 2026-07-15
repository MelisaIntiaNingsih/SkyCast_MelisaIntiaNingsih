# SkyCast - Ultimate Weather Forecast

SkyCast adalah platform pelacak cuaca global secara real-time yang memiliki tingkat akurasi tinggi serta dibalut dengan antarmuka modern dan responsif. Sistem ini terintegrasi penuh dengan satelit Open-Meteo untuk menyajikan data cuaca, kualitas udara (AQI), serta visualisasi statistik suhu guna memudahkan pengguna dalam memantau kondisi cuaca saat ini maupun perkiraan di masa mendatang.

---

## 🌟 Fitur Utama

* **Pencarian Kota Global (Autocomplete):** Memudahkan pencarian lokasi di seluruh dunia secara dinamis hanya dengan mengetik minimal 2 karakter awal nama kota.
* **Deteksi Lokasi Otomatis (GPS):** Menggunakan fitur geolokasi perangkat (*Reverse Geocoding*) untuk melacak cuaca di posisi pengguna secara instan dan akurat.
* **Informasi Cuaca Komprehensif:** Menampilkan metrik cuaca esensial seperti:
    * *Feels Like* (Suhu yang dirasakan)
    * Kelembaban Udara
    * Kecepatan & Arah Angin (Standar Google Weather dalam km/h)
    * Indeks UV
    * Kualitas Udara (AQI Eropa)
    * Visibilitas (Jarak pandang)
* **Grafik Suhu 24 Jam Terakhir:** Visualisasi fluktuasi suhu yang interaktif dan dinamis menggunakan **Chart.js**.
* **Prakiraan Cuaca 7 Hari:** Rincian prediksi cuaca seminggu ke depan beserta estimasi suhu maksimum/minimum dan ikon cuaca yang relevan.
* **Sistem Kota Favorit:** Menyimpan daftar kota pilihan ke dalam *Local Storage* agar dapat diakses kembali dengan cepat tanpa perlu mencari ulang saat aplikasi dimuat kembali.
* **Dukungan Multi-Bahasa (Bilingual):** Perpindahan bahasa instan tanpa memuat ulang halaman (*reload*) antara **Bahasa Indonesia (🇮🇩 ID)** dan **English (🇬🇧 EN)**.
* **Mode Gelap/Terang (Dual Theme):** Desain adaptif berbasis komponen *glassmorphism* yang nyaman di mata baik siang maupun malam.
* **Indikator Offline:** Notifikasi otomatis terintegrasi jika koneksi internet pengguna terputus untuk mencegah eror pada permintaan API.
* **Sosial Media Share:** Memungkinkan pengguna menyalin ringkasan informasi cuaca terkini ke papan klip (*clipboard*) untuk dibagikan secara mudah ke media sosial.
* **Formulir Kontak Responsif:** Formulir interaktif di bagian bawah web untuk mengirim pesan atau masukan balik dengan notifikasi umpan balik instan.

---

## 🛠️ Teknologi yang Digunakan

* **HTML5 & CSS3:** Struktur web dengan visual efek modern, transisi halus, komponen *glassmorphism*, dan pengaturan *custom scrollbar*.
* **Bootstrap 5.3.3:** Kerangka kerja CSS untuk menjamin tata letak yang sepenuhnya responsif di semua resolusi layar (Mobile, Tablet, Desktop).
* **Vanilla JavaScript (ES6):** Logika inti aplikasi, manipulasi DOM, manajemen *state* data, dan integrasi penyimpanan lokal.
* **Chart.js:** *Library* grafik berbasis kanvas untuk visualisasi data tren suhu per jam secara estetis.
* **FontAwesome 6.6.0:** Penyedia ikon cuaca dan antarmuka interaktif yang bervariasi.
* **Animate.css:** Animasi bawaan untuk memperkaya pengalaman visual pengguna (*User Experience*).
* **Open-Meteo API (Layanan Eksternal Publik):**
    * *Geocoding API* (Pencarian & Autocomplete kota)
    * *Reverse Geocoding API* (Penerjemah koordinat GPS ke nama kota)
    * *Weather Forecast API* (Data inti cuaca harian dan per jam)
    * *Air Quality API* (Data kualitas udara/AQI Eropa)

---

## 📂 Struktur Repositori

```text
TugasTambahan_MelisaIntiaNingsih/
│
├── index.html        # Struktur halaman utama, layout Bootstrap, dan penampung widget cuaca
├── style.css         # Styling kustom (Layout, Premium Footer, Variabel Dark/Light Mode)
├── api.js            # Modul handler integrasi API Open-Meteo & WMO Code Mapper (Penerjemah status cuaca)
├── script.js         # Logika aplikasi, Event Listener, Manajemen Bahasa, Tema, Grafik, & Local Storage
└── home.png          # Tangkapan layar pratinjau antarmuka aplikasi (Preview)
