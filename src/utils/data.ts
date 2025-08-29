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
  prodi: string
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

interface PemberiTtd {
  nip: string;
  uuid: string;
  createdAt: string;
  updatedAt: string | null;
  deletedAt: string | null;
  jabatan: string;
}
export interface SuratKeluar {
  id: number;
  nomor_surat: string;
  lampiran: string;
  hal: string;
  tanggal_surat: string;
  tujuan_surat: string;
  isi_surat: string;
  tembusan: string[];
  ttd_id: string;
  surat_masuk_id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  status: string;
  Komentar: Komentar[];
  Progress: Progress[];
  Lampiran: Lampiran[];
  pemberi_ttd: PemberiTtd;
  surat_masuk: SuratMasuk;
}

interface Komentar {
  id: number;
  id_surat: number;
  komentator: string;
  komentar: string;
  tanggal: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  id_surat_keluar: number | null;
}

export interface User {
  uuid: string;
  name: string;
  email: string;
  HakAkses: HakAkses[];
  Pegawai: Pegawai;
  createdAt: string;
  updatedAt: string | null;
  deletedAt: string | null;
}

export interface Mahasiswa {
  nim: string;
  nama: string;
  prodi: string;
  departemen: string;
  tahunMasuk: string;
  jenjang: string;
  semester: number;
  uuid: string;
  user: User;
  createdAt: string;
  updatedAt: string | null;
  deletedAt: string | null;
}

export interface TipeSurat {
  id: string;
  nama_surat: string;
  schema: string;
  createdAt: string;
  updatedAt: string | null;
  deletedAt: string | null;
}

export interface Lampiran {
  id: number;
  id_surat: number;
  id_surat_keluar: number | null;
  link_lampiran: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface Role {
  id: number;
  nama: string;
  createdAt: string;
  updatedAt: string | null;
  deletedAt: string | null;
}

export interface Progress {
  id: number;
  id_surat: number;
  id_surat_keluar: number | null;
  roleId: number;
  status: string;
  keterangan: string;
  tanggal: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  role: Role;
}

export interface SuratMasuk {
  id: number;
  nim_mahasiswa: string;
  tanggal_pengajuan: string;
  tipe_suratId: string;
  status: string;
  keterangan_surat: string;
  keterangan: string;
  information: string;
  surat_generateId: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  mahasiswa: Mahasiswa;
  tipe_surat: TipeSurat;
  SuratKeluar: SuratKeluar[];
  lampirans: Lampiran[];
  progresses: Progress[];
  komentars: Komentar[];
}
