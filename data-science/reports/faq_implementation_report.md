# Laporan Implementasi FAQ dan Knowledge Base Kopilogi

## 1. Pendahuluan

Pengembangan Frequently Asked Questions (FAQ) dan Knowledge Base merupakan salah satu bentuk pemanfaatan hasil Data Science dalam Capstone Project Kopilogi.

Pekerjaan ini bertujuan menyediakan informasi yang terstruktur, konsisten, dan dapat ditelusuri sumbernya untuk mendukung fitur FAQ pada website serta pengembangan chatbot berbasis Retrieval-Augmented Generation (RAG).

Penyusunan informasi menggunakan dataset menu, cabang, dan informasi umum Kopilogi yang sebelumnya telah melalui proses Data Assessing, Data Cleaning, Exploratory Data Analysis (EDA), dan validasi teknis.

## 2. Sumber Data

Dataset utama yang digunakan meliputi:

| Dataset | Jumlah Record | Kegunaan |
|---|---:|---|
| Menu Kopilogi | 183 | Informasi menu, kategori, harga, dan deskripsi |
| Cabang Kopilogi | 3 | Informasi alamat, jam operasional, kontak, fasilitas, dan pemesanan |
| General Information | 9 | Informasi profil, sejarah, jenis produk, dan layanan |

Dataset survei dummy dan Coffee Shop Sales publik tidak digunakan sebagai sumber fakta operasional Kopilogi.

Selain dataset terstruktur, dokumen sejarah dan strategi bisnis digunakan sebagai bahan pendukung untuk pemeriksaan informasi umum. Pernyataan konseptual dalam dokumen strategi bisnis tidak otomatis diperlakukan sebagai fakta operasional.

## 3. Tahapan Pengerjaan

### 3.1 Data Preparation

Dataset hasil cleaning digunakan sebagai dasar penyusunan Knowledge Base.

Data menu dikelompokkan berdasarkan `branch_id`, sedangkan informasi cabang dipisahkan sesuai identitas masing-masing.

Informasi umum disimpan secara terpisah agar tidak tercampur dengan data spesifik cabang.

### 3.2 Penyusunan Knowledge Base

Knowledge Base disusun dalam empat kelompok:

| Knowledge Base | Jumlah Menu | Jumlah FAQ |
|---|---:|---:|
| Informasi Umum Kopilogi | - | 8 |
| Kopilogi Cikuray | 56 | 6 |
| Waroeng Kopilogi | 71 | 6 |
| Kopilogi Tasik | 56 | 6 |
| **Total** | **183** | **26** |

Setiap kelompok disiapkan dalam format PDF dan JSON.

Format PDF ditujukan untuk kebutuhan retrieval berbasis dokumen, sedangkan JSON menyediakan informasi terstruktur beserta metadata sumber.

### 3.3 Penyusunan FAQ

Sebanyak 26 FAQ awal disusun berdasarkan cakupan informasi yang tersedia.

Pertanyaan tersebut merupakan pertanyaan kandidat yang disusun oleh tim, bukan hasil pengumpulan langsung dari 26 pelanggan.

FAQ dikelompokkan ke dalam enam kategori tampilan website:

1. Tentang Kopilogi.
2. Cabang & Lokasi.
3. Menu & Harga.
4. Fasilitas.
5. Pemesanan & Layanan.
6. Kontak & Media Sosial.

Setiap FAQ memiliki informasi pertanyaan, jawaban, intent, kategori, referensi sumber, status verifikasi, dan status publikasi.

### 3.4 Validasi FAQ

Validasi dilakukan melalui pemeriksaan struktur, keterlacakan ID sumber, konsistensi jawaban dengan dataset, serta pemeriksaan awal konten.

Dari 26 FAQ, sebanyak 15 FAQ lolos pemeriksaan konsistensi otomatis. Sebanyak 11 FAQ memerlukan pemeriksaan lanjutan terhadap isi sumber atau kesesuaian fitur website.

Pemeriksaan otomatis tidak menggantikan verifikasi fakta maupun persetujuan publikasi.

### 3.5 Pembuatan PDF dan JSON

Empat dokumen PDF dan empat file JSON dihasilkan berdasarkan dataset Knowledge Base.

Validasi awal menunjukkan seluruh PDF dapat dibaca dan memiliki teks yang dapat diekstrak.

