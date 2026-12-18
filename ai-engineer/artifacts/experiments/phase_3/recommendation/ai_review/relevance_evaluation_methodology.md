# Kopilogi | Evaluasi alternatif menu dengan bantuan AI

**Phase 3.7 • 18 Desember 2026 • Analisis deskriptif**  
Pertanyaan penelitian ini adalah apakah suatu menu layak menggantikan menu awal di cabang yang sama. Camilan pendamping kopi dapat cocok untuk penjualan silang tetapi tidak menggantikan minuman dalam pengujian ini.

## Keputusan untuk eksperimen berikutnya

Uji metode `word` dengan maksimum **tiga saran**. Gunakan kelompok makanan dan minuman yang sudah diperiksa, pertahankan filter cabang, serta izinkan keluaran yang lebih pendek jika kandidat tidak sesuai. Pertahankan hasil saat ini sebagai pembanding. Tidak ada perubahan terhadap model maupun berkas asal.

Dasar keputusan ada pada urutan rekomendasi. Di antara 100 saran word, **16 dari 21** label 0 berada di posisi keempat atau kelima. Pada 14 kueri dengan seluruh kandidat dinilai untuk kedua metode, 40 dari 42 saran word pada tiga posisi awal mendapat label 1 atau 2. Hanya 15 dari 28 posisi berikutnya yang mencapai label tersebut. Pada char, hitungannya 38/42 dan 17/28. Ini temuan pada kueri yang tersedia, belum ada uji pengguna maupun bukti bahwa word unggul untuk populasi pelanggan.

## Data dan jejak pencocokan

| Berkas sumber | Temuan yang dapat diperiksa |
|---|---|
| `menus_clean.csv` | 183 ID unik, 118 nama dengan ejaan asli, 114 nama bila huruf besar dan kecil disamakan. Terdapat 20 kategori dan 3 cabang. Tanggal akses yang ditulis proyek 10 November 2026. |
| `recommendation_results.csv` | 320 posisi, 80 daftar, **20 ID kueri** dari 19 nama. Ada satu ID kueri per kategori, dua metode dan dua nilai K. |
| `manual_relevance_review.csv` | Semua 100 baris cocok dalam urutan asli dengan word Top 5 untuk seluruh 20 ID kueri. Kedua kolom penilaian manusia kosong dan dipertahankan. |

Pencocokan memakai nama awal, nama saran, cabang, urutan dan skor yang dilaporkan, lalu memulihkan ID dari hasil rekomendasi. Nilai similarity hanya dipakai untuk pencocokan dan audit. Kolom `template_row` dan `result_row` memakai nomor baris CSV dengan header di baris 1. Kunci analitisnya adalah pasangan berarah `query_menu_id` dan `recommended_menu_id` per cabang. Jangan menggabungkan berdasarkan nama. Contohnya, KOPLOG HITAM M082 merupakan minuman reguler Rp12.500 dan M118 opsi Ngopay Rp10.000.

Tiga posisi awal identik dengan daftar Top 3 yang terpisah untuk seluruh 40 kombinasi metode dan kueri. Karena itu ada 200 posisi Top 5 yang perlu dibandingkan, dengan 114 pasangan unik dan 92 ID yang muncul sebagai kueri atau saran. Ada 86 pasangan yang sama pada dua metode dan 14 pasangan tambahan per metode. Setiap pasangan unik hanya dinilai sekali. Sebanyak 103 pasangan mendapat label dan 11 belum memiliki bukti yang cukup. Setiap kemunculan kembali menggunakan penilaian yang sama.

| Cabang | Katalog | ID kueri | Posisi uji | Template word | Rerata label atas baris terisi |
|---|---:|---:|---:|---:|---:|
| BR001 | 56 | 11 | 176 | 55 | 0,958 dari 48 |
| BR002 | 71 | 9 | 144 | 45 | 1,140 dari 43 |
| BR003 | 56 | 0 | 0 | 0 | Belum diuji |

Kategori pada BR001 dan BR002 berbeda. Perbedaan rerata tidak bisa digunakan untuk membandingkan mutu cabang. Dari 127 ID di dua cabang yang diuji, 78 pernah disarankan (61,42%). Bila penyebutnya seluruh katalog, 78/183 atau 42,62%. Tidak ada kandidat BR003. Catatan sebelumnya bahwa pengujian mencakup tiga cabang perlu direvisi.

## Bukti produk

