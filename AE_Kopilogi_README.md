# Kopilogi AE | README

Dokumen ini menjelaskan fungsi notebook **Kopilogi_AI_Engineer_Progress.ipynb** dan rencana pemanfaatan hasilnya pada website Kopilogi. README ini ditujukan untuk seluruh anggota tim, termasuk anggota yang tidak mengerjakan Machine Learning.

## 1. Tujuan notebook

Notebook ini digunakan untuk mengolah dataset yang diberikan oleh tim Data Science, kemudian membuat percobaan model AI yang dapat membantu pengelolaan katalog menu Kopilogi.

Fokus utama notebook adalah:

1. Memeriksa kondisi dan kelengkapan dataset.
2. Membersihkan serta menyiapkan data menu.
3. Melatih dan membandingkan dua model untuk menyarankan kategori menu.
4. Mencoba rekomendasi menu berdasarkan kemiripan informasi produk.
5. Menyimpan hasil pengolahan agar dapat ditinjau dan dikembangkan oleh tim.

**Catatan:** notebook ini belum menghubungkan model ke website. API, integrasi backend-frontend, Gemini, dan chatbot belum termasuk dalam versi ini.

## 2. Data yang digunakan

Notebook membaca workbook Excel dari tim Data Science. Sheet yang diperiksa adalah:

| Sheet | Penggunaan |
|---|---|
| `menu` | Data utama untuk preprocessing, klasifikasi kategori, dan rekomendasi menu. |
| `branches` | Pemeriksaan informasi cabang dan jumlah menu per cabang. |
| `general_information` | Dicatat dalam pemeriksaan workbook, belum digunakan untuk melatih model. |
| `customer_survey` | Ringkasan deskriptif kebutuhan informasi pelanggan. |
| `usability_results` | Diperiksa; belum digunakan untuk pelatihan model. |

Untuk klasifikasi menu, notebook menggunakan **nama menu dan deskripsi** sebagai masukan. Kolom **kategori** digunakan sebagai jawaban acuan yang dipelajari model. Harga dan cabang tidak menjadi masukan model klasifikasi pada versi ini.

## 3. Apa yang dikerjakan notebook?

### A. Pemeriksaan data

Notebook memeriksa jumlah baris dan kolom, nilai kosong, duplikasi, distribusi kategori, serta jumlah menu pada setiap cabang. Hasilnya membantu tim melihat apakah data sudah cukup rapi untuk diolah.

### B. Preprocessing data menu

Sebelum model dilatih, notebook melakukan beberapa langkah:

- Menyamakan format penulisan nama menu untuk membantu menemukan produk yang sama.
- Menggabungkan informasi produk yang sama dari beberapa cabang.
- Memeriksa nama menu yang tercatat dengan lebih dari satu kategori.
- Memisahkan kategori yang jumlah produknya terlalu sedikit untuk percobaan model.
- Membersihkan teks nama dan deskripsi menu.

Nama menu yang memiliki kategori berbeda **tidak ditebak kategorinya**. Data tersebut disimpan dalam daftar khusus untuk dikonfirmasi kepada tim Data Science atau pihak Kopilogi. Kategori dengan kurang dari lima produk unik juga dikeluarkan sementara dari pelatihan. Data aslinya tidak dihapus.

### C. Model klasifikasi kategori menu

Notebook mencoba dua model:

- **Multinomial Naive Bayes**
- **Linear Support Vector Machine (SVM)**

Keduanya mempelajari pola dari nama dan deskripsi menu yang sudah diubah menjadi bentuk numerik menggunakan TF-IDF.

Contoh penggunaan yang direncanakan: ketika pengelola menambahkan menu baru dan mengisi nama serta deskripsinya, sistem dapat memberikan **saran kategori**. Pengelola tetap harus memeriksa dan menyetujui kategori tersebut.

Notebook membandingkan kedua model dengan Cross-Validation dan data pengujian terpisah. Metrik yang ditampilkan mencakup Accuracy, Precision, Recall, dan F1-Score. Model kandidat dipilih berdasarkan rata-rata Macro F1 pada Cross-Validation, lalu hasilnya diperiksa kembali pada data pengujian.

### D. Rekomendasi menu

Notebook juga membuat percobaan rekomendasi menu berdasarkan kemiripan nama, kategori, dan deskripsi. Ada dua cara representasi teks yang dicoba, yaitu Word TF-IDF dan Character TF-IDF.

Fitur ini **bukan rekomendasi personal berdasarkan riwayat pembelian**. Dataset belum menyediakan riwayat transaksi atau penilaian relevansi rekomendasi dari pelanggan. Karena itu, hasilnya masih perlu ditinjau secara manual.

### E. Analisis survei pelanggan

Data survei digunakan untuk melihat kebutuhan informasi pelanggan, seperti informasi menu, harga, lokasi, atau informasi lainnya sesuai kolom yang tersedia. Bagian ini merupakan analisis deskriptif, bukan model prediksi.

