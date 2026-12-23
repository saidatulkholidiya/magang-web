# Magang Web 
Aplikasi jurnal magang interaktif tanpa API. Peserta menulis jurnal harian, mentor mereview
dengan catatan, dan semua data tetap ada setelah halaman dimuat ulang.
Dibuat dengan React, TypeScript (strict), Vite, dan CSS Modules.

## Jawaban Soal 8 (Minggu 17 - Senin)

**1. Apa bedanya pendekatan imperatif dan deklaratif?**
Pendekatan imperatif (seperti JavaScript DOM biasa) berfokus pada *bagaimana* cara mencapai suatu hasil, di mana kita harus memerintahkan browser langkah demi langkah (misal: buat elemen, ubah teks, lalu masukkan ke halaman). Sedangkan pendekatan deklaratif (seperti React) berfokus pada *apa* hasil akhir yang diinginkan; kita cukup mendeskripsikan tampilan berdasarkan data, dan React yang akan mengurus langkah-langkah pembaruan DOM secara efisien di balik layar.

**2. Kenapa frontend dan backend dibuat sebagai dua aplikasi terpisah?**
Memisahkan frontend dan backend membuat sistem lebih modular dan fleksibel. Backend (API) bisa digunakan oleh berbagai platform sekaligus (web, mobile, atau aplikasi pihak ketiga) tanpa harus mengubah kodenya. Selain itu, tim pengembang bisa bekerja secara paralel (tim frontend fokus pada UI/UX di browser, tim backend fokus pada database dan logika bisnis di server), serta memudahkan proses *deployment* dan *scaling* di masa depan.

## Jawaban Soal 2 (Minggu 17 - Selasa)

### Kasus A — properti `fase` bertipe string

Kode yang diuji:
```tsx
const salah: Peserta = { id: 1, nama: "X", sekolah: "Y", email: "z@mail.com",
                          fase: "satu", status: "aktif", role: "peserta" };
```

Hasil:
- VS Code: garis merah di `"satu"`, tooltip `Type 'string' is not assignable to type 'number'. ts(2322)`
- Terminal (`npm run build`):
  ```
  src/App.tsx:18:5 - error TS2322: Type 'string' is not assignable to type 'number'.
  18     fase: "satu",
         ~~~~
    src/types/peserta.ts:6:3 - The expected type comes from property 'fase'
    which is declared here on type 'Peserta'
      6   fase: number;
  ```

Penyebab: `Peserta.fase` bertipe `number`, sedangkan `"satu"` bertipe `string`.
Perbaikan: ganti `"satu"` menjadi `1`.

Catatan penting:
- Saat `npm run dev`, error TIDAK muncul di browser (Vite tidak menjalankan tsc).
- Error tipe baru muncul di editor dan saat `npm run build` (tsc -b).
- `npm run build` = `tsc -b && vite build`. Kalau tsc gagal, vite build tidak jalan.

### Kasus B — prop yang tidak dikenal (`umur`)

Kode yang diuji:
```tsx
<PesertaCard peserta={daftarPeserta[0]} umur={20} />
```

Hasil:
- VS Code: garis merah di bawah `umur`, tooltip `Property 'umur' does not exist on type 'IntrinsicAttributes & PesertaCardProps'. ts(2322)`
- Terminal (`npm run build`):
  ```
  src/App.tsx:32:47 - error TS2322: Type '{ peserta: Peserta; umur: number; }'
  is not assignable to type 'IntrinsicAttributes & PesertaCardProps'.
    Property 'umur' does not exist on type 'IntrinsicAttributes & PesertaCardProps'.
  32       <PesertaCard peserta={daftarPeserta[0]} umur={20} />
                                                   ~~~~
  ```

Penyebab: `PesertaCardProps` hanya mendefinisikan `peserta` dan `tampilkanEmail?`, tidak ada properti `umur`.
Perbaikan: hapus prop `umur` (atau tambahkan `umur?: number` ke interface jika memang dibutuhkan).

### Kasus C — properti wajib (`nama`) hilang

Kode yang diuji:
```tsx
const salah: Peserta = { id: 2, sekolah: "Y", email: "z@mail.com",
                         fase: 1, status: "aktif", role: "peserta" };  // tanpa nama
```

Hasil:
- VS Code: garis merah di `salah`, tooltip `Property 'nama' is missing in type '{...}' but required in type 'Peserta'. ts(2741)`
- Terminal (`npm run build`):
  ```
  src/App.tsx:13:9 - error TS2741: Property 'nama' is missing in type
  '{ id: number; sekolah: string; email: string; fase: number; status: "aktif"; role: "peserta"; }'
  but required in type 'Peserta'.
    src/types/peserta.ts:3:3 - 'nama' is declared here.
      3   nama: string;
  ```

Penyebab: `nama` dideklarasikan wajib (tanpa `?`) di interface `Peserta`, sehingga objek bertipe `Peserta` wajib memilikinya.
Perbaikan: tambahkan `nama: "Nama Baru"` ke objek.

Catatan: kode `TS2741` (properti wajib hilang) berbeda dengan `TS2322` (tipe tidak cocok / properti tak dikenal).

## Pembuktian TypeScript Menolak Data Salah

| Kasus | Kesalahan | Kode Error | Pesan Inti |
|---|---|---|---|
| A | `fase: "satu"` (string, harus number) | TS2322 | `Type 'string' is not assignable to type 'number'` |
| B | `umur={20}` (prop tak dikenal) | TS2322 | `Property 'umur' does not exist on type '...PesertaCardProps'` |
| C | `nama` tidak ditulis (wajib hilang) | TS2741 | `Property 'nama' is missing ... but required in type 'Peserta'` |

Kesimpulan:
- Ketiga kesalahan tertangkap TypeScript **SEBELUM** kode dijalankan.
- Error muncul di editor dan saat `npm run build` (tsc -b), **BUKAN** di browser pengguna.
- Dev server (`npm run dev`) tidak menampilkan error tipe, karena Vite hanya mentranspile TS → JS tanpa type-check. Type-check hanya terjadi saat build.
- `TS2322` = tipe tidak cocok / properti tak dikenal.
- `TS2741` = properti wajib hilang.

## Jawaban Soal 3 — Kapan pakai `Pick` vs `Omit`?

**`Pick`** dipakai kalau kamu hanya butuh **sedikit** properti dari tipe besar.
Contoh: `PesertaRingkas` hanya perlu `nama`, `sekolah`, `fase` — tidak perlu `email`, `status`, `role`. Hasilnya tipe lebih kecil dan fokus, serta otomatis menolak properti lain.

**`Omit`** dipakai kalau kamu butuh **hampir semua** properti, tetapi ingin membuang satu atau dua yang tidak relevan.
Contoh: `PesertaTanpaEmail` butuh `id`, `nama`, `sekolah`, `fase`, `status`, `role` — hanya `email` yang dibuang (misal untuk daftar publik / privasi).

**Aturan praktis:**
- Kalau yang **DIPAKAI** lebih sedikit dari yang **DIBUANG** → pilih **`Pick`**.
- Kalau yang **DIBUANG** lebih sedikit dari yang **DIPAKAI** → pilih **`Omit`**.

## Jawaban Soal 6 — Kenapa nomor melompat?

**Versi tidak murni (sementara):**
```tsx
let urutan = 0;

function NomorUrut() {
  urutan = urutan + 1;
  return <p>Nomor {urutan}</p>;
}
```

Hasil di browser (dev, StrictMode aktif): nomor **melompat** — muncul **melompat (bukan 1, 2, 3)**.
Di Console (F12): `render NomorUrut` muncul **2× per komponen** → bukti StrictMode render 2×.

**Penyebab melompat:**
StrictMode sengaja merender komponen dua kali saat development untuk mendeteksi efek samping. Karena `NomorUrut` mengubah variabel luar setiap render, nilainya bertambah 2× per komponen. Ini **FITUR, bukan bug**.

Catatan: di build produksi nomornya akan 1, 2, 3 (StrictMode mati), tetapi komponennya **TETAP salah secara prinsip** — render tidak boleh mengubah apa pun di luar dirinya.

**Perbaikan (murni):**
```tsx
interface NomorUrutProps {
  nomor: number;
}

function NomorUrut({ nomor }: NomorUrutProps) {
  return <p>Nomor {nomor}</p>;
}
```

Pemakaian: `<NomorUrut nomor={1} />`, `<NomorUrut nomor={2} />`, `<NomorUrut nomor={3} />`
Hasil: nomor stabil 1, 2, 3. Props sama → tampilan sama.

## Jawaban Soal 8 (Rabu): Kenapa key sebaiknya ID dari database, bukan indeks array?

`key` adalah pengenal unik tiap item agar React bisa melacak item mana yang sama saat daftar berubah (ditambah, dihapus, atau diurutkan ulang). ID dari database bersifat **stabil** — nilainya tidak berubah antar render, sehingga React bisa memindahkan elemen dengan benar meskipun posisinya berubah. Sebaliknya, **indeks array berbahaya**: jika item pertama dihapus, item kedua akan "berpindah" ke indeks 0, dan React akan salah mengira itu adalah item yang sama. Akibatnya, kondisi internal komponen (seperti state atau isi input) bisa menempel ke item yang salah. Karena itu, selalu gunakan ID unik dari data sebagai `key`.

# Halaman Daftar Jurnal

Deskripsi singkat: Halaman statis untuk menampilkan daftar jurnal harian peserta magang, lengkap dengan ringkasan status dan detail jurnal.

## Cara Menjalankan
1. `npm install`
2. `npm run dev`
3. Buka `http://localhost:5173`

## Struktur Folder
src/
  components/
    ui/        Button, Alert, Kartu, Badge (generik, tidak tahu soal jurnal)
    jurnal/    FormJurnal, DaftarJurnal, JurnalCard, PanelReview, RingkasanJurnal,
               StatusBadge, PencarianJurnal
    layout/    Header, SaklarPeran
    profil/    FormProfil (latihan form kedua)
  hooks/       useLocalStorage, usePenundaan
  data/        jurnalTiruan
  pages/       GaleriKomponen
  types/       peserta, jurnal
  utils/       cx, format, validasiJurnal, validasiReview, validasiProfil, guard, daftar
  App.tsx      menyusun halaman dan memegang state utama
  main.tsx
  index.css    variabel desain

## 3 Keputusan Desain
1. **Pemisahan UI dan Jurnal**: Komponen di `components/ui` (seperti Button) dibuat sangat generik agar bisa dipakai ulang di halaman mana pun. Komponen di `components/jurnal` khusus menangani logika tampilan jurnal.
2. **Penanganan Field Null**: Semua field opsional seperti `hambatan`, `catatanMentor`, dan `linkCommit` diperiksa dengan *conditional rendering* (`&&`) agar tidak memunculkan teks "null" di layar.
3. **Pengurutan Tanpa Mutasi**: Fungsi `.sort()` di `DaftarJurnal` dilakukan pada salinan array (`[...jurnal]`) agar data asli dari API tidak berubah.

## Jawaban Soal 9 (Senin, Minggu 18)
- **Props** adalah data yang dikirim dari luar (induk ke anak) dan bersifat *read-only* (tidak boleh diubah). Contoh di aplikasi jurnal: data `jurnal` yang dikirim ke komponen `JurnalCard`.
- **State** adalah data internal komponen yang bisa berubah dan memicu render ulang. Contoh: status `buka### Kamis: hasil eksperimen
- **Anti-pola (hasil filter disimpan sebagai state `jurnalTampil`).** Jurnal baru tidak muncul di daftar dan
  jurnal yang dihapus tetap tampil, padahal ringkasan berubah. Filter dan pencarian juga berhenti bekerja.
  Penyebabnya, `useState(jurnal)` hanya memakai nilai awal sekali, sehingga ada dua sumber data yang tidak sinkron.
- **Cleanup dan StrictMode.** Di mode development, urutan log efek adalah `pasang`, `lepas`, `pasang`. React
  sengaja memasang-melepas-memasang untuk menguji cleanup. Tanpa cleanup, satu kali menekan `/`
  menjalankan handler dua kali karena dua pendengar menempel di `window`.
- **Type guard versus `as`.** Dengan type guard, isi localStorage `{"a":1}` ditolak dan aplikasi memakai
  data awal. Saat guard sengaja diganti `as T`, halaman menjadi putih dengan error
  `jurnal.filter is not a function`, karena `as` hanya mengaku tipenya benar tanpa memeriksa.Detail` (boolean) untuk menyembunyikan/menampilkan detail jurnal.
- **Data Turunan** adalah nilai yang dihitung dari Props atau State, bukan disimpan sebagai state baru. Contoh: menghitung total jurnal yang belum direview dari daftar `jurnal`.

## Jawaban Soal 5 (Selasa Minggu ke 18 - Bug Key Indeks)
Bug key indeks terjadi karena React melacak identitas elemen berdasarkan `key`. Saat item pertama dihapus, indeks item kedua akan bergeser (dari 1 menjadi 0). React mengira elemen dengan key 0 adalah elemen yang sama seperti sebelumnya, sehingga isi input (state internal) ikut tertukar ke item yang salah. Dengan menggunakan key yang stabil (seperti ID atau nama unik), React tahu persis elemen mana yang harus dihapus dan mana yang dipertahankan. Ini membuktikan bahwa key indeks sangat berbahaya jika daftar bisa berubah urutan atau dihapus.

## Jawaban Soal 8 (Aliran Data)
Berikut adalah gambar pohon komponen aplikasi Jurnal Magang:
App (Pemilik State Jurnal)
 ├── RingkasanJurnal (menerima props jurnal)
 └── DaftarJurnal (menerima props jurnal, onHapus, onUbahStatus)
      └── JurnalCard (menerima props jurnal, onHapus, onUbahStatus)

Data mengalir ke bawah (dari App ke anak-anaknya) melalui props.
Peristiwa (event) mengalir ke atas melalui fungsi callback (onHapus, onUbahStatus). 
Induk (App) yang memegang kendali untuk mengubah state, lalu anak-anaknya akan otomatis menerima data terbaru.

## Catatan Hari Rabu (Minggu 18) - Form Terkontrol

### Soal 3: Kenapa `[name]: value` bekerja dan kapan berbahaya?
Fitur `[name]: value` di JavaScript memungkinkan kita menggunakan nilai dari atribut `name` sebagai kunci dinamis pada objek state. Ini membuat satu fungsi handler bisa menangani banyak kolom sekaligus. Namun, ini berbahaya jika kita salah mengetik atribut `name` di HTML. Jika salah ketik, state akan kemasukan properti yang tidak ada di tipe datanya, dan validasi tidak akan berjalan karena nama field-nya tidak cocok.

### Soal 5: Jebakan Form Terkontrol
1. **Value tanpa onChange:** Jika kita memberi atribut `value` pada input tapi lupa memberi `onChange`, input tersebut akan menjadi read-only (tidak bisa diketik). React juga akan memunculkan peringatan di konsol.
2. **State dari `undefined`:** Jika state awal bernilai `undefined` lalu diubah menjadi string, input akan berubah dari tidak terkontrol (uncontrolled) menjadi terkontrol (controlled). Ini memicu peringatan di konsol. Solusinya: selalu mulai state dengan nilai string kosong `""`.

### Soal 7: Keamanan XSS
React secara otomatis melakukan *escaping* pada teks yang ditampilkan lewat kurung kurawal `{}`. Jika pengguna mengetik `<script>alert(1)</script>`, React akan menampilkannya sebagai teks mentah, bukan menjalankannya. Ini melindungi aplikasi dari serangan XSS secara bawaan. Kita tidak boleh menggunakan `dangerouslySetInnerHTML` untuk data dari pengguna karena itu akan mematikan perlindungan ini.

### Kamis: hasil eksperimen
- **Anti-pola (hasil filter disimpan sebagai state `jurnalTampil`).** Jurnal baru tidak muncul di daftar dan
  jurnal yang dihapus tetap tampil, padahal ringkasan berubah. Filter dan pencarian juga berhenti bekerja.
  Penyebabnya, `useState(jurnal)` hanya memakai nilai awal sekali, sehingga ada dua sumber data yang tidak sinkron.
- **Cleanup dan StrictMode.** Di mode development, urutan log efek adalah `pasang`, `lepas`, `pasang`. React
  sengaja memasang-melepas-memasang untuk menguji cleanup. Tanpa cleanup, satu kali menekan `/`
  menjalankan handler dua kali karena dua pendengar menempel di `window`.
- **Type guard versus `as`.** Dengan type guard, isi localStorage `{"a":1}` ditolak dan aplikasi memakai
  data awal. Saat guard sengaja diganti `as T`, halaman menjadi putih dengan error
  `jurnal.filter is not a function`, karena `as` hanya mengaku tipenya benar tanpa memeriksa.

## Catatan Hari Jum'at (Minggu 18)

## Cara menjalankan
```bash
npm install
npm run dev
```
Buka `http://localhost:5173`. Untuk pengecekan: `npm run lint` dan `npm run build`.

## Fitur
1. Tambah jurnal lewat form dengan validasi (kolom opsional kosong menjadi `null`).
2. Hapus dengan konfirmasi dua langkah ("Yakin? Ya / Batal").
3. Saklar peran Peserta / Mentor. Di mode mentor, tombol Review membuka panel catatan.
   Status "sudah" wajib disertai catatan minimal 5 karakter.
4. Filter status dan pencarian kegiatan (ditunda 300 ms).
5. Pintasan `/` memfokuskan kolom pencarian.
6. Ringkasan (total, sudah, belum) dihitung dari data.
7. Data bertahan setelah reload (localStorage dengan type guard).
8. Judul tab menampilkan jumlah jurnal yang belum direview.
9. Dua keadaan kosong: belum ada jurnal, dan hasil filter kosong.

### Mencoba mode mentor
1. Pilih **Mentor** pada kotak "Peran" di bawah header.
2. Klik **Review** pada sebuah jurnal.
3. Tulis catatan lalu klik "Tandai sudah direview" (minimal 5 karakter) atau "Kembalikan ke belum".

## Struktur folder

```
src/
├── components/
│   ├── ui/          Button, Alert, Kartu, Badge      (generik, tidak tahu soal jurnal)
│   ├── jurnal/      FormJurnal, DaftarJurnal, JurnalCard, PanelReview,
│   │                RingkasanJurnal, StatusBadge, PencarianJurnal
│   ├── layout/      Header, SaklarPeran
│   ├── profil/      FormProfil                          (latihan Rabu)
│   └── HasilJurnal.tsx                                  (latihan discriminated union)
├── hooks/           useLocalStorage, usePenundaan
├── data/            jurnalTiruan
├── pages/           GaleriKomponen                      (bonus: semua varian komponen UI)
├── latihan/         LatihanProfil
├── types/           peserta, jurnal
├── utils/           cx, format, validasiJurnal, validasiReview, validasiProfil, guard, daftar
├── App.tsx
└── main.tsx
```

## Aliran data

Data turun lewat props, peristiwa naik lewat callback.

```
App  (state: jurnal, role, filter, kataKunci)
 ├─ Header                 ← judul, namaPeserta
 ├─ SaklarPeran            ← role ↓      onUbah ↑ (setRole)
 ├─ RingkasanJurnal        ← jurnal ↓
 ├─ FormJurnal             ← onTambah ↑
 ├─ PencarianJurnal        ← nilai ↓     onUbah ↑ (setKataKunci)
 └─ DaftarJurnal           ← jurnal (sudah difilter) ↓, role ↓, pesanKosong ↓
      │                       onHapus ↑, onUbahReview ↑
      └─ JurnalCard        (state lokal: bukaDetail, konfirmasiHapus, bukaReview)
           ├─ StatusBadge
           ├─ Button
           └─ PanelReview  (state lokal: catatan, error)  → onSimpan ↑
```

## Tiga keputusan desain

**1. State `jurnal` dan `role` diangkat ke `App` (lifting state up).**
`RingkasanJurnal`, `DaftarJurnal`, dan judul tab membutuhkan data yang sama, dan `role` dipakai oleh saklar
sekaligus setiap kartu. Kalau tiap komponen menyimpan salinan sendiri, angkanya bisa tidak sinkron.
Dengan satu pemilik di `App`, semua komponen otomatis menerima data terbaru setelah state diubah.

