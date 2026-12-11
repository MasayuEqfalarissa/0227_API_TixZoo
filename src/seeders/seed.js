const bcrypt = require('bcryptjs');
const { sequelize, User, Ticket, Zone, Satwa } = require('../models');

const seed = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync();

    // 1. Akun Admin (hanya email + password, tanpa nama dan no. telepon)
    const passwordHash = await bcrypt.hash('admin123', 10);
    await User.findOrCreate({
      where: { email: 'admin@tixzoo.id' },
      defaults: {
        password: passwordHash,
        role: 'Admin'
      }
    });
    console.log('Akun admin siap');

    // 2. Tiket (hanya Anak dan Dewasa)
    const daftarTiket = [
      { jenis_tiket: 'Anak', harga: 30000, kuota_harian: 150 },
      { jenis_tiket: 'Dewasa', harga: 50000, kuota_harian: 200 }
    ];
    for (const tiket of daftarTiket) {
      await Ticket.findOrCreate({
        where: { jenis_tiket: tiket.jenis_tiket },
        defaults: tiket
      });
    }
    console.log('Data tiket siap');

    // 3. Zona beserta satwanya
    const daftarZona = [
      {
        nama_zona: 'Zona Afrika',
        deskripsi: 'Area satwa khas savana Afrika.',
        jam_operasional: '08.00 - 16.00',
        jadwal_atraksi: 'Pemberian makan singa pukul 10.00',
        satwa: [
          { nama_satwa: 'Singa Afrika', jenis_satwa: 'Mamalia', deskripsi_satwa: 'Kucing besar pemangsa dari savana Afrika.' },
          { nama_satwa: 'Jerapah', jenis_satwa: 'Mamalia', deskripsi_satwa: 'Hewan berleher panjang pemakan daun.' }
        ]
      },
      {
        nama_zona: 'Zona Reptil',
        deskripsi: 'Area berbagai jenis reptil.',
        jam_operasional: '08.00 - 16.00',
        jadwal_atraksi: 'Edukasi reptil pukul 13.00',
        satwa: [
          { nama_satwa: 'Komodo', jenis_satwa: 'Reptil', deskripsi_satwa: 'Kadal terbesar di dunia, satwa endemik Indonesia.' },
          { nama_satwa: 'Ular Sanca', jenis_satwa: 'Reptil', deskripsi_satwa: 'Ular besar tidak berbisa yang melilit mangsanya.' }
        ]
      },
      {
        nama_zona: 'Zona Burung',
        deskripsi: 'Area berbagai jenis burung.',
        jam_operasional: '08.00 - 16.00',
        jadwal_atraksi: 'Pertunjukan burung pukul 11.00',
        satwa: [
          { nama_satwa: 'Merak Hijau', jenis_satwa: 'Burung', deskripsi_satwa: 'Burung dengan ekor indah berwarna hijau keemasan.' },
          { nama_satwa: 'Kakatua Jambul Kuning', jenis_satwa: 'Burung', deskripsi_satwa: 'Burung berbulu putih dengan jambul kuning.' }
        ]
      }
    ];

    for (const data of daftarZona) {
      const { satwa, ...dataZona } = data;
      const [zona] = await Zone.findOrCreate({
        where: { nama_zona: dataZona.nama_zona },
        defaults: dataZona
      });

      for (const s of satwa) {
        await Satwa.findOrCreate({
          where: { nama_satwa: s.nama_satwa, zone_id: zona.zone_id },
          defaults: { ...s, zone_id: zona.zone_id }
        });
      }
    }
    console.log('Data zona dan satwa siap');

    console.log('Seeder selesai');
  } catch (error) {
    console.error('Seeder gagal:', error.message);
  } finally {
    await sequelize.close();
  }
};

seed();