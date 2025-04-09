import { SuratMasuk } from "@/utils/data";

export const getCurrentStep = (tipeSurat?: string, suratMasuk?: SuratMasuk) => {
  if (!suratMasuk) return 0;
  if (tipeSurat === 'ak15') {
    if (suratMasuk.status === 'DISETUJUI_PEMOHON') {
      return 0;
    } else if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_DOSEN_PEMBIMBING') {
      return 1;
    } else if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_DOSEN_KOORDINATOR') {
      return 2;
    } else if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_KAPRODI') {
      return 3;
    } else if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_MANAJER_TU') {
      return 4;
    } else if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_SUPERVISOR_AKADEMIK') {
      return 5;
    } else if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_PETUGAS_AKADEMIK') {
      return 6;
    } else if (suratMasuk.status === 'SURAT_KELUAR_MENUNGGU_VERIFIKASI_SUPERVISOR_AKADEMIK') {
      return 7;
    } else if (suratMasuk.status === 'SURAT_KELUAR_MENUNGGU_VERIFIKASI_MANAJER_TU') {
      return 8;
    } else if (suratMasuk.status === 'SURAT_KELUAR_MENUNGGU_VERIFIKASI_WAKIL_DEKAN_1') {
      return 9;
    } else if (suratMasuk.status === 'PENOMORAN') {
      return 10;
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
  } else if (tipeSurat === 'ak8') {
    return 3;
  } else if (tipeSurat === 'srb') {
    return 4;
  }
};

export const Ak15Steps = [
  {
    title: "Mahasiswa",
    description: "Pengajuan Berkas AK15",
    status: 'DISETUJUI_PEMOHON',
    roleId: 1
  },
  {
    title: "Dosen Pembimbing",
    description: "Verifikasi Laporan",
    status: 'DISETUJUI_DOSEN_PEMBIMBING',
    roleId: 21
  },
  {
    title: "Dosen Koordinator",
    description: "Verifikasi Laporan",
    status: 'DISETUJUI_DOSEN_KOORDINATOR',
    roleId: 22
  },
  {
    title: "Ketua Departemen",
    description: "Verifikasi Laporan",
    status: 'DISETUJUI_KAPRODI',
    roleId: 23
  },
  {
    title: "Manajer Tata Usaha",
    description: "Verifikasi Berkas AK15 oleh Manajer Tata Usaha",
    status: 'DISETUJUI_SUPERVISOR_AKADEMIK',
    roleId: 2
  },
  {
    title: "Supervisor Akademik",
    description: "Verifikasi Berkas AK15 oleh Supervisor Akademik",
    status: 'DISETUJUI_SUPERVISOR_AKADEMIK',
    roleId: 2
  },
  {
    title: "Petugas Akademik",
    description: "Pembuatan Surat Pengantar oleh Petugas Akademik",
    status: 'DISETUJUI',
    roleId: 9
  },
  {
    title: "Supervisor Akademik",
    description: "Verifikasi Surat Pengantar oleh Supervisor Akademik",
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
    description: "Pemberian Nomor Surat Pengantar oleh UPA",
    status: 'DISETUJUI',
    roleId: 10
  },
  {
    title: "Mahasiswa",
    description: "Surat Dapat Diunduh",
    status: 'DISETUJUI',
    roleId: 1
  }
];

export const ak8Steps = [
  {
    title: "Mahasiswa",
    description: "Pengajuan Berkas AK.008",
    status: 'DISETUJUI_PEMOHON',
    roleId: 1
  },
  {
    title: "Admin Departemen",
    description: "Verif Data",
    status: 'DISETUJUI_ADMIN_DEPARTEMEN',
    roleId: 25
  },
  {
    title: "Ketua Departemen",
    description: "Verif Data",
    status: 'DISETUJUI_KETUA_DEPARTEMEN',
    roleId: 24
  },
  {
    title: "Manajer Tata Usaha",
    description: "Verifikasi Berkas",
    status: 'DISETUJUI_MANAJER_TU',
    roleId: 2
  },
  {
    title: "Supervisor Akademik",
    description: "Verifikasi Berkas AK.008 oleh Supervisor Akademik",
    status: 'DISETUJUI_SUPERVISOR_AKADEMIK',
    roleId: 2
  },
  {
    title: "Petugas Akademik",
    description: "Pembuatan Surat Keterangan Lulus oleh Petugas Akademik",
    status: 'DISETUJUI',
    roleId: 9
  },
  {
    title: "Mahasiswa",
    description: "Surat Dapat Diunduh",
    status: 'SELESAI',
    roleId: 1
  }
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
