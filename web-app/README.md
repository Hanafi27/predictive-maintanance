# Predictive Maintenance Web Dashboard

Aplikasi web interaktif untuk memprediksi status maintenance mesin manufaktur. Frontend menggunakan HTML, TailwindCSS utility classes, CSS custom, dan Anime.js. Backend menggunakan Node.js + Express sebagai proxy ke Flask API KNN.

## Struktur Folder

```text
E:/Tubes-AI/web-app/
├── backend/
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── dashboard.html
│   ├── styles.css
│   ├── main.js
│   └── dashboard.js
└── README.md
```

## Prasyarat

- Node.js 18 atau lebih baru
- Flask API KNN berjalan di `http://127.0.0.1:5000/predict`
- Browser modern

## Menjalankan Flask API

Dari project model lama, jalankan:

```bash
cd E:/Tubes-AI
python app.py
```

Pastikan endpoint Flask menerima payload berikut:

```json
{
  "Rotational speed [rpm]": 1500,
  "Torque [Nm]": 40,
  "Air temperature [K]": 300,
  "Process temperature [K]": 310,
  "Tool wear [min]": 100
}
```

## Menjalankan Backend Node.js

```bash
cd E:/Tubes-AI/web-app/backend
npm install
npm start
```

Backend berjalan di `http://localhost:3000`, menyajikan frontend, dan menyediakan endpoint:

- `GET /health`
- `POST /predict`

Jika URL Flask berbeda, set environment variable:

```bash
set FLASK_API_URL=http://127.0.0.1:5000/predict
npm start
```

## Membuka Frontend

Jangan buka file langsung dengan `file://`, karena browser bisa memblokir script/CDN dan request API. Buka lewat Express:

```text
http://localhost:3000
```

Halaman:

- `http://localhost:3000/index.html` untuk prediksi.
- `http://localhost:3000/dashboard.html` untuk dashboard visual hasil training, forecast, dan report.

## Alur Interaksi

1. User mengisi fitur mesin di dashboard.
2. Klik tombol `Predict`.
3. Frontend mengirim request ke backend Node.js `POST /predict`.
4. Backend meneruskan payload ke Flask API KNN.
5. Hasil prediksi ditampilkan sebagai kartu status, badge warna, dan progress bar probabilitas maintenance.

## Catatan UI

- Hijau berarti mesin terdeteksi `Baik`.
- Merah berarti mesin `Perlu Maintenance`.
- Progress bar menunjukkan probabilitas kelas maintenance dari response KNN.