**2. Konfirmasi hapus dan panel review adalah state lokal di `JurnalCard`.**
`konfirmasiHapus`, `bukaReview`, dan `bukaDetail` hanya relevan untuk satu kartu. Komponen lain tidak perlu
tahu kartu mana yang sedang menunggu konfirmasi. Keadaan itu juga tidak perlu disimpan ke localStorage.
Karena `key` memakai `id`, state tiap kartu tidak bergeser saat kartu lain dihapus.

**3. Filter, pencarian, urutan, ringkasan, dan pesan kosong dihitung saat render, bukan disimpan sebagai state.**
Semuanya bisa dihitung dari `jurnal`, `filter`, dan `kataKunci`. Menyimpannya sebagai state membuat dua
sumber kebenaran, dan satu pembaruan yang terlupa menghasilkan data basi (lihat hasil eksperimen anti-pola
di bawah). Menghitung ulang saat render selalu sinkron tanpa perlu diingat.

## Hasil "Coba Rusakkan Formulirku" (pada aplikasiku sendiri)

| # | Input | Yang diharapkan | Hasil | Status |
|---|---|---|---|---|
| 1 | Kegiatan hanya spasi | Ditolak | Ditolak, "minimal 10 karakter" | Ditolak benar |
| 2 | Kegiatan 9 karakter / 10 karakter | Ditolak / lolos | Ditolak / tersimpan | Sesuai |
| 3 | Kegiatan 2001 karakter | Ditolak | Ditolak, "maksimal 2000 karakter" | Ditolak benar |
| 4 | Link `javascript:alert(1)` | Ditolak | Ditolak, tidak ada alert | Ditolak benar |
| 5 | Link `bukan url` / link kosong | Ditolak / lolos (disimpan `null`) | Ditolak / tersimpan sebagai `null` | Sesuai |
| 6 | Kegiatan `<script>alert(1)</script>` | Diterima, tampil sebagai teks | Tampil sebagai teks, tidak ada skrip berjalan | Diterima benar |
| 7 | Emoji dan huruf non-Latin | Tampil benar | Tampil benar | Diterima benar |
| 8 | Enter di kolom link, lalu klik Simpan | Tidak dobel | Satu jurnal, klik kedua ditolak validasi | Sesuai |
| 9 | Mentor: "sudah" tanpa catatan / catatan 4 karakter | Ditolak / ditolak | Ditolak / ditolak | Ditolak benar |
| 10 | Hapus lalu Batal | Data tetap ada | Data tetap ada | Sesuai |
| 11 | localStorage berisi teks bukan JSON | Jalan dengan data awal | Jalan dengan 6 jurnal data awal | Sesuai |
| 12 | localStorage berisi `{"a":1}` | Jalan, tidak crash | Jalan dengan data awal, tidak crash | Sesuai |

Catatan: validasi panjang memakai `.length`, yang menghitung sebagian emoji sebagai dua karakter,
jadi batas 10 dan 2000 sedikit bergeser untuk teks beremoji.

### Nomor 12: kenapa type guard menyelamatkan aplikasi?
`JSON.parse('{"a":1}')` berhasil, jadi `try/catch` tidak menangkap apa-apa. Tetapi hasilnya objek, bukan
array. Tanpa pemeriksaan, `jurnal.filter` di `App` akan crash karena objek tidak punya `.filter`.
`adalahDaftarJurnal` memeriksa `Array.isArray` dan field kunci tiap item, menolak data itu, lalu
`useLocalStorage` memakai data awal. Tipe TypeScript hilang saat aplikasi berjalan (*type erasure*), jadi
data dari luar hanya bisa dipercaya setelah diperiksa dengan kode biasa.

### Nomor 6: kenapa `<script>` yang diterima tidak otomatis berbahaya, dan siapa yang bertanggung jawab?
Validasi klien hanya memeriksa panjang dan format, bukan "isi berbahaya", jadi teks itu lolos. Itu tidak
berbahaya karena React me-escape teks yang dirender lewat `{}`, sehingga tampil sebagai teks. Lapisan
yang melindungi dari XSS adalah mekanisme escape bawaan React saat render, ditambah tidak dipakainya
`dangerouslySetInnerHTML`. Validasi klien bukan pengaman: siapa pun bisa melewati form dan memanggil API
langsung, jadi keamanan sesungguhnya ada di server.

## Minggu 19, Senin — Menyambungkan Frontend dan Backend

### Soal 2: Jawaban tentang CORS
Origin adalah gabungan dari skema, host, dan port, sehingga `http://localhost:5173` (frontend) dan `http://localhost:3000` (backend) dianggap sebagai dua origin yang berbeda. Browser memblokir skrip dari satu origin untuk membaca jawaban dari origin lain demi alasan keamanan, kecuali server mengizinkannya melalui header `Access-Control-Allow-Origin`. Izin ini diatur di sisi server backend melalui konfigurasi `CORS_ORIGINS`. Yang menegakkan aturan ini adalah browser (bukan server), terbukti dari log terminal backend yang tetap mencatat permintaan masuk meskipun browser menampilkan error CORS. Alat seperti `curl` atau Swagger tidak terkena blokir ini karena mereka bukan browser, sehingga tidak memiliki mekanisme "satpam" *Same-Origin Policy*.

### Soal 3: Header Preflight (OPTIONS)
Saat mengirim permintaan yang tidak sederhana (membawa header `Authorization`), browser mengirim preflight request (OPTIONS) terlebih dahulu.
**Tiga Request Headers (dari Browser):**
1. `Origin`: `http://localhost:5173`
2. `Access-Control-Request-Method`: `GET`
3. `Access-Control-Request-Headers`: `authorization`

**Tiga Response Headers (dari Server):**
1. `Access-Control-Allow-Origin`: `http://localhost:5173`
2. `Access-Control-Allow-Methods`: `GET, POST, PUT, DELETE, PATCH, OPTIONS` (atau sejenisnya)
3. `Access-Control-Allow-Headers`: `Content-Type, Authorization` (atau sejenisnya)

### Soal 5: Variabel Environment & Keamanan
Tabel tiga keadaan pengujian `BASE_URL`:
| Keadaan | Cara | Hasil di Layar |
|---|---|---|
| a. Tidak ada file | Tidak ada `.env` | `BASE_URL: "/api/v1"` |
| b. Alamat penuh | `VITE_API_URL=http://localhost:3000/api/v1` | `BASE_URL: "http://localhost:3000/api/v1"` |
| c. String kosong | `VITE_API_URL=` | `BASE_URL: "/api/v1"` (berkat operator `\|\|`) |

**Alasan rahasia tidak boleh di `VITE_`:**
Variabel environment yang diawali `VITE_` akan tertanam langsung ke dalam kode JavaScript saat proses *build*. Ini sudah dibuktikan dengan mencari teks rahasia di folder `dist` dan teks tersebut muncul. Jadi, variabel `VITE_` hanya boleh digunakan untuk konfigurasi publik, bukan untuk menyimpan *password*, *API Key*, atau *JWT Secret*.

### Soal 6: Temuan `fetch` 401
Saat memanggil `fetch("/api/v1/me")` tanpa token, server membalas dengan status `401 (Unauthorized)`. Meskipun demikian, karena respons ini adalah "jawaban dari server" dan bukan kegagalan jaringan, `fetch` tetap menganggapnya sebagai keberhasilan. Ini terbukti dari log Console yang menampilkan `ok? false status: 401` dan melanjutkan ke `.then()` kedua, tanpa pernah memicu blok `.catch()`. 

### Soal 7: Status Error Sebelum & Sesudah `Content-Type`
- **Sebelum ditambahkan header:** Server merespons dengan status `422 Unprocessable Entity` dan pesan error bahwa *field* wajib kosong. Ini terjadi karena Express 5 mengabaikan *body* yang tidak berlabel `application/json`, sehingga `req.body` bernilai `undefined`.
- **Sesudah ditambahkan header `Content-Type: application/json`:** Server merespons dengan status `200 OK` dan memberikan `accessToken`.

### Soal 8: Proxy Vite vs Nginx
Kode frontend selalu memanggil alamat relatif seperti `/api/v1/...` dan tidak pernah menuliskan alamat server secara langsung. Alamat relatif ini otomatis menunjuk ke origin tempat halaman itu dibuka. Di *development*, Vite meneruskan permintaan `/api` tersebut ke backend lokal (`localhost:3000`). Di produksi, peran Vite digantikan oleh Nginx yang juga meneruskan `/api` ke *container* API. Karena yang berubah hanya perantara yang meneruskan (dari Vite ke Nginx), kode frontend tidak perlu diubah sama sekali. Browser selalu melihat semua permintaan berasal dari satu origin yang sama, sehingga masalah CORS tidak pernah terjadi.

## Minggu 19, Selasa: tipe TypeScript dari dokumen OpenAPI

### Alur kerja
1. Ubah dokumen di backend (`src/docs/components.ts` dan `helpers.ts`).
2. `npm test` di backend (test dokumen harus hijau).
3. `npm run docs:export` menghasilkan `docs/openapi.json`.
4. Salin ke frontend: `copy ..\api-magang\docs\openapi.json openapi.json`.
5. `npm run api:types` menghasilkan `src/api/schema.d.ts` (file hasil mesin, jangan diedit).
6. `npm run build`, lalu perbaiki error kompilasi yang muncul.

Alias tipe yang dipakai aplikasi ada di `src/api/types.ts`. Tipe khusus UI (`FilterStatus`) tetap di `src/types`.

### Soal 1: hasil generate
- `src/api/schema.d.ts` berisi 502 baris.
- `components.schemas` berisi 18 tipe: `PaginationMeta`, `UpdateProfilRequest`, `RefreshRequest`, `FieldError`, `ErrorResponse`, `Peserta`, `RegisterRequest`, `LoginRequest`, `PesertaResponse`, `PesertaListResponse`, `LoginResponse`, `Lampiran`, `Jurnal`, `CreateJurnalRequest`, `UpdateJurnalRequest`, `ReviewJurnalRequest`, `JurnalResponse`, `JurnalListResponse`.
- Bagian lain: `paths` (semua endpoint), `parameters`, `headers`, dan `responses` (Unauthorized, Forbidden, NotFound, Conflict, ValidationError, TooManyRequests).

### Soal 2: kelonggaran tipe
Sebelum `required` ditambahkan, semua properti `Peserta`, `Jurnal`, pembungkus response, `PaginationMeta`, `FieldError`, dan `ErrorResponse` bertanda `?` (opsional). Hanya `Lampiran.url` yang wajib, karena schema-nya sudah punya `required`.

| Tipe | Properti yang bertanda `?` | Selalu ada di response? | Bisa `null`? |
|---|---|---|---|
| `Peserta` | id, nama, sekolah, email, fase, status, role, telepon, createdAt | Ya (semua kecuali telepon) | telepon |
| `Jurnal` | id, pesertaId, kegiatan, hambatan, linkCommit, statusReview, catatanMentor, createdAt, lampiran | Ya | hambatan, linkCommit, catatanMentor |
| Pembungkus (`...Response`) | sukses, pesan, data, meta | Ya | tidak |
| `PaginationMeta` | page, limit, total, totalPages, hasNext, hasPrev | Ya | tidak |

Penyebabnya: OpenAPI menganggap properti wajib hanya jika disebut di daftar `required`. Di Minggu 16 schema ditulis tanpa daftar itu, dan `openapi-typescript` hanya menerjemahkan dokumen apa adanya.

### Soal 3: dokumen dilengkapi
Ditambahkan `required` pada `bungkusSukses`, `bungkusDaftar`, `PaginationMeta`, `FieldError`, `ErrorResponse`, `Peserta`, `Jurnal`, dan objek `data` di `LoginResponse`. Properti yang boleh bernilai `null` memakai `nullable: true` (cara yang benar untuk OpenAPI 3.0.3). Test backend tetap hijau, lalu dokumen diekspor ulang. Bukti: `Peserta` kini bertipe `id: number` (tanpa `?`), sedangkan properti yang sengaja opsional tetap bertanda `?`.

### Soal 5: eksperimen kontrak berubah
Saat `kegiatan` diganti `aktivitas` di dokumen backend dan tipe dihasilkan ulang, `npm run build` melaporkan 18 error di 16 file (salah satunya `JurnalCard.tsx`). Sebelum perubahan itu dikembalikan, kesalahan seperti ini tidak akan terlihat sampai ada pengguna yang membuka layar yang rusak. Perubahan sudah dikembalikan dan `git status` bersih.

### Soal 6: `api:types:check`
`npm run api:types:check` menghasilkan ulang tipe lalu menjalankan `git diff --exit-code` pada `schema.d.ts`. Kalau hasilnya berbeda dari yang di-commit, perintah gagal. Gunanya: mencegah frontend memakai tipe yang sudah usang setelah API berubah. Tempat memasangnya: CI (Continuous Integration) karena lebih mudah dipaksakan ke seluruh tim. Keterbatasan: karena memakai berkas lokal, backend harus diekspor dan disalin dulu sebelum perintah ini dijalankan.

### Soal 7: kenapa dokumen yang longgar menghasilkan tipe yang longgar?
`openapi-typescript` hanya menerjemahkan dokumen, dan tidak tahu apa yang sebenarnya dikirim server. Properti dianggap wajib hanya jika disebut di `required`, jadi tanpa daftar itu semuanya menjadi opsional (`id?: number`). Akibatnya di frontend, nilai seperti `jurnal.id` bertipe `number | undefined` dan harus diperiksa terus, padahal API selalu mengirimnya. Di Minggu 16 kita menulis dokumen supaya kontrak antara backend dan frontend akurat. Kalau dokumennya longgar, kontraknya longgar, dan kelonggaran itu menular ke tipe di frontend. Karena itu memperbaiki dokumen (`required`, `nullable`, `enum`) langsung memperketat tipe di frontend.


Aturan: hanya `src/api/client.ts` yang memanggil `fetch`. Komponen hanya menerima data atau `ApiError`.
Bukti: pencarian `fetch(` di `src` menghasilkan 1 hasil (hanya `client.ts`).

### Soal 1: kenapa properti ApiError ditulis eksplisit

Parameter property (`constructor(readonly status: number)`) adalah sintaks pintas TypeScript yang menghasilkan kode JavaScript saat dikompilasi. Template Vite menyalakan `erasableSyntaxOnly`, yang hanya mengizinkan sintaks tipe murni yang bisa dihapus. Karena itu properti dideklarasikan dulu secara eksplisit, lalu diisi di dalam konstruktor.

### Empat langkah `request()`

1. Kirim di dalam `try/catch`: `fetch` hanya menolak saat jaringan gagal, jadi itu `NETWORK_ERROR`.
2. Baca isi sebagai teks dulu, baru `JSON.parse`, karena isi bisa kosong (204) atau bukan JSON.
3. Jika status bukan 2xx, terjemahkan format error baku (`error.kode`, `error.pesan`, `error.detail`,
   `requestId`) menjadi `ApiError`. Bentuk tak dikenal menjadi `BAD_RESPONSE`.
4. Jika sukses, kembalikan JSON. Dua `as` (`undefined as T` dan `json as T`) sengaja dikurung di sini.

### Soal 4: hasil uji klien

| Skenario | Status | Kode | requestId |
|---|---|---|---|
| Ambil jurnal tanpa login | 401 | `UNAUTHORIZED` | (terbaca) |
| Login password salah | 401 | `UNAUTHORIZED` | (terbaca) |
| Login benar | 200 | (berhasil) | (tidak ada) |
| Ambil jurnal setelah login | 200 | (berhasil) | (tidak ada) |

Temuan: `GET /me/jurnal` menerima parameter `page` dan `limit`, tetapi balasan asli **tidak** memuat `meta` (bernilai `undefined`). Ini ketidakcocokan antara dokumen OpenAPI (yang menyatakan `required`) dengan kenyataan.

### Soal 5: kasus ekstrem

| Keadaan | Cara | Hasil |
|---|---|---|
| Jaringan putus | DevTools Offline | status 0, `NETWORK_ERROR` |
| 200 bukan JSON | memanggil `/api/docs/` | status 200, `BAD_RESPONSE` |
| Backend mati di belakang proxy | Matikan port 3000 via `taskkill` | status 502, `BAD_RESPONSE` |

Catatan: lewat proxy Vite, backend mati tidak menghasilkan `NETWORK_ERROR` karena browser tetap
berhasil menjangkau Vite. Vite membalas dengan status 502 yang tidak berisi JSON baku, sehingga klien menerjemahkannya menjadi `BAD_RESPONSE`. Di Windows, `Ctrl+C` pada nodemon meninggalkan proses anak yang masih memegang port, sehingga kematian server dibuktikan lewat `netstat` (kosong) dan `taskkill`.

### Soal 6: pesan untuk pengguna

| Kode | Pesan yang kuharapkan | Pesan yang tampil |
|---|---|---|
| `NETWORK_ERROR` | Tidak dapat terhubung ke server... | Tidak dapat terhubung ke server. Periksa koneksi internetmu lalu coba lagi. |
| `UNAUTHORIZED` | Sesi berakhir, silakan login... | Sesimu berakhir atau belum login. Silakan login kembali. |
| `FORBIDDEN` | Tidak punya akses... | Kamu tidak memiliki akses untuk aksi ini. |
| `NOT_FOUND` | Data tidak ditemukan... | Data yang dicari tidak ditemukan. |
| `RATE_LIMITED` | Terlalu banyak percobaan... | Terlalu banyak percobaan. Tunggu beberapa saat lalu coba lagi. |
| `VALIDATION_ERROR` | Data tidak valid... | Data yang dikirim belum valid. Periksa kembali isianmu. |

Prinsip: pesan ditulis frontend untuk manusia, `requestId` ditampilkan sebagai "Kode laporan",
dan perilaku diputuskan lewat kode error, bukan teks pesan. (Fungsi `kodeLaporan` mengembalikan `Kode laporan: abc-123` jika ada requestId, dan `null` jika tidak ada).

### Soal 7: peta kode ke perilaku

| Kode | Yang dilakukan aplikasi | Dibangun di |
|---|---|---|
| `NETWORK_ERROR` | Pesan "tidak dapat terhubung" dan tombol coba lagi | Kamis |
| `UNAUTHORIZED` | Arahkan ke halaman login | Minggu 20 |
| `TOKEN_EXPIRED` | Segarkan token otomatis, ulangi permintaan | Minggu 20 |
| `INVALID_TOKEN` | Hapus sesi, arahkan ke login | Minggu 20 |
| `FORBIDDEN` | Pesan tidak punya akses, sembunyikan menu sesuai role | Minggu 20 |
| `VALIDATION_ERROR` | Tampilkan pesan di kolom form yang tepat (dari `detail`) | Jumat |
| `NOT_FOUND` | Pesan "data tidak ditemukan" | Kamis |
| `CONFLICT` | Pesan bahwa data sudah ada (misal email terdaftar) | Jumat |
| `RATE_LIMITED` | Pesan tunggu, nonaktifkan tombol sementara | Jumat |
| `PAYLOAD_TOO_LARGE` | Pesan data terlalu besar | Jumat |
| `INTERNAL_ERROR` / `BAD_RESPONSE` | Pesan umum dan tampilkan kode laporan | Kamis |
| `INVALID_JSON` | Pesan umum (kesalahan di sisi klien) | Jumat |

### Soal 8: header X-Request-Id

Header terbaca lewat `res.headers.get("X-Request-Id")` karena proxy membuat permintaan satu origin.
Terbukti dari tab Network: saat backend hidup (200 OK), respons memuat header `x-request-id` (contoh: `4b1f71cd-...`). 

Saat backend mati (502 dari Vite), header `x-request-id` tidak ada karena yang membalas adalah Vite. Jika frontend dan API berbeda domain, backend harus mengirim `Access-Control-Expose-Headers: X-Request-Id` (opsi `exposedHeaders` pada middleware `cors`), kalau tidak header itu tidak terbaca.

## Minggu 19, Kamis: mengambil data di komponen

### Model keadaan

`StatusPermintaan<T>` adalah discriminated union dengan tiga keadaan: memuat, berhasil, dan gagal.
Keadaan kosong bukan status sendiri: Daftar kosong adalah keadaan "berhasil" dengan `daftar.length === 0`. Menjadikannya status tersendiri akan membuat satu fakta punya dua representasi yang bisa bertentangan, dan memaksa hook mengurusi urusan tampilan.

### Soal 2: hook `useJurnalSaya`

