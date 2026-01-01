# 🤖 Telegram Facebook Mass Report Bot

Bot Telegram canggih untuk melakukan report postingan Facebook secara massal menggunakan banyak akun dengan otomasi browser Playwright.

## ✨ Fitur Utama

- 📱 **Kontrol Penuh via Telegram** - Semua kontrol dilakukan melalui Telegram
- 🔄 **Multi-Akun** - Gunakan banyak akun Facebook sekaligus
- 🌐 **Multi-Proxy** - Support berbagai jenis proxy (HTTP, SOCKS5)
- 👤 **Human Simulation** - Simulasi perilaku manusia agar tidak terdeteksi bot
- 📊 **Statistik Lengkap** - Tracking report success rate dan statistik akun
- 📝 **Logging System** - Log aktivitas lengkap untuk debugging
- 💾 **Auto Backup** - Backup database otomatis setiap jam
- 🎯 **Multiple Report Categories** - Support berbagai kategori report
- 🔄 **Retry Mechanism** - Auto retry jika report gagal
- 🛡️ **Stealth Mode** - Anti-detection dengan playwright-extra dan stealth plugin

## 📋 Prasyarat

Sebelum menginstall, pastikan VPS Ubuntu Anda memiliki:

- **Node.js** (v18.x atau lebih tinggi)
- **NPM** atau **Yarn**
- **Git** (opsional, untuk clone repository)
- Minimal **2GB RAM** (rekomendasi 4GB untuk banyak akun)
- Minimal **20GB** storage
- Koneksi internet yang stabil

## 🚀 Cara Instalasi di VPS Ubuntu

### 1. Update System

```bash
sudo apt update && sudo apt upgrade -y
```

### 2. Install Dependencies

```bash
# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install Playwright dependencies
sudo apt install -y \
    libnss3 \
    libnspr4 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libcups2 \
    libdrm2 \
    libxkbcommon0 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxrandr2 \
    libgbm1 \
    libasound2 \
    libatspi2.0-0 \
    libu2f-udev \
    libvulkan1 \
    xvfb

# Install additional dependencies
sudo apt install -y wget curl git unzip
```

### 3. Clone atau Buat Project

```bash
# Jika clone dari git
git clone <repository-url>
cd telegram-facebook-mass-report-bot

# Atau upload file project langsung
cd /path/to/project
```

### 4. Install Node.js Dependencies

```bash
npm install
```

### 5. Install Playwright Browsers

```bash
npx playwright install chromium
npx playwright install-deps chromium
```

### 6. Konfigurasi Environment

```bash
# Copy file example .env
cp .env.example .env

# Edit file .env
nano .env
```

Isi dengan konfigurasi Anda:

```env
TELEGRAM_BOT_TOKEN=your_bot_token_here
ADMIN_ID=your_admin_id_here
HEADLESS=true
```

### 7. Buat Struktur Folder

```bash
# Buat folder data dan subfolder
mkdir -p data/screenshots
mkdir -p data/backups
mkdir -p logs
```

### 8. Jalankan Bot

```bash
# Mode development (dengan auto-restart)
npm run dev

# Mode production
npm start

# Atau gunakan PM2 untuk process management
npm run pm2-start
```

## 📖 Cara Penggunaan

### 1. Membuat Bot Telegram

1. Buka **@BotFather** di Telegram
2. Kirim `/newbot`
3. Ikuti instruksi untuk membuat bot baru
4. Copy **Bot Token** yang diberikan
5. Paste token ke file `.env` pada `TELEGRAM_BOT_TOKEN`

### 2. Menambah Akun

Format input: `Proxy|UserAgent|Cookie`

**Contoh dengan proxy:**
```
192.168.1.1:8080|Mozilla/5.0 (Windows NT 10.0; Win64; x64)...|datr=...;c_user=...;xs=...
```

**Contoh tanpa proxy:**
```
||datr=...;c_user=...;xs=...
```

**Cara Mendapatkan Cookie Facebook:**

1. Login ke Facebook
2. Buka Developer Tools (F12)
3. Pilih tab **Application** atau **Storage**
4. Expand **Cookies** → **https://www.facebook.com**
5. Copy semua cookies (format: `name=value; name2=value2;`)

### 3. Eksekusi Report

1. Klik **🚀 Eksekusi Report** di bot
2. Masukkan URL postingan Facebook
3. Pilih kategori report
4. Bot akan otomatis report dengan semua akun aktif

### 4. Kategori Report Tersedia

- Hoax
- Penipuan
- Spam
- Kekerasan
- Pelecehan
- Berita Palsu
- Scam
- Ujaran Kebencian

## 🔧 Konfigurasi Lanjutan

### Environment Variables

Lihat file `.env.example` untuk semua opsi konfigurasi:

