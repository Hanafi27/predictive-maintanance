# Predictive Maintenance Manufacturing Dashboard

Aplikasi web interaktif untuk sistem **Predictive Maintenance** mesin pada lingkungan manufaktur. Sistem ini memakai model KNN Flask API untuk memprediksi apakah mesin berada dalam kondisi **Baik** atau **Perlu Maintenance**, lalu menampilkan hasilnya melalui dashboard industrial-style.

## Fitur Utama

- Prediksi status mesin berdasarkan input sensor:
  - Rotational speed
  - Torque
  - Air temperature
  - Process temperature
  - Tool wear
- Flask API untuk inference model KNN.
- Node.js + Express sebagai backend proxy dan static server.
- Frontend dashboard industrial dengan:
  - Plant health score
  - Alert center
  - Risk distribution
  - Digital twin ringkas
  - Riwayat prediksi
- Penyimpanan sesi prediksi di browser menggunakan `localStorage`.

## Struktur Project

```text
.
├── app.py                         # Flask API model KNN
├── requirements.txt               # Dependency Python
├── knn_pm_model_1_9_0.pkl          # Model KNN
├── scaler_pm_1_9_0.pkl             # Scaler fitur
├── test.js                         # Test request tunggal ke Flask API
├── test_multiple_predict.js        # Test beberapa payload ke Flask API
└── web-app/
    ├── backend/
    │   ├── package.json
    │   ├── package-lock.json
    │   └── server.js               # Express proxy + static server
    └── frontend/
        ├── index.html              # Halaman prediksi
        ├── dashboard.html          # Dashboard utama
        ├── main.js                 # Logic halaman prediksi
        ├── dashboard.js            # Logic dashboard
        └── styles.css              # Styling frontend
```

## Prasyarat

Install terlebih dahulu:

- Python 3.10 atau lebih baru
- Node.js 18 atau lebih baru
- Git

## Cara Menjalankan di Komputer Lain

### 1. Clone repository

```bash
git clone https://github.com/Hanafi27/predictive-maintanance.git
cd predictive-maintanance
```

### 2. Setup Flask API

Windows PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Flask API akan berjalan di:

```text
http://127.0.0.1:5000/predict
```

### 3. Setup Node.js Web App

Buka terminal baru:

```powershell
cd web-app\backend
npm install
npm start
```

Express akan berjalan di:

```text
http://localhost:3000
```

### 4. Buka Aplikasi

- Halaman prediksi:

```text
http://localhost:3000/index.html
```

- Dashboard utama:

```text
http://localhost:3000/dashboard.html
```

## Alur Sistem

1. User mengisi parameter mesin di halaman prediksi.
2. Frontend mengirim request ke Express endpoint `/predict`.
3. Express meneruskan payload ke Flask API `http://127.0.0.1:5000/predict`.
4. Flask API melakukan scaling fitur dan inference model KNN.
5. Hasil prediksi dikembalikan ke frontend.
6. Dashboard memperbarui health score, alert, risk distribution, dan riwayat prediksi.

## Format Payload API

```json
{
  "Rotational speed [rpm]": 1500,
  "Torque [Nm]": 40,
  "Air temperature [K]": 300,
  "Process temperature [K]": 310,
  "Tool wear [min]": 100
}
```

## Catatan

- Jalankan Flask API sebelum memakai fitur prediksi.
- Jangan push folder `.venv` atau `node_modules`; folder tersebut sudah masuk `.gitignore`.
- File model `.pkl` dibutuhkan agar Flask API dapat berjalan.