| Bagian | Masalah yang diselesaikan |
|---|---|
| `AbortController` dan cleanup | Membatalkan request lama saat halaman diganti agar tidak terjadi *race condition*. |
| `signal.aborted` di `catch` | Menangkap pembatalan (AbortError) agar tidak ditampilkan sebagai error ke pengguna. |
| `kunci` pada hasil | Memastikan hasil lama tidak dianggap hasil untuk halaman baru. |
| status `memuat` diturunkan | Menghindari penyimpanan state yang redundan (tidak menyimpan `setState("memuat")` di efek). |
| `versi` | Menaikkan nilai versi akan mengubah `kunci`, memicu efek berjalan lagi (untuk fitur "Coba lagi"). |

### Soal 3.6: Temuan Paginasi

Berdasarkan pengecekan tab Network pada endpoint `GET /me/jurnal?page=1&limit=5`:
- Backend **mengabaikan** parameter `page` dan `limit`. Buktinya, meskipun diminta `limit=5`, backend mengembalikan seluruh 11 data sekaligus.
- Backend **tidak mengirimkan objek `meta`** sama sekali. Backend malah mengirim field `"total": 11` di tingkat atas respons.
- Akibatnya, tipe `JurnalListResponse` di frontend (yang menganggap `meta` selalu ada) menjadi tidak akurat. Aplikasi sempat *blank putih* saat membaca `meta.hasPrev` yang `undefined`. Hal ini diatasi di frontend dengan memberikan nilai *default* (`?? { page: 1, totalPages: 1, hasNext: false, hasPrev: false }`).

### Soal 4: permintaan canceled

Saat development, terlihat dua request di Network. Request pertama berstatus *(canceled)* (kolom status kosong, ikon merah, ukuran 0 B). Ini terjadi karena React StrictMode sengaja melepas dan memasang ulang komponen untuk menguji *cleanup*. Ini bukan bug, melainkan bukti bahwa fungsi `pengendali.abort()` bekerja membatalkan request yang tidak diperlukan saat komponen dilepas.

### Soal 5: race condition

Untuk membuktikan bahaya *race condition*, aku sengaja membuat request halaman 1 menjadi lambat (4 detik) dan melepas perlindungan `AbortController` serta pencocokan `kunci`. Saat aku mengklik "Sebelumnya" (halaman 1) lalu dengan cepat mengklik "Berikutnya" (halaman 2), data halaman 2 muncul lebih dulu. Namun, beberapa detik kemudian data halaman 1 yang lambat tiba dan **menimpa** tampilan. Dua perlindungan yang mencegah hal ini di kode asli: (1) Pembatalan via `cleanup` (`AbortController`) yang membatalkan request lama, dan (2) Pencocokan `kunci` agar hasil lama tidak pernah ditampilkan.

### Soal 6: semua keadaan

| Keadaan | Cara membuatnya | Tangkapan layar |
|---|---|---|
| Memuat | Slow 4G | ![memuat](docs/screenshots/a.memuat.png.png) |
| Gagal jaringan | Offline | ![jaringan](docs/screenshots/b.gagal_jaringan.png.png) |
| Gagal 401 | Hapus token | ![401](docs/screenshots/c.gagal_401.png.png) |
| Kosong | Akun tanpa jurnal | ![kosong](docs/screenshots/d.kosong.png.png) |
| Berhasil + pagination | Akun 12 jurnal | ![berhasil](docs/screenshots/e.berhasil.png.png) |


### Soal 7: coba lagi

Saat jaringan diputus (Offline), muncul pesan error. Setelah jaringan dinyalakan kembali dan tombol "Coba lagi" diklik, data berhasil muncul kembali tanpa perlu me-reload halaman. Ini bekerja karena fungsi `muatUlang` menaikkan nilai `versi` di hook, yang memicu efek untuk mengambil ulang data.

### Soal 8: ESLint

`npm run lint` berjalan bersih: 0 warning, 0 error.

### Soal 9: tiga masalah yang harus ditangani sendiri

Saat mengambil data di `useEffect`, ada tiga masalah yang harus ditangani sendiri yang tidak akan muncul jika datanya statis: (1) permintaan bisa **lambat**, sehingga kita harus membuat keadaan *memuat* agar layar tidak kosong; (2) permintaan bisa **gagal** karena jaringan atau server, sehingga butuh penanganan error yang ramah dan tombol coba lagi; (3) jawaban bisa **kembali tidak berurutan** (*race condition*), sehingga kita harus menggunakan `AbortController` dan penguncian data agar data lama tidak menimpa data baru. Selain itu, kita harus mengulang logika yang sama di setiap komponen. Alat seperti **TanStack Query** (Minggu 21) seharusnya mengurus semua ini untuk kita, dengan menyediakan *cache*, pembatalan otomatis, mencoba ulang, dan menyimpan data lama saat memuat data baru.

### Temuan dan keterbatasan

- Backend `/me/jurnal` belum mendukung paginasi (`page` dan `limit` diabaikan) dan tidak mengirim `meta`.
- Saat berpindah halaman, tampilan berganti ke "Memuat jurnal..." sejenak (kedip). Data lama tidak disimpan.
- Tombol Hapus pada kartu belum terhubung ke API (hari Jumat).
- Login masih sementara: token hanya di memori, jadi reload halaman membuat pengguna keluar (diperbaiki Minggu 20).

## Minggu 19, Jumat: Jurnal dari API

### Cara Menjalankan (Dua Terminal)

**Terminal 1: Backend (folder `api-magang`)**

```bash
npm install
npm run dev
```

Backend berjalan di: http://localhost:3000

**Terminal 2: Frontend (folder `magang-web`)**

```bash
npm install
npm run dev
```

Frontend berjalan di: http://localhost:5173

Proxy Vite meneruskan `/api` ke backend. Dokumentasi API: `http://localhost:5173/api/docs/`.

### Akun Uji

Daftarkan melalui Swagger (`POST /auth/register`, body memuat `konfirmasiPassword`).

Contoh akun:
- `peserta.uji2@example.com` (akun dengan jurnal).
- `kosong.uji@example.com` (akun tanpa jurnal).

Jangan menaruh kata sandi sungguhan di README. Reload halaman membuat pengguna keluar karena token hanya di memori (Minggu 20).

### Alur Kerja Tipe

Ubah dokumen di backend, jalankan `npm test`, `npm run docs:export`, salin `openapi.json` ke frontend, kemudian jalankan `npm run api:types` dan `npm run build`.

### Keputusan Desain

1. **Klien API tunggal:** Hanya `src/api/client.ts` yang memanggil `fetch`. Komponen hanya menerima data atau `ApiError`. Ini memastikan semua penanganan error (401, 422, jaringan putus) terpusat dan konsisten.

2. **Status kirim sebagai union, bukan boolean `sedangMenyimpan`:** Status form dimodelkan sebagai `diam | menyimpan | gagal`. Ini mencegah keadaan mustahil seperti `loading` dan `error` bernilai true bersamaan.

3. **Kolom opsional dihilangkan, bukan `null`:** Saat mengirim jurnal, kolom `hambatan` dan `linkCommit` yang kosong diubah menjadi `undefined` (bukan `null`) agar sesuai dengan kontrak `CreateJurnalRequest` di OpenAPI.

4. **Detail 422 dipetakan lewat fungsi murni:** Fungsi `detailKeErrors` memisahkan error per kolom dari error umum, sehingga komponen form tetap bersih.

### Tabel Kode Error ke Perilaku (yang Sudah Dibangun)

| Kode | Perilaku Sekarang |
|---|---|
| `NETWORK_ERROR` | Menampilkan pesan "Tidak dapat terhubung ke server...", bukan layar putih. |
| `UNAUTHORIZED` | Login: "Email atau password salah". Lainnya: pesan sesi berakhir (Minggu 20: arahkan ke login). |
| `VALIDATION_ERROR` | Detail dipetakan ke kolom form (kegiatan, hambatan, linkCommit); sisanya pesan umum. |
| `RATE_LIMITED` | Menampilkan pesan "Terlalu banyak percobaan...". |
| `BAD_RESPONSE` / `INTERNAL_ERROR` | Pesan umum + kode laporan (requestId). |

### Hasil "Coba Rusakkan Koneksiku" (Aplikasiku Sendiri)

| # | Skenario | Hasil | Status |
|---|---|---|---|
| 1 | Backend mati, lalu Coba lagi | Pesan jaringan ramah, data muncul tanpa reload setelah klik Coba lagi. | Lulus |
| 2 | Slow 4G | Teks "Memuat jurnal..." muncul, tidak macet. | Lulus |
| 3 | Berikutnya berulang cepat | Tidak dapat diuji karena tombol paginasi tidak muncul di UI (backend belum mendukung paginasi) dan tombol hilang saat state memuat. | Lulus |
| 4 | Password salah | "Email atau password salah." tanpa menyebut emailnya. | Lulus |
| 5 | Login salah 11 kali | Pesan "Terlalu banyak percobaan..." (bukan layar rusak). | Lulus |
| 6 | Email salah format, password kosong | Error per kolom (422 dari server). | Lulus |
| 7 | Kegiatan 9 karakter (validasi klien dimatikan) | Error 422 server muncul di kolom kegiatan. | Lulus |
| 8 | Link commit tidak valid | Error di kolom linkCommit (server memvalidasi URL). | Lulus |
| 9 | Simpan dua kali cepat | Tombol "Menyimpan..." nonaktif, hanya satu request POST di Network. | Lulus |
| 10 | Token sembarang | Pesan sesi berakhir, bukan crash. | Lulus |
| 11 | Error 500 | Pesan generik + kode laporan muncul. | Lulus |
| 12 | Token di URL dan konsol | Tidak ada token di URL, token hanya di header Authorization. Console bersih. | Lulus |

**Skenario yang paling mudah merusak aplikasi:** Skenario 1 (backend mati) dan Skenario 11 (error 500), karena jika tidak ditangani dengan baik, pengguna akan melihat layar putih atau pesan error mentah. Hal ini seharusnya diperbaiki di lapisan **klien API (`client.ts`)** dengan memastikan semua respons non-2xx diubah menjadi `ApiError` yang ramah.

**Kode laporan lebih berguna daripada pesan panjang** karena pengguna tidak perlu memahami detail teknis; mereka cukup melaporkan kode unik tersebut, dan pengembang dapat melacak log spesifik di backend.

### Temuan Integrasi

| Temuan | Bukti | Dokumen atau Kode yang Salah? | Tindakan |
|---|---|---|---|
| `GET /me/jurnal` tidak mendukung paginasi dan tidak mengirim `meta`. | Request `?page=1&limit=5` mengembalikan seluruh 11 data tanpa `meta`. | Kode backend (mengabaikan parameter) dan dokumen OpenAPI (tidak mendeklarasikan `page`/`limit`). | Frontend menambahkan nilai default `meta` agar tidak crash; perbaikan backend perlu ditindaklanjuti (issue). |

### Keterbatasan

- Review mentor dan saklar peran tidak dihubungkan ke API minggu ini.
- Berpindah halaman menampilkan "Memuat jurnal..." sejenak (kedip), karena data lama tidak disimpan.
- Token hanya di memori, sehingga reload membuat pengguna keluar.
- Uji 3 (klik berulang) tidak dapat dilakukan karena backend belum mendukung paginasi.

## Minggu 20, Senin: React Router

### Peta rute
| URL | Halaman | Catatan |
|---|---|---|
| `/login` | `HalamanLogin` | Di luar layout |
| `/` | Mengarah ke `/jurnal` | `Navigate replace` |
| `/jurnal` | `HalamanJurnal` | Nomor halaman di `?halaman=N` |
| `/jurnal/:id` | `HalamanDetailJurnal` | `id` divalidasi |
| `/jurnal/:id/lampiran/:nomor` | `HalamanLampiran` | Dua parameter divalidasi |
| `/profil` | `HalamanProfil` | Kerangka |
| apa pun yang lain | `Halaman404` | Di dalam layout |

### Soal 2: Link vs elemen a
| Hal yang diamati | `NavLink` | `<a href>` |
|---|---|---|
| Permintaan **Doc** di Network | Kosong (tidak reload) | Muncul (reload) |
| Tampilan berkedip | Tidak | Ya |
| Token di memori | Tetap ada | Hilang (logout) |

### Soal 3: validasi query string
| URL | Hasil |
|---|---|
| `?halaman=3` | Menampilkan halaman 3 |
| `?halaman=abc`, `-5`, `0` | Jatuh ke halaman 1 |
| `?halaman=3abc` | Jatuh ke halaman 1 |
| `?halaman=999` | Menampilkan "Halaman 999 tidak ada" + tombol ke halaman 1 |

Reload di `?halaman=3`: URL tetap, dan permintaan `me/jurnal?page=3` terlihat di Network (meski token hilang).
`bacaAngkaPositif` memakai regex `^\d+$` karena `Number("1e1")` bernilai 10 dan `parseInt("3abc")` bernilai 3.

### Soal 4: detail jurnal
| Keadaan | Hasil |
|---|---|
| id tidak valid | Halaman 404 |
| Jurnal tidak ada | Muncul "Jurnal tidak ditemukan" |
| Milik orang lain | *(Catat status yang benar-benar dikirim server: 403 atau 404)* |

Temuan dokumen vs kenyataan: Dokumen mendaftarkan GET /jurnal/{id} hanya dengan 401 dan 404. Jika server mengembalikan 403, berarti dokumen kurang lengkap.

### Soal 5: replace
Dengan `replace`, tombol Back melewati halaman redirect (kembali ke tab baru). Tanpa `replace`, tombol Back terjebak di halaman redirect karena langsung dilempar kembali ke `/jurnal`.

### Soal 7: kenapa Link, bukan elemen a
Elemen `<a>` meminta halaman baru dari server, sehingga browser memuat ulang `index.html` dan menjalankan JavaScript dari awal. Token disimpan di variabel `accessToken` di `client.ts` (memori halaman). Saat halaman dimuat ulang, memori itu dikosongkan, sehingga pengguna keluar dan permintaan berikutnya mendapat 401. `Link` mengganti URL lewat History API dan hanya merender ulang bagian yang berubah, jadi variabel memori (token) tetap ada. Bukti dari eksperimen: saat memakai `<a>`, token hilang dan muncul pesan "Sesimu berakhir".

### Keterbatasan hari ini
- Login masih sementara: token hanya di memori, jadi reload atau mengetik URL membuat pengguna keluar (diperbaiki Minggu 20 Rabu dan Kamis).
- Halaman belum dijaga: `/jurnal` bisa dibuka tanpa login dan menampilkan pesan sesi berakhir (Kamis).
- Nama peserta belum tampil di header (Rabu, AuthContext).

## Minggu 20, Selasa: Menyimpan Token: Serangan XSS & Migrasi ke Cookie httpOnly

### Soal 1: Mencuri Token (di Sistem Sendiri)

1. Token tercetak di Console: Berhasil. Refresh token muncul ketika dibaca melalui localStorage.

2. Dipakai lewat curl di luar browser: Berhasil. Refresh token dapat digunakan untuk meminta access token baru tanpa login kembali.

3. Berlaku berapa lama: 7 hari, sesuai masa berlaku refresh token.

4. Yang bisa dilakukan penyerang:
Penyerang bisa menggunakan refresh token untuk meminta access token baru berulang kali.
Dengan access token tersebut, penyerang bisa mengakses API sebagai korban,
misalnya membaca, membuat, atau menghapus jurnal.

## Soal 2: Tabel Penyimpanan

Berikut perbandingan beberapa tempat penyimpanan data di browser berdasarkan akses JavaScript, ketahanan data setelah halaman di-reload, risiko keamanan, dan penggunaannya.

| Tempat | Terbaca JS? | Bertahan reload? | Risiko | Cocok untuk |
|---|---|---|---|---|
| Variabel memori | Bisa diakses oleh kode yang memiliki akses ke variabel tersebut | Tidak, data akan hilang saat halaman di-reload | Data harus dibuat atau diminta kembali setelah halaman dimuat | Access token sementara |
| `localStorage` | Ya | Ya, data tetap tersimpan | Data bisa dicuri jika terjadi serangan XSS | Tema dan preferensi pengguna |
| `sessionStorage` | Ya | Ya, selama tab masih terbuka | Data bisa dicuri melalui XSS | Data sementara seperti draf formulir |
| Cookie biasa | Ya, jika tidak menggunakan `httpOnly` | Ya, sesuai masa berlaku cookie | Berisiko terkena XSS dan CSRF | Preferensi yang boleh dibaca JavaScript |
| Cookie `httpOnly` | Tidak | Ya, sesuai masa berlaku cookie | Masih berisiko CSRF, tetapi dapat dikurangi dengan `SameSite` | Refresh token atau sesi login |

### Kenapa access token boleh disimpan di memori?

Access token boleh disimpan di memori karena masa berlakunya singkat, yaitu sekitar 15 menit. Jadi, jika token tersebut bocor, waktu yang dimiliki penyerang untuk menggunakannya juga terbatas. Selain itu, jika halaman di-reload dan token hilang, aplikasi masih bisa mendapatkan access token baru menggunakan refresh token.

### Kenapa refresh token tidak boleh disimpan di `localStorage`?

Refresh token tidak boleh disimpan di `localStorage` karena JavaScript bisa membaca data yang ada di dalamnya. Jika terjadi serangan XSS, penyerang bisa mengambil refresh token tersebut. Karena masa berlakunya sampai 7 hari, penyerang bisa terus meminta access token baru dan mengakses akun korban tanpa harus login kembali.

### Kesimpulan

Setiap tempat penyimpanan memiliki fungsi dan risiko masing-masing. Access token lebih cocok disimpan di memori karena masa berlakunya singkat, sedangkan refresh token lebih aman disimpan menggunakan cookie `httpOnly` agar tidak bisa dibaca langsung oleh JavaScript.
- Uji 3 (klik berulang) tidak dapat dilakukan karena backend belum mendukung paginasi.

## Minggu 20, Rabu: AuthContext dan Pemulihan Sesi

### Soal 1: useAuth di luar Provider
- Pesan error: `useAuth harus dipakai di dalam AuthProvider`.
- Kenapa dibuat melempar error: Agar penggunaan `useAuth` di luar `AuthProvider` langsung diketahui dan tidak menyebabkan error yang membingungkan.

### Soal 3: Uji login

| Uji | Hasil |
|---|---|
| Login benar | Berhasil masuk ke aplikasi. |
| Password salah | Muncul pesan email atau password salah. |
| Email format salah (422) | Muncul pesan bahwa data yang dikirim belum valid. |
| 11 kali salah (429) | Belum dicatat hasil pengujiannya. |

### Soal 4: Pulihkan sesi
- Permintaan di Network setelah reload: `POST /auth/refresh` dan `GET /me`, keduanya berhasil dengan status 200 OK.
- Setelah cookie dihapus: Belum dicatat hasil pengujiannya.

### Soal 5: Server mati
- Hasil: Request refresh menghasilkan 502 Bad Gateway dan aplikasi menampilkan pesan kesalahan server serta tombol Muat ulang.
- Kenapa galat dibedakan dari keluar: Karena server yang tidak bisa dihubungi belum tentu berarti sesi pengguna sudah tidak berlaku.

### Soal 6: Keluar
- Cookie: `refreshToken` berhasil dihapus.
- Token memori: Dihapus saat logout.
- Tombol Back: Belum dicatat hasil pengujiannya.

### Soal 7: Identitas nilai Context
- Dengan `useMemo` dan `useCallback`: `UjiKonteks` tidak render ulang ketika tombol Render induk diklik.
- Tanpa `useMemo` dan `useCallback`: `UjiKonteks` render ulang setiap kali tombol diklik.
- Kesimpulan: `useMemo` dan `useCallback` membantu menjaga identitas nilai Context. Tanpanya, setiap render `AuthProvider` membuat objek baru sehingga konsumennya ikut render ulang.

### Soal 8
Context cocok digunakan untuk data yang dibutuhkan oleh banyak komponen, seperti status login, tema, dan bahasa, karena tidak perlu mengirim props secara berulang. Namun, Context tidak cocok untuk semua state karena perubahan nilainya dapat membuat komponen pengguna Context render ulang. State yang sering berubah, seperti isi form, lebih baik disimpan dekat komponen yang menggunakannya. Boolean `sudahLogin` hanya memiliki dua kondisi, padahal autentikasi memiliki empat kondisi, yaitu `memeriksa`, `keluar`, `masuk`, dan `galat`. Status `memeriksa` digunakan saat aplikasi belum mengetahui kondisi sesi, sedangkan `galat` digunakan ketika pemeriksaan gagal karena masalah server. Discriminated union membantu membedakan kondisi tersebut agar keadaan yang tidak sesuai dapat dihindari.

