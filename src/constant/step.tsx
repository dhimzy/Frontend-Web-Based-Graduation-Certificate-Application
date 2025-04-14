import { SuratMasuk } from "@/utils/data";

export const checkIncompleteData = (data) => {
  const requiredFields = ['nim', 'departemen', 'jenjang', 'prodi', 'tahunMasuk'];
  return requiredFields.some(field => !data[field] || data[field] === '');
};

export const getCurrentStep = (tipeSurat?: string, suratMasuk?: SuratMasuk) => {
  if (!suratMasuk) return 0;

  // Proses untuk tipe surat ak8
  if (tipeSurat === 'ak8') {
    if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_ADMIN_DEPARTEMEN') {
      return 1;
    } else if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_KADEP') {
      return 2;
    } else if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_MANAJER_TU') {
      return 3;
    } else if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_SUPERVISOR_AKADEMIK') {
      return 4;
    } else if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_PETUGAS_AKADEMIK') {
      return 5;
    } else if (suratMasuk.status === 'DISETUJUI') {
      return 6;
    } else if (suratMasuk.status === 'DITOLAK') {
      const lastProgress = suratMasuk?.progresses[0];
      if (lastProgress?.roleId === 24) {
        return 0;
      } else if (lastProgress?.roleId === 25) {
        return 1;
      } else {
        return 0;
      }
    } else {
      return 0;
    }
  }
  // Proses untuk tipe surat ak15
  else if (tipeSurat === 'ak15') {
    if (suratMasuk.status === 'DISETUJUI_PEMOHON') {
      return 0;
    } else if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_DOSEN_PEMBIMBING') {
      return 1;
    } else if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_DOSEN_KOORDINATOR') {
      return 2;
    } else if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_ADMIN_DEPARTEMEN') {
      return 3;
    } else if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_KAPRODI') {
      return 4;
    } else if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_MANAJER_TU') {
      return 5;
    } else if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_SUPERVISOR_AKADEMIK') {
      return 6;
    } else if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_PETUGAS_AKADEMIK') {
      return 7;
    } else if (suratMasuk.status === 'SURAT_KELUAR_MENUNGGU_VERIFIKASI_SUPERVISOR_AKADEMIK') {
      return 8;
    } else if (suratMasuk.status === 'SURAT_KELUAR_MENUNGGU_VERIFIKASI_MANAJER_TU') {
      return 9;
    } else if (suratMasuk.status === 'SURAT_KELUAR_MENUNGGU_VERIFIKASI_WAKIL_DEKAN_1') {
      return 10;
    } else if (suratMasuk.status === 'PENOMORAN') {
      return 11;
    } else if (suratMasuk.status === 'DISETUJUI') {
      return 12;
    } else if (suratMasuk.status === 'DITOLAK') {
      const lastProgress = suratMasuk?.progresses[0];
      if (lastProgress?.roleId === 2) {
        return 4;
      } else if (lastProgress?.roleId === 8) {
        return 6;
      } else {
        return 0;
      }
    } else {
      return 0;
    }
  }
  // Proses untuk tipe surat srb
  else if (tipeSurat === 'srb') {
    if (suratMasuk.status === 'DISETUJUI_PEMOHON') {
      return 0;
    } else if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_SUPERVISOR_AKADEMIK') {
      return 1;
    } else if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_PETUGAS_AKADEMIK') {
      return 2;
    } else if (suratMasuk.status === 'SURAT_KELUAR_MENUNGGU_VERIFIKASI_SUPERVISOR_AKADEMIK') {
      return 3;
    } else if (suratMasuk.status === 'SURAT_KELUAR_MENUNGGU_VERIFIKASI_MANAJER_TU') {
      return 4;
    } else if (suratMasuk.status === 'SURAT_KELUAR_MENUNGGU_VERIFIKASI_WAKIL_DEKAN_1') {
      return 5;
    } else if (suratMasuk.status === 'PENOMORAN') {
      return 6;
    } else if (suratMasuk.status === 'DISETUJUI') {
      return 7;
    } else if (suratMasuk.status === 'DITOLAK') {
      const lastProgress = suratMasuk?.progresses[0];
      if (lastProgress?.roleId === 2) {
        return 4;
      } else if (lastProgress?.roleId === 8) {
        return 6;
      } else {
        return 0;
      }
    } else {
      return 0;
    }
  }
};

