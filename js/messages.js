// The API answers in English. This file has the Indonesian for what people can run into; tests/messages.test.js checks
// it. A message that isn't here is shown as it came.

const FIELDS = {
  terminal_id: 'Terminal', minutes_from_start: 'Lama perjalanan',
  address: 'Alamat', amount: 'Jumlah', back_row_seats: 'Kursi baris belakang', base_salary: 'Gaji pokok',
  birth_date: 'Tanggal lahir', brand: 'Merek', bus_id: 'Bus', bus_turnaround_minutes: 'Jeda antar perjalanan',
  bus_type_id: 'Tipe bus', cancellation_fee_percent: 'Potongan pembatalan', chassis_number: 'Nomor rangka',
  city_id: 'Kota', clock_in_at: 'Jam masuk', clock_out_at: 'Jam pulang', code: 'Kode', company_name: 'Nama perusahaan',
  contact_email: 'Email', contact_name: 'Nama pemesan', contact_phone: 'Nomor telepon', crew: 'Kru',
  current_password: 'Kata sandi sekarang', departure_at: 'Waktu berangkat', description: 'Pekerjaan',
  distance_km: 'Jarak', document_number: 'Nomor dokumen', email: 'Email', employee_number: 'Nomor karyawan', ends_at: 'Jam selesai',
  ends_on: 'Tanggal selesai', engine_number: 'Nomor mesin', expires_on: 'Berlaku sampai', facilities: 'Fasilitas',
  fleet_number: 'Nomor lambung', free_cancellation_hours: 'Batas pembatalan gratis', from_stop: 'Naik di',
  full_name: 'Nama lengkap', id_number: 'Nomor identitas', interval_days: 'Setiap (hari)', interval_km: 'Setiap (km)',
  issued_on: 'Tanggal terbit', joined_on: 'Tanggal masuk', labor_cost: 'Ongkos kerja',
  last_service_km: 'Km servis terakhir', last_service_on: 'Tanggal servis terakhir',
  late_tolerance_minutes: 'Toleransi terlambat', left_on: 'Hari kerja terakhir', licence_number: 'Nomor SIM',
  manufacture_year: 'Tahun pembuatan', minimum_quantity: 'Stok minimum', name: 'Nama',
  national_id_number: 'NIK', new_password: 'Kata sandi baru', no_refund_hours: 'Batas tanpa pengembalian',
  note: 'Catatan', notes: 'Catatan', odometer_km: 'Odometer', passengers: 'Penumpang', password: 'Kata sandi',
  phone: 'Nomor telepon', planned_end_at: 'Rencana selesai', planned_start_at: 'Rencana mulai',
  position_id: 'Jabatan', price: 'Harga', purchase_price: 'Harga beli', purchased_on: 'Tanggal beli',
  quantity: 'Jumlah', reading_km: 'Odometer', reason: 'Alasan', reference: 'Nomor referensi',
  registration_number: 'Nomor polisi', removed_seats: 'Kursi yang tidak ada', route_id: 'Rute', seat_number: 'Kursi',
  sku: 'Kode barang', spare_part_id: 'Suku cadang', starts_at: 'Jam mulai', starts_on: 'Tanggal mulai',
  stops: 'Perhentian', to_stop: 'Turun di', unit: 'Satuan', unit_cost: 'Harga satuan', until: 'Sampai',
  username: 'Nama pengguna', valid_from: 'Berlaku mulai', valid_until: 'Berlaku sampai', work_dates: 'Tanggal',
};

const STATUSES = {
  held: 'belum dibayar', paid: 'lunas', cancelled: 'dibatalkan', expired: 'kedaluwarsa', boarded: 'sudah naik',
  scheduled: 'terjadwal', boarding: 'sedang menaikkan penumpang', departed: 'berangkat', arrived: 'tiba',
  planned: 'direncanakan', in_progress: 'dikerjakan', completed: 'selesai', draft: 'draf', approved: 'disetujui',
  rejected: 'ditolak', pending: 'menunggu', refunded: 'sudah dikembalikan', failed: 'gagal',
};