Semua 183 catatan mempertahankan nama, deskripsi, kategori, ID, cabang, harga dan kelompok asal di lembar Profil. Setiap profil memuat interpretasi berbasis nama, deskripsi proyek dan rujukan yang tersedia. Ada 136 ID dengan rujukan publik untuk produk atau serinya, 15 hanya dengan petunjuk dari cabang lain, 2 dengan konteks kuliner umum dan 30 yang hanya bertumpu pada katalog proyek. Angka ini tidak berarti resep 153 produk telah dibuktikan secara independen. Status `source_checked` adalah metadata dari proyek.

Kode pada lembar Bukti menunjuk 16 sumber publik. Katalog pesanan dan cuplikan publikasi akun merek membantu mengecek penamaan. Sebagian halaman Instagram dan GoFood hanya terbaca melalui cuplikan terindeks, dan halaman bio GoPay tidak dapat dibaca langsung. Arsip lama, ulasan dan liputan dari cabang lain digunakan secara terbatas. Data harga dan ketersediaan tidak diambil dari arsip. Seluruh hasil rekomendasi mencatat ketersediaan sebagai `unknown`. Jangan memakai dugaan bahan sebagai informasi alergen, kepastian kandungan atau ketersediaan di sistem RAG.

Contoh hasil penelusuran yang mengubah interpretasi:

- **Gemon.** Katalog Tasik (T) mengaitkan kedua ukuran botol dan Pure 290 ml dengan Original. Arsip Cikuray (C) mendukung versi satu liter, tetapi versi Pure lama memiliki ukuran berbeda. Kombinasi ukuran Gemon kuat sebagai alternatif kemasan. Detail formula 500 ml Garut masih perlu dikonfirmasi.
- **Freefrapp Yugo.** Liputan Tasik (P) menyebut yoghurt pada Mango dan Berry. Ini petunjuk bahwa format frappé sama tidak menjamin rasa, bahan, atau dasar minuman sama dengan Salted Caramel.
- **Hot Peanut.** Daftar Cikuray (G) memakai istilah noodle, sedangkan katalog Tasik (T) dan proyek memakai Pasta. Perbandingan mengikuti kategori proyek. Kelima pasangan kueri ini diberi tanda tinjau khusus.
- **Bikini Better.** Akun merek (B) mendukung identitas mocktail. Katalog Tasik (T) menulis Bitter Bear, berbeda dari Better Bear di CSV. Nama serupa belum membuktikan kesamaan rasa. Kelima saran belum mendapat label.
- **Opieun.** Semua ID M103–M117 di BR002 bertanda `beverage` walaupun nama dan deskripsinya menunjukkan makanan ringan. Daftar Waroeng (H, W) juga mencantumkan beberapa produk tersebut sebagai kudapan. Gunakan pemetaan fungsi turunan dan tinjau sebelum memperbarui data. Tidak ada bukti dari CSV saja bahwa kolom ini dipakai langsung oleh model.

## Rubrik dan pengendalian bias

Skor bersifat usulan AI berdasarkan kemiripan sebagai alternatif. Tiap dimensi dinilai 0 bila berbeda, 1 bila ada irisan, 2 bila serupa, dan kosong jika bukti tidak cukup. Bobot di bawah mengikuti usulan percakapan. Batas minimum bukti 65 poin adalah keputusan analisis ini. Belum ada kalibrasi dengan pelanggan.

| Dimensi | Bobot | Acuan |
|---|---:|---|
| Jenis | 25 | Kesamaan produk, keluarga sajian, atau paket |
| Dasar | 25 | Bahan atau komponen inti yang teridentifikasi |
| Rasa | 20 | Kedekatan profil rasa dominan |
| Teknik | 15 | Bentuk, tekstur dan metode penyajian |
| Fungsi | 15 | Kelayakan sebagai pengganti dari sudut pandang pemesan |

Bobot teramati W adalah jumlah bobot dimensi yang diketahui. Jika W kurang dari 65, kosongkan skor dan label. Selain itu, skor = 50 × jumlah (bobot × nilai dimensi) / W. Batas label adalah 2 untuk skor minimal 75, 1 untuk skor minimal 40 hingga di bawah 75, dan 0 untuk skor di bawah 40. Nilai 100 pada dimensi yang diketahui tidak menjamin semua aspek identik. Contohnya Gemon berbeda volume dan rasa persis antarkemasan belum diukur.

