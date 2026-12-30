// Every page: its address, its file, and who may open it. An owner may open every page.
// group and nav: its place and its name in the menu; a page without nav is opened from another page.
// employee: only for accounts that belong to an employee. feature: only when that outside service is set up (GET /v1/features).

const STAFF = ['ticketing', 'mechanic', 'hr', 'driver'];
const page = (file, name = 'default') => () => import(`./pages/${file}.js`).then((module) => module[name]);

export const routes = [
  { path: '/', group: '', nav: 'Hari ini', roles: STAFF, load: page('today') },

  { path: '/sell', group: 'Loket', nav: 'Jual tiket', roles: ['ticketing'], load: page('sell', 'searchPage') },
  { path: '/sell/:tripId', roles: ['ticketing'], load: page('sell', 'seatsPage') },
  { path: '/bookings', group: 'Loket', nav: 'Booking', roles: ['ticketing'], load: page('bookings') },
  { path: '/bookings/:id', roles: ['ticketing'], load: page('booking') },
  { path: '/trips', group: 'Loket', nav: 'Perjalanan', roles: ['ticketing'], load: page('trips') },
  { path: '/trips/:id', roles: ['ticketing', 'driver'], load: page('trip') },
  { path: '/online-payments', group: 'Loket', nav: 'Pembayaran online', roles: ['ticketing'], feature: 'online_payments', load: page('online-payments') },

  { path: '/buses', group: 'Armada', nav: 'Bus', roles: ['mechanic', 'ticketing'], load: page('buses') },
  { path: '/buses/:id', roles: ['mechanic', 'ticketing'], load: page('bus') },
  { path: '/documents', group: 'Armada', nav: 'Dokumen', roles: ['mechanic'], load: page('documents') },
  { path: '/services', group: 'Armada', nav: 'Servis berkala', roles: ['mechanic'], load: page('services') },
  { path: '/work-orders', group: 'Armada', nav: 'Perintah kerja', roles: ['mechanic'], load: page('work-orders') },
  { path: '/work-orders/:id', roles: ['mechanic'], load: page('work-order') },
  { path: '/parts', group: 'Armada', nav: 'Suku cadang', roles: ['mechanic'], load: page('parts') },
  { path: '/parts/:id', roles: ['mechanic'], load: page('part') },

  { path: '/employees', group: 'Karyawan', nav: 'Data karyawan', roles: ['hr'], load: page('employees') },
  { path: '/employees/:id', roles: ['hr'], load: page('employee') },
  { path: '/roster', group: 'Karyawan', nav: 'Jadwal & absensi', roles: ['hr'], load: page('roster') },
  { path: '/leaves', group: 'Karyawan', nav: 'Cuti', roles: ['hr'], load: page('leaves') },
  { path: '/payrolls', group: 'Karyawan', nav: 'Penggajian', roles: ['hr'], load: page('payrolls') },
  { path: '/payrolls/:id', roles: ['hr'], load: page('payroll') },
  { path: '/positions', group: 'Karyawan', nav: 'Jabatan', roles: ['hr'], load: page('positions') },
  { path: '/shifts', group: 'Karyawan', nav: 'Shift', roles: ['hr'], load: page('shifts') },

  { path: '/my/trips', group: 'Saya', nav: 'Perjalanan saya', roles: STAFF, employee: true, load: page('my-trips') },
  { path: '/my/attendance', group: 'Saya', nav: 'Absensi saya', roles: STAFF, employee: true, load: page('my-attendance') },
  { path: '/my/leaves', group: 'Saya', nav: 'Cuti saya', roles: STAFF, employee: true, load: page('my-leaves') },
  { path: '/my/payslips', group: 'Saya', nav: 'Slip gaji', roles: STAFF, employee: true, load: page('my-payslips') },

  { path: '/reports', group: 'Perusahaan', nav: 'Laporan', roles: ['ticketing', 'mechanic'], load: page('reports') },
  { path: '/routes', group: 'Perusahaan', nav: 'Rute & tarif', roles: ['ticketing'], load: page('routes') },
  { path: '/routes/:id', roles: ['ticketing'], load: page('route') },
  { path: '/bus-types', group: 'Perusahaan', nav: 'Tipe bus', roles: [], load: page('bus-types') },
  { path: '/places', group: 'Perusahaan', nav: 'Kota & terminal', roles: [], load: page('places') },
  { path: '/users', group: 'Perusahaan', nav: 'Akun', roles: [], load: page('users') },
  { path: '/setting', group: 'Perusahaan', nav: 'Pengaturan', roles: [], load: page('setting') },

  { path: '/notifications', roles: STAFF, load: page('notifications') },
  { path: '/account', roles: STAFF, load: page('account') },
];