Pemeriksaan keberadaan pertanyaan FAQ juga menunjukkan seluruh 26 pertanyaan ditemukan pada dokumen PDF yang sesuai.

Pengujian ini belum membuktikan kesamaan seluruh isi PDF dan JSON, kualitas retrieval, atau ketepatan jawaban chatbot.

### 3.6 Implementasi FAQ Website

Dataset FAQ digunakan sebagai referensi pengisian fitur pengelolaan FAQ yang telah disediakan oleh tim Full-Stack.

Sebanyak 26 pertanyaan dan jawaban telah dimasukkan secara manual ke dalam sistem pengelolaan FAQ berdasarkan progres pengisian yang dilaporkan.

Kategori tampilan website dipisahkan dari label intent yang digunakan untuk kebutuhan pengembangan AI.

Status publikasi awal menggunakan `draft` sampai pemeriksaan konten dan persetujuan publikasi selesai.

## 4. Hasil Pekerjaan

Output yang dihasilkan meliputi:

| Output | Lokasi |
|---|---|
| Notebook Knowledge Base Preparation | `notebooks/16_knowledge_base_preparation.ipynb` |
| FAQ CSV | `knowledge_base/faq/faq_dataset.csv` |
| FAQ JSON | `knowledge_base/faq/faq_dataset.json` |
| Knowledge Base PDF | `knowledge_base/pdf/` |
| Knowledge Base JSON | `knowledge_base/json/` |
| Laporan Validasi FAQ | `reports/faq_validation_full.csv` |
| Laporan Review FAQ | `reports/faq_final_review.csv` |
| Validasi JSON | `reports/kb_json_validation.csv` |
| Validasi PDF | `reports/kb_pdf_validation.csv` |

Seluruh file merupakan bagian dari dokumentasi proses pengolahan dan persiapan data untuk integrasi.

## 5. Kontribusi terhadap Website

Kontribusi Data Science terhadap website Kopilogi mencakup penyediaan data terstruktur, penyusunan kategori FAQ, pembuatan pasangan pertanyaan-jawaban, dan validasi konsistensi informasi.

Dataset FAQ digunakan sebagai referensi pengisian fitur FAQ website, sedangkan Knowledge Base PDF dan JSON disiapkan sebagai kandidat sumber pengetahuan chatbot.

Dengan demikian, hasil Data Wrangling tidak hanya digunakan untuk analisis, tetapi juga menghasilkan data yang dapat dimanfaatkan pada fitur website.

## 6. Keterbatasan

Beberapa keterbatasan yang masih perlu diperhatikan adalah:

- Informasi menu masih menggunakan status `source_checked`.
- Status best seller dan ketersediaan menu belum diketahui.
- Sebagian FAQ masih memerlukan pemeriksaan konten dan kesesuaian fitur website.
- Katalog BR001 dan BR003 identik berdasarkan hasil pemeriksaan sebelumnya.
- PDF dan JSON belum selesai diuji terhadap seluruh kemungkinan pertanyaan chatbot.
- Integrasi Knowledge Base ke chatbot RAG belum dikonfirmasi berhasil.
- FAQ yang telah dimasukkan ke website belum otomatis dianggap telah disetujui untuk publikasi.

## 7. Rekomendasi

Sebelum Knowledge Base digunakan pada chatbot produksi, perlu dilakukan pemeriksaan akhir terhadap jawaban FAQ, pengujian retrieval berdasarkan cabang, dan pengujian penanganan informasi yang tidak tersedia.

Tim Full-Stack dan AI Engineer juga perlu menyepakati mekanisme pembaruan data agar perubahan informasi pada website tidak menyebabkan perbedaan jawaban chatbot.

## 8. Kesimpulan

Pekerjaan Data Science telah menghasilkan dataset FAQ dan Knowledge Base terstruktur yang bersumber dari hasil Data Wrangling Kopilogi.

Sebanyak 26 FAQ awal telah disusun untuk mendukung fitur informasi website, sedangkan empat Knowledge Base dalam format PDF dan JSON telah disiapkan untuk kebutuhan pengembangan chatbot.

Hasil tersebut menunjukkan pemanfaatan data dalam solusi digital Kopilogi, dengan pengujian integrasi chatbot dan persetujuan publikasi sebagai pekerjaan lanjutan.