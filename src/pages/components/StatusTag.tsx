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
    color: 'processing',
    text: 'Verifikasi Supervisor Akademik',
  },
  MENUNGGU_VERIFIKASI_SUPERVISOR_AKADEMIK: {
    color: 'processing',
    text: 'Verifikasi Supervisor Akademik'
  },
  PERLU_DIREVISI_SUPERVISOR_AKADEMIK: {
    color: 'warning',
    text: 'Revisi Supervisor Akademik'
  },
  DISETUJUI_SUPERVISOR_AKADEMIK: {
    color: 'success',
    text: 'Disetujui Supervisor Akademik'
  },
  DITOLAK_SUPERVISOR_AKADEMIK: {
    color: 'error',
    text: 'Ditolak Supervisor Akademik'
  },

  // Supervisor Kemahasiswaan
  SURAT_KELUAR_MENUNGGU_VERIFIKASI_SUPERVISOR_KEMAHASISWAAN: {
    color: 'processing',
    text: 'Verifikasi Supervisor Kemahasiswaan'
  },
  MENUNGGU_VERIFIKASI_SUPERVISOR_KEMAHASISWAAN: {
    color: 'processing',
    text: 'Verifikasi Supervisor Kemahasiswaan'
  },
  PERLU_DIREVISI_SUPERVISOR_KEMAHASISWAAN: {
    color: 'warning',
    text: 'Revisi Supervisor Kemahasiswaan'
  },
  DISETUJUI_SUPERVISOR_KEMAHASISWAAN: {
    color: 'success',
    text: 'Disetujui Supervisor Kemahasiswaan'
  },
  DITOLAK_SUPERVISOR_KEMAHASISWAAN: {
    color: 'error',
    text: 'Ditolak Supervisor Kemahasiswaan'
  },

  // Dekan
  SURAT_KELUAR_MENUNGGU_VERIFIKASI_DEKAN: {
    color: 'processing',
    text: 'Verifikasi Dekan'
  },
  MENUNGGU_VERIFIKASI_DEKAN: {
    color: 'processing',
    text: 'Verifikasi Dekan'
  },
  PERLU_DIREVISI_DEKAN: {
    color: 'warning',
    text: 'Revisi Dekan'
  },
  DISETUJUI_DEKAN: {
    color: 'success',
    text: 'Disetujui Dekan'
  },
  DITOLAK_DEKAN: {
    color: 'error',
    text: 'Ditolak Dekan'
  },

  // Wakil Dekan 1
  SURAT_KELUAR_MENUNGGU_VERIFIKASI_WAKIL_DEKAN_1: {
    color: 'processing',
    text: 'Verifikasi Wadek 1'
  },
  MENUNGGU_VERIFIKASI_WAKIL_DEKAN_1: {
    color: 'processing',
    text: 'Verifikasi Wadek 1'
  },
  PERLU_DIREVISI_WAKIL_DEKAN_1: {
    color: 'warning',
    text: 'Revisi Wadek 1'
  },
  DISETUJUI_WAKIL_DEKAN_1: {
    color: 'success',
    text: 'Disetujui Wadek 1'
  },
  DITOLAK_WAKIL_DEKAN_1: {
    color: 'error',
    text: 'Ditolak Wadek 1'
  },

  // Wakil Dekan 2
  SURAT_KELUAR_MENUNGGU_VERIFIKASI_WAKIL_DEKAN_2: {
    color: 'processing',
    text: 'Verifikasi Wadek 2'
  },
  MENUNGGU_VERIFIKASI_WAKIL_DEKAN_2: {
    color: 'processing',
    text: 'Verifikasi Wadek 2'
  },
  PERLU_DIREVISI_WAKIL_DEKAN_2: {
    color: 'warning',
    text: 'Revisi Wadek 2'
  },
  DISETUJUI_WAKIL_DEKAN_2: {
    color: 'success',
    text: 'Disetujui Wadek 2'
  },
  DITOLAK_WAKIL_DEKAN_2: {
    color: 'error',
    text: 'Ditolak Wadek 2'
  },

  // Manajer TU
  SURAT_KELUAR_MENUNGGU_VERIFIKASI_MANAJER_TU: {
    color: 'processing',
    text: 'Verifikasi Manajer TU'
  },
  MENUNGGU_VERIFIKASI_MANAJER_TU: {
    color: 'processing',
    text: 'Verifikasi Manajer TU'
  },
  PERLU_DIREVISI_MANAJER_TU: {
    color: 'warning',
    text: 'Revisi Manajer TU'
  },
  DISETUJUI_MANAJER_TU: {
    color: 'success',
    text: 'Disetujui Manajer TU'
  },
  DITOLAK_MANAJER_TU: {
    color: 'error',
    text: 'Ditolak Manajer TU'
  },

  // Petugas Akademik
  SURAT_KELUAR_MENUNGGU_VERIFIKASI_PETUGAS_AKADEMIK: {
    color: 'processing',
    text: 'Verifikasi Petugas Akademik'
  },
  MENUNGGU_VERIFIKASI_PETUGAS_AKADEMIK: {
    color: 'processing',
    text: 'Verifikasi Petugas Akademik'
  },
  PERLU_DIREVISI_PETUGAS_AKADEMIK: {
    color: 'warning',
    text: 'Revisi Petugas Akademik'
  },
  DISETUJUI_PETUGAS_AKADEMIK: {
    color: 'success',
    text: 'Disetujui Petugas Akademik'
  },
  DITOLAK_PETUGAS_AKADEMIK: {
    color: 'error',
    text: 'Ditolak Petugas Akademik'
  },

  // UPA
  SURAT_KELUAR_MENUNGGU_VERIFIKASI_UPA: {
    color: 'processing',
    text: 'Verifikasi UPA'
  },
  MENUNGGU_VERIFIKASI_UPA: {
    color: 'processing',
    text: 'Verifikasi UPA'
  },
  PERLU_DIREVISI_UPA: {
    color: 'warning',
    text: 'Revisi UPA'
  },
  DISETUJUI_UPA: {
    color: 'success',
    text: 'Disetujui UPA'
  },
  DITOLAK_UPA: {
    color: 'error',
    text: 'Ditolak UPA'
  },

  // Pemohon
  MENUNGGU_VERIFIKASI_PEMOHON: {
    color: 'processing',
    text: 'Verifikasi Pemohon'
  },
  PERLU_DIREVISI_PEMOHON: {
    color: 'warning',
    text: 'Revisi Pemohon'
  },
  DISETUJUI_PEMOHON: {
    color: 'success',
    text: 'Disetujui Pemohon'
  },
  DITOLAK_PEMOHON: {
    color: 'error',
    text: 'Ditolak Pemohon'
  },

  // Petugas TU
  MENUNGGU_VERIFIKASI_PETUGAS_TU: {
    color: 'processing',
    text: 'Verifikasi Petugas TU'
  },
  PERLU_DIREVISI_PETUGAS_TU: {
    color: 'warning',
    text: 'Revisi Petugas TU'
  },
  DISETUJUI_PETUGAS_TU: {
    color: 'success',
    text: 'Disetujui Petugas TU'
  },
  DITOLAK_PETUGAS_TU: {
    color: 'error',
    text: 'Ditolak Petugas TU'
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
