# WebGIS Fasilitas Kesehatan Kota Surabaya

Tugas UAS Workshop Sistem Informasi Geografis.

## Deskripsi
Peta interaktif sebaran rumah sakit dan klinik/puskesmas di Kota Surabaya, beserta
rasio fasilitas kesehatan per 10.000 penduduk pada tiap kecamatan dan area cakupan
layanan (buffer 2 km).

## Link Demo
(isi dengan URL GitHub Pages, contoh: https://USERNAME.github.io/webgis-faskes-surabaya/)

## Fitur
- Dua basemap (OpenStreetMap dan Carto Terang)
- Tiga layer yang dapat dinyalakan/dimatikan: kecamatan (choropleth rasio faskes),
  buffer 2 km, dan titik fasilitas kesehatan
- Popup atribut pada setiap objek
- Legenda dan skala peta
- Pencarian nama fasilitas kesehatan
- Tampilan responsif (desktop dan mobile)

## Teknologi
Leaflet 1.9.4, GeoJSON, HTML, CSS, JavaScript. Data diolah di QGIS dan PostgreSQL/PostGIS.

## Sumber Data
- Titik fasilitas kesehatan dan batas kecamatan: OpenStreetMap contributors (ODbL)
- Jumlah penduduk per kecamatan (2025): Dinas Kependudukan dan Pencatatan Sipil Kota Surabaya,
  dimuat dalam Kota Surabaya Dalam Angka 2026, BPS Kota Surabaya

## Cara Menjalankan Lokal
Jalankan server lokal di folder ini, lalu buka http://localhost:8000
```
python -m http.server 8000
```

## Struktur Folder
```
index.html
style.css
app.js
data/
  kecamatan.geojson
  faskes.geojson
  buffer_2km.geojson
```

## Keterbatasan
Data OpenStreetMap dikontribusikan sukarelawan sehingga kelengkapannya bervariasi.

## Penulis
(isi nama dan NIM)