const RECORDS = {
  account: 'Akun', user: 'Akun', attendance: 'Absensi', booking: 'Booking', bus: 'Bus', 'bus document': 'Dokumen',
  'bus type': 'Tipe bus', city: 'Kota', contract: 'Kontrak', employee: 'Karyawan', fare: 'Tarif', leave: 'Cuti',
  mechanic: 'Mekanik', notification: 'Notifikasi', payment: 'Pembayaran', 'payment request': 'Pembayaran online',
  payroll: 'Penggajian', position: 'Jabatan', province: 'Provinsi', route: 'Rute', 'service schedule': 'Jadwal servis',
  shift: 'Shift', 'spare part': 'Suku cadang', terminal: 'Terminal', ticket: 'Tiket', trip: 'Perjalanan',
  'work order': 'Perintah kerja', licence: 'SIM', 'driving licence': 'SIM', 'salary component': 'Komponen gaji',
};

const KEYS = {
  name: 'nama', number: 'nomor', code: 'kode', sku: 'kode', 'registration number': 'nomor polisi',
  'fleet number': 'nomor lambung', 'chassis number': 'nomor rangka', 'engine number': 'nomor mesin',
  'national id number': 'NIK',
};

const status = (word) => STATUSES[word] ?? word;
const record = (word) => RECORDS[word] ?? word;