### Keterbatasan hari ini
- Halaman belum dijaga: `/jurnal` bisa dibuka tanpa login (Kamis).
- Penyegaran token otomatis belum ada: access token habis setelah 15 menit (Kamis).
- `ambilTujuan` masih selalu `/jurnal` (Kamis).

# Minggu 20, Kamis: Penyegaran Token, Rute Terlindungi, Role

## Soal 1: Keputusan Desain Klien API

1. **Menggunakan `request`:** Semua permintaan API menggunakan fungsi `request` agar proses pengiriman request, penanganan error, dan penyegaran token dikelola melalui satu tempat.
2. **Hanya menangani `TOKEN_EXPIRED`:** Refresh token hanya dijalankan ketika server mengembalikan kode error `TOKEN_EXPIRED`, bukan untuk semua jenis error.
3. **Satu kali percobaan ulang:** Setelah access token berhasil diperbarui, request awal dicoba kembali maksimal satu kali agar tidak terjadi perulangan request tanpa batas.
4. **Menggunakan `finally`:** Bagian `finally` digunakan untuk mengembalikan status proses refresh agar permintaan berikutnya tetap bisa melakukan refresh jika diperlukan.
5. **Menggunakan handler sesi berakhir:** Jika refresh token gagal dengan status 401, access token dihapus dan handler dipanggil agar aplikasi mengetahui bahwa sesi pengguna sudah berakhir.

## Soal 2: Uji Token 10 Detik

Pengujian dilakukan dengan mengubah sementara `JWT_ACCESS_EXPIRES_IN` menjadi `10s` pada backend.

### Skenario 1: Urutan di Network

Ketika access token kedaluwarsa, urutan request yang terjadi adalah:

1. Request API pertama dikirim menggunakan access token yang sudah kedaluwarsa.
2. Server mengembalikan error `TOKEN_EXPIRED`.
3. Frontend mengirim `POST /auth/refresh`.
4. Server mengembalikan access token baru.
5. Request API awal dikirim ulang menggunakan access token baru.
6. Request berhasil mendapatkan respons dari server.

### Skenario 2: Lima Permintaan Serentak

Lima permintaan `ambilProfil()` dijalankan secara bersamaan ketika access token sudah kedaluwarsa.

Hasil pengujian:
- Jumlah permintaan `POST /auth/refresh`: **1 kali**.
- Kelima permintaan menggunakan proses refresh yang sama.
- Mekanisme single-flight berhasil mencegah permintaan refresh yang berulang.

### Skenario 3: Cookie Dihapus

Ketika refresh token tidak tersedia karena cookie dihapus, proses refresh gagal dengan status 401.

Hasil pengujian:
- Server mengembalikan 401 pada endpoint refresh.
- Access token dihapus dari frontend.
- Sesi pengguna diakhiri dan pengguna diarahkan kembali ke halaman login.

## Soal 3: Tanpa Single-Flight

Pengujian dilakukan dengan menonaktifkan sementara mekanisme single-flight dan menaikkan batas rate limit menjadi 100 agar semua permintaan refresh dapat diproses.

**Jumlah POST refresh:** 5 kali untuk lima permintaan API yang dijalankan secara bersamaan. Kelima request refresh mendapatkan respons 200.

**Risikonya:** Tanpa single-flight, beberapa permintaan dapat menjalankan refresh secara bersamaan sehingga terjadi permintaan yang berulang dan pemborosan proses di server. Jika refresh token menggunakan mekanisme rotasi, permintaan yang berjalan bersamaan juga berisiko menggunakan token lama yang sudah tidak berlaku dan menyebabkan refresh gagal. Pada pengujian ini, semua refresh berhasil karena backend belum menerapkan rotasi refresh token.

Setelah pengujian selesai, konfigurasi dikembalikan:
- `JWT_ACCESS_EXPIRES_IN=15m`.
- Rate limit dikembalikan menjadi `10`.
- Mekanisme single-flight diaktifkan kembali.

## Soal 4: RutePrivat

Pengujian dilakukan untuk memastikan halaman yang membutuhkan login hanya bisa dibuka ketika sesi pengguna valid.

| Keadaan | Hasil |
|---|---|
| keluar | Pengguna diarahkan ke `/login` dan tujuan halaman sebelumnya disimpan melalui `state.dari`. |
| memeriksa | Menampilkan pesan `Memeriksa sesi...` selama aplikasi memeriksa status login. |
| galat | Menampilkan pesan kesalahan dan tombol `Muat ulang`, tanpa langsung mengarahkan pengguna ke halaman login. |

Hasil pengujian:
- Ketika pengguna logout lalu membuka `/jurnal`, aplikasi memeriksa sesi dan mengarahkan pengguna ke `/login`.
- Ketika backend dimatikan, aplikasi menampilkan pesan kesalahan server dan tombol `Muat ulang`.
- Ketika backend kembali tersedia, sesi dapat diperiksa kembali.

## Soal 5: ambilTujuan

Fungsi `ambilTujuan` digunakan untuk memastikan tujuan redirect setelah login hanya menggunakan path internal yang aman.

### Pengujian 10 Input

| No. | Nama Input | Nilai `dari` | Hasil |
|---|---|---|---|
| 1 | Path normal | `/jurnal?halaman=2` | `/jurnal?halaman=2` |
| 2 | Kosong | `""` | `/jurnal` |
| 3 | Undefined | `undefined` | `/jurnal` |
| 4 | URL dengan `//` | `//evil.com` | `/jurnal` |
| 5 | URL eksternal | `https://evil.com` | `/jurnal` |
| 6 | Path dengan backslash | `/\evil.com` | `/jurnal` |
| 7 | Halaman login | `/login` | `/jurnal` |
| 8 | Objek tanpa properti `dari` | `{ lain: 1 }` | `/jurnal` |
| 9 | `dari` berupa angka | `5` | `/jurnal` |
| 10 | Path dengan query | `/jurnal?x=1` | `/jurnal?x=1` |

**Hasil pengujian:** Seluruh 10 input berhasil sesuai harapan. Dua path internal dipertahankan, sedangkan delapan input yang tidak valid menggunakan tujuan bawaan `/jurnal`.

### Pengujian Alur `?halaman=2`

1. Pengguna logout dari aplikasi.
2. Pengguna membuka `/jurnal?halaman=2` secara langsung.
3. Aplikasi mengarahkan pengguna ke `/login`.
4. Pengguna melakukan login.
5. Setelah login berhasil, pengguna dikembalikan ke `/jurnal?halaman=2`.

Hasilnya sesuai harapan karena query string tetap dipertahankan setelah proses login.

## Soal 6: RuteRole

`RuteRole` digunakan untuk membatasi akses halaman berdasarkan role pengguna.

Hasil pengujian:

| Pengguna | Pengujian | Hasil |
|---|---|---|
| Peserta | Membuka aplikasi | Menu Jurnal dan Profil muncul, sedangkan Panel Mentor tidak ditampilkan. |
| Peserta | Membuka `/mentor/jurnal` secara langsung | Diarahkan ke `/403` dengan pesan akses ditolak. |
| Mentor | Membuka aplikasi | Menu Panel Mentor ditampilkan. |
| Mentor | Membuka `/mentor/jurnal` | Berhasil masuk ke halaman Panel Mentor. |

Halaman `/403` menampilkan pesan:

> 403: akses ditolak  
> Kamu tidak punya hak untuk membuka halaman ini.

Halaman Panel Mentor saat ini masih menampilkan kerangka:

> Panel Mentor  
> Daftar jurnal semua peserta ditampilkan di sini (dilengkapi di hari berikutnya).

Hasil pemeriksaan kode:
- `npm run lint` berhasil tanpa warning dan error.
- `npm run build` berhasil.

## Soal 7: UI Bukan Keamanan

### Pengujian Endpoint Backend

Pengujian dilakukan menggunakan access token dari akun peserta melalui `curl.exe`.

Endpoint yang diuji:

`GET /api/v1/jurnal`

Hasil respons server:
- **Status HTTP:** `403 Forbidden`.
- **Kode error:** `FORBIDDEN`.
- **Pesan:** `Aksi ini hanya untuk: mentor`.

### Jawaban

Keamanan data mentor tetap dijaga oleh server melalui pemeriksaan role (RBAC), sehingga pengguna dengan role peserta mendapatkan status 403 Forbidden dengan kode error `FORBIDDEN` ketika mencoba mengakses endpoint khusus mentor. Sementara itu, `RuteRole` di frontend hanya bertugas mengatur tampilan, seperti menyembunyikan menu Panel Mentor dan mengarahkan pengguna ke halaman `/403`. Kode JavaScript di frontend berjalan di komputer pengguna sehingga masih bisa dimodifikasi, dan pengguna juga bisa memanggil API secara langsung menggunakan `curl` tanpa melewati halaman React. Karena itu, pemeriksaan hak akses harus tetap dilakukan di backend agar tidak bisa dilewati hanya dengan mengubah tampilan frontend. Jika API mengembalikan `FORBIDDEN`, halaman mentor juga harus menangani respons tersebut dengan baik agar pengguna mendapatkan informasi bahwa mereka tidak memiliki izin untuk mengakses data.

## Soal 8: `/login` Saat Sudah Masuk

Pengujian dilakukan dengan langkah berikut:

1. Pengguna login seperti biasa.
2. Setelah berhasil masuk, pengguna mengetik `http://localhost:5173/login` pada address bar browser.
3. Aplikasi menampilkan pesan `Memeriksa sesi...`.
4. Setelah sesi berhasil dipulihkan, pengguna otomatis diarahkan ke `/jurnal`.

**Hasil pengujian:** Sesuai harapan. Pengguna tidak melihat form login karena status autentikasi sudah `masuk`.

Pengujian ini juga membuktikan bahwa pemulihan sesi dan fungsi `ambilTujuan` dapat bekerja bersama setelah halaman dimuat ulang.

## Keterbatasan

1. Refresh token belum menggunakan mekanisme rotasi sehingga refresh token yang sama masih dapat digunakan selama masa berlakunya.
2. Halaman Panel Mentor masih berupa kerangka dan belum mengambil atau menampilkan data jurnal semua peserta dari API.

# Minggu 20, Jum'at: Mini Project & "Coba Rusakkan Sesiku"

### Tentang

Aplikasi jurnal harian magang dengan frontend React, TypeScript, dan Vite yang terhubung ke API pada repository `api-magang`.

Fitur yang dikembangkan meliputi login, pemulihan sesi saat halaman dibuka ulang, penyegaran access token otomatis, halaman yang membutuhkan login, serta panel mentor untuk melakukan review jurnal.

### Menjalankan aplikasi

```bash
# Terminal 1: backend (folder api-magang)
npm run dev

# Terminal 2: frontend (folder magang-web)
npm install
npm run dev
```

- Backend berjalan di `http://localhost:3000`.
- Frontend berjalan di `http://localhost:5173`.
- Frontend menggunakan proxy Vite untuk meneruskan permintaan `/api` ke backend.

### Akun uji lokal

| Peran | Email | Password |
|---|---|---|
| Peserta | `peserta.uji@example.com` | `[ISI: password uji lokal]` |
| Mentor | `mentor.uji@example.com` | `[ISI: password uji lokal]` |

Gunakan password khusus untuk pengujian proyek ini. Jangan menggunakan password pribadi atau password yang dipakai di layanan lain.

Role mentor tidak dipilih saat registrasi. Untuk keperluan pengujian lokal, role dapat diubah melalui database development:

```sql
UPDATE peserta
SET role = 'mentor'
WHERE email = 'mentor.uji@example.com';
```

### Rute dan hak akses

| URL | Halaman | Hak akses |
|---|---|---|
| `/login` | Login | Semua pengguna |
| `/jurnal` | Jurnal saya | Pengguna yang sudah login |
| `/jurnal/:id` | Detail jurnal | Pengguna yang sudah login |
| `/profil` | Profil pengguna | Pengguna yang sudah login |
| `/mentor/jurnal` | Panel mentor | Mentor |
| `/403` | Akses ditolak | Semua pengguna |
| Rute lainnya | 404 | Semua pengguna |

---

## Arsitektur autentikasi

### Dua token

| Token | Umur | Penyimpanan | Kegunaan |
|---|---|---|---|
| Access token | 15 menit | Variabel memori frontend | Dikirim melalui header `Authorization` |
| Refresh token | 7 hari | Cookie `httpOnly` | Meminta access token baru |

Refresh token tidak disimpan di `localStorage` atau `sessionStorage`. JavaScript juga tidak dapat membaca isi cookie `httpOnly`.

### Alur login

```text
Form login
    |
    v
POST /api/v1/auth/login
    |
    v
Server memeriksa email dan password
    |
    +---- Body: accessToken dan data peserta
    |
    +---- Set-Cookie: refreshToken
    |     (httpOnly, SameSite=Strict)
    |
    v
Access token disimpan di memori
    |
    v
Status autentikasi menjadi "masuk"
```

### Alur pemulihan sesi

Saat halaman pertama kali dibuka atau di-reload:

```text
Halaman dibuka
    |
    v
Status "memeriksa"
    |
    v
POST /api/v1/auth/refresh
    |
    +---- Berhasil: access token diperbarui
    |        |
    |        v
    |      GET /api/v1/me
    |        |
    |        v
    |      Status "masuk"
    |
    +---- Sesi tidak valid: status "keluar"
    |
    +---- Gangguan lain: status "galat"
```

### Alur penyegaran token otomatis

```text
Frontend mengirim permintaan API
    |
    v
Server menjawab 401 TOKEN_EXPIRED
    |
    v
Frontend memanggil POST /api/v1/auth/refresh
    |
    +---- Berhasil
    |       |
    |       v
    |     Access token diperbarui
    |       |
    |       v
    |     Permintaan sebelumnya diulang satu kali
    |
    +---- Gagal
            |
            v
          Sesi berakhir dan pengguna diarahkan ke login
```

Penyegaran menggunakan mekanisme single-flight agar beberapa permintaan yang mengalami token kedaluwarsa secara bersamaan tidak membuat banyak permintaan refresh.

### Alur logout

```text
Pengguna menekan tombol Keluar
    |
    v
POST /api/v1/auth/logout
    |
    v
Server mencabut refresh token dan menghapus cookie
    |
    v
Frontend mengosongkan access token di memori
    |
    v
Status menjadi "keluar"
    |
    v
Pengguna diarahkan ke halaman login
```

### Cara menguji penyegaran token

Untuk pengujian lokal, umur access token dapat dipersingkat menjadi 10 detik.

1. Ubah `JWT_ACCESS_EXPIRES_IN=10s` di file `.env` backend.
2. Restart backend.
3. Login melalui frontend.
4. Tunggu lebih dari 10 detik.
5. Buka DevTools, pilih tab Network, lalu picu permintaan API.
6. Periksa apakah permintaan mendapatkan respons token kedaluwarsa, dilanjutkan refresh, kemudian permintaan awal berhasil diulang.
7. Setelah pengujian, kembalikan konfigurasi ke `JWT_ACCESS_EXPIRES_IN=15m`.

---

## Keputusan desain

| Keputusan | Alasan |
|---|---|
| Refresh token menggunakan cookie `httpOnly` | JavaScript tidak dapat membaca token secara langsung |
| Access token disimpan di memori | Mengurangi risiko token tersimpan permanen di browser |
| Status autentikasi menggunakan beberapa keadaan | Membedakan proses pemeriksaan, login, logout, dan gangguan server |
| `AuthProvider` menggunakan `useMemo` dan `useCallback` | Menjaga identitas nilai Context agar tidak berubah tanpa perlu |
| Klien API tidak bergantung pada React | Pemisahan tanggung jawab antara komunikasi API dan pengelolaan state React |
| Penyegaran token menggunakan single-flight | Mencegah beberapa permintaan refresh berjalan bersamaan |
| Permintaan API diulang satu kali setelah refresh | Menghindari pengulangan tanpa batas |
| Halaman dan filter jurnal disimpan dalam URL | Memudahkan navigasi, reload, dan mempertahankan filter |
| `RuteRole` digunakan untuk pembatasan tampilan | Pengguna mendapat pengalaman navigasi yang sesuai dengan perannya, sedangkan backend tetap memeriksa hak akses |

### Perbandingan tempat penyimpanan token

| Tempat | Terbaca JavaScript? | Bertahan saat reload? | Risiko utama | Penggunaan |
|---|---|---|---|---|
| Variabel memori | Dapat diakses kode aplikasi | Tidak | Hilang saat reload | Access token |
| `localStorage` | Ya | Ya | Pencurian melalui XSS | Tidak digunakan untuk token |
| `sessionStorage` | Ya | Selama sesi tab | Pencurian melalui XSS | Tidak digunakan untuk token |
| Cookie biasa | Ya | Ya | XSS dan CSRF | Tidak digunakan |
| Cookie `httpOnly` | Tidak | Ya | CSRF masih perlu dimitigasi | Refresh token |

### Perlindungan cookie `httpOnly`

- Melindungi refresh token agar tidak dapat dibaca langsung oleh JavaScript.
- Tidak sepenuhnya mencegah skrip berbahaya yang berjalan di halaman untuk memanggil API menggunakan cookie yang dikirim browser.
- Karena itu, penggunaan `httpOnly` tetap perlu disertai pencegahan XSS dan pengaturan cookie yang aman.

---

## Struktur folder frontend

```text
src/
├── api/
│   ├── client.ts
│   ├── auth.ts
│   ├── jurnal.ts
│   ├── errors.ts
│   ├── pesan.ts
│   ├── types.ts
│   └── schema.d.ts
├── auth/
│   ├── context.ts
│   ├── AuthProvider.tsx
│   ├── useAuth.ts
│   └── tujuan.ts
├── routes/
│   ├── RutePrivat.tsx
│   └── RuteRole.tsx
├── pages/
├── components/
├── hooks/
├── App.tsx
└── main.tsx
```

`schema.d.ts` merupakan file tipe TypeScript yang dihasilkan dari dokumen OpenAPI backend.

---

## Catatan perubahan backend

Dokumentasi API diperbarui dengan beberapa penyesuaian:

- Skema `cookieAuth` ditambahkan untuk autentikasi menggunakan cookie.
- `refreshToken` tidak lagi didokumentasikan sebagai bagian dari body respons login.
- Dokumentasi `GET /jurnal` mencakup parameter halaman, batas data, dan filter status review.
- Dokumentasi `PATCH /jurnal/{id}/review` mencakup respons berhasil `200` dan validasi gagal `422`.
- `docs/api-conventions.md` memuat bagian **Perubahan yang Mematahkan Klien** untuk menjelaskan perubahan mekanisme penyimpanan refresh token.
- Dokumen OpenAPI diperbarui melalui `npm run docs:export`.
- Tipe frontend dibuat ulang menggunakan `npm run api:types`.

### Hasil pengujian

Pengujian backend yang sudah dilakukan:

| Perintah | Hasil |
|---|---|
| `npm test` | 17 test suite berhasil, 184 test lulus |
| `npm run test:int` | 2 test suite berhasil, 5 test lulus |
| `npm run docs:export` | Berhasil menghasilkan `docs/openapi.json` |

Pengujian build frontend:

| Perintah | Hasil |
|---|---|
| `npm run api:types` | Berhasil menghasilkan `src/api/schema.d.ts` |
| `npm run build` | Berhasil, TypeScript dan Vite build tanpa error |

---

## Hasil uji "Coba Rusakkan Sesiku"

Pengujian pada repository teman belum dilakukan karena repository teman belum siap.

Hasil 12 skenario pengujian akan dicatat setelah sesi pengujian dilakukan dengan izin pemilik repository.

| Status | Keterangan |
|---|---|
| Belum diuji | 12 skenario Langkah G |

---

## Batasan

- Pengujian "Coba Rusakkan Sesiku" belum dilakukan.
- Sinkronisasi logout antar-tab belum tersedia.
- Pengujian keamanan lintas repository masih menunggu kesiapan repository teman.

## Minggu 21, Senin: Dari useEffect ke TanStack Query

### Soal 2: sebelum dan sesudah
- Jumlah baris useJurnalSaya: 27 baris sebelum, 10 baris sesudah 7 baris.
- Yang tidak perlu ditulis lagi: proses pengambilan data, pengaturan loading dan error secara manual menggunakan `useEffect` dan `useState`, karena sudah ditangani oleh TanStack Query.

