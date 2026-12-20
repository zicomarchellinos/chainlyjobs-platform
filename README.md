# ChainlyJobs

Portal kerja ekosistem **Chainly** — cari lowongan, lamar, lacak status, bangun CV,
dan pantau perjalanan kariermu di dashboard grafik.
Demo live: **https://zmsg.my.id/chainlyjobs/**

## Fitur

- **30 lowongan contoh** teknologi, data, UI/UX, keuangan, marketing, dan operasional
  di Jakarta, Bekasi, Bandung, dan remote (magang/junior/mid, kisaran gaji IDR).
  Cari + filter kata kunci, lokasi, tipe, level, gaji minimum, remote saja;
  urutkan terbaru/gaji/deadline/paling cocok. Detail lowongan berisi deskripsi,
  kualifikasi, benefit, deadline, bookmark, dan tautan bagikan (`?job=<id>` membuka
  detail langsung).
- **Lamar 4 langkah**: profil dari ChainlySSO (nama/foto tersinkron), ringkasan CV,
  surat lamaran dari template yang bisa diedit, dan pertanyaan screening.
- **Tracking pipeline**: Terkirim → Screening → Tes → Interview → Offering → Diterima
  (atau Ditolak), dengan timeline riwayat, tombol simulasi status berikutnya,
  dan panel notifikasi.
- **CV Builder**: formulir data diri, pendidikan, pengalaman, skill, bahasa;
  pratinjau langsung, template Modern/Klasik, skor kelengkapan, cetak/PDF.
- **Dashboard grafik**: KPI animasi, grafik garis besar lamaran kumulatif
  (7/30 hari, tooltip sentuh/hover), donut status, bar kategori, funnel konversi,
  grafik kisaran gaji per kategori, dan rekomendasi lowongan dengan skor kecocokan
  skill dari CV.
- **Mode perusahaan**: pasang lowongan baru (langsung muncul di daftar), daftar
  pelamar dengan ubah status, statistik rekrutmen (bar pelamar per lowongan,
  grafik garis pelamar masuk).
- **Job alert & pencarian tersimpan**: langganan kata kunci + lokasi dengan hitungan
  lowongan cocok, simpan kombinasi filter dan terapkan lagi.
- **Login ChainlySSO** lewat client bersama `https://zmsg.my.id/chainlyid/chainlysso.js`
  (`data-app="chainlyjobs"`): satu akun untuk semua aplikasi Chainly, nama/foto
  tersinkron, keluar dari semua aplikasi. Tamu tetap bisa menjelajah.
- Bahasa Indonesia/Inggris (ID|EN), responsif HP dan desktop, identitas biru-putih
  (navy `#0A2A6B`, biru `#0B6BFF`).

## Menjalankan lokal

```bash
npm test     # tes backend store (10 tes)
npm start    # http://localhost:4174
```

Backend Node tanpa dependensi (`server.js`) menyajikan demo dan mencerminkan API
lowongan/lamaran/alert. Demo publik di zmsg.my.id adalah versi statisnya; data
lamaran, CV, bookmark, dan alert tersimpan di `localStorage` per akun ChainlySSO
di browser yang sama.

## Batasan demo

Lowongan dan perusahaan bersifat contoh. Status pipeline adalah simulasi lokal,
bukan balasan rekruter sungguhan. Jangan masukkan data pribadi sensitif; profil
demo bersifat generik.

## Lisensi

MIT © Zico Marchellino Sinaga
