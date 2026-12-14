# Titipin — Aplikasi Pencatatan Pesanan dan Pembayaran

**Titipin** adalah aplikasi web **Offline-First (PWA)** untuk mencatat pesanan titipan (makanan, minuman, atau barang apa pun) dan memantau status pembayaran secara pribadi tanpa login atau database cloud.

---

## Menjalankan Secara Lokal (Development)

Untuk menguji fitur PWA dan Service Worker secara lokal, jalankan melalui server HTTP lokal (bukan `file://`):

```bash
# Menggunakan Python
python -m http.server 8080
```

Lalu buka `http://localhost:8080` di browser.

---

## Panduan Deployment ke GitHub Pages

1. **Buat repository baru di GitHub** (misalnya: `titipin`).
2. **Unggah seluruh file proyek** ke branch `main`:
   ```bash
   git init
   git add .
   git commit -m "Initial commit Titipin PWA"
   git branch -M main
   git remote add origin https://github.com/USERNAME/titipin.git
   git push -u origin main
   ```
3. **Aktifkan GitHub Pages**:
   - Buka repository di GitHub → **Settings** → **Pages**.
   - Pada bagian **Build and deployment** → **Source**, pilih **Deploy from a branch**.
   - Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
4. Tunggu 1–2 menit hingga GitHub Pages menyediakan URL HTTPS (misalnya `https://USERNAME.github.io/titipin/`).
   - Seluruh path di `index.html`, `manifest.json`, dan `sw.js` sudah menggunakan path relatif (`./`), sehingga langsung berjalan di subpath repository GitHub Pages.

---

## Panduan Instalasi PWA di Smartphone

### Android (Google Chrome)
1. Buka URL GitHub Pages aplikasi **Titipin** di Chrome.
2. Ketuk menu titik tiga (⋮) di pojok kanan atas.
3. Pilih **Install app** atau **Add to Home screen**.
4. Aplikasi **Titipin** akan muncul di layar utama dan dapat digunakan secara offline.

### iPhone (Safari)
1. Buka URL GitHub Pages aplikasi **Titipin** menggunakan **Safari**.
2. Ketuk tombol **Share** (ikon kotak dengan panah ke atas) di bagian bawah.
3. Gulir ke bawah dan pilih **Add to Home Screen**.
4. Ketuk **Add**. Aplikasi **Titipin** siap dibuka dari Home Screen tanpa bar browser.