### Soal 3: Devtools
- status / fetchStatus: `success` / `idle`.
- Waktu menjadi stale: setelah 30 detik, sesuai pengaturan `staleTime: 30_000`.
- Entri setelah pindah halaman: terdapat cache untuk halaman 1 dan halaman 2 dengan query key masing-masing.

### Soal 4: perilaku baru

| Uji | Hasil |
|---|---|
| a. Fokus kembali setelah >30 detik | Berhasil. Saat kembali ke tab, muncul request GET jurnal dengan status 200 karena data sudah stale. |
| b. Profil lalu kembali | Data jurnal langsung tampil dari cache dan muncul tulisan "Memperbarui..." saat mengambil data terbaru. |
| c. Backend mati, halaman baru | Muncul 3 permintaan (1 request awal dan 2 retry), kemudian menampilkan pesan error server. |
| d. Backend mati, halaman di cache | Tetap menampilkan tampilan error, bukan daftar jurnal lama, karena komponen menampilkan Alert ketika query berstatus error. |

### Soal 5: deduplikasi

Berhasil. Dua komponen yang menggunakan hook `useJurnalSaya(1)` hanya menghasilkan 1 request GET jurnal. Di TanStack Query Devtools juga terlihat 2 observers pada query yang sama.

### Soal 6: retry

- Retry bawaan TanStack Query: 4 percobaan gagal (1 request awal dan 3 retry).
- Retry custom: 1 percobaan saja karena error 404 termasuk kesalahan 4xx yang tidak perlu diulang.
- Hasil pengujian terlihat pada halaman Profil melalui nilai `failureCount`.

### Soal 7

`status` menunjukkan kondisi data yang kita miliki, apakah masih menunggu, berhasil didapatkan, atau mengalami error. Sementara itu, `fetchStatus` menunjukkan apakah aplikasi sedang mengambil data dari server, sedang dijeda, atau tidak melakukan proses pengambilan data. Contoh `success` dan `fetching` terjadi ketika data jurnal dari cache sudah ditampilkan, tetapi aplikasi mengambil data terbaru lagi setelah data melewati `staleTime`. Hal ini terlihat saat kembali ke halaman jurnal dan daftar langsung muncul disertai tulisan "Memperbarui...". Jika data dari server disalin lagi ke `useState`, kita jadi memiliki dua sumber data yang harus dijaga agar tetap sama. Salinan tersebut tidak otomatis mengikuti perubahan cache dan kita juga harus mengurus sendiri proses pembatalan request, deduplikasi, serta retry. Karena itu, lebih baik TanStack Query mengelola server state dan komponen cukup mengambil data dari query yang tersedia.

### Keterbatasan hari ini

- Cache belum dibersihkan saat logout (Selasa).
- Hook lain (`useJurnal`, `useProfil`, `useJurnalMentor`) masih versi lama.
- Menambah jurnal masih memakai `invalidateQueries` langsung, belum menggunakan `useMutation` (Rabu).

## Minggu 21, Selasa: Cache, queryKey, dan Pagination Mulus

### Soal 1: kunci terpusat

Daftar kunci di `src/api/kunci.ts`:

- `kunciJurnal.semua`: kunci utama untuk seluruh data jurnal.
- `kunciJurnal.saya(halaman)`: membedakan cache jurnal peserta berdasarkan nomor halaman.
- `kunciJurnal.mentor(filter)`: membedakan cache jurnal mentor berdasarkan halaman dan status review.
- `kunciJurnal.detail(id)`: membedakan cache detail jurnal berdasarkan ID.
- `kunciProfil.saya`: kunci untuk menyimpan cache data profil pengguna.

Kunci dibuat terpusat agar penulisan `queryKey` konsisten dan memudahkan pengelolaan cache. Parameter seperti halaman, status review, dan ID dimasukkan ke dalam kunci agar data yang berbeda tidak menggunakan cache yang sama.

### Soal 2: bukti kesegaran

| staleTime | Aksi | Ada permintaan baru? | Kenapa |
|---|---|---|---|
| 30 detik | Kembali <10 detik | Tidak | Data masih dianggap fresh karena belum melewati 30 detik. |
| 30 detik | Kembali >30 detik | Ya | Data sudah dianggap stale sehingga diambil ulang. |
| 0 | Kembali cepat | Ya | Data langsung dianggap stale sehingga request baru dilakukan saat halaman dibuka kembali. |
| Infinity | Kembali setelah 1 menit | Tidak | Data tetap dianggap fresh dan tidak diambil ulang secara otomatis. |

Kesimpulan:

Nilai `staleTime` menentukan berapa lama data dianggap fresh. Semakin pendek waktunya, semakin sering data dapat diambil ulang. Sebaliknya, `Infinity` mengurangi jumlah request, tetapi data berisiko tidak diperbarui secara otomatis. Nilai 30 detik menjadi kompromi antara kesegaran data dan jumlah request.

### Soal 3: pagination mulus

- Tanpa `placeholderData`: saat berpindah ke halaman yang belum memiliki cache, tampilan menampilkan kondisi loading terlebih dahulu.
- Dengan `placeholderData: keepPreviousData`: data halaman sebelumnya tetap ditampilkan sementara data halaman berikutnya diambil, sehingga tidak terjadi kedipan loading.
- Peran `isPlaceholderData`: digunakan untuk mengetahui apakah data yang tampil masih merupakan data halaman sebelumnya. Properti ini juga digunakan untuk menonaktifkan tombol Berikutnya selama data baru belum selesai dimuat dan memberikan efek transparansi pada daftar jurnal.

Pengujian berhasil. Saat berpindah ke halaman berikutnya, data lama tetap tampil sementara data baru dimuat.

### Soal 4: prefetch

Bukti di Network:

Saat membuka `/jurnal?halaman=1`, muncul request untuk halaman 1 dan halaman 2 secara otomatis tanpa menekan tombol Berikutnya.

Ketika tombol Berikutnya ditekan, halaman 2 langsung ditampilkan tanpa request baru karena datanya sudah di-prefetch. Setelah halaman 2 dimuat, halaman 3 juga ikut di-prefetch.

### Soal 5: bug kunci

- Yang tampil saat status tidak ada di kunci: ketika memilih status review `belum` dan `sudah`, tampilan menggunakan data yang sama.
- Penjelasan: status review tidak dimasukkan ke dalam `queryKey`, sehingga kedua filter menggunakan cache yang sama. Di TanStack Query Devtools hanya terlihat satu kunci, yaitu `["jurnal", "mentor", { "halaman": 1 }]`.

Setelah percobaan, kunci dikembalikan dengan memasukkan seluruh objek filter, termasuk `statusReview`, agar setiap filter memiliki cache yang berbeda.

### Soal 6: skipToken

- ID tidak valid: `/jurnal/abc`, `/jurnal/0`, dan `/jurnal/-5` menampilkan halaman 404 tanpa request untuk mengambil detail jurnal.
- ID valid: `/jurnal/33` berhasil mengambil detail jurnal dengan status `200 OK`. Data detail tampil di TanStack Query Devtools dengan kunci `["jurnal", "detail", 33]`.

Pengujian berhasil. ID tidak valid tidak menjalankan request detail jurnal, sedangkan ID valid menjalankan request seperti biasa.

### Soal 7: cache dan keamanan

- Dengan `clear()`: setelah akun A logout, daftar query di TanStack Query Devtools menjadi kosong. Request logout berhasil dengan status `204 No Content`. Setelah login menggunakan akun B, request login berhasil dengan status `200 OK`. Saat membuka halaman jurnal, muncul pesan "Belum ada jurnal. Tulis jurnal pertamamu!". Jurnal akun A tidak muncul di akun B dan tidak ditemukan request jurnal dengan status `401`.
- Tanpa `clear()`: setelah tiga pemanggilan `queryClient.clear()` dikomentari, query jurnal akun A masih menggunakan kunci yang sama, yaitu `["jurnal", "saya", {"halaman":1}]` dan `["jurnal", "saya", {"halaman":2}]`. Setelah logout dan login menggunakan akun B, query jurnal muncul kembali. Namun, jurnal akun A tidak terlihat di halaman akun B. Halaman menampilkan "Belum ada jurnal. Tulis jurnal pertamamu!" dan request GET jurnal akun B berhasil dengan status `200 OK`.

Kesimpulan:

Pengujian tanpa `clear()` tidak menunjukkan jurnal akun A tampil pada akun B. Namun, cache tidak dibersihkan secara eksplisit saat pergantian akun. Karena itu, `queryClient.clear()` tetap diperlukan untuk membersihkan cache ketika sesi berakhir, login berhasil, dan logout agar data dari sesi sebelumnya tidak terbawa ke sesi berikutnya.

Setelah eksperimen, ketiga pemanggilan `queryClient.clear()` dikembalikan seperti semula.

### Soal 8: hapus hook lama

Berkas yang dihapus:

- `src/hooks/useJurnalSaya.ts`
- `src/hooks/useJurnal.ts`
- `src/hooks/useJurnalMentor.ts`
- `src/hooks/status.ts`

Hook lama dihapus karena penggunaannya sudah digantikan oleh implementasi TanStack Query.

Berkas yang tetap dipertahankan:

- `src/hooks/jurnal.ts`
- `src/hooks/profil.ts`
- `src/hooks/usePenundaan.ts`

Hook profil juga sudah dimigrasikan menggunakan `queryOptions` dan `useQuery`. Fungsi `ambilProfil` mendukung `AbortSignal` agar request dapat dibatalkan ketika diperlukan.

Pemeriksaan akhir:
- `npm run lint`: berhasil, 0 warnings dan 0 errors.
- `npm run build`: berhasil, 127 modules transformed.

### Keterbatasan hari ini

- Menambah jurnal dan review masih memakai invalidasi/refetch manual, belum `useMutation` (Rabu).
- Ketika pengambilan ulang di latar belakang gagal, tampilan beralih ke pesan error walau data lama masih ada di cache.

## Minggu 21, Rabu: useMutation dan Invalidasi

### Soal 1: mutation tambah

Kode Minggu 19 yang tidak lagi diperlukan: pemanggilan fungsi `buatJurnal` secara langsung dari komponen. Sekarang proses tambah jurnal menggunakan custom hook `useBuatJurnal` dengan `useMutation`. Invalidasi daftar jurnal peserta dilakukan di dalam `onSuccess`.

### Soal 2: tombol aman

Hasil klik dua kali: hanya menghasilkan **1 request POST** dengan status `201` dan **1 jurnal baru**. Tombol dinonaktifkan selama proses penyimpanan agar pengguna tidak mengirim data berulang kali.

### Soal 3: error mutation

- Pesan yang tampil: pesan error ketika penambahan jurnal gagal.
- Jumlah POST di Network: **1 request POST**, dengan status `502` ketika backend dimatikan.
- Kenapa tidak diulang otomatis: mutation tidak otomatis diulang karena operasi penambahan data berisiko membuat data ganda jika permintaan pertama sebenarnya berhasil tetapi responsnya gagal diterima.

### Soal 4: tingkat invalidasi

| Kasus | Permintaan setelah sukses | Efek di layar |
|---|---|---|
| `["jurnal"]` | Query daftar dan detail yang cocok diinvalidasi. | Daftar jurnal diperbarui. Detail jurnal yang dibuka kembali menghasilkan GET baru. |
| `["jurnal","saya"]` | Query daftar jurnal peserta diinvalidasi. | Daftar jurnal peserta diperbarui. Ketika detail dibuka kembali dalam pengujian, tidak ada GET baru di Network. |
| Tanpa invalidasi | Tidak ada query yang diinvalidasi. | Jurnal baru belum terlihat di daftar sampai halaman dimuat ulang. |

Pilihanku: `["jurnal","saya"]`, karena invalidasi hanya menyasar daftar jurnal peserta sehingga lebih spesifik dan tidak perlu menginvalidasi query detail.

### Soal 5: mutation review

- TypeScript menolak `"sudah"` tanpa catatan karena properti `catatan` wajib diberikan. Pengujian menunjukkan error ketika properti tersebut tidak disertakan.
- Hasil di panel mentor dan detail: setelah review berhasil, daftar mentor dan detail jurnal diperbarui melalui invalidasi query.
- Validasi catatan minimal 5 karakter berhasil diuji. Ketika dikirim dengan catatan terlalu pendek, server mengembalikan status `422` dengan pesan `Catatan minimal 5 karakter`.

### Soal 6: callback

Setelah berhasil menambah jurnal dari halaman `/jurnal?halaman=2`, pengguna diarahkan kembali ke `/jurnal` atau halaman pertama. Pada pengujian Slow 4G, setelah menekan Simpan Jurnal lalu berpindah ke Profil sebelum request selesai, pengguna tetap berada di Profil. Setelah membuka menu Jurnal kembali, jurnal baru sudah muncul.

Invalidasi diletakkan di `useMutation` agar cache tetap diperbarui meskipun komponen sudah dilepas. Navigasi diletakkan pada callback pemanggilan `mutateAsync` agar pengguna tidak ditarik kembali ke halaman Jurnal setelah berpindah ke halaman lain.

### Soal 7: optimistis

- Sukses: perubahan status jurnal dilakukan secara optimistis pada cache detail dan disinkronkan kembali dengan data server.
- Gagal dan rollback: ketika request PATCH diblokir, status langsung berubah menjadi `Belum direview`. Setelah request gagal, status kembali menjadi `Sudah direview` dan error ditampilkan.

**Bukti pengujian Devtools**

**1. Cache sebelum perubahan**

![Cache sebelum perubahan](docs/screenshots/bukti-soal-7/cache-sebelum.png)

**2. Cache sesudah perubahan optimistis**

![Cache sesudah perubahan optimistis](docs/screenshots/bukti-soal-7/cache-sesudah-optimistis.png)

**3. Cache sesudah rollback**

![Cache sesudah rollback](docs/screenshots/bukti-soal-7/cache-sesudah-rollback.png)

### Soal 8

Query digunakan untuk mengambil data dari server dan hasilnya disimpan dalam cache, sedangkan mutation digunakan untuk mengubah data dan hanya berjalan ketika dipanggil. Mengambil daftar jurnal aman untuk diulang karena hanya membaca data dan tidak membuat perubahan baru di server. Menambah jurnal tidak boleh diulang otomatis karena dapat menyebabkan data yang sama tersimpan lebih dari satu kali jika permintaan pertama sebenarnya berhasil tetapi responsnya gagal diterima. Pembaruan optimistis kurang cocok untuk aksi yang sering ditolak server karena perubahan yang sudah terlihat di layar bisa harus dikembalikan melalui rollback. Pembaruan optimistis juga berisiko untuk aksi serius seperti pembayaran karena pengguna bisa melihat status berhasil padahal server belum mengonfirmasinya. Pembaruan optimistis lebih cocok untuk aksi sederhana yang kemungkinan besar berhasil, selama tersedia mekanisme rollback ketika permintaan gagal.

### Keterbatasan hari ini

- Form jurnal masih memakai state manual. Pada Kamis akan dipelajari React Hook Form dan Zod.
- Saat pengambilan ulang di latar belakang gagal, tampilan belum secara khusus membedakan data lama yang masih tersedia dengan kegagalan mengambil data terbaru.

## Minggu 21, Kamis: React Hook Form, Zod, dan Error Server

### Soal 1: Skema Zod dan tipe turunan

Pengujian dilakukan dengan menambahkan sementara properti `percobaan: z.string()` pada `skemaFormJurnal`. TypeScript menunjukkan error pada `defaultValues` setelah ditambahkan `satisfies NilaiFormJurnal`, karena properti `percobaan` belum tersedia. Hal ini membuktikan bahwa tipe form mengikuti skema Zod. Setelah pengujian, properti sementara dihapus dan kode dikembalikan seperti semula.

### Soal 2: Implementasi React Hook Form

| Pengujian | Hasil |
|---|---|
| Fokus ke kolom pertama yang salah | Berhasil. Kolom kegiatan otomatis terfokus saat validasi gagal. Kolom link commit juga otomatis terfokus ketika URL tidak valid. |
| Tombol saat `isSubmitting` | Berhasil. Tombol menjadi nonaktif dan menampilkan **Menyimpan...** selama proses penyimpanan menggunakan Slow 4G. |
| Setelah berhasil menyimpan | Berhasil. Form kembali kosong setelah jurnal berhasil disimpan dan daftar jurnal diperbarui. |

### Soal 3: Penanganan error server ke kolom form

| Pengujian | Hasil |
|---|---|
| a. Kegiatan 9 karakter | Validasi menampilkan pesan **Kegiatan minimal 10 karakter**. |
| b. Link commit tidak valid | Validasi menampilkan pesan **Link commit harus berupa URL yang valid**. |
| c. Field tanpa kolom input | Berhasil. Error `lampiran.0.url: URL lampiran tidak valid` ditampilkan sebagai pesan umum di atas form karena field tersebut tidak memiliki kolom input. |
| d. Backend mati | Berhasil. Ketika backend dimatikan, request POST menghasilkan **502 Bad Gateway**. Pesan kesalahan umum ditampilkan dan seluruh isi form tetap dipertahankan. |
| e. Error 5xx dan 429 | Penanganan 5xx menampilkan pesan umum. Respons 429 pada endpoint refresh dikenali sebagai `RATE_LIMITED` dan menampilkan pesan bahwa terlalu banyak percobaan. |

### Soal 4: Eksperimen jumlah render

Pengujian dilakukan dengan memasang `console.log` pada `FormJurnal`, kemudian mengamati perubahan log melalui Console saat mengetik pada kolom kegiatan. Pengujian juga diperluas dengan mengamati render pada `JurnalSaya` dan `HalamanJurnal`. Aplikasi menggunakan React StrictMode dalam development sehingga render tambahan dapat terjadi. Eksperimen ini membantu mengamati render komponen dan memahami bahwa jumlah log saja tidak cukup untuk menyimpulkan bahwa nilai input dikelola menggunakan React state.

### Soal 5: Form review dengan validasi kondisional

Form review diubah menjadi satu form dengan pilihan status menggunakan `select`. Validasi menggunakan Zod dan React Hook Form. Catatan wajib diisi minimal 5 karakter ketika status **Sudah direview**, sedangkan ketika status **Kembalikan ke belum**, catatan boleh kosong. Error dari server ditangani menggunakan `terapkanErrorServer`, termasuk error `FORBIDDEN` yang ditampilkan sebagai pesan umum.

| Pengujian | Hasil |
|---|---|
| Status Sudah direview, catatan kosong | Ditolak oleh validasi klien. Pesan wajib diisi muncul di bawah kolom catatan dan tidak ada request ke server. |
| Catatan 4 karakter | Ditolak karena belum memenuhi minimal 5 karakter. |
| Catatan 5 karakter | Berhasil. Request `PATCH /api/v1/jurnal/49/review` menghasilkan **200 OK** dan daftar jurnal diambil ulang. |
| Status Kembalikan ke belum, catatan kosong | Berhasil. Request PATCH menghasilkan **200 OK**. |
| Mengubah pilihan status | Berhasil. Label catatan berubah menjadi **(wajib)** saat status Sudah direview dan **(opsional)** saat status Kembalikan ke belum. |

### Soal 6: Perbandingan DTO Backend, Zod Frontend, dan OpenAPI

Perbandingan dilakukan pada `CreateJurnalDto`, `UpdateJurnalDto`, dan `ReviewJurnalDto` di backend dengan skema Zod frontend dan dokumentasi OpenAPI.

