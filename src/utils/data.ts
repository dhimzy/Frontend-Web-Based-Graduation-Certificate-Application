export interface PaginationParams {
  page: number;
  size: number;
}

export interface RoleRef {
  id: number;
  nama: string;
  createdAt: string;
  updatedAt: string | null;
  deletedAt: string | null;
}

export interface HakAkses {
  id: number;
  uuid: string;
  role: number;
  createdAt: string;
  updatedAt: string | null;
  deletedAt: string | null;
  roleRef: RoleRef;
}

export interface Pegawai {
  nip: string;
  uuid: string;
  jabatan: string;
  createdAt: string;
  updatedAt: string | null;
  deletedAt: string | null;
}

export interface SignerOption {
  uuid: string;
  name: string;
  email: string;
  password: string;
  createdAt: string;
  updatedAt: string | null;
  deletedAt: string | null;
  Pegawai: Pegawai;
  HakAkses: HakAkses[];
}

export interface SuratKeluar {
  id: number;
  no_surat: string;
  tanggal_surat: string;
  hal: string;
  lampiran: string;
  tujuan_surat: string[];
  isi_surat: string;
  tembusan: string[];
  status: string;
  pemberi_tanda_tangan: string;
  nomor_agenda?: string;
  tracking: TrackingItem[];
}

export interface TrackingItem {
  status: string;
  timestamp: string;
  actor: string;
  notes?: string;
}
