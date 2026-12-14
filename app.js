// ===== Peta dasar =====
const map = L.map('map').setView([-7.2575, 112.7521], 11);

const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

const terang = L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
});

// ===== Pengaturan warna =====
// Kelas rasio faskes per 10.000 penduduk, urut dari batas terbesar.
// Disesuaikan dengan data: rasio berkisar 0,20 sampai 3,68.
const KELAS = [
  [2.0, '#1a9850'],
  [1.5, '#91cf60'],
  [1.0, '#fee08b'],
  [0.5, '#fc8d59'],
  [0,   '#d73027']
];
const WARNA_JENIS = { hospital: '#d7191c', clinic: '#2c7bb6' };

function warnaRasio(r) {
  const nilai = Number(r);
  for (const [batas, warna] of KELAS) {
    if (nilai >= batas) return warna;
  }
  return KELAS[KELAS.length - 1][1];
}

function namaJenis(j) {
  if (j === 'hospital') return 'Rumah sakit';
  if (j === 'clinic') return 'Klinik / puskesmas';
  return j || '-';
}

// ===== Layer data =====
const lyrKec = L.geoJSON(null, {
  style: f => ({
    fillColor: warnaRasio(f.properties.rasio_10rb),
    weight: 1,
    color: '#555',
    fillOpacity: 0.6
  }),
  onEachFeature: (f, l) => {
    const p = f.properties;
    const penduduk = Number(p.jumlah_penduduk || 0).toLocaleString('id-ID');
    l.bindPopup(
      `<b>Kecamatan ${p.nama_kec}</b><br>` +
      `Penduduk: ${penduduk} jiwa<br>` +
      `Jumlah faskes: ${p.jumlah_faskes}<br>` +
      `Rasio per 10.000 penduduk: ${p.rasio_10rb}`
    );
  }
});

const lyrBuffer = L.geoJSON(null, {
  style: { color: '#1f78b4', weight: 1, fillOpacity: 0.15 }
});

const lyrFaskes = L.geoJSON(null, {
  pointToLayer: (f, ll) => L.circleMarker(ll, {
    radius: 6,
    fillColor: WARNA_JENIS[f.properties.jenis] || '#636363',
    color: '#fff',
    weight: 1,
    fillOpacity: 0.9
  }),
  onEachFeature: (f, l) => {
    l.bindPopup(
      `<b>${f.properties.nama || '(tanpa nama)'}</b><br>` +
      `Jenis: ${namaJenis(f.properties.jenis)}`
    );
  }
});

async function muat(url, layer) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(url + ' gagal dimuat (' + res.status + ')');
  layer.addData(await res.json());
}

Promise.all([
  muat('data/kecamatan.geojson', lyrKec),
  muat('data/buffer_2km_wgs84.geojson', lyrBuffer),
  muat('data/faskes.geojson', lyrFaskes)
]).then(() => {
  lyrKec.addTo(map);
  lyrBuffer.addTo(map);
  lyrFaskes.addTo(map);
  map.fitBounds(lyrKec.getBounds());
}).catch(err => console.error('Gagal memuat data:', err));

// ===== Kontrol layer dan skala =====
L.control.layers(
  { 'OpenStreetMap': osm, 'Carto Terang': terang },
  {
    'Kecamatan (rasio faskes)': lyrKec,
    'Buffer 2 km': lyrBuffer,
    'Fasilitas kesehatan': lyrFaskes
  },
  { collapsed: true }
).addTo(map);

L.control.scale({ imperial: false }).addTo(map);

// ===== Legenda =====
const legend = L.control({ position: 'bottomright' });
legend.onAdd = () => {
  const d = L.DomUtil.create('div', 'legend');
  const baris = KELAS.map(([b, w], i) => {
    let label;
    if (i === 0) label = '\u2265 ' + b;
    else if (i === KELAS.length - 1) label = '< ' + KELAS[i - 1][0];
    else label = b + ' - ' + KELAS[i - 1][0];
    return `<i style='background:${w}'></i>${label}`;
  }).join('<br>');

  d.innerHTML =
    '<b>Faskes per 10.000 penduduk</b><br>' + baris +
    "<hr style='margin:6px 0'>" +
    "<i style='background:#d7191c;border-radius:50%'></i>Rumah sakit<br>" +
    "<i style='background:#2c7bb6;border-radius:50%'></i>Klinik / puskesmas<br>" +
    "<i style='background:#1f78b4;opacity:.3'></i>Buffer 2 km";
  return d;
};
legend.addTo(map);

// ===== Pencarian faskes =====
document.getElementById('cari').addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  const q = e.target.value.trim().toLowerCase();
  if (!q) return;

  let hit = null;
  lyrFaskes.eachLayer(l => {
    const nama = (l.feature.properties.nama || '').toLowerCase();
    if (!hit && nama.includes(q)) hit = l;
  });

  if (hit) {
    map.setView(hit.getLatLng(), 16);
    hit.openPopup();
  } else {
    e.target.value = '';
    e.target.placeholder = 'Tidak ditemukan, coba kata lain';
  }
});