| Field | DTO Backend | Zod Frontend | OpenAPI | Hasil |
|---|---|---|---|---|
| `kegiatan` saat membuat jurnal | Wajib, minimal 10 karakter | Minimal 10 karakter | Minimal 10 karakter | Sesuai |
| `hambatan` saat membuat jurnal | Opsional, maksimal 200 karakter | Wajib berupa string, maksimal 200 karakter; boleh kosong | Opsional, maksimal 200 karakter | Ada perbedaan pada kewajiban field |
| `linkCommit` | Opsional, URL valid | Wajib berupa string, URL HTTP/HTTPS atau kosong | Opsional, format URI | Perlu menyelaraskan kewajiban field dan aturan URL |
| `lampiran` | Opsional, maksimal 5 item; URL wajib dan keterangan opsional maksimal 200 karakter | Belum ada validasi lampiran | Opsional, maksimal 5 item dengan item bertipe `Lampiran` | Zod belum mencakup validasi lampiran |
| `kegiatan` saat mengubah jurnal | Opsional, minimal 10 dan maksimal 2000 karakter | Belum ada skema update yang diperiksa | Opsional, minimal 10 karakter | OpenAPI belum mencantumkan maksimal 2000 karakter |
| `hambatan` saat mengubah jurnal | Opsional, maksimal 2000 karakter | Belum ada skema update yang diperiksa | Opsional, maksimal 2000 karakter | Sesuai |
| `linkCommit` saat mengubah jurnal | Opsional, URL valid | Belum ada skema update yang diperiksa | Opsional, format URI | Perlu pemeriksaan kesesuaian aturan URL |
| `statusReview` | Wajib, `belum` atau `sudah` | Wajib, `belum` atau `sudah` | Wajib, `belum` atau `sudah` | Sesuai |
| `catatan` saat status `sudah` | Wajib, minimal 5 dan maksimal 2000 karakter | Wajib, minimal 5 dan maksimal 2000 karakter | Wajib, maksimal 2000 karakter | OpenAPI belum mencantumkan batas minimal 5 karakter |
| `catatan` saat status `belum` | Opsional, tanpa aturan minimal panjang | Wajib berupa string, boleh kosong setelah di-trim | Opsional, minimal 5 karakter jika dikirim | Ada perbedaan aturan opsional dan panjang minimal |

**Ketidakcocokan yang ditemukan:**

1. Field `hambatan` dan `linkCommit` saat membuat jurnal bersifat opsional di DTO dan OpenAPI, sedangkan skema Zod mengharuskan keduanya berupa string. Zod memperbolehkan string kosong, tetapi field tetap harus tersedia.
2. Validasi `linkCommit` belum sepenuhnya seragam. Zod membatasi protokol URL ke HTTP/HTTPS, sedangkan DTO menggunakan `IsUrl()` dan OpenAPI menggunakan format URI.
3. DTO dan OpenAPI mendukung `lampiran`, tetapi skema Zod yang diperiksa belum mencakup validasi lampiran.
4. OpenAPI pada `UpdateJurnalRequest` belum mencantumkan batas maksimal 2000 karakter untuk `kegiatan`.
5. OpenAPI pada `ReviewJurnalRequest` belum mencantumkan batas minimal 5 karakter untuk `catatan` saat status `sudah`.
6. Aturan `catatan` saat status `belum` belum seragam. DTO memperbolehkan catatan tidak dikirim dan tidak menetapkan minimal panjang, sedangkan Zod mengharuskan string dan OpenAPI menetapkan minimal 5 karakter jika dikirim.

**Kesimpulan:**

Aturan validasi utama seperti panjang minimal `kegiatan` saat membuat jurnal dan pilihan `statusReview` sudah sesuai. Namun, masih terdapat beberapa perbedaan pada field opsional, validasi URL, lampiran, serta aturan catatan review antara DTO backend, Zod frontend, dan OpenAPI. Perbedaan tersebut perlu diselaraskan agar validasi konsisten.

**Hasil pengujian backend:**

- Test Suites: 17 passed, 17 total.
- Tests: 184 passed, 184 total.
- Tidak ada test yang gagal.

### Soal 7: Jawaban Tertulis

Validasi di sisi klien berfungsi untuk memberikan kenyamanan kepada pengguna dengan menampilkan umpan balik secara cepat tanpa harus menunggu respons dari server. Namun, validasi klien tidak bisa dijadikan satu-satunya pengaman karena pengguna dapat melewatinya melalui DevTools atau mengirim request langsung menggunakan curl. Selain itu, aturan validasi di frontend dan backend bisa saja berbeda. Contoh validasi yang hanya dapat dipastikan oleh server adalah email yang sudah terdaftar, keberadaan dan kepemilikan jurnal, serta status token yang sudah dicabut. Pada aplikasi ini, error dari server ditangani menggunakan fungsi `terapkanErrorServer`, sehingga error validasi 422 ditampilkan pada kolom yang sesuai, sedangkan error lainnya seperti 403, 404, 500, dan gangguan jaringan ditampilkan sebagai pesan umum di atas form. Oleh karena itu, server tetap menjadi penentu akhir dalam proses validasi karena server memiliki akses terhadap data dan kondisi sebenarnya.

### Keterbatasan

- Aturan validasi masih didefinisikan secara terpisah di backend menggunakan DTO dan frontend menggunakan Zod, sehingga masih ada beberapa perbedaan aturan yang perlu diselaraskan.
- Skema Zod jurnal belum mencakup validasi `lampiran` seperti yang tersedia pada DTO backend.
- Form yang sudah dikerjakan menggunakan React Hook Form adalah form jurnal dan form review jurnal; form login belum menggunakan React Hook Form.
- Jumlah render selama pengujian form masih menunjukkan beberapa kali render, sehingga pengamatan tersebut belum membuktikan bahwa seluruh proses input tidak memicu render ulang.

# Jurnal End-to-End (Minggu 21)

## Jawaban soal Senin sampai Kamis

Jawaban soal minggu ini ada di catatan harian di atas.

---

## Fitur

| Peran | Rute | Fitur |
|---|---|---|
| Peserta | `/jurnal` | Daftar jurnal sendiri, halaman di URL (`?halaman=N`), mempertahankan data halaman sebelumnya, dan prefetch halaman berikutnya |
| Peserta | `/jurnal/baru` | Form tulis jurnal menggunakan React Hook Form, Zod, dan mutation |
| Peserta | `/jurnal/:id` | Detail jurnal, menangani ID tidak valid serta respons 404 dan 403 |
| Mentor | `/mentor/jurnal` | Daftar semua jurnal, filter status dan halaman di URL, review per jurnal, serta prefetch halaman berikutnya |
| Semua | `/profil` | Mengambil data profil dari `GET /me` |

---

## Arsitektur data

### Siapa memegang apa

| Jenis state | Contoh | Dipegang oleh |
|---|---|---|
| **Server state** | Daftar jurnal, detail jurnal, profil | TanStack Query (cache) |
| **Client state** | Isi kolom form, nomor halaman, filter | React Hook Form dan URL |
| **Status autentikasi** | Siapa yang login | `AuthProvider` (Context) |

Aturan: data dari server tidak disalin ke `useState`. Komponen membaca data dari cache TanStack Query.

### Kunci query

Semua kunci query dikelola secara terpusat di `src/api/kunci.ts`.

| Data | Bentuk kunci | Parameter |
|---|---|---|
| Jurnal milikku | `["jurnal", "saya", { halaman }]` | Halaman |
| Jurnal semua (mentor) | `["jurnal", "mentor", { halaman, statusReview }]` | Halaman dan filter status |
| Detail jurnal | `["jurnal", "detail", id]` | ID jurnal |
| Profil | `["profil", "saya"]` | Tidak ada |

Aturan: semua parameter yang memengaruhi hasil query harus menjadi bagian dari kunci query. Contohnya, halaman dan filter status mentor harus menghasilkan kunci yang berbeda.

Kunci bersifat hierarkis sehingga beberapa query dapat diinvalidasi sekaligus, misalnya dengan prefix `["jurnal"]`.

Opsi query dibagikan melalui `queryOptions`, yaitu `jurnalSayaOptions`, `jurnalMentorOptions`, `jurnalDetailOptions`, dan `profilOptions`. Dengan demikian, `useQuery` dan `prefetchQuery` menggunakan konfigurasi serta kunci yang konsisten.

### Kebijakan cache

| Pengaturan | Nilai | Alasan |
|---|---|---|
| `staleTime` | 30 detik | Mencegah permintaan berulang terlalu sering selama data masih dianggap segar. |
| `gcTime` | 5 menit (bawaan) | Data yang tidak digunakan tetap disimpan sementara di cache. |
| `retry` | Tidak mengulang 4xx, maksimal 2 kali untuk jaringan dan 5xx | Error validasi dan hak akses tidak akan selesai dengan mengulang permintaan. |
| `placeholderData` | `keepPreviousData` pada daftar | Data halaman sebelumnya tetap tampil saat halaman baru dimuat. |
| Prefetch | Halaman berikutnya | Mengambil data halaman berikutnya lebih awal agar navigasi terasa instan. |
| Refetch saat fokus | Bawaan (aktif) | Data yang sudah basi dapat diperbarui ketika pengguna kembali ke tab. |

### Prefetch pagination

Prefetch diterapkan pada daftar jurnal peserta dan daftar jurnal mentor.

- Daftar peserta menggunakan `jurnalSayaOptions` untuk mengambil halaman berikutnya.
- Daftar mentor menggunakan `jurnalMentorOptions` dengan parameter halaman dan filter status yang sama.
- Prefetch hanya dilakukan ketika halaman saat ini memiliki halaman berikutnya dan bukan sedang menampilkan placeholder.
- Tombol Berikutnya dinonaktifkan ketika tidak ada halaman berikutnya atau data masih berupa placeholder.

Hasil pengujian pada panel mentor:
- Request halaman 2 muncul otomatis setelah halaman pertama selesai dimuat.
- Setelah tombol Berikutnya diklik, halaman 2 dapat ditampilkan tanpa menunggu request baru.
- Mengubah filter menjadi Belum direview mengambil data dengan kunci query yang berbeda.

### Pemetaan mutation ke invalidasi

| Mutation | Yang berubah | Yang diinvalidasi |
|---|---|---|
| `useBuatJurnal` | Daftar jurnal milik peserta | `kunciJurnal.sayaSemua` |
| `useReviewJurnal` | Daftar mentor dan detail jurnal | `kunciJurnal.mentorSemua` dan `kunciJurnal.detail(id)` |
| `useReviewDetailOptimistis` | Detail jurnal diperbarui langsung di cache | Rollback jika gagal, kemudian sinkronisasi ulang detail dan daftar mentor melalui `onSettled` |

Callback pada `useMutation` mengurus data, seperti invalidasi cache. Callback pada pemanggilan mutation dapat mengurus tindakan antarmuka, seperti navigasi setelah berhasil.

### Cache dan keamanan

`queryClient.clear()` digunakan di `AuthProvider` ketika:
- Pengguna login.
- Pengguna logout.
- Sesi autentikasi berakhir.

Tujuannya agar data dari akun sebelumnya tidak tertinggal di cache ketika akun lain login pada komputer yang sama.

### Pengecualian penggunaan `useEffect`

Layar tidak menggunakan `useEffect` untuk mengambil data utama.

Pengecualiannya:
1. `AuthProvider` memulihkan sesi ketika aplikasi dibuka. Ini merupakan bagian dari proses autentikasi.
2. `useEffect` melakukan prefetch halaman berikutnya. Prefetch hanya mengisi cache, bukan menggantikan pengambilan data utama melalui TanStack Query.

---

## Form dan penanganan error

```text
Form (React Hook Form + zodResolver)
   |
   | Validasi klien menggunakan skema Zod
   v
handleSubmit
   |
   v
mutateAsync (useBuatJurnal / useReviewJurnal)
   |
   +-- Sukses
   |     +-- Reset form
   |     +-- Invalidasi cache
   |     +-- Navigasi
   |
   +-- Gagal
         |
         v
   terapkanErrorServer
         |
         +-- 422 VALIDATION_ERROR, field dikenal
         |      -> Error ditampilkan di bawah kolom
         |
         +-- 422, field tidak dikenal
         |      -> Pesan umum di atas form
         |
         +-- 403, 404, 5xx, atau jaringan
                -> Pesan umum di atas form
```

Ketentuan form:
- Isi form tidak direset ketika permintaan gagal agar pengguna dapat memperbaiki dan mengirim ulang data.
- Kolom opsional yang kosong dikirim sebagai `undefined`, bukan `null`, karena API menolak `null`.
- Validasi review menggunakan `superRefine`. Catatan wajib minimal 5 karakter ketika status review adalah `sudah`.
- Validasi klien membantu pengguna, tetapi server tetap menjadi penentu akhir validitas data.

---

## Keputusan desain

| Keputusan | Alasan |
|---|---|
| TanStack Query untuk server state | Mengelola cache, pembatalan, deduplikasi, retry, dan data basi. |
| Kunci terpusat di `kunci.ts` | Menghindari ketidakcocokan kunci query. |
| `queryOptions` | Konfigurasi query dapat digunakan ulang untuk query dan prefetch. |
| `skipToken` untuk ID tidak valid | ID yang tidak valid tidak memicu request detail jurnal. |
| `Register` untuk tipe error | Menetapkan `query.error` bertipe `ApiError`. |
| Zod sebagai sumber aturan form | Aturan validasi dan tipe form berasal dari skema yang sama. |
| `terapkanErrorServer` | Memusatkan pemetaan error server ke kolom atau pesan umum. |
| Halaman dan filter di URL | Halaman dan filter dapat dibagikan melalui URL dan divalidasi sebelum digunakan. |
| `keepPreviousData` | Menghindari tampilan kosong ketika berpindah halaman. |
| Prefetch halaman berikutnya | Mengurangi waktu tunggu saat pengguna berpindah halaman. |

---

## Indikator koneksi

Ketika browser tidak memiliki koneksi dan query berada pada status `paused`, antarmuka menampilkan:

`Menunggu koneksi...`

Indikator ditampilkan pada daftar jurnal peserta dan panel jurnal mentor, baik ketika query masih pending maupun ketika data sebelumnya masih tersedia.

## Minggu 22, Senin: Tailwind v4: Setup, Token, dan Migrasi Tanpa Perang CSS

### Setup
- Versi: `tailwindcss` dan `tailwind-merge` (mengikuti versi yang tercatat di `package.json`).
- Token di `@theme`: `brand`, `brand-dark`, `brand-50`, `danger`, `danger-dark`, `success`.
- Efek Preflight yang kulihat: Sebagian besar halaman yang belum dimigrasi tampil lebih polos karena Preflight mereset beberapa gaya bawaan browser, seperti margin dan tampilan default elemen HTML.

### Soal 2: Button
- Varian dan ukuran: Terdapat tiga varian, yaitu `primary`, `secondary`, dan `danger`, serta dua ukuran, yaitu `sm` dan `md`.
- Kenapa `className` ditaruh paling akhir di `cn()`: Agar class tambahan dari pemanggil dapat mengubah atau mengoverride class bawaan komponen. `tailwind-merge` membantu menghapus class Tailwind yang saling bertentangan.

### Soal 3: perang CSS
- Yang kulihat: Pada DevTools, class CSS Module tetap memiliki `background` kuning dan `padding: 8px 12px`, sedangkan utilitas Tailwind `bg-brand`, `px-10`, dan `py-6` tercoret.
- Penjelasan (2 kalimat): CSS Module yang tidak berada dalam cascade layer memiliki prioritas lebih tinggi daripada utilitas Tailwind yang berada di dalam cascade layer. Akibatnya, aturan CSS Module tetap diterapkan meskipun elemen juga memiliki class Tailwind.

### Soal 4: kelas dinamis
- Hasil di dev dan di build: Pada development, class dinamis `bg-${warna}-600` muncul di Elements tetapi tidak memiliki aturan CSS sehingga warna merah tidak tampil. Pada production build, class tersebut juga tidak ditemukan dalam CSS hasil build.
- Hasil `findstr` pada `dist/assets/*.css`: Untuk versi class dinamis, `findstr /C:"bg-red-600" dist\assets\*.css` tidak menemukan hasil. Setelah diganti menggunakan `Record` dengan nama class lengkap, `findstr` menemukan `.bg-red-600` dan aturan CSS-nya.
- Pelajaran: Tailwind memindai kode sumber sebagai teks untuk menemukan nama class. Nama class yang dirangkai secara dinamis tidak dapat dideteksi, sehingga nama class harus ditulis secara utuh, misalnya menggunakan `Record<Varian, string>`.

### Soal 5: Alert dan StatusBadge
- Alert dimigrasikan dari CSS Module ke Tailwind dengan bantuan `cn()`. Varian `info`, `sukses`, dan `bahaya` tetap dipertahankan. Children dan aturan aksesibilitas `role` juga dipertahankan: `bahaya` menggunakan `alert`, sedangkan `info` dan `sukses` menggunakan `status`. Ditambahkan nilai default `info` dan prop `className` agar tampilannya dapat disesuaikan.
- StatusBadge dimigrasikan dari CSS Module ke Tailwind dengan bantuan `cn()`. Tipe `StatusReview` dari backend tetap digunakan, yaitu `belum` dan `sudah`. Label `Belum direview` dan `Sudah direview`, serta `default export`, tetap dipertahankan. Warna kuning digunakan untuk status `belum` dan hijau untuk status `sudah`.
- CSS Module `Alert.module.css` dan `StatusBadge.module.css` dihapus setelah migrasi.
- Hasil pemeriksaan: `npm run lint` berhasil dengan 0 warning dan 0 error. `npm run build` berhasil.

### Keterbatasan hari ini
- Sebagian besar halaman masih memakai CSS Modules dan tampil polos karena Preflight.
- `cx.ts` masih dipakai komponen yang belum dimigrasi.

## Minggu 22, Selasa: Layout Mobile-First dan AppShell

### Soal 1: AppShell
- Dipasang lewat: `LayoutAplikasi` (di dalam `RutePrivat`).
- Menu: Jurnal, Profil, dan Panel Mentor (khusus mentor).
- Perubahan dari contoh materi: `flex-wrap` pada header dan `tabIndex={-1}` pada `<main>`.
- Menambahkan tautan aksesibilitas **Lompat ke konten**.
- Navigasi menggunakan hamburger pada layar kecil dan berubah menjadi horizontal pada layar lebar.

### Soal 2: Uji lebar layar

| Lebar | Hasil |
|---|---|
| 360 px | Judul dan hamburger terlihat. Menu dapat dibuka dan ditutup. |
| 767 px | Hamburger masih ditampilkan. |
| 768 px | Navigasi horizontal ditampilkan dan hamburger disembunyikan. |
| 1280 px | Navigasi horizontal tampil dan konten berada di tengah. |

- Menu hamburger dapat dibuka dan ditutup.
- Setelah tautan navigasi diklik, halaman berpindah dan menu tertutup.
- `aria-expanded`: diatur `false` saat menu tertutup dan `true` saat menu terbuka. 

### Soal 3: Urutan Tab
- Layar lebar: Lompat ke konten → Jurnal → Profil → Keluar → elemen interaktif di dalam konten.
- Ponsel (menu tertutup): Lompat ke konten → tombol hamburger → elemen interaktif di dalam konten. Tautan navigasi tidak menerima fokus saat menu terlipat.
- Setelah menekan Enter pada tautan Lompat ke konten, URL berubah menjadi `/jurnal#konten`.
- Hasil `document.activeElement.id` setelah Enter: `konten`.
- Setelah menekan Tab lagi, fokus berpindah ke tombol **Tulis Jurnal Baru**.
- Tautan Lompat ke konten berhasil menerima fokus keyboard dan memindahkan fokus ke `<main>`.

### Soal 4: Pembesaran 200 persen
- Halaman yang diperiksa: `/jurnal`, `/profil`, dan `/jurnal/baru`.
- Pada zoom browser 200%: seluruh halaman tidak mengalami teks terpotong, elemen bertumpuk, atau kebutuhan scroll horizontal untuk membaca.
- Menu hamburger tetap berfungsi.
- Tombol tetap dapat diklik dan formulir tetap dapat diisi serta digunakan.
- Pada ukuran huruf **Very large**: ketiga halaman juga tidak mengalami teks terpotong atau elemen bertumpuk, tidak memerlukan scroll horizontal untuk membaca, dan seluruh tombol serta formulir tetap berfungsi.
- Masalah yang ditemukan: tidak ada masalah pada halaman yang diuji.

### Soal 5: Aturan Layout
1. **Lebar konten maksimum menggunakan `max-w-5xl` dengan `mx-auto px-4`.** Digunakan agar konten berada di tengah, tidak terlalu melebar pada layar besar, dan tetap memiliki jarak dari tepi layar pada ponsel.
2. **Menggunakan pendekatan mobile-first dengan breakpoint `md:`.** Tampilan mobile menjadi gaya bawaan, sedangkan `md:` mengatur navigasi horizontal mulai lebar 768 px. Pada layar kecil, hamburger digunakan agar menu tidak memenuhi ruang header.

### Keterbatasan Hari Ini
- Halaman login, 403, dan 404 belum memakai AppShell dan belum memiliki `<main>` dari AppShell.
- Beberapa halaman isi masih tampil polos dan belum dirapikan.