export const ak8Steps = [
  {
    title: "Mahasiswa",
    description: "Pengajuan Berkas AK008",
    status: "MENUNGGU_VERIFIKASI_ADMIN_DEPARTEMEN",
    roleId: 1,
  },
  {
    title: "Admin Departemen",
    description: "Verifikasi Berkas AK008 oleh Admin Departemen",
    status: "MENUNGGU_VERIFIKASI_ADMIN_DEPARTEMEN",
    roleId: 24,
  },
  {
    title: "Kadep",
    description: "Verifikasi Berkas AK008 oleh Kadep",
    status: "MENUNGGU_VERIFIKASI_KADEP",
    roleId: 25,
  },
  {
    title: "Manajer TU",
    description: "Verifikasi Berkas AK008 oleh Manajer Tata Usaha",
    status: "MENUNGGU_VERIFIKASI_MANAJER_TU",
    roleId: 8,
  },
  {
    title: "Supervisor Akademik",
    description: "Verifikasi Berkas AK008 oleh Supervisor Akademik",
    status: "MENUNGGU_VERIFIKASI_SUPERVISOR_AKADEMIK",
    roleId: 2,
  },
  {
    title: "Staff Akademik",
    description: "SKL diproses oleh Petugas Akademik",
    status: "MENUNGGU_VERIFIKASI_PETUGAS_AKADEMIK",
    roleId: 9,
  },
  {
    title: "Mahasiswa",
    description: "Surat Keterangan Lulus Dapat Diambil",
    roleId: 1,
  },
];

export const Ak15Steps = [
  {
    title: "Mahasiswa",
    description: "Pengajuan Berkas AK15",
    status: "DISETUJUI_PEMOHON",
    roleId: 1,
  },
  {
    title: "Dosen Pembimbing",
    description: "Verifikasi Laporan",
    status: "DISETUJUI_DOSEN_PEMBIMBING",
    roleId: 21,
  },
  {
    title: "Dosen Koordinator",
    description: "Verifikasi Laporan",
    status: "DISETUJUI_DOSEN_KOORDINATOR",
    roleId: 22,
  },
  {
    title: "Petugas Akademik Prodi/Departemen",
    description: "Verifikasi Laporan",
    status: "DISETUJUI_ADMIN_DEPARTEMEN",
    roleId: 24,
  },
  {
    title: "Ketua Prodi",
    description: "Verifikasi Laporan",
    status: "DISETUJUI_KAPRODI",
    roleId: 23,
  },
  {
    title: "Manajer Tata Usaha",
    description: "Verifikasi Berkas AK15 oleh Manajer Tata Usaha",
    status: "DISETUJUI_SUPERVISOR_AKADEMIK",
    roleId: 2,
  },
  {
    title: "Supervisor Akademik",
    description: "Verifikasi Berkas AK15 oleh Supervisor Akademik",
    status: "DISETUJUI_SUPERVISOR_AKADEMIK",
    roleId: 2,
  },
  {
    title: "Petugas Akademik",
    description: "Pembuatan Surat Pengantar oleh Petugas Akademik",
    status: "DISETUJUI",
    roleId: 9,
  },
  {
    title: "Supervisor Akademik",
    description: "Verifikasi Surat Pengantar oleh Supervisor Akademik",
    status: "DISETUJUI",
    roleId: 2,
  },
  {
    title: "Manajer TU",
    description: "Verifikasi Surat Pengantar oleh Manajer Tata Usaha",
    status: "DISETUJUI",
    roleId: 8,
  },
  {
    title: "Wakil Dekan I",
    description: "Persetujuan Wakil Dekan I",
    status: "DISETUJUI",
    roleId: 6,
  },
  {
    title: "UPA",
    description: "Pemberian Nomor Surat Pengantar oleh UPA",
    status: "DISETUJUI",
    roleId: 10,
  },
  {
    title: "Mahasiswa",
    description: "Surat Dapat Diunduh",
    status: "DISETUJUI",
    roleId: 1,
  },
];

export const srbSteps = [
  {
    title: "Mahasiswa",
    description: "Pengajuan Form Rekomendasi Beasiswa",
    status: 'DISETUJUI_PEMOHON',
    roleId: 1
  },
  {
    title: "Supervisor Akademik",
    description: "Verifikasi Form Rekomendasi Beasiswa oleh Supervisor Akademik",
    status: 'DISETUJUI_SUPERVISOR_AKADEMIK',
    roleId: 2
  },
  {
    title: "Petugas Akademik",
    description: "Pembuatan Surat Rekomendasi Beasiswa oleh Petugas Akademik",
    status: 'DISETUJUI',
    roleId: 9
  },
  {
    title: "Supervisor Akademik",
    description: "Verifikasi Surat Rekomendasi Beasiswa oleh Supervisor Akademik",
    status: 'DISETUJUI',
    roleId: 2
  },
  {
    title: "Manajer TU",
    description: "Verifikasi Surat Pengantar oleh Manajer Tata Usaha",
    status: 'DISETUJUI',
    roleId: 8
  },
  {
    title: "Wakil Dekan I",
    description: "Persetujuan Wakil Dekan I",
    status: 'DISETUJUI',
    roleId: 6
  },
  {
    title: "UPA",
    description: "Pemberian Nomor Surat Rekomendasi Beasiswa oleh UPA",
    status: 'DISETUJUI',
    roleId: 10
  },
  {
    title: "Mahasiswa",
    description: "Surat Dapat Diunduh",
    roleId: 1
  }
];