## 4. Gambaran hasil pengolahan

Pada pemeriksaan awal workbook, data menu berisi 183 baris. Setelah nama produk dinormalisasi dan produk yang sama lintas cabang diperiksa, terdapat sekitar 102 produk dengan kategori konsisten. Sejumlah nama produk ditemukan memiliki kategori yang berbeda dan disimpan untuk konfirmasi.

Dengan aturan awal minimal lima produk unik per kategori, percobaan model menggunakan sekitar 70 produk dari delapan kategori. Jumlah ini masih terbatas. Angka dan hasil akhir dapat berubah apabila dataset diperbarui atau keputusan kategori diperbaiki bersama tim Data Science dan Kopilogi.

Hasil model **belum boleh dianggap sebagai penetapan kategori otomatis yang selalu benar**. Model hanya menyarankan kategori berdasarkan pola pada data yang tersedia.

## 5. Cara menjalankan notebook

1. Buka Google Colab.
2. Unggah file `Kopilogi_AI_Engineer_Progress.ipynb`.
3. Jalankan setiap sel dari bagian paling atas secara berurutan.
4. Saat diminta, unggah workbook Excel dari tim Data Science.
5. Tunggu sampai tahap audit, preprocessing, training, evaluasi, dan rekomendasi selesai.
6. Unduh file ZIP hasil pengolahan yang dibuat pada bagian terakhir notebook.

Jangan melewati sel secara acak karena beberapa tahap menggunakan hasil dari tahap sebelumnya.

## 6. File hasil yang perlu diketahui tim

Notebook membuat folder `kopilogi_ae_progress` dan mengemas isinya menjadi `kopilogi_ae_progress.zip`.

| File hasil | Kegunaan sederhana |
|---|---|
| `sheet_profile.csv` | Ringkasan isi setiap sheet. |
| `menu_missing_value_report.csv` | Daftar kolom menu yang memiliki data kosong. |
| `menu_category_distribution_raw.csv` | Jumlah menu pada setiap kategori sebelum pembersihan. |
| `ambiguous_menu_names_for_review.csv` | Nama menu yang memiliki kategori berbeda dan perlu dikonfirmasi. |
| `menu_products_consistent.csv` | Daftar produk yang kategori sumbernya konsisten. |
| `rare_categories_excluded.csv` | Kategori yang sementara tidak dilatih karena jumlah produknya sedikit. |
| `menu_model_dataset_clean.csv` | Dataset bersih yang digunakan untuk melatih model klasifikasi. |
| `model_comparison.csv` | Perbandingan hasil Naive Bayes dan Linear SVM. |
| `best_model_classification_report.csv` | Rincian hasil prediksi model terpilih. |
| `heldout_test_predictions.csv` | Perbandingan kategori sebenarnya dan prediksi pada data uji. |
| `best_model_confusion_matrix.png` | Visualisasi kategori yang berhasil dan keliru diprediksi. |
| `sample_new_menu_predictions.csv` | Contoh saran kategori untuk menu baru. |
| `recommendations_word_tfidf.csv` | Contoh rekomendasi dari Word TF-IDF. |
| `recommendations_char_tfidf.csv` | Contoh rekomendasi dari Character TF-IDF. |
| `artifacts/menu_category_classifier.joblib` | File model klasifikasi yang disimpan untuk tahap integrasi berikutnya. |
| `artifacts/model_metadata.json` | Informasi model dan kategori yang dipelajari. |
| `artifact_checklist.csv` | Daftar pemeriksaan file keluaran. |

File model `.joblib` belum dapat langsung dipakai oleh website. Backend perlu memuat model tersebut melalui layanan atau kode server yang sesuai.

## 7. Rekomendasi pengembangan ke website Kopilogi

Pengembangan sebaiknya dilakukan bertahap agar hasil AI berguna dan tidak mengganggu fungsi website yang sudah direncanakan.

### Tahap 1: Validasi data bersama Data Science dan Kopilogi

Sebelum integrasi, tim perlu:

- Memastikan kembali kategori untuk nama menu yang memiliki kategori berbeda.
- Meninjau kategori yang belum memiliki cukup data.
- Memastikan nama dan deskripsi menu sudah benar.
- Meminta pembaruan data jika ada menu yang belum tercakup.

**Hasil yang diharapkan:** data menu lebih konsisten dan kategori yang digunakan model disepakati.

### Tahap 2: Jadikan klasifikasi sebagai bantuan untuk Admin

Rekomendasi awal adalah menempatkan model di halaman tambah atau edit menu pada dashboard pengelola.

Alur yang disarankan:

1. Admin mengisi nama dan deskripsi menu.
2. Website meminta saran kategori dari layanan AI.
3. Website menampilkan kategori yang disarankan.
4. Admin memeriksa dan memilih untuk menerima atau mengubah saran.
5. Data hanya disimpan setelah Admin menekan tombol simpan.

