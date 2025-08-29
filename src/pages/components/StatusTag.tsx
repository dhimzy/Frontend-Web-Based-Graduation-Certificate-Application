import { Tag } from 'antd';
import React from 'react';

type StatusConfig = {
  color: string;
  text: string;
  description?: string;
};

const statusConfig: Record<string, StatusConfig> = {
  // General Status
  DISETUJUI: { color: 'green', text: 'Disetujui' },
  DITOLAK: { color: 'red', text: 'Ditolak' },
  ANTREAN: { color: 'orange', text: 'Dalam Antrean' },
  REVISI: { color: 'red', text: 'Perlu Revisi' },
  PENOMORAN: { color: 'orange', text: 'Proses Penomoran' },
  TOLAK: { color: 'red', text: 'Ditolak' },
  TERBIT: { color: 'green', text: 'Terbit' },
  MENUNGGU_LAMPIRAN_TANDA_TANGAN: { color: 'orange', text: 'Menunggu Tanda Tangan' },

  // Supervisor Akademik
  SURAT_KELUAR_MENUNGGU_VERIFIKASI_SUPERVISOR_AKADEMIK: {
    color: 'orange',
    text: 'Verifikasi Supervisor Akademik',
  },
  MENUNGGU_VERIFIKASI_SUPERVISOR_AKADEMIK: {
    color: 'orange',
    text: 'Verifikasi Supervisor Akademik'
  },
  PERLU_DIREVISI_SUPERVISOR_AKADEMIK: {
    color: 'orange',
    text: 'Revisi Supervisor Akademik'
  },
  DISETUJUI_SUPERVISOR_AKADEMIK: {
    color: 'green',
    text: 'Disetujui Supervisor Akademik'
  },
  DITOLAK_SUPERVISOR_AKADEMIK: {
    color: 'red',
    text: 'Ditolak Supervisor Akademik'
  },

  // Supervisor Kemahasiswaan
  SURAT_KELUAR_MENUNGGU_VERIFIKASI_SUPERVISOR_KEMAHASISWAAN: {
    color: 'orange',
    text: 'Verifikasi Supervisor Kemahasiswaan'
  },
  MENUNGGU_VERIFIKASI_SUPERVISOR_KEMAHASISWAAN: {
    color: 'orange',
    text: 'Verifikasi Supervisor Kemahasiswaan'
  },
  PERLU_DIREVISI_SUPERVISOR_KEMAHASISWAAN: {
    color: 'orange',
    text: 'Revisi Supervisor Kemahasiswaan'
  },
  DISETUJUI_SUPERVISOR_KEMAHASISWAAN: {
    color: 'green',
    text: 'Disetujui Supervisor Kemahasiswaan'
  },
  DITOLAK_SUPERVISOR_KEMAHASISWAAN: {
    color: 'red',
    text: 'Ditolak Supervisor Kemahasiswaan'
  },

  // Dekan
  SURAT_KELUAR_MENUNGGU_VERIFIKASI_DEKAN: {
    color: 'orange',
    text: 'Verifikasi Dekan'
  },
  MENUNGGU_VERIFIKASI_DEKAN: {
    color: 'orange',
    text: 'Verifikasi Dekan'
  },
  PERLU_DIREVISI_DEKAN: {
    color: 'orange',
    text: 'Revisi Dekan'
  },
  DISETUJUI_DEKAN: {
    color: 'green',
    text: 'Disetujui Dekan'
  },
  DITOLAK_DEKAN: {
    color: 'red',
    text: 'Ditolak Dekan'
  },

  // Wakil Dekan 1
  SURAT_KELUAR_MENUNGGU_VERIFIKASI_WAKIL_DEKAN_1: {
    color: 'orange',
    text: 'Verifikasi Wadek 1'
  },
  MENUNGGU_VERIFIKASI_WAKIL_DEKAN_1: {
    color: 'orange',
    text: 'Verifikasi Wadek 1'
  },
  PERLU_DIREVISI_WAKIL_DEKAN_1: {
    color: 'orange',
    text: 'Revisi Wadek 1'
  },
  DISETUJUI_WAKIL_DEKAN_1: {
    color: 'green',
    text: 'Disetujui Wadek 1'
  },
  DITOLAK_WAKIL_DEKAN_1: {
    color: 'red',
    text: 'Ditolak Wadek 1'
  },

  // Wakil Dekan 2
  SURAT_KELUAR_MENUNGGU_VERIFIKASI_WAKIL_DEKAN_2: {
    color: 'orange',
    text: 'Verifikasi Wadek 2'
  },
  MENUNGGU_VERIFIKASI_WAKIL_DEKAN_2: {
    color: 'orange',
    text: 'Verifikasi Wadek 2'
  },
  PERLU_DIREVISI_WAKIL_DEKAN_2: {
    color: 'orange',
    text: 'Revisi Wadek 2'
  },
  DISETUJUI_WAKIL_DEKAN_2: {
    color: 'green',
    text: 'Disetujui Wadek 2'
  },
  DITOLAK_WAKIL_DEKAN_2: {
    color: 'red',
    text: 'Ditolak Wadek 2'
  },

  // Manajer TU
  SURAT_KELUAR_MENUNGGU_VERIFIKASI_MANAJER_TU: {
    color: 'orange',
    text: 'Verifikasi Manajer TU'
  },
  MENUNGGU_VERIFIKASI_MANAJER_TU: {
    color: 'orange',
    text: 'Verifikasi Manajer TU'
  },
  PERLU_DIREVISI_MANAJER_TU: {
    color: 'orange',
    text: 'Revisi Manajer TU'
  },
  DISETUJUI_MANAJER_TU: {
    color: 'green',
    text: 'Disetujui Manajer TU'
  },
  DITOLAK_MANAJER_TU: {
    color: 'red',
    text: 'Ditolak Manajer TU'
  },

  // Petugas Akademik
  SURAT_KELUAR_MENUNGGU_VERIFIKASI_PETUGAS_AKADEMIK: {
    color: 'orange',
    text: 'Verifikasi Petugas Akademik'
  },
  MENUNGGU_VERIFIKASI_PETUGAS_AKADEMIK: {
    color: 'orange',
    text: 'Verifikasi Petugas Akademik'
  },
  PERLU_DIREVISI_PETUGAS_AKADEMIK: {
    color: 'orange',
    text: 'Revisi Petugas Akademik'
  },
  DISETUJUI_PETUGAS_AKADEMIK: {
    color: 'green',
    text: 'Disetujui Petugas Akademik'
  },
  DITOLAK_PETUGAS_AKADEMIK: {
    color: 'red',
    text: 'Ditolak Petugas Akademik'
  },

  // UPA
  SURAT_KELUAR_MENUNGGU_VERIFIKASI_UPA: {
    color: 'orange',
    text: 'Verifikasi UPA'
  },
  MENUNGGU_VERIFIKASI_UPA: {
    color: 'orange',
    text: 'Verifikasi UPA'
  },
  PERLU_DIREVISI_UPA: {
    color: 'orange',
    text: 'Revisi UPA'
  },
  DISETUJUI_UPA: {
    color: 'green',
    text: 'Disetujui UPA'
  },
  DITOLAK_UPA: {
    color: 'red',
    text: 'Ditolak UPA'
  },

  // Pemohon
  MENUNGGU_VERIFIKASI_PEMOHON: {
    color: 'orange',
    text: 'Verifikasi Pemohon'
  },
  PERLU_DIREVISI_PEMOHON: {
    color: 'orange',
    text: 'Revisi Pemohon'
  },
  DISETUJUI_PEMOHON: {
    color: 'green',
    text: 'Disetujui Pemohon'
  },
  DITOLAK_PEMOHON: {
    color: 'red',
    text: 'Ditolak Pemohon'
  },

  // Petugas TU
  MENUNGGU_VERIFIKASI_PETUGAS_TU: {
    color: 'orange',
    text: 'Verifikasi Petugas TU'
  },
  PERLU_DIREVISI_PETUGAS_TU: {
    color: 'orange',
    text: 'Revisi Petugas TU'
  },
  DISETUJUI_PETUGAS_TU: {
    color: 'green',
    text: 'Disetujui Petugas TU'
  },
  DITOLAK_PETUGAS_TU: {
    color: 'red',
    text: 'Ditolak Petugas TU'
  },

  //Sekretaris Kadep
  MENUNGGU_VERIFIKASI_SEKRETARIS_KADEP: {
    color: 'orange',
    text: 'Verifikasi Sekretaris Kadep'
  },
  PERLU_DIREVISI_SEKRETARIS_KADEP: {
    color: 'orange',
    text: 'Revisi Sekretaris Kadep'
  },
  DISETUJUI_SEKRETARIS_KADEP: {
    color: 'green',
    text: 'Disetujui Sekretaris Kadep'
  },
  DITOLAK_SEKRETARIS_KADEP: {
    color: 'red',
    text: 'Ditolak Sekretaris Kadep'
  },

  //Sekretaris Kadep
  MENUNGGU_VERIFIKASI_ADMIN_DEPARTEMEN: {
    color: 'orange',
    text: 'Verifikasi Admin Departemen'
  },
  PERLU_DIREVISI_ADMIN_DEPARTEMEN: {
    color: 'orange',
    text: 'Revisi Admin Departemen'
  },
  DISETUJUI_ADMIN_DEPARTEMEN: {
    color: 'green',
    text: 'Disetujui Admin Departemen'
  },
  DITOLAK_ADMIN_DEPARTEMEN: {
    color: 'red',
    text: 'Ditolak Admin Departemen'
  },

  //Ketua Departemen (Kadep)
  MENUNGGU_VERIFIKASI_KADEP: {
    color: 'orange',
    text: 'Verifikasi Kadep'
  },
  PERLU_DIREVISI_KADEP: {
    color: 'orange',
    text: 'Revisi Kadep'
  },
  DISETUJUI_KADEP: {
    color: 'green',
    text: 'Disetujui Kadep'
  },
  DITOLAK_KADEP: {
    color: 'red',
    text: 'Ditolak Kadep'
  },
};

export const getStatusTag = (status: string) => {
  const config = statusConfig[status] || {
    color: 'default',
    text: status.split('_').map(word =>
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ')
  };

  return <Tag color={config.color}>{config.text}</Tag>;
};
