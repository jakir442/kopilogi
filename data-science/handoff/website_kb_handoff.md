# Website Knowledge Base — Handoff Documentation

**Project:** Kopilogi Kita — Capstone ASAH 2026  
**Tim penyedia:** Data Science  
**Tim penerima:** AI Engineer  
**Status:** Draft — Pending Integration Testing

## 1. Tujuan

Dokumen ini menjelaskan penggunaan Knowledge Base website Kopilogi yang disiapkan oleh tim Data Science untuk mendukung pengembangan chatbot berbasis Retrieval-Augmented Generation (RAG).

Knowledge Base ini berfokus pada fitur, navigasi, dan panduan penggunaan website bagi pengunjung.

## 2. File yang Diserahkan

| File | Lokasi | Fungsi |
|---|---|---|
| Website KB PDF | `knowledge_base/pdf/website_kopilogi.pdf` | Sumber pengetahuan berbasis dokumen |
| Website KB JSON | `knowledge_base/json/website_kopilogi.json` | Sumber pengetahuan terstruktur |
| Feature Inventory | `knowledge_base/website/website_features.csv` | Inventaris fitur |
| Website Guides | `knowledge_base/website/website_guides.json` | Panduan penggunaan |
| Website FAQ | `knowledge_base/website/website_faq.json` | FAQ penggunaan website |
| Validation Report | `reports/website_kb_final_validation.csv` | Pemeriksaan struktur |
| Functional Test | `reports/website_functional_test.csv` | Checklist pengujian fungsional |

Seluruh path dihitung dari direktori utama `kopilogi-data-science/`.

## 3. Cakupan Knowledge Base

Knowledge Base mencakup enam fitur awal website:

1. Beranda Kopilogi.
2. Halaman FAQ.
3. Halaman Kopilogi Cikuray.
4. Halaman Waroeng Kopilogi.
5. Halaman Kopilogi Tasik.
6. Halaman detail menu.

Selain inventaris fitur, tersedia enam panduan penggunaan dan dua belas FAQ website.

Knowledge Base ini belum mencakup seluruh fitur admin maupun seluruh kemungkinan interaksi pengguna.

## 4. Struktur JSON

JSON memiliki struktur utama:

- `knowledge_base_id`: identitas dokumen.
- `title`: judul Knowledge Base.
- `website_url`: alamat website.
- `scope`: cakupan pengguna.
- `verification_status`: status pemeriksaan sumber.
- `publication_status`: status publikasi.
- `features`: daftar fitur website.
- `guides`: panduan penggunaan.
- `faq`: pertanyaan dan jawaban.

Setiap panduan dan FAQ dihubungkan ke inventaris fitur melalui `feature_id`.

## 5. Panduan Integrasi RAG

AI Engineer dapat menggunakan PDF, JSON, atau kombinasi keduanya sesuai arsitektur chatbot.

Untuk retrieval berbasis JSON, metadata `feature_id`, `route`, `user_role`, dan `verification_status` sebaiknya dipertahankan.

Untuk retrieval berbasis PDF, gunakan teks yang dapat diekstrak dan pertahankan judul bagian agar informasi tidak kehilangan konteks.

Jika PDF dan JSON memuat konten yang sama, hindari pengindeksan ganda yang menghasilkan potongan informasi duplikat tanpa kebutuhan yang jelas.

## 6. Aturan Jawaban Chatbot

Chatbot diharapkan:

- Menjawab pertanyaan penggunaan website berdasarkan fitur yang terdokumentasi.
- Mengarahkan pengguna ke route yang sesuai.
- Tidak mengarang fitur yang tidak tercatat.
- Tidak mencampurkan panduan pengunjung dengan fitur internal admin.
- Mengakui ketika informasi belum tersedia.
- Menggunakan Knowledge Base bisnis atau cabang untuk pertanyaan harga, menu, lokasi, dan jam operasional.

## 7. Pengujian Awal

| ID | Pertanyaan | Sumber yang diharapkan |
|---|---|---|
| RAG-W01 | Bagaimana cara membuka FAQ Kopilogi? | WEB002 |
| RAG-W02 | Bagaimana cara mencari menu Cikuray? | WEB003 |
| RAG-W03 | Bagaimana cara melihat detail menu? | WEB006 |
| RAG-W04 | Bagaimana cara membuka katalog Tasik? | WEB005 |
| RAG-W05 | Bagaimana cara memesan langsung melalui website? | Pemeriksaan batasan fitur |

Untuk setiap pengujian, catat sumber yang ditemukan, jawaban chatbot, dan apakah jawaban sesuai dengan implementasi website.

## 8. Keterbatasan

- Pemeriksaan source code belum menggantikan pengujian website yang berjalan.
- Sebagian fitur mungkin berubah setelah pembaruan deployment.
- FAQ website masih berstatus draft.
- Knowledge Base belum mencakup seluruh fitur yang tersedia.
- Pengujian retrieval dan jawaban chatbot belum dilakukan bersama AI Engineer.

## 9. Kriteria Penerimaan

Handoff dapat dinyatakan diterima setelah:

1. AI Engineer dapat membaca file PDF atau JSON.
2. Metadata penting tetap dipertahankan.
3. Retrieval menemukan informasi yang sesuai.
4. Jawaban chatbot mengikuti fitur yang benar-benar tersedia.
5. Informasi cabang tidak tertukar.
6. Hasil pengujian terdokumentasi.
7. Masalah yang ditemukan dicatat dan ditindaklanjuti.

## 10. Status Akhir

**Draft — Siap untuk pemeriksaan dan pengujian integrasi, belum disetujui untuk penggunaan produksi.**