# Klik! Photobooth

Website photobooth responsif berbasis HTML, CSS, dan JavaScript tanpa framework atau database.

## Fitur
- Ambil 4 foto melalui kamera atau unggah dari galeri.
- Timer, mirror, dan retake.
- 3 layout dan 6 tema frame.
- Filter, tulisan, dan tanggal opsional.
- Download hasil PNG. Foto diproses secara lokal di browser.

## Deploy ke GitHub Pages
1. Buat repository baru di GitHub (contoh: `klik-photobooth`).
2. Upload semua file dari folder hasil ekstrak ZIP ke root repository.
3. Commit file ke branch `main`.
4. Buka Settings > Pages. Pada Build and deployment, pilih Deploy from a branch, branch `main`, folder `/ (root)`. Simpan.
5. Setelah deployment selesai, buka URL yang ditampilkan GitHub Pages.

## Menjalankan secara lokal
Jalankan perintah berikut di folder proyek jika Python 3 sudah tersedia:

```sh
python -m http.server 8000
```

Buka http://localhost:8000.

## Catatan
Akses kamera memerlukan browser yang mendukung MediaDevices API, izin pengguna, serta HTTPS atau localhost. Jika kamera tidak dapat digunakan, pilih Unggah foto. Tidak ada API key atau dependensi eksternal.