- `TELEGRAM_BOT_TOKEN` - Token bot Telegram (wajib)
- `ADMIN_ID` - ID admin untuk notifikasi (opsional)
- `HEADLESS` - Mode headless browser (true/false)
- `SCHEDULE_ENABLED` - Aktifkan schedule otomatis
- `SCHEDULE_CRON` - Cron job expression untuk schedule
- `PARALLEL_MODE` - Mode paralel untuk eksekusi lebih cepat

### Menggunakan PM2 (Recommended)

Install PM2:
```bash
npm install -g pm2
```

Start bot dengan PM2:
```bash
pm2 start src/index.js --name fb-report-bot
pm2 save
pm2 startup
```

Commands PM2:
```bash
npm run pm2-start  # Start bot
npm run pm2-stop   # Stop bot
npm run pm2-logs   # Lihat logs
```

## 📂 Struktur Project

```
telegram-facebook-mass-report-bot/
├── src/
│   ├── config/
│   │   └── config.js          # Konfigurasi utama
│   ├── modules/
│   │   ├── database.js        # Modul database (JSON)
│   │   ├── browser.js         # Modul browser automation
│   │   ├── telegramBot.js     # Modul Telegram bot
│   │   └── utils.js           # Utility functions
│   └── index.js               # Main entry point
├── data/
│   ├── accounts.json          # Database akun
│   ├── logs.json              # Log aktivitas
│   ├── stats.json             # Statistik
│   ├── screenshots/           # Screenshot debugging
│   └── backups/               # Backup database
├── logs/                      # Log files
├── .env.example               # Contoh environment variables
├── .env                       # Environment variables (bukan di git)
├── package.json               # Dependencies dan scripts
└── README.md                  # Dokumentasi ini
```

## 🛠️ Troubleshooting

### Bot tidak merespon

1. Cek apakah bot berjalan: `pm2 status`
2. Lihat logs: `pm2 logs fb-report-bot`
3. Restart bot: `pm2 restart fb-report-bot`

### Error saat install Playwright

```bash
# Install ulang Playwright
npx playwright install chromium
npx playwright install-deps chromium
```

### Cookie tidak valid

1. Pastikan cookie masih fresh (baru-baru ini diambil)
2. Coba login ulang ke Facebook dan ambil cookie baru
3. Pastikan format cookie benar (name=value; name2=value2;)

### Proxy tidak bekerja

1. Cek apakah proxy masih aktif
2. Pastikan format proxy benar: `IP:PORT` atau `user:pass@IP:PORT`
3. Coba tanpa proxy terlebih dahulu

### Browser crash

1. Tambah RAM ke VPS
2. Kurangi jumlah akun aktif
3. Cek disk space: `df -h`
4. Clear cache Playwright: `npx playwright cache clear`

## 🔒 Security Tips

1. **Jangan share file .env** - Berisi token bot sensitif
2. **Gunakan proxy berkualitas** - Hindari proxy gratis yang tidak aman
3. **Update bot secara berkala** - Untuk security patches
4. **Limit jumlah akun** - Hindari spam berlebihan
5. **Gunakan strong password** - Untuk SSH VPS
6. **Configure firewall** - Buka hanya port yang diperlukan

## 📊 Monitoring dan Maintenance

### Check Status Bot

```bash
pm2 status
pm2 logs fb-report-bot --lines 100
```

### Backup Manual

```bash
# Backup seluruh folder data
tar -czf backup_$(date +%Y%m%d).tar.gz data/
```

### Restore Backup

```bash
# Restore dari backup
tar -xzf backup_20240101.tar.gz
```

### Update Dependencies

```bash
npm update
npm install
```

## ⚠️ Disclaimer

Bot ini dibuat untuk tujuan edukasi dan testing. Penggunaan bot ini adalah tanggung jawab sepenuhnya pengguna. Pastikan untuk:

- Menggunakan bot ini secara etis
- Tidak melanggar terms of service Facebook
- Tidak melakukan spam atau abuse
- Menghormati hak privasi pengguna lain

## 🤝 Support

Jika mengalami masalah:

1. Cek section **Troubleshooting** di atas
2. Lihat logs di folder `logs/`
3. Cek screenshots di folder `data/screenshots/` untuk debugging
4. Review konfigurasi di file `.env`

## 📝 License

MIT License - Gunakan dengan bijak dan bertanggung jawab.

## 🙏 Credits

- **Telegraf.js** - Telegram Bot Framework
- **Playwright** - Browser Automation
- **playwright-extra** - Playwright plugins
- **stealth plugin** - Anti-detection

---

**⚠️ CATATAN PENTING:**

1. Pastikan cookie Facebook yang digunakan masih valid
2. Gunakan proxy yang berbeda untuk setiap akun
3. Jangan gunakan akun utama Anda untuk testing
4. Aktifkan mode headless untuk production
5. Monitor resource usage VPS secara berkala
6. Backup database secara berkala

**🎉 Selamat menggunakan bot! Jika berhasil, jangan lupa bintang ⭐ repository ini!**