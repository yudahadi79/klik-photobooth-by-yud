# Klik! Photobooth V3

Photobooth responsif dengan HTML, CSS dan JavaScript. Tidak memerlukan backend, API key, atau build tool.

## Perubahan dibanding V1
| Fitur | V1 | V3 |
|---|---|---|
| Kamera, timer, mirror, retake, upload | Ada | Dipertahankan |
| 4 foto per sesi | Ada | Dipertahankan |
| 3 layout dan 6 template frame | Ada | Dipertahankan |
| Filter setelah foto | 4 pilihan | Dipertahankan |
| Filter kamera live | Belum ada | 10 pilihan, intensitas dapat diatur |
| Stiker | Belum ada | 15 desain, bisa digeser, diubah ukuran, diputar, dihapus, diatur ke depan |
| AR face tracking | Belum ada | 6 efek: Cat Face, Bunny, Teddy Bear, Love Hearts, Cute Blush, Sparkle |
| Pelacakan beberapa wajah | Belum ada | Dikonfigurasi maksimal 2 wajah |
| Download PNG | Ada | Termasuk efek wajah, filter, dan stiker |

## File
- index.html: struktur UI, panel filter warna, panel efek wajah, editor stiker.
- style.css: styling responsif, preview overlay AR, panel efek dan kontrol stiker.
- app.js: alur kamera, capture, filter, layout, template, editor stiker, download PNG.
- ar.js: pemuatan SDK dan model MediaPipe, face tracking, dan rendering enam efek vektor.
- .nojekyll: file konfigurasi static GitHub Pages.

## GitHub Pages
Jika sudah memiliki repository V1 atau V2:
1. Extract ZIP.
2. Replace index.html, style.css, dan app.js di root repository.
3. Upload file baru ar.js ke folder yang sama. Upload juga README.md dan .nojekyll.
4. Commit ke branch main.
5. Pastikan Settings > Pages menggunakan Deploy from a branch, main, /(root).
6. Buka URL Pages setelah deployment selesai. Refresh paksa jika versi lama masih di-cache.

## Lokal
Jalankan `python -m http.server 8000` di folder proyek lalu buka http://localhost:8000. Jangan membuka index.html langsung dari file:// jika perlu kamera.

## Cara mencoba AR
Aktifkan kamera > pilih Efek wajah lucu > tunggu model siap > posisikan satu atau dua wajah di kamera > ambil foto. Filter warna dapat digunakan bersama efek wajah. Foto dari galeri tidak memperoleh efek AR otomatis.

## Persyaratan dan batasan
- Kamera memerlukan HTTPS/localhost dan izin kamera.
- Model MediaPipe Tasks Vision versi 0.10.21 dimuat saat pengguna memilih efek AR melalui jsDelivr dan model Google Storage. Internet diperlukan untuk memuat aset. Tidak ada upload foto atau frame kamera ke server dalam kode aplikasi; inferensi diproses di browser.
- AR mendukung maksimal 2 wajah jika terdeteksi dengan baik. Efek menggunakan ilustrasi 2D berdasarkan landmark, bukan teknologi atau filter resmi Instagram.
- Jika model tidak bisa dimuat, opsi Coba lagi atau Tanpa efek tersedia; kamera dan fitur lain tetap dapat digunakan.
- Pemeriksaan sintaks dan simulasi landmark sudah dilakukan. Uji kamera nyata, akses CDN, dan kompatibilitas perangkat/browser tetap diperlukan.
- Dokumentasi MediaPipe: https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker/web_js
