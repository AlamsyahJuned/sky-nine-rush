# Syarat JetBrains tool dan cara memenuhinya gratis (tanpa beli)

Catatan untuk Alam, diverifikasi dari rules resmi 31 Des 2026:
https://cloud9.devpost.com/rules dan
https://cloud9.devpost.com/details/submission-specifics

## Syarat resminya

- Project **wajib dibangun memakai minimal satu JetBrains tool**: JetBrains
  IDE (IntelliJ IDEA, PyCharm, WebStorm, Rider, atau DataGrip), JetBrains
  Air, atau AI Coding Agent Junie. Boleh lebih dari satu, dan boleh memakai
  editor lain di sampingnya.
- Untuk Category 3, Rider "sangat direkomendasikan", tapi **tidak wajib**.
  Rider itu untuk .NET/Unity. Game kita web (HTML/CSS/JS), jadi **WebStorm**
  yang paling pas dan namanya disebut eksplisit di rules sebagai IDE yang sah.
- Submission wajib menjelaskan tool apa yang dipakai dan peran tiap tool
  (tooling explanation), plus text description yang menunjukkan pemakaian
  teknologi wajib itu.
- Repo publik di GitHub/GitLab/Bitbucket, open source dengan file lisensi
  yang terdeteksi di bagian About repo. Rules **mendorong** commit folder
  `.idea`, `.junie`, atau `.air` sebagai bukti pendukung.
- Kode gratis All Products Pack dan AI Ultimate dari panitia **sudah habis
  per 29 Des 2026** (tertulis di rules). Jadi jangan menunggu kode itu.
  Rules sendiri menyebut jalur lain: lisensi IDE, All Products Pack, **trial,
  atau Early Access Program (EAP)**. Student license tidak berlaku untuk
  aktivasi AI Ultimate itu.

## Jalur gratis yang dipakai: trial WebStorm 30 hari

Sumber resmi JetBrains (dicek 31 Des 2026):
https://www.jetbrains.com/help/webstorm/register.html dan
https://www.jetbrains.com/resources/eap/

- WebStorm bisa dievaluasi **gratis 30 hari** (free 30-day trial, fitur
  penuh). Pengguna baru yang belum pernah install JetBrains tool mulai dalam
  anonymous trial mode, tidak perlu login dulu. Deadline hackathon 13 Jan
  2027, jadi trial yang dimulai sekarang lebih dari cukup menutupnya.
- Alternatif: **EAP** (Early Access Program) memberi akses gratis ke build
  pra-rilis tanpa subscription berbayar, tiap build berlaku 30 hari, tapi
  wajib login JetBrains Account (bisa pakai Google/GitHub/GitLab/Bitbucket).
- Ada juga lisensi non-commercial gratis 1 tahun untuk WebStorm, tapi itu
  untuk penggunaan non-komersial. Karena hackathon ini berhadiah uang,
  **jangan pakai jalur non-commercial**, pakai trial 30 hari yang memang
  untuk evaluasi fitur penuh. Tidak ada pembelian, tidak ada kartu.

## Langkah Alam di laptop (sekali, sekitar 20-40 menit + download)

1. Download WebStorm dari jetbrains.com/webstorm (installer Windows x64
   sekitar 800 MB-an, siapkan kuota/waktu). Install seperti biasa.
2. Buka WebStorm, pilih **Start trial** saat dialog lisensi muncul.
3. **Open** folder project ini (`cloud9-game`) sebagai project. WebStorm
   otomatis membuat folder `.idea/` di dalamnya. Folder itu nanti ikut
   di-commit sebagai bukti, sesuai anjuran rules. Jangan dibuat manual,
   harus hasil WebStorm beneran.
4. Kerja beneran di dalamnya, minimal:
   - Buka `index.html`, jalankan preview/run dari WebStorm, mainkan gamenya.
   - Buat satu-dua edit nyata lewat WebStorm, misalnya ubah teks di
     `index.html` atau warna di `style.css`, simpan.
   - Buka terminal bawaan WebStorm, jalankan
     `node --test "tests/*.test.mjs"` dan pastikan hijau.
   - Kalau ada inspeksi/warning dari WebStorm, perbaiki yang masuk akal.
5. Screenshot WebStorm saat project terbuka (kode + preview game) untuk
   bahan video dan write-up. Simpan, jangan diedit berlebihan.
6. Catat tanggal mulai trial dan apa saja yang dikerjakan di WebStorm, lalu
   isi placeholder di `README.md` dan `DEVPOST-WRITEUP.md` sesuai fakta.
   **Jangan tulis Junie/Air/AI Ultimate kalau tidak benar-benar dipakai.**
   Bonus prize AI workflow ($1.000) hanya dikejar kalau memang memakai
   Junie/Air/JetBrains AI secara nyata, lihat `AI_SHOWCASE.md`.

## Yang tidak boleh

- Jangan beli lisensi, jangan pakai crack/keygen, jangan pinjam akun orang.
- Jangan mengarang folder `.idea` atau screenshot. Bukti harus asli, juri
  menilai "technological implementation" termasuk seberapa sungguhan
  pemakaian JetBrains tool-nya.
- Jangan submit sebelum langkah di atas selesai, karena klaim tooling di
  write-up harus benar saat tombol submit ditekan.