- Label AI terpisah pada `ai_relevance_label`. Kolom `relevance_label` dan `reviewer_notes` disediakan untuk manusia.
- HIGH berarti tersedia dasar kuat untuk keputusan spesifik, misalnya beda makanan dan minuman. MEDIUM menunjukkan pertimbangan parsial, perbedaan varian, atau bukti lintas cabang. LOW menunjukkan informasi kunci belum memadai. Tingkat bukti profil dan pasangan bisa berbeda. Kategori minuman sudah cukup untuk menolak pasta sebagai pengganti meskipun rasa minuman belum diketahui.
- `requires_human_verification` menandai prioritas pemeriksaan. Pada 100 baris terdapat 9 tanpa label dan 19 dengan label sementara yang perlu dicek khusus. Nilai False tidak menyatakan validasi resmi.
- Similarity, posisi dan metode tidak masuk ke skor rubrik. Penilaian tidak sepenuhnya buta karena hasil sumber dapat dilihat. Deskripsi menu juga berpotensi digunakan oleh model. Ini merupakan evaluasi eksploratif dari satu penilai AI, tanpa pengukuran konsistensi antarpenilai.

## Distribusi hasil pada template

| Posisi word | Label 2 | Label 1 | Label 0 | Tertunda |
|---|---:|---:|---:|---:|
| 1 | 12 | 6 | 0 | 2 |
| 2 | 7 | 10 | 2 | 1 |
| 3 | 3 | 13 | 3 | 1 |
| 4 | 2 | 7 | 8 | 3 |
| 5 | 1 | 9 | 8 | 2 |
| Total | 25 | 45 | 21 | 9 |

Rerata label 95/91 = **1,044 dari 2**. Dari yang dinilai, 70/91 atau 76,92% mencapai minimal label 1. Jika seluruh sembilan yang tertunda akhirnya tidak relevan atau seluruhnya relevan, proporsi akhirnya berkisar 70–79% dari 100 baris. Ini rentang kemungkinan, bukan interval kepercayaan.

### Sensitivitas terhadap ambang

| Ambang 1 / 2 | Sangat relevan | Cukup | Tidak | Kosong |
|---|---:|---:|---:|---:|
| 35 / 70 | 32 | 42 | 17 | 9 |
| 40 / 75 | 25 | 45 | 21 | 9 |
| 45 / 80 | 24 | 43 | 24 | 9 |

Mengubah kedua ambang lima poin menggeser jumlah yang minimal cukup dari 67 hingga 74. Pertahankan rubrik yang sama ketika membandingkan versi model.

## Perbandingan metode

Untuk tiap K, gunakan hanya kueri yang seluruh K hasilnya memiliki label pada **kedua** metode. Presisi adalah banyaknya hasil dengan label minimal 1 dibagi K, kemudian dirata-ratakan antar-ID kueri. Presisi ketat hanya menerima label 2. Rentang semua kueri memasukkan 20 daftar per metode dengan skenario semua label kosong menjadi tidak relevan atau relevan.

| Metode | K | Kueri lengkap | Presisi | Presisi ketat | Rentang semua kueri | nDCG gabungan, 14 kueri |
|---|---:|---:|---:|---:|---:|---:|
| word | 3 | 16 | 93,75% | 43,75% | 85,00–91,67% | 0,9522 |
| char | 3 | 16 | 89,58% | 37,50% | 78,33–88,33% | 0,8592 |
| word | 5 | 14 | 78,57% | 27,14% | 70–79% | 0,9552 |
| char | 5 | 14 | 78,57% | 27,14% | 69–79% | 0,9196 |

Empat kueri yang tidak lengkap pada K=3 adalah M032, M034, M044 dan M082. Pada K=5 juga ada M055 dan M118. Kueri sulit yang dikeluarkan menjelaskan mengapa presisi pada subset lengkap bisa lebih tinggi daripada batas atas semua kueri. Selisih presisi Top 3 setara dua posisi dari 48. Pada 16 kueri, word menang pada tiga, char pada satu, dan dua belas seri. Jangan menafsirkan selisih tersebut sebagai superioritas statistik.

Untuk nDCG@K, kumpulkan kandidat unik dari kedua Top 5 per ID kueri, gunakan hanya yang seluruh gabungannya dinilai dan memiliki gain ideal positif. Hitung DCG = jumlah label / log2(posisi + 1) untuk tiap posisi sampai K, dengan gain linear 0, 1, 2. IDCG dihitung dari label terbaik setelah mengurutkan gabungan kandidat secara menurun. Rerata DCG/IDCG memakai 14 kueri yang sama untuk kedua K. Skor seri M034 pada word mengikuti urutan file, dan kueri itu tidak masuk subset nDCG. Konsultasikan [definisi nDCG](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.ndcg_score.html) untuk konsep diskonto dan normalisasi. Nilai ini hanya menggambarkan urutan di dalam himpunan yang ditinjau. Katalog lengkap belum dinilai sehingga recall katalog, MAP katalog, dan kepuasan pelanggan tidak dapat disimpulkan.

## Eksperimen penyaringan tanpa pelatihan ulang