Jangan membuat model mengubah kategori menu secara otomatis tanpa persetujuan pengelola. Apabila menu berada di luar kategori yang dipelajari model, tampilkan pesan bahwa kategori perlu dipilih secara manual.

### Tahap 3: Hubungkan model melalui backend/API

Setelah model dan hasil evaluasinya disepakati, tim backend dan AI Engineer dapat merancang endpoint untuk menerima nama serta deskripsi menu dan mengembalikan saran kategori.

Contoh alur komunikasi:

`Dashboard Admin (Frontend) → Backend Website → Layanan AI → Backend Website → Dashboard Admin`

Hal yang perlu disepakati bersama:

- Format data yang dikirim dan dikembalikan.
- Daftar kategori yang didukung model.
- Penanganan jika layanan AI tidak tersedia.
- Batas waktu respons dan validasi input.
- Lokasi penyimpanan serta cara memperbarui file model.

API belum dibuat dalam notebook ini. Pembuatan layanan API menjadi pekerjaan lanjutan setelah tim menyepakati alur dan format komunikasinya.

### Tahap 4: Pertimbangkan rekomendasi menu untuk pengunjung

Rekomendasi menu dapat diuji sebagai fitur tambahan, misalnya bagian **Menu Serupa** pada detail menu. Namun, fitur ini sebaiknya tidak langsung dipublikasikan sebelum hasil rekomendasi diperiksa oleh tim Kopilogi.

Karena rekomendasi saat ini berdasarkan kemiripan teks, jangan menyebutnya sebagai rekomendasi personal atau menyatakan bahwa menu tersebut paling disukai pelanggan.

### Tahap 5: Uji bersama dan evaluasi

Sebelum digunakan secara luas:

- Uji saran kategori dengan menu yang sudah diketahui kategorinya.
- Minta Admin memeriksa apakah saran model masuk akal.
- Uji kondisi ketika nama/deskripsi kosong atau layanan AI gagal.
- Pastikan Admin tetap dapat memilih kategori secara manual.
- Catat saran yang diterima, diubah, atau ditolak untuk bahan evaluasi berikutnya.

## 8. Pembagian tindak lanjut yang disarankan

| Pihak | Tindak lanjut |
|---|---|
| AI Engineer | Memvalidasi hasil model, menyiapkan file model, dan merancang layanan prediksi/API bersama backend. |
| Data Science | Mengonfirmasi data ambigu, kategori, dan memperbarui dataset bila diperlukan. |
| Backend Developer | Menghubungkan website dengan layanan AI dan menangani validasi serta kegagalan layanan. |
| Frontend Developer | Membuat tampilan saran kategori, status proses, pesan error, dan pilihan manual untuk Admin. |
| UI/UX Designer | Merancang alur agar saran AI mudah dipahami dan tidak memaksa Admin menerimanya. |
| Pihak Kopilogi | Memastikan kebenaran data menu dan memvalidasi apakah saran kategori sesuai dengan pengelompokan bisnis. |

## 9. Batasan dan hal yang perlu diperhatikan

- Dataset menu masih relatif kecil, sehingga hasil evaluasi awal belum cukup untuk menyatakan model siap produksi.
- Sebagian nama menu memiliki kategori yang berbeda. Data tersebut perlu dikonfirmasi, bukan ditebak oleh model.
- Kategori dengan jumlah produk sedikit belum dimasukkan ke pelatihan.
- Kolom `is_best_seller` dan `is_available` kosong pada dataset yang diperiksa, sehingga notebook tidak membuat model untuk memprediksi best seller atau ketersediaan menu.
- Rekomendasi menu belum divalidasi dengan transaksi atau penilaian pelanggan.
- Informasi yang digunakan pada website tetap harus mengikuti data resmi yang sudah dikonfirmasi oleh Kopilogi.

## 10. Status pekerjaan

**Sudah dikerjakan dalam notebook:**

- Audit workbook dan kualitas data.
- Analisis deskriptif survei.
- Preprocessing dataset menu.
- Training dan perbandingan Naive Bayes dengan Linear SVM.
- Evaluasi model dan contoh prediksi.
- Eksplorasi rekomendasi menu berbasis kemiripan konten.
- Ekspor hasil dan file model.

**Pekerjaan lanjutan, belum termasuk dalam notebook ini:**

- Konfirmasi data dan kategori bersama Data Science/Kopilogi.
- Finalisasi model berdasarkan hasil evaluasi dan data yang diperbarui.
- Pembuatan API/layanan AI.
- Integrasi API ke backend dan frontend website.
- Pengujian fitur bersama pengelola Kopilogi.
- Pengembangan Generative AI atau RAG, apabila disetujui sebagai bagian dari ruang lingkup proyek.

---

README ini menjelaskan progres notebook saat ini. Isi dan status pekerjaan perlu diperbarui apabila dataset, model, atau fitur website mengalami perubahan.