// [what the API says, what we say]. $1, $2 … of the pattern are the arguments.
const SENTENCES = [
  ['please sign in', 'Silakan masuk.'],
  ['wrong username or password', 'Nama pengguna atau kata sandi salah.'],
  ['the account is locked after too many wrong passwords, try again later', 'Akun dikunci karena terlalu banyak kata sandi salah. Coba lagi nanti.'],
  ['your sign-in has ended, please sign in again', 'Sesi Anda sudah berakhir. Silakan masuk lagi.'],
  ['your role may not do this', 'Peran akun Anda tidak boleh melakukan ini.'],
  ['your account isn\'t linked to an employee', 'Akun Anda belum dihubungkan dengan data karyawan.'],
  ['the current password is wrong', 'Kata sandi sekarang salah.'],
  ['you can\'t change your own role', 'Anda tidak bisa mengubah peran akun sendiri.'],
  ['you can\'t delete your own account', 'Anda tidak bisa menghapus akun sendiri.'],
  ['a seat was just taken, please choose another one', 'Kursi baru saja diambil orang lain. Pilih kursi lain.'],
  ['this journey has no fare yet', 'Perjalanan ini belum punya tarif.'],
  ['this journey isn\'t on sale any more', 'Perjalanan ini sudah tidak dijual.'],
  ['the booking has expired and the journey isn\'t on sale any more', 'Booking kedaluwarsa dan perjalanannya sudah tidak dijual.'],
  ['the booking has expired, please book again', 'Booking sudah kedaluwarsa. Buat booking baru.'],
  ['the booking has no email address', 'Booking ini belum punya alamat email.'],
  ['a passenger of this booking is already on board', 'Penumpang booking ini sudah naik.'],
  ['the bus has already left', 'Bus sudah berangkat.'],
  ['too little time is left to pay online, please book again', 'Waktu booking hampir habis untuk bayar online. Terima tunai, atau buat booking baru.'],
  ['online payments aren\'t set up', 'Pembayaran online belum diatur di server.'],
  ['emails aren\'t set up', 'Email belum diatur di server.'],
  ['this payment has no page to send', 'Pembayaran ini tidak punya halaman yang bisa dikirim.'],
  ['the payment gateway doesn\'t answer, please try again', 'Kasera tidak menjawab. Coba lagi, atau terima tunai.'],
  [/^the payment gateway refused: (.+)$/, (reason) => `Kasera menolak: ${reason}`],
  [/^the payment needs no refund, it is (\w+)$/, (word) => `Pembayaran ini tidak perlu dikembalikan: ${status(word)}.`],
  [/^the amount must be (?:exactly )?(\d+)$/, (amount) => `Jumlahnya harus Rp${Number(amount).toLocaleString('id-ID')}.`],
  [/^the booking is already (\w+)$/, (word) => `Booking sudah ${status(word)}.`],
  [/^the booking isn't paid, it is (\w+)$/, (word) => `Booking belum lunas: ${status(word)}.`],
  [/^the ticket is (\w+), not paid$/, (word) => `Tiket ini ${status(word)}, bukan lunas.`],
  [/^the trip is already (\w+)$/, (word) => `Perjalanan sudah ${status(word)}.`],
  [/^the trip isn't boarding, it is (\w+)$/, (word) => `Penumpang belum bisa naik: perjalanan ${status(word)}.`],
  [/^the bus has no seat (.+)$/, (seat) => `Bus ini tidak punya kursi ${seat}.`],
  [/^the route has no stop (\d+)$/, (stop) => `Rute ini tidak punya perhentian ${stop}.`],
  ['to_stop must be after from_stop', 'Tempat turun harus setelah tempat naik.'],
  ['the departure must be in the future', 'Waktu berangkat harus di masa depan.'],
  ['the bus is retired', 'Bus ini sudah tidak dipakai.'],
  ['the bus is still in the workshop', 'Bus masih di bengkel.'],
  ['the bus or someone of the crew hasn\'t arrived from another trip', 'Bus atau salah satu kru belum tiba dari perjalanan lain.'],
  ['the bus still has a trip or a work order planned', 'Bus masih punya perjalanan atau perintah kerja. Batalkan atau pindahkan dulu.'],
  [/^the new bus must be a (.+) too, because seats are already on sale$/, (type) => `Bus pengganti harus bertipe ${type} juga, karena kursi sudah dijual.`],
  [/^the bus has no valid (.+) on (.+)$/, (names, day) => `Bus tidak punya ${names.toUpperCase().replace('INSURANCE', 'asuransi').replaceAll(' AND ', ' dan ')} yang berlaku pada ${day}.`],
  [/^(.+) has no valid B1 Umum or B2 Umum licence on (.+)$/, (name, day) => `${name} tidak punya SIM B1 Umum atau B2 Umum yang berlaku pada ${day}.`],
  [/^(.+) isn't employed on the days of the trip$/, (name) => `${name} tidak bekerja pada hari perjalanan.`],
  [/^(.+) isn't employed on (.+)$/, (name, day) => `${name} tidak bekerja pada ${day}.`],
  [/^(.+) isn't a working (\w+)$/, (name, job) => `${name} bukan ${record(job).toLowerCase()} yang masih bekerja.`],
  [/^(.+) isn't a (driver|conductor)$/, (name, job) => `${name} bukan ${job === 'driver' ? 'sopir' : 'kondektur'}.`],
  ['the bus has another trip or a work order at that time', 'Bus sudah punya perjalanan atau perintah kerja pada waktu itu.'],
  ['the employee has another trip or a leave at that time', 'Karyawan sudah punya perjalanan lain atau cuti pada waktu itu.'],
  ['an employee may be in the crew only once', 'Seorang karyawan hanya boleh sekali dalam kru.'],
  ['a route may stop at a terminal only once', 'Satu terminal hanya boleh sekali dalam rute.'],
  ['a fare for this journey already exists in that period', 'Tarif untuk perjalanan ini sudah ada pada masa itu. Akhiri tarif lama dulu.'],
  ['the booking is already paid or refunded', 'Booking sudah dibayar atau dikembalikan.'],
  ['the employee already has a contract in that period', 'Karyawan sudah punya kontrak pada masa itu.'],
  ['the employee already has a shift on that date', 'Karyawan sudah punya shift pada salah satu tanggal itu.'],
  ['the employee already has a salary component with this name', 'Karyawan sudah punya komponen gaji dengan nama ini.'],
  ['the bus already has a service schedule with this name', 'Bus sudah punya jadwal servis dengan nama ini.'],
  ['the payroll of this month already exists', 'Penggajian bulan ini sudah ada.'],
  ['username is already in use', 'Nama pengguna sudah dipakai.'],
  ['this employee already has an account', 'Karyawan ini sudah punya akun.'],
  ['not enough stock', 'Stok tidak cukup.'],
  ['refers to a record that doesn\'t exist', 'Data yang dipilih sudah tidak ada. Muat ulang halaman.'],
  [/^an? (.+) with this (.+?) already exists(?: in the (?:province|city))?$/, (name, field) => `${record(name)} dengan ${KEYS[field] ?? field} ini sudah ada.`],
  ['the planned time is over, please reschedule the work order first', 'Waktu rencana sudah lewat. Ubah jadwalnya dulu.'],
  ['parts can be used only while the work order is in progress', 'Suku cadang hanya bisa dipakai saat pekerjaan sedang dikerjakan.'],
  ['the service schedule belongs to another bus', 'Jadwal servis itu milik bus lain.'],
  [/^the work order is already (\w+)$/, (word) => `Perintah kerja sudah ${status(word)}.`],
  [/^a work order that is (\w+) can't become (\w+)$/, (now, next) => `Perintah kerja yang ${status(now)} tidak bisa menjadi ${status(next)}.`],
  [/^not enough stock of (.+): (.+) left$/, (part, left) => `Stok ${part} tidak cukup: sisa ${left}.`],
  ['the spare part still has stock', 'Suku cadang ini masih ada stoknya.'],
  [/^the odometer already shows (\d+) km$/, (km) => `Odometer sudah menunjukkan ${Number(km).toLocaleString('id-ID')} km.`],
  ['the bus type still has buses', 'Tipe ini masih dipakai bus.'],
  ['the city still has terminals', 'Kota ini masih punya terminal.'],
  ['the province still has cities', 'Provinsi ini masih punya kota.'],
  ['a route still stops at the terminal', 'Terminal ini masih dipakai sebuah rute.'],
  ['the position still has employees', 'Jabatan ini masih dipakai karyawan.'],
  ['the job type can\'t change while the position has employees', 'Jenis pekerjaan tidak bisa diubah selama jabatan dipakai karyawan.'],
  ['the route still has trips to finish', 'Rute ini masih punya perjalanan yang belum selesai.'],
  ['the seat plan can\'t change once the bus type has trips, make a new bus type instead', 'Denah kursi tidak bisa diubah setelah ada perjalanan. Buat tipe bus baru.'],
  ['the stops can\'t change once the route has fares or trips, make a new route instead', 'Perhentian tidak bisa diubah setelah ada tarif atau perjalanan. Buat rute baru.'],
  [/^the fare starts on (.+), after that date$/, (day) => `Tarif ini baru mulai ${day}.`],
  ['the employee has a trip or a leave after the last working day', 'Karyawan masih punya perjalanan atau cuti setelah hari kerja terakhir.'],
  ['the employee has a contract that starts after the last working day', 'Karyawan punya kontrak yang baru mulai setelah hari kerja terakhir.'],
  ['already exists', 'Data ini sudah ada.'],
  ['the employee still has a trip or a leave planned', 'Karyawan masih punya perjalanan atau cuti.'],
  ['there is no such contract, or it starts after that date', 'Kontrak tidak ada, atau baru mulai setelah tanggal itu.'],
  ['there is no such day on the roster, or it was clocked in already', 'Hari itu tidak ada di jadwal, atau sudah diabsen.'],
  ['you already clocked in', 'Anda sudah absen masuk.'],
  ['you have no shift today', 'Anda tidak punya shift hari ini.'],
  ['you haven\'t clocked in', 'Anda belum absen masuk.'],
  ['you can\'t decide on your own leave', 'Anda tidak bisa memutuskan cuti sendiri.'],
  [/^only HR can cancel a leave that is (\w+)$/, (word) => `Cuti yang sudah ${status(word)} hanya bisa dibatalkan HRD.`],
  [/^only (\d+) days of annual leave are left in (\d+)$/, (days, year) => `Sisa cuti tahunan ${year} hanya ${days} hari.`],
  [/^the leave is already (\w+)$/, (word) => `Cuti sudah ${status(word)}.`],
  ['the month hasn\'t started yet', 'Bulan itu belum mulai.'],
  [/^the payroll is already (\w+)$/, (word) => `Penggajian sudah ${status(word)}.`],
  [/^(.+) not found$/, (name) => `${record(name)} tidak ditemukan.`],
];

// What can be wrong with one field: "price: must be a whole number from 1 to 5"
const PROBLEMS = [
  ['is required', 'wajib diisi'],
  ['is required for a bank_transfer', 'wajib diisi untuk transfer bank'],
  ['is required for a fixed_term contract', 'wajib diisi untuk karyawan kontrak'],
  ['must be empty for a permanent contract', 'harus kosong untuk karyawan tetap'],
  ['is required, or interval_days, or both', 'wajib diisi, atau jarak hari, atau keduanya'],
  ['must be an email address', 'bukan alamat email yang benar'],
  ['must be 16 digits', 'harus 16 angka'],
  ['must be 3 to 50 letters, digits, dots, dashes or underscores', 'harus 3 sampai 50 huruf, angka, titik, atau strip'],
  ['must have a driver', 'harus ada sopir'],
  ['must each have their own seat', 'harus punya kursi masing-masing'],
  ['must not be 0', 'tidak boleh 0'],
  ['must be at most free_cancellation_hours', 'tidak boleh lebih dari batas pembatalan gratis'],
  ['must be after planned_start_at', 'harus setelah rencana mulai'],
  ['must be after from_stop', 'harus setelah tempat naik'],
  ['must not be before clock_in_at', 'tidak boleh sebelum jam masuk'],
  ['must not be before issued_on', 'tidak boleh sebelum tanggal terbit'],
  ['must not be before joined_on', 'tidak boleh sebelum tanggal masuk'],
  ['must not be before starts_on', 'tidak boleh sebelum tanggal mulai'],
  ['must differ from starts_at', 'harus berbeda dari jam mulai'],
  ['must leave at least one seat', 'harus menyisakan kursi'],
  ['an employee must be at least 18 on joined_on', 'karyawan harus berumur 18 tahun saat masuk'],
  ['must start at 0 km and 0 minutes, and both must grow at every stop', 'harus mulai dari 0 km dan 0 menit, lalu bertambah di setiap perhentian'],
  [/^not in the seat plan: (.+)$/, (seats) => `tidak ada di denah: ${seats}`],
  [/^must be a whole number from (-?\d+) to (\d+)$/, (from, to) => `harus angka ${Number(from).toLocaleString('id-ID')} sampai ${Number(to).toLocaleString('id-ID')}`],
  [/^must be at most (\d+) characters$/, (length) => `paling banyak ${length} huruf`],
  [/^must be (\d+) to (\d+) characters$/, (from, to) => `harus ${from} sampai ${to} huruf`],
  [/^must be a date such as .+$/, () => 'bukan tanggal yang benar'],
  [/^must be a time such as .+$/, () => 'bukan waktu yang benar'],
  [/^must be one of .+$/, () => 'pilih salah satu'],
];

function find(sentences, text) {
  for (const [pattern, answer] of sentences) {
    if (typeof pattern === 'string') {
      if (pattern === text) return answer;
    } else {
      const match = pattern.exec(text);
      if (match) return answer(...match.slice(1));
    }
  }
  return null;
}

function translateOne(text) {
  const sentence = find(SENTENCES, text);
  if (sentence) return sentence;
  // "stops[0].distance_km: is required" is about distance_km
  const field = /^([\w.[\]]+): (.+)$/.exec(text);
  if (!field) return null;
  const name = field[1].split('.').pop().replace(/\[\d+\]$/, '');
  const problem = find(PROBLEMS, field[2]);
  return problem && `${FIELDS[name] ?? name} ${problem}.`;
}

/** The Indonesian of an answer of the API. Several problems come as one text with semicolons between them. */
export function translate(message) {
  const whole = find(SENTENCES, message);
  if (whole) return whole;
  const parts = message.split('; ');
  const translated = parts.map(translateOne);
  return translated.every(Boolean) ? translated.join(' ') : message;
}