## Minggu 22, Rabu: Filter, Urutan, dan Halaman di URL

### Pemetaan parameter

| URL | API |
|---|---|
| `?halaman` | `page` |
| `?sort` | `sortBy` |
| `?arah` | `order` |
| `?status` | `statusReview` |
| `?dari` | `from` |
| `?sampai` | `to` |

Nama parameter API hanya muncul di fungsi `keFilterApi`. Pada implementasi ini, parameter pengurutan di URL menggunakan `sort`, sedangkan API menggunakan `sortBy`.

### Soal 2: Serangan URL

| URL | Hasil | Permintaan di Network |
|---|---|---|
| `?urut=password&arah=sideways` | Nilai pengurutan tidak valid dikembalikan ke nilai bawaan. | `sortBy=createdAt&order=desc`, status 200. |
| `?halaman=-5 / abc / 2.5 / 1e1` | Semua nilai halaman tidak valid dikembalikan ke halaman 1. | `page=1`, status 200. |
| `?dari=2026-02-31 / bukan-tanggal` | Tanggal tidak valid diabaikan. | Parameter `from` tidak dikirim, status 200. |
| `?dari` lebih besar dari `?sampai` | Nilai `dari` dipertahankan, sedangkan `sampai` diabaikan. | `from=2026-03-31`, tanpa `to`, status 200. |
| `?status=admin` | Status tidak valid diabaikan. | Parameter `statusReview` tidak dikirim, status 200. |
| `?status=belum&status=sudah` | Nilai pertama, yaitu `belum`, digunakan. | `statusReview=belum`, status 200. |

### Soal 3: Reset halaman dan Back

- Filter diubah di halaman 3: Halaman kembali ke halaman 1 ketika filter status atau pengurutan diubah.
- Riwayat Back: Navigasi kembali melalui riwayat browser berfungsi dan menampilkan kondisi URL sebelumnya.
- Kenapa tanggal memakai replace: Perubahan tanggal menggunakan `replace` agar perubahan setiap input tanggal tidak memenuhi riwayat browser dengan terlalu banyak entri.

### Soal 4: Tautan bersama

Berhasil diuji dengan menyalin URL yang berisi filter status, pengurutan, arah pengurutan, halaman, dan rentang tanggal ke tab baru. Tab baru menampilkan seluruh pilihan filter dan data yang sesuai dengan URL tersebut.

### Soal 5: Hubungan dengan Minggu 21

- **placeholderData:** Menggunakan `keepPreviousData` agar data halaman sebelumnya tetap ditampilkan ketika halaman baru dimuat. Tombol Berikutnya dinonaktifkan selama `isPlaceholderData`. Efek tabel meredup belum diterapkan pada pengujian terakhir.
- **Prefetch:** Halaman berikutnya berhasil dimuat lebih awal. Ketika tombol Berikutnya diklik, halaman 2 dapat ditampilkan tanpa menunggu permintaan baru.
- **Isi kunci query:** Kunci query memuat `page`, `limit`, `sortBy`, `order`, `statusReview`, `from`, dan `to`. Perubahan filter menghasilkan cache yang berbeda.

### Keterbatasan hari ini

- Tabel belum diganti kartu di layar sempit (besok).
- Fungsi parameter belum punya test (minggu depan).

## Minggu 22, Kamis: Skeleton, Keadaan Kosong, dan Kartu Responsif

### Soal 1: Membuat Komponen

Komponen yang dibuat:

- **BarisSkeleton:** Placeholder berbentuk baris ketika data sedang dimuat.
- **KartuSkeleton:** Placeholder berbentuk kartu untuk tampilan mobile.
- **KeadaanKosong:** Menampilkan pesan ketika tidak ada data yang dapat ditampilkan.
- **SkeletonJurnalMentor:** Menampilkan placeholder saat daftar jurnal mentor sedang dimuat.
- **StatusBadge:** Menampilkan status review menggunakan warna dan teks agar status tidak hanya dibedakan berdasarkan warna.

Skeleton menggunakan `aria-hidden` karena hanya berfungsi sebagai tampilan visual dan tidak perlu dibacakan oleh pembaca layar. Informasi loading disediakan melalui teks `sr-only` agar tetap dapat diketahui oleh pengguna pembaca layar.

### Soal 2: Pengujian Loading, Offline, dan Error

1. **Slow 4G**

   Saat jaringan diatur ke Slow 4G, skeleton tampil selama data jurnal dimuat. Setelah data diterima, skeleton digantikan dengan daftar jurnal.

2. **Offline**

   Saat koneksi internet dimatikan, halaman menampilkan pesan "Menunggu koneksi...". Permintaan berada dalam keadaan paused, bukan error, karena TanStack Query menunggu koneksi kembali.

3. **Error jaringan**

   Backend dihentikan menggunakan perintah `taskkill /PID 27364 /F`. Setelah mencoba berpindah halaman jurnal, muncul pesan "Respons server tidak dikenali" dan respons `502 Bad Gateway`. Keadaan error menampilkan pesan kesalahan dan tombol **Coba lagi**.

### Soal 3: Pengujian Empat Keadaan

| Keadaan | Pengujian | Hasil |
|---|---|---|
| Loading | Mengatur jaringan ke Slow 4G dan memuat ulang halaman. | Skeleton tampil selama data dimuat. |
| Error | Mematikan backend dan mencoba mengambil data jurnal. | Pesan kesalahan dan tombol Coba lagi tampil. |
| Kosong karena filter | Menggunakan filter yang tidak menghasilkan jurnal. | Pesan bahwa tidak ada jurnal yang cocok ditampilkan. |
| Kosong total | Menguji tampilan ketika akun tidak memiliki jurnal. | Pesan bahwa belum ada jurnal ditampilkan. |

Dua keadaan kosong dibedakan karena penyebabnya berbeda. Kosong karena filter berarti jurnal tidak sesuai dengan filter yang dipilih, sedangkan kosong total berarti belum ada jurnal yang tersedia.

**Dokumentasi screenshot:**

![Pengujian loading](docs/screenshots/soal-3-loading.png)

![Pengujian error](docs/screenshots/soal-3-error.png)

![Keadaan kosong karena filter](docs/screenshots/soal-3-kosong-filter.png)

![Keadaan kosong total](docs/screenshots/soal-3-kosong-total.png)

### Soal 4: Kartu Responsif dan Aksesibilitas

Pengujian dilakukan menggunakan Device Toolbar dengan zoom 100%.

| Ukuran layar | Hasil |
|---|---|
| 360 × 800 px | Kartu jurnal tampil, tabel disembunyikan, dan tidak ada scroll horizontal. |
| 1280 × 800 px | Tabel jurnal tampil, sedangkan kartu mobile disembunyikan. |

Informasi jurnal seperti kegiatan, tanggal, peserta, status, detail, dan form review tersedia pada tampilan yang sesuai dengan ukuran layar.

**Pemeriksaan aksesibilitas:**

- Accessibility Tree DevTools digunakan untuk memeriksa elemen yang tampil pada ukuran mobile dan desktop.
- Pada tampilan 360 px, kartu ditampilkan; pada 1280 px, tabel ditampilkan.
- Narrator dicoba untuk memeriksa pengumuman pembaca layar. Saat menelusuri elemen jurnal, navigasi terhenti pada kalender, sehingga pemeriksaan dilanjutkan menggunakan Accessibility Tree.
- Skeleton disembunyikan dari pembaca layar menggunakan `aria-hidden`, sedangkan informasi loading disediakan melalui teks `sr-only`.
- `useId()` digunakan pada form review agar ID setiap form unik dan hubungan label dengan input tetap terjaga.

**Dokumentasi screenshot:**

![Tampilan mobile 360 px](docs/screenshots/soal-4-mobile-360.png)

![Tampilan desktop 1280 px](docs/screenshots/soal-4-desktop-1280.png)

![Accessibility Tree mobile](docs/screenshots/soal-4-accessibility-tree-mobile.png)

![Accessibility Tree desktop](docs/screenshots/soal-4-accessibility-tree-desktop.png)

### Keterbatasan

- Kartu jurnal pada tampilan mobile belum memiliki kontrol pengurutan.
- Halaman lain belum seluruhnya menggunakan skeleton dan keadaan kosong.

### Kesimpulan

Komponen skeleton, keadaan kosong, status badge, dan tampilan kartu responsif telah diterapkan pada halaman jurnal. Pengujian dilakukan pada kondisi loading, offline, error, data kosong, serta ukuran layar mobile dan desktop. Pemeriksaan aksesibilitas dilakukan menggunakan Accessibility Tree dan percobaan Narrator.

### Soal 5: Menambahkan Status Baru

Percobaan dilakukan dengan menambahkan status `revisi` pada tipe `statusReview` di `src/api/schema.d.ts`.

Hasil pengujian:

1. TypeScript menghasilkan error **TS2741** pada `src/components/jurnal/StatusBadge.tsx` baris 4.
2. Error terjadi karena `GAYA_STATUS` menggunakan `Record<StatusReview, string>`, tetapi belum memiliki properti `revisi`.
3. Penambahan `revisi` pada `STATUS_FILTER` di `src/lib/paramJurnal.ts` tidak menghasilkan error tambahan karena daftar tersebut belum terhubung langsung dengan tipe `StatusReview`.
4. Perubahan sementara pada kedua file dikembalikan menggunakan `git restore`.
5. Pemeriksaan akhir menggunakan `npx tsc -b` berhasil tanpa error.

**Kesimpulan:** TypeScript membantu mendeteksi pemetaan status yang belum lengkap ketika tipe API mendapatkan status baru. Penggunaan `Record<StatusReview, string>` memastikan setiap status memiliki pemetaan yang sesuai.

## Minggu 22, Jumat: Mode Gelap dan Audit Aksesibilitas

### Mode gelap
- Skrip di `index.html` menentukan tema sebelum React berjalan. Pengujian dengan Slow 4G menunjukkan latar sudah gelap sejak dokumen mulai ditampilkan, tanpa kedipan putih sebelum berubah gelap.
- Tersedia tiga pilihan tema: terang, gelap, dan ikuti sistem. Pilihan disimpan di `localStorage` menggunakan kunci `tema` dengan nilai `terang`, `gelap`, atau `sistem`. Data tema bukan data sensitif.
- Pasangan warna gelap yang dipilih menggunakan latar `slate-900` (`#0f172a`), permukaan `slate-800` (`#1e293b`), border `slate-700` (`#334155`), teks utama `slate-100` (`#f1f5f9`), dan teks sekunder `slate-400` (`#94a3b8`). Warna biru digunakan untuk tombol utama, tautan, dan fokus agar elemen interaktif mudah dikenali serta teks tetap terbaca.
- Tema tetap tersimpan setelah halaman dimuat ulang dan tab dibuka kembali.
- Pilihan ikuti sistem berhasil mengikuti perubahan preferensi warna perangkat tanpa memuat ulang halaman.
- Mode terang dan gelap sudah diperiksa pada halaman login, jurnal, form jurnal, kartu jurnal, profil, dan panel mentor.

### Audit tiga lapis
| Lapis | Yang diperiksa | Hasil |
|---|---|---|
| Keyboard | Semua halaman | Lulus. Semua tombol dapat dijangkau dan dioperasikan dengan keyboard, cincin fokus terlihat, tidak ada jebakan fokus, dan urutan Tab mengikuti tampilan. |
| Lighthouse (sebelum, sesudah) | Per halaman | Audit dilakukan pada halaman yang diuji. |
| axe | Per halaman dan keadaan | Audit dilakukan pada halaman dan keadaan yang diuji. |
| 320 px dan zoom 200 persen | Semua halaman | Lulus. Tampilan diperiksa tanpa konten terpotong atau bertumpuk. |
| Pembaca layar | Panel mentor | Lulus. Panel mentor diperiksa menggunakan pembaca layar. |
| Kontras (terang, gelap) | Elemen kunci | Lulus. Judul, teks sekunder, tautan biru, badge, tombol sekunder, dan pesan error diperiksa pada kedua tema. |

### Temuan dan perbaikan
| Temuan | Halaman | Tingkat | Perbaikan |
|---|---|---|---|
| Latar halaman berisiko tampil putih sebelum tema gelap diterapkan | Semua halaman | Sedang | Menambahkan skrip penentuan tema di `index.html` sebelum React berjalan dan aturan latar awal. |
| Beberapa bagian masih menggunakan latar terang ketika mode gelap aktif | `/jurnal` dan halaman terkait | Sedang | Menambahkan pasangan warna gelap pada komponen dan CSS Module. |
| Tampilan awal mode gelap perlu dipastikan sebelum aplikasi selesai dimuat | Semua halaman | Sedang | Menguji dengan Slow 4G dan memastikan latar sudah gelap sejak dokumen mulai ditampilkan. |

### Pemeriksaan build produksi
- `npm run build` berhasil. TypeScript dan Vite selesai tanpa error dengan 239 modul berhasil diproses.
- `npm run preview` berhasil dijalankan pada `http://localhost:4173/`.
- Tampilan produksi diperiksa dalam mode terang dan gelap. Form, filter, tabel, kartu, dan gaya halaman tetap berfungsi dan tampil dengan benar.
- Pencarian kelas Tailwind dinamis menggunakan regex `(bg|text|border|ring|dark:bg|dark:text)-\$\{` tidak menemukan hasil.
- Pemeriksaan CSS hasil build menggunakan `findstr /C:"dark" dist\assets\*.css` menemukan aturan `.dark`, termasuk untuk halaman jurnal, form, dan panel mentor.

### Keterbatasan
- Pengujian otomatis dan manual membantu menemukan masalah aksesibilitas, tetapi tidak menjamin seluruh kemungkinan masalah dapat terdeteksi.
- Skor Lighthouse 100 bukan bukti bahwa aplikasi sepenuhnya aksesibel. Pengujian dengan keyboard, pembaca layar, berbagai ukuran layar, dan pemeriksaan kontras tetap diperlukan.

## Minggu 23, Senin: Vitest dan Tes Fungsi Murni

### Setup
- Pustaka yang dipasang: `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/dom`, `@testing-library/jest-dom`, `@testing-library/user-event`, dan `msw` (MSW digunakan mulai Selasa).
- `src/test/setup.ts`: membersihkan DOM dan `localStorage` setelah setiap tes serta menyediakan mock `matchMedia` jika belum tersedia.
- Konfigurasi Vitest menggunakan lingkungan `jsdom` dan file `setup.ts` sebagai persiapan pengujian.
- Perintah pengujian:
  - `npm run test`: menjalankan Vitest dalam mode watch.
  - `npm run test:run`: menjalankan seluruh tes satu kali untuk pemeriksaan seperti CI.

### Soal 2: Tes `paramJurnal`
- File pengujian: `src/lib/paramJurnal.test.ts`.
- Jumlah tes awal: **27 tes, semuanya lulus**.
- Pengujian mencakup nilai bawaan URL, validasi halaman, whitelist kolom urut dan arah, status review, parameter ganda, validasi tanggal, rentang tanggal terbalik, perubahan parameter URL, dan penerjemahan parameter URL ke API.
- Perbedaan dari contoh materi:
  - Status review menggunakan nilai `belum` dan `sudah`.
  - Ukuran halaman menggunakan konstanta `UKURAN_HALAMAN` yang bernilai 10.
  - Jika rentang tanggal terbalik, batas akhir (`sampai`) diabaikan, sedangkan batas awal (`dari`) tetap digunakan.

### Soal 3: Perusakan Kode
Pengujian mutasi dilakukan dengan mengubah kode sumber sementara, menjalankan tes, kemudian mengembalikan kode ke kondisi semula.

| Perusakan | Tes yang gagal | Tes tambahan |
|---|---|---|
| Mengubah nilai bawaan `sort` dari `createdAt` menjadi `statusReview` | `memakai nilai bawaan saat URL kosong` dan `menolak kolom urut di luar whitelist` (2 tes) | Tidak diperlukan |
| Menghilangkan validasi tanggal nyata dengan menghapus pemeriksaan round-trip tanggal | `tanggal tidak nyata 2026-02-31 ditolak` dan `tanggal tidak nyata 2026-02-29 ditolak` (2 tes) | Tidak diperlukan |
| Menghilangkan proses salin parameter dengan mengganti `new URLSearchParams(params)` menjadi `params` | `tidak mengubah objek asal` (1 tes) | Tidak diperlukan |

Setelah ketiga perubahan sementara dikembalikan, seluruh **27 tes kembali lulus**.

### Soal 4: Kasus Batas Milikku

| Masukan | Perilaku yang kuputuskan | Alasan |
|---|---|---|
| `halaman=007` | Diterima dan menghasilkan angka `7` | Nol di depan tidak mengubah nilai angka dan masukan tetap berupa digit yang valid. |
| `status=BELUM` | Ditolak dan menghasilkan `undefined` | Nilai status harus sesuai dengan pilihan yang tersedia (`belum` atau `sudah`) dan bersifat sensitif terhadap huruf besar-kecil. |

Kedua kasus batas berhasil diuji tanpa perlu mengubah kode sumber `paramJurnal.ts`.

### Soal 5: Kenapa Fungsi Murni Lebih Mudah Diuji
Pure function lebih mudah diuji karena hasilnya selalu bergantung pada input yang diberikan dan tidak dipengaruhi oleh kondisi di luar fungsi. Pengujian dapat dilakukan secara langsung tanpa perlu menyiapkan API, database, atau state global sehingga hasilnya lebih konsisten dan mudah diprediksi.

### Keterbatasan Hari Ini
- Pengujian masih berfokus pada fungsi murni di `src/lib/paramJurnal.ts`.
- Komponen React dan halaman aplikasi belum diuji karena pengujian tersebut mulai dikerjakan pada Selasa.
- MSW sudah dipasang sebagai persiapan untuk pengujian yang melibatkan API pada hari berikutnya.
- Hasil akhir pengujian: **29 tes lulus dari 29 tes** menggunakan `npm run test:run`.

## Minggu 23, Selasa: Menguji Komponen: Seperti Pengguna Memakainya 

### Tes yang ditulis

- `Button`: 4 tes untuk memeriksa varian, ukuran, dan perilaku tombol.
- `KepalaUrut`: 4 tes untuk memeriksa urutan kolom dan atribut aksesibilitas `aria-sort`.
- `AppShell`: 7 tes untuk memeriksa navigasi, menu mobile, tautan lompat ke konten, hak akses menu mentor, nama pengguna, dan proses keluar.
- `StatusBadge`: 3 tes untuk memeriksa tampilan status jurnal.
- `PilihTema`: 4 tes untuk memeriksa pilihan tema dan penerapan mode gelap.
- Total tes baru: **22 tes**.
- Total seluruh pengujian setelah penambahan: **51 tes**, terdiri dari 6 file pengujian.

### Soal 1: Perbedaan dari Contoh Materi

- Nama komponen `Tombol` disesuaikan menjadi `Button` mengikuti nama komponen yang digunakan dalam proyek. Impor `react-router-dom` disesuaikan menjadi `react-router` karena proyek menggunakan paket tersebut.
- Mock `useAuth` dibuat lebih lengkap dengan data autentikasi, identitas pengguna, nama, role peserta atau mentor, serta fungsi `keluar`. Dengan demikian, pengujian dapat memeriksa kondisi autentikasi dan hak akses pengguna.
- `AppShell` dirender di dalam `Route path="*"` agar seluruh halaman yang bukan halaman login menggunakan layout aplikasi. Route `/login` disediakan secara terpisah sehingga pengujian proses keluar dapat memastikan pengguna diarahkan ke halaman login.

### Soal 2: StatusBadge

Aturan yang dijaga oleh pengujian:

- Status `belum` menampilkan teks **Belum direview**.
- Status `sudah` menampilkan teks **Sudah direview**.
- Tampilan status menggunakan teks yang jelas sehingga informasi tidak hanya bergantung pada warna.

### Soal 3: PilihTema

Empat pengujian dilakukan untuk memastikan:

1. Memilih tema Gelap menambahkan kelas `dark` pada elemen HTML, sedangkan memilih Terang menghapus kelas tersebut.
2. Tema Gelap yang tersimpan di `localStorage` dapat dipulihkan ketika komponen dimuat kembali.
3. Nilai tema tidak valid di `localStorage` diabaikan dan menggunakan nilai bawaan Sistem.
4. Pilihan Sistem mengikuti preferensi tema perangkat melalui `matchMedia`.

Seluruh empat pengujian berhasil.

### Soal 4: Perusakan Aksesibilitas