Di kedua Top 5 terdapat 8 posisi lintas makanan dan minuman per 100 saran. Contoh word meliputi Americano dengan Pangsit Seblak, Orange BBQ dengan Orange-Ji Brew, serta Nyoklat Ori dengan Indomie ori. Untuk Kopipora Slush Ice, empat dari lima saran word berupa makanan.

Simulasi mengeluarkan pasangan makanan–minuman dari Top 5, mempertahankan urutan, lalu mengambil maksimum tiga. Paket tetap terpisah dan tidak otomatis dibuang. Tidak ada pencarian tambahan dari katalog.

| Metode | Posisi ditampilkan | Minimal cukup | Label 0 | Belum dinilai | Kueri dengan kurang dari 3 |
|---|---:|---:|---:|---:|---|
| word awal | 60 | 51 | 5 | 4 | 0 |
| word disaring | 58 | 51 | 3 | 4 | 1, M032 hanya 1 |
| char awal | 60 | 47 | 7 | 6 | 0 |
| char disaring | 59 | 48 | 4 | 7 | 1, M032 hanya 2 |

Filter mengurangi saran yang jelas berbeda jenis. Pada word jumlah yang mencapai label 1 atau 2 tidak bertambah. Kueri M032 memerlukan pengambilan lebih banyak kandidat sejenis atau daftar yang lebih singkat. Simulasi ini tidak mengukur performa model baru.

## Pertanyaan singkat kepada Kopilogi

1. Apa profil rasa Bikini Better serta perbedaannya dari empat varian lain dan Better Bear? Apakah Better Bear dan Bitter Bear merupakan nama yang sama? Ini menyangkut lima baris.
2. Apakah Kopipora Slush Ice dan Original menggunakan dasar yang sama, dan bagaimana perbedaannya dari Es Kopilogi Original? Ini menyangkut satu baris template dan dua pasangan tambahan.
3. Apakah Koplog Greentea mengandung kopi dan apakah versi Ngopay memiliki batasan pesanan tersendiri? Ini menyangkut dua baris.
4. Apa dasar minuman Gemon 500 ml dan Mazagran Brew di Garut? Ini menyangkut satu baris.

Keempat jawaban dapat membantu menilai ulang sembilan baris kosong. Jawaban tentang resep tidak otomatis menjadi penilaian kesukaan pelanggan. Untuk validasi terpisah, minta reviewer memberi label setelah menyembunyikan metode, peringkat, skor model dan penilaian AI.

## Reproduksi di Jupyter lokal

Ekstrak ZIP ke satu folder tersendiri, misalnya `ai-engineer/artifacts/experiments/phase_3/recommendation/ai_review/`. Pilih kernel Python .venv. Dari folder tersebut jalankan sel berikut.

```python
%run ./audit_phase3.py
```

Hanya pustaka standar Python 3.9+ yang diperlukan. Skrip membaca dua CSV evaluasi dari folder skrip. Bila ketiga CSV asli juga berada di sana, skrip memeriksa kecocokan data asal. Folder baru hanya untuk evaluasi berbantuan AI. Skrip tidak mengubah data atau mengulangi training. Skrip mereproduksi agregasi dimensi dan metrik, bukan penelusuran web atau keputusan semantik AI. Rumus workbook mengikuti bobot pada Rubrik. CSV dan laporan ini tetap merekam konfigurasi awal.

## Prompt singkat bagi coding agent

```text
Lakukan audit lanjutan Phase 3 Kopilogi di branch Next-Gen-AI-Engineer, Jupyter lokal .venv.
Baca artefak ai_review dan jalankan audit_phase3.py. Jangan ubah file sumber, model,
baseline, template manual atau label AI. Bedakan evaluasi berbantuan AI dari validasi manusia.
Koreksi dokumentasi menjadi 20 ID kueri, 80 daftar, 320 posisi di BR001 dan BR002.
Uji BR003 secara terpisah dengan semua 56 ID jika didukung, serta simpan pemetaan ID dan cabang.
Audit M103–M117 dan buat pemetaan turunan Opieun sebagai makanan ringan untuk eksperimen.
Bandingkan baseline word/char dengan filter jenis sebelum ranking dan maksimum tiga saran.
Jangan mengisi daftar dengan kandidat yang tidak cocok. Pisahkan paket dari menu satuan.
Simpan hasil baru di folder eksperimen terpisah. Periksa self-exclusion, duplikasi nama
paket dan satuan, cabang, cakupan, jumlah hasil pendek, dan saran lintas makanan/minuman.
Pasangan baru yang belum dinilai tetap tanpa label. Jangan mengekstrapolasi presisi ke BR003.
Jalankan unit test dan laporkan perubahan, hasil aktual, keterbatasan serta langkah berikutnya.
Jangan melakukan commit atau push otomatis.
```
