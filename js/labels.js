// The Indonesian words for the API's codes, and the tone of each status (css/parts.css, .status).

import { html } from './html.js';

export const labels = {
  role: { owner: 'Pemilik', ticketing: 'Loket', mechanic: 'Mekanik', hr: 'HRD', driver: 'Kru & staf' },
  bookingStatus: { held: 'Belum dibayar', paid: 'Lunas', cancelled: 'Dibatalkan', expired: 'Kedaluwarsa' },
  ticketStatus: { held: 'Belum dibayar', paid: 'Belum naik', boarded: 'Sudah naik', cancelled: 'Dibatalkan', expired: 'Kedaluwarsa' },
  tripStatus: { scheduled: 'Terjadwal', boarding: 'Naik penumpang', departed: 'Dalam perjalanan', arrived: 'Tiba', cancelled: 'Dibatalkan' },
  paymentMethod: { cash: 'Tunai', bank_transfer: 'Transfer bank', kasera: 'Online (Kasera)' },
  counterMethod: { cash: 'Tunai', bank_transfer: 'Transfer bank' },
  paymentKind: { payment: 'Pembayaran', refund: 'Pengembalian' },
  paymentRequestStatus: {
    pending: 'Menunggu', paid: 'Lunas', failed: 'Gagal', expired: 'Kedaluwarsa',
    refund_needed: 'Harus dikembalikan', refunded: 'Sudah dikembalikan',
  },
  emailKind: { payment_link: 'Tautan pembayaran', ticket: 'Tiket', cancellation: 'Pembatalan' },
  emailStatus: { queued: 'Sedang dikirim', sent: 'Terkirim', failed: 'Gagal' },
  busStatus: { active: 'Aktif', retired: 'Tidak dipakai' },
  busDocument: { stnk: 'STNK', kir: 'KIR', insurance: 'Asuransi', route_permit: 'Izin trayek' },
  odometerSource: { manual: 'Dicatat', trip: 'Perjalanan', work_order: 'Perintah kerja' },
  due: { overdue: 'Terlambat', due_soon: 'Segera', not_due: 'Belum' },
  workType: { service: 'Servis', repair: 'Perbaikan' },
  workOrderStatus: { planned: 'Direncanakan', in_progress: 'Dikerjakan', completed: 'Selesai', cancelled: 'Dibatalkan' },
  movement: { purchase: 'Pembelian', adjustment: 'Penyesuaian', usage: 'Dipakai', return: 'Dikembalikan' },
  jobType: { driver: 'Sopir', conductor: 'Kondektur', mechanic: 'Mekanik', office: 'Kantor' },
  duty: { driver: 'Sopir', conductor: 'Kondektur' },
  contract: { permanent: 'Tetap', fixed_term: 'Kontrak' },
  licence: { a: 'SIM A', a_umum: 'SIM A Umum', b1: 'SIM B1', b1_umum: 'SIM B1 Umum', b2: 'SIM B2', b2_umum: 'SIM B2 Umum' },
  component: { allowance: 'Tunjangan', deduction: 'Potongan' },
  calculation: { monthly: 'Per bulan', per_day: 'Per hari hadir', per_trip: 'Per perjalanan' },
  leave: { annual: 'Tahunan', sick: 'Sakit', unpaid: 'Tanpa gaji' },
  leaveStatus: { pending: 'Menunggu', approved: 'Disetujui', rejected: 'Ditolak', cancelled: 'Dibatalkan' },
  payrollStatus: { draft: 'Draf', approved: 'Disetujui', paid: 'Dibayar' },
  facility: {
    ac: 'AC', toilet: 'Toilet', reclining_seat: 'Kursi rebah', leg_rest: 'Sandaran kaki', tv: 'TV', wifi: 'Wi-Fi',
    usb_charger: 'Colokan USB', blanket: 'Selimut', smoking_area: 'Ruang merokok',
  },
};

/** The choices of a form: [{value: 'cash', label: 'Tunai'}, …] */
export const choices = (group) => Object.entries(labels[group]).map(([value, label]) => ({ value, label }));

// waiting: someone still has to do something. good: done. stopped: called off. alert: goes wrong if nobody acts.
const TONES = {
  waiting: ['held', 'pending', 'boarding', 'planned', 'in_progress', 'draft', 'due_soon', 'queued'],
  good: ['paid', 'boarded', 'arrived', 'approved', 'completed', 'sent', 'departed', 'active', 'refunded'],
  stopped: ['cancelled', 'rejected', 'failed'],
  alert: ['refund_needed', 'overdue'],
};

export const tone = (status) => Object.keys(TONES).find((name) => TONES[name].includes(status)) ?? 'quiet';

/** status('bookingStatus', 'paid') shows "Lunas" in its colour. A paid ticket isn't done yet: its passenger must still board. */
export const status = (group, value) => html`<span class="status ${group === 'ticketStatus' && value === 'paid' ? 'quiet' : tone(value)}">${labels[group][value] ?? value}</span>`;