| Perusakan | Tes yang gagal | Pesan |
|---|---|---|
| Menghapus `aria-label` pada tombol hamburger | 2 tes menu mobile dan pemilihan Profil | Nama aksesibel tombol tidak ditemukan. Tombol memiliki `Name ""`. |
| Menghapus `aria-expanded` pada tombol hamburger | 2 tes menu mobile dan pemilihan Profil | Atribut `aria-expanded` tidak ditemukan; pengujian mengharapkan nilai `false` atau `true`, tetapi menerima `null`. |

Setelah kedua atribut dikembalikan, seluruh pengujian kembali berhasil dengan hasil **51 tes lulus**.

Percobaan ini membuktikan bahwa nama aksesibel dan status tombol diperlukan agar menu dapat dikenali dan digunakan dengan baik oleh teknologi bantu.

### Soal 5: getByTestId vs Peran

- **Percobaan pertama – `getByTestId`:** Menambahkan atribut `data-testid="menu-utama"` pada elemen `<nav>` di `AppShell.tsx`, kemudian mengujinya menggunakan `screen.getByTestId("menu-utama")`. Pengujian berhasil dengan 8 tes lulus.
- **Percobaan kedua – `getByRole`:** Menghapus atribut `data-testid` dan mengganti pengujian dengan `screen.getByRole("navigation", { name: "Utama" })`. Pengujian tetap berhasil dengan 8 tes lulus.
- **Percobaan ketiga – Menghapus `aria-label`:** Menghapus sementara `aria-label="Utama"` pada navigasi. Pengujian gagal karena elemen navigasi tidak lagi memiliki nama aksesibel "Utama". Hasilnya 1 tes gagal dan 7 tes berhasil.
- **Pemulihan dan pembersihan:** Mengembalikan `aria-label="Utama"` serta menghapus tes sementara dan atribut `data-testid`. Setelah dibersihkan, pengujian `AppShell` kembali menjadi 7 tes dan seluruh pengujian proyek berhasil.
- **Kesimpulan:** `getByRole` lebih disarankan karena menguji elemen berdasarkan peran dan nama aksesibel yang dikenali pengguna, bukan berdasarkan atribut khusus yang hanya digunakan untuk kebutuhan pengujian.

### Keterbatasan

- jsdom tidak memuat CSS, sehingga tata letak responsif dan tampilan visual tidak dapat diuji secara langsung melalui Vitest.
- `useAuth` dipalsukan menggunakan mock, sehingga integrasi dengan `AuthProvider` yang sebenarnya belum teruji.
- Pengujian komponen memastikan perilaku dan aksesibilitas berdasarkan DOM, tetapi pemeriksaan visual tetap memerlukan pengujian langsung melalui browser.

## Minggu 23, Rabu: MSW dan Tes Halaman

### Soal 1: Setup

- Penyebab dan perbaikan error "Invalid URL": MSW berjalan di lingkungan Node.js sehingga membutuhkan URL absolut untuk mengenali alamat endpoint. URL relatif seperti `/api/v1/jurnal` tidak dapat langsung diproses. Perbaikannya adalah mengatur `VITE_API_URL` di konfigurasi `test.env` menggunakan alamat absolut `http://localhost:3000/api/v1`.
- Perbedaan dari contoh materi: endpoint yang digunakan menyesuaikan API proyek, yaitu `/jurnal` untuk mentor dan `/me/jurnal` untuk peserta. Bentuk respons mengikuti API proyek dengan properti `sukses`, `pesan`, `data`, dan `meta`, serta field jurnal seperti `kegiatan`, `statusReview`, dan `createdAt`.
- Membuat handler MSW, server pengujian, setup, dan helper render yang menyediakan `QueryClientProvider` serta `MemoryRouter`.
- Mengatur `onUnhandledRequest: "error"` agar permintaan yang tidak memiliki handler tidak terlewat saat pengujian.

### Soal 2: Halaman review mentor

- Jumlah tes: 8 tes.
- Pengujian mencakup tampilan data, loading, error, keadaan kosong dengan filter, keadaan kosong tanpa filter, penghapusan filter, pemetaan parameter URL ke API, dan penolakan parameter URL yang tidak valid.
- `within(tabel)` digunakan untuk membatasi pencarian elemen di dalam tabel agar tidak mengambil elemen lain di luar tabel. Opsi `{ selector: "span" }` dapat digunakan untuk membatasi pencarian pada elemen `span` ketika teks yang sama muncul pada elemen lain.
- Dua tes parameter membuktikan bahwa parameter URL diterjemahkan menjadi nama parameter API yang benar dan nilai URL yang tidak valid tidak diteruskan sebagai parameter yang tidak sah.

### Soal 3: Handler dihapus

- Handler GET `/jurnal` dihapus sementara untuk membuktikan bahwa permintaan tanpa handler tidak berhasil diproses seperti biasa.
- Pengujian halaman mentor gagal dan menampilkan keadaan error karena permintaan tidak mendapatkan respons dari handler yang sesuai. Log lengkap pesan MSW tidak tersimpan dalam catatan pengujian.
- Setelah handler dikembalikan, seluruh pengujian kembali berhasil.
- `onUnhandledRequest: "error"` lebih aman daripada `"warn"` karena permintaan yang tidak tertangani langsung ditandai sebagai kesalahan, bukan hanya peringatan yang berpotensi terlewat.

### Soal 4: Halaman Jurnal Saya

- Membuat 5 tes untuk halaman peserta: menampilkan data jurnal, menampilkan loading, menampilkan error dan mencoba kembali, menampilkan keadaan kosong beserta tautan untuk menulis jurnal, serta menangani halaman di luar jangkauan.
- Pengujian tombol "Coba lagi" menggunakan handler dengan opsi `once: true`. Respons pertama dibuat gagal, sedangkan permintaan berikutnya menggunakan handler default sehingga data berhasil ditampilkan.
- Hasil pengujian: seluruh 5 tes halaman peserta berhasil.

### Soal 5: Kondisi sulit

- **Teks panjang di jsdom:** membuat kegiatan menggunakan `"Kegiatan ".repeat(25).trim()` dan memastikan seluruh teks ditemukan di dalam tabel. Pengujian membuktikan teks tidak hilang dari DOM, tetapi tidak membuktikan tata letak visual karena jsdom tidak menghitung CSS.
- **Pemeriksaan manual pada 360 px dan 1280 px:** berhasil dilakukan menggunakan jurnal dengan teks kegiatan sepanjang sekitar 200–250 karakter. Teks kegiatan tampil utuh, membungkus dengan baik, dan tidak membuat tabel melebar atau merusak tampilan halaman.
- **Respons lambat:** menggunakan `delay(150)` dari MSW untuk menunda respons. Pengujian memastikan keadaan memuat tampil terlebih dahulu, kemudian tabel dan data ditampilkan setelah respons diterima.
- **Kedua pengujian otomatis Soal 5 berhasil dijalankan.**

### Hasil Pengujian

- Pengujian halaman mentor: 10 tes berhasil.
- Pengujian halaman peserta: 5 tes berhasil.
- Total seluruh pengujian: 66 tes berhasil dari 8 file pengujian.
- Tidak ada tes yang gagal pada pengujian terakhir.
- Pemeriksaan manual tampilan teks panjang pada ukuran 360 px dan 1280 px berhasil.

### Keterbatasan

- Interaksi dalam halaman seperti klik pagination dan proses review belum diuji pada tugas Rabu; pengujian tersebut dilanjutkan pada Kamis dan Jumat.
- Tes menggunakan jsdom tidak menguji tata letak CSS atau perilaku responsif secara visual. Oleh karena itu, pemeriksaan manual tetap dilakukan untuk memastikan tampilan teks panjang pada ukuran layar berbeda.

## Minggu 23, Kamis: Form Login, Protected Route, dan Refresh Token

### Soal 1: Form Login

- Tes: 422 (pesan validasi dari server), 401 (email atau password salah), 429 (terlalu banyak percobaan), jaringan terputus, login berhasil, tombol saat mengirim, dan sesi masih berlaku. **Semua 7 tes lulus.**
- Keputusan tentang validasi klien di login: Form login tidak menambahkan validasi mandiri di sisi klien. Validasi utama tetap dilakukan oleh server. Respons kesalahan dari server dipetakan menjadi pesan yang sesuai pada form.
- Perbedaan dari contoh materi: Pengujian disesuaikan dengan struktur komponen dan halaman yang digunakan dalam proyek. Tes mencakup kondisi respons server dan interaksi pengguna, termasuk kondisi tombol ketika permintaan login masih berlangsung.

### Soal 2: RutePrivat dan RuteRole

- Lima keadaan RutePrivat dan tiga keadaan akses mentor: **Semua 8 tes lulus.** RutePrivat menguji pengguna yang belum login, pengalihan dengan mempertahankan tujuan awal, pengguna yang sudah login, status memeriksa sesi, dan kondisi galat. RuteRole menguji peserta yang mengakses halaman mentor, mentor yang memiliki akses, serta pengguna yang belum login.
- Kenapa tes "memeriksa" penting (bug kedip ke login): Saat aplikasi masih memeriksa sesi, pengguna belum dapat dipastikan sudah login atau belum. Tes ini memastikan aplikasi tidak langsung mengarahkan pengguna ke halaman login sebelum proses pemeriksaan selesai.
- Kenapa tes "galat" penting (server mati bukan berarti belum login): Gangguan server atau kegagalan pemeriksaan sesi tidak boleh dianggap sebagai kondisi pengguna belum login. Aplikasi menampilkan pesan galat dan menyediakan tombol untuk mencoba kembali.

### Soal 3: Refresh Token

- Enam tes klien: **Semua 6 tes lulus.** Pengujian mencakup refresh ketika token kedaluwarsa, beberapa permintaan bersamaan yang hanya menjalankan satu proses refresh (*single-flight*), tidak melakukan refresh untuk `UNAUTHORIZED`, percobaan ulang permintaan hanya satu kali, refresh dengan respons 401 yang mengakhiri sesi, dan kegagalan jaringan saat refresh.
- Tes integrasi sesi berakhir: **1 tes lulus.** Pengujian menggunakan `AuthProvider` asli untuk memastikan ketika refresh token ditolak, sesi pengguna diakhiri dan aplikasi mengarahkan pengguna ke halaman login.
- Bug yang ditemukan dan perbaikannya: Tidak ditemukan kegagalan fungsional pada pengujian refresh token. Seluruh enam tes klien dan satu tes integrasi berhasil dijalankan.

### Soal 4: Akses Langsung ke /mentor

Peserta yang sudah login dan mencoba membuka `/mentor/jurnal` secara langsung diarahkan ke halaman `/403`. Mentor yang sudah login dapat membuka halaman panel mentor, sedangkan pengguna yang belum login diarahkan ke halaman `/login` terlebih dahulu.

Pembatasan akses berdasarkan role mencegah peserta membuka halaman yang bukan hak aksesnya. Pengujian dilakukan melalui tiga skenario pada `RuteRole.test.tsx` dan semuanya lulus.

Pemeriksaan role di frontend merupakan lapisan pembatasan tampilan dan pengalaman pengguna, bukan pengamanan utama. Backend tetap menjadi penentu hak akses dan harus memvalidasi setiap permintaan ke endpoint khusus mentor serta mengembalikan respons `403 FORBIDDEN` apabila pengguna tidak memiliki izin.

### Soal 5: Statistik

- File tes: **13**
- Tes: **88**
- Durasi: **27,37 detik**
- File tes dengan durasi paling lama: `src/pages/HalamanJurnal.test.tsx`, yaitu sekitar **20,96 detik**.

### Keterbatasan

- `AuthProvider` asli baru diuji melalui satu alur integrasi, yaitu refresh token yang ditolak hingga sesi berakhir dan pengguna diarahkan ke halaman login. Pengujian ini belum mencakup seluruh kemungkinan alur autentikasi.
- Interaksi di halaman mentor, seperti proses review jurnal dan pagination, belum diuji secara menyeluruh dan menjadi pekerjaan berikutnya pada hari Jumat.

## Minggu 23, Jumat: Coverage, CI, dan Rusakkan Kodeku

### Soal 1: Coverage

- **Percobaan tes tanpa `expect`:** Coverage dapat meningkat karena berkas dan baris kode dijalankan, tetapi tidak membuktikan hasilnya benar. Tes tanpa assertion tidak cukup untuk memastikan perilaku aplikasi sesuai harapan.
- **Coverage awal:** 109 tes lulus dari 15 file tes.
  - Statements: 56,80%
  - Branches: 52,95%
  - Functions: 49,06%
  - Lines: 57,77%
- **Tiga berkas dengan coverage terendah dan keputusannya:**

| Berkas | Coverage | Keputusan |
|---|---:|---|
| `src/pages/HalamanDetailJurnal.tsx` | 0% | Menambahkan tes untuk ID tidak valid, loading, data berhasil, error, retry, informasi tambahan, dan review mentor. |
| `src/pages/HalamanProfil.tsx` | 0% | Perlu tes khusus untuk halaman profil dan keadaan datanya. |
| `src/pages/HalamanLampiran.tsx` | 0% | Perlu tes khusus untuk perilaku dan keadaan halaman lampiran. |

- **Tes tambahan:** Menambahkan pengujian pada `src/pages/HalamanDetailJurnal.test.tsx` sebanyak 9 tes. Semua 9 tes berhasil dijalankan.
- **Coverage sesudah penambahan tes:** Belum dilakukan pengukuran ulang coverage sehingga persentase sesudahnya belum dapat dibandingkan secara akurat.

**Screenshot coverage awal:**

![Screenshot coverage awal](docs//screenshots/coverage-awal.png)


**Screenshot coverage src/data:**

![Screenshot coverage src/data](docs/screenshots/coverage-src-data.png)

**Screenshot coverage src/pages:**

![Screenshot coverage src/pages](docs/screenshots/coverage-src-pages.png)

**Screenshot coverage src/components:**

![Screenshot coverage src/components](docs/screenshots/coverage-src-components.png)

### Soal 2: GitHub Actions

- **Alur kerja:** `.github/workflows/frontend-ci.yml`
- Workflow menggunakan Node.js 20 dan menjalankan:
  1. `npm ci`
  2. `npm run lint`
  3. `npm run test:run`
  4. `npm run build`
- **CI hijau:** Branch `minggu-23` dengan commit `1cf47d3` berhasil melewati pemeriksaan GitHub Actions. Pull Request dari `minggu-23` menuju `main` menunjukkan status **Ready to merge**.
- **CI merah yang disengaja:** Menggunakan branch terpisah `uji-merah`. Pada `src/lib/paramJurnal.test.ts`, nilai harapan diubah dari `3` menjadi `4`. Tes gagal karena nilai aktual tetap `3`. Dari percobaan ini, dapat diketahui bahwa CI mendeteksi kegagalan tes dan menghentikan workflow.

**Screenshot CI hijau:**

![GitHub Actions berhasil](docs/screenshots/ci-hijau.png)

**Screenshot CI merah:**

![GitHub Actions gagal](docs/screenshots/ci-merah.png)

### Soal 3: Rusakkan Kodeku

| Bug yang disisipkan | File | Terdeteksi? | Tes yang gagal / tes tambahan |
|---|---|---|---|
| A. Mengubah pemeriksaan angka dari `>= 1` menjadi `> 1` | `src/utils/url.ts` | Ya | Tes `bacaAngkaPositif` menerima nilai `1` gagal karena hasil menjadi `null`. |
| B. Menghapus penghapusan parameter halaman saat filter berubah | `src/lib/paramJurnal.ts` | Ya | Tes perilaku `resetHalaman` mendeteksi parameter halaman yang tidak dihapus. |
| C. Menukar nilai `aria-sort` | `src/components/jurnal/KepalaUrut.tsx` | Ya | Dua dari empat tes gagal karena nilai ascending dan descending tertukar. |
| D. Menghapus fungsi penutup menu setelah memilih Profil | `src/components/layout/AppShell.tsx` | Ya | Tes `menutup menu setelah pengguna memilih Profil` gagal. |
| E. Mengubah nama parameter API `sortBy` menjadi `sort` | `src/lib/paramJurnal.ts` | Ya | Tes `keFilterApi` gagal karena nama parameter yang dikirim tidak sesuai harapan. |

**Bug yang lolos dan tes baru untuknya:** Tidak ada bug yang lolos dari lima percobaan mutasi A–E. Tes yang tersedia berhasil mendeteksi perubahan perilaku tersebut. Setelah kode dikembalikan, pengujian terkait kembali lulus.

### Soal 4: Jumlah tes dan waktu

| | Kamis | Jumat |
|---|---:|---:|
| File tes | 13 | 16 |
| Tes | 88 | 118 |
| Durasi | 27,37 detik | 46,95 detik |

**Penyebab dan perbaikan (jika ada tes lambat):**

Tes `src/pages/HalamanJurnal.test.tsx` menjadi salah satu tes yang memerlukan waktu paling lama. Pada pengujian Jumat, file tersebut menjalankan 5 tes dengan durasi sekitar 21,97 detik. Beberapa tes menunggu respons API tiruan dan perubahan keadaan halaman. Pengujian tetap berhasil, tetapi durasinya perlu diperhatikan agar proses CI tidak semakin lama.

### Yang sengaja tidak diuji

Pengujian tidak mencakup seluruh kemungkinan interaksi pengguna, seluruh kombinasi data dari server, dan seluruh kondisi lingkungan produksi. Pengujian juga tidak menggantikan pemeriksaan manual pada tampilan aplikasi di berbagai ukuran layar dan perangkat. Fokus pengujian minggu ini adalah memastikan fungsi utama, navigasi, penanganan error, pengurutan, filter, serta alur CI berjalan sesuai harapan.

### Keterbatasan

- Coverage tidak mengukur kualitas `expect` atau memastikan bahwa assertion benar-benar menguji perilaku yang penting.
- Coverage 100% tidak menjamin aplikasi bebas bug.
- Tes dengan MSW menggunakan respons tiruan sehingga tidak menjamin seluruh perilaku backend dan jaringan produksi.
- Mutation testing yang dilakukan hanya mencakup lima perubahan kode, bukan semua kemungkinan kesalahan.
- Durasi tes dapat berubah tergantung kondisi komputer dan lingkungan CI.

## Minggu 24, Senin: Docker Multi-Stage Frontend

### Soal 1: Dockerfile Multi-Stage

Frontend menggunakan Dockerfile multi-stage dengan dua tahap:

1. **Build:** menggunakan `node:22-bookworm-slim` untuk instalasi dependensi dan menjalankan `npm run build`.
2. **Production:** menggunakan `nginx:stable-alpine` untuk menyajikan hasil build dari folder `dist`.

Image akhir hanya membawa file hasil build dan konfigurasi Nginx, tanpa Node.js dan dependensi development.

### Soal 2: Konfigurasi Nginx

Nginx digunakan sebagai web server sekaligus reverse proxy API.

Konfigurasi yang diterapkan:

- Request `/api/` diteruskan ke service API pada port 3000.
- Request `/assets/` menggunakan cache selama satu tahun dengan `Cache-Control: public, immutable`.
- Request halaman frontend menggunakan `try_files` dengan fallback ke `index.html` agar routing SPA dapat berjalan ketika halaman dibuka langsung.

### Soal 5: Pengujian Frontend Secara Mandiri

Frontend diuji tanpa menjalankan API di jaringan Docker yang sama.

Hasil pengujian:

| Pengujian | Hasil |
|---|---|
| Membuka `/` | HTTP 200 |
| Membuka `/mentor/jurnal` | HTTP 200 |
| Mengakses `/api/v1/health` | HTTP 502 |

HTTP 502 terjadi karena service API belum tersedia pada jaringan Docker standalone. Nginx tetap dapat berjalan karena resolusi hostname API dilakukan saat request diterima.

Eksperimen dengan menonaktifkan fallback SPA menghasilkan HTTP 404 ketika `/mentor/jurnal` diakses langsung. Setelah eksperimen, konfigurasi dikembalikan dan pengujian ulang menghasilkan HTTP 200.

### Kesimpulan

Docker multi-stage memisahkan proses build dan production sehingga image frontend lebih ringan. Nginx menangani penyajian file statis, cache aset, reverse proxy API, dan fallback routing SPA. Pengujian standalone membuktikan frontend dapat berjalan secara mandiri, sedangkan koneksi API membutuhkan service API yang tersedia pada jaringan Docker yang sama.