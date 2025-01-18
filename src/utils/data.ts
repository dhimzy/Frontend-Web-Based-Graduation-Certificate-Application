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

export interface Mahasiswa {
  nim: string;
  uuid: string;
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
  komentars: any[];
}

import { Effect, Reducer } from 'umi';

export interface CommentState {
  comments: any[];
  loading: boolean;
}

export interface CommentModelType {
  namespace: 'comment';
  state: CommentState;
  effects: {
    submitComment: Effect;
  };
  reducers: {
    setComments: Reducer<CommentState>;
    setLoading: Reducer<CommentState>;
  };
}

export const CommentModel: CommentModelType = {
  namespace: 'comment',
  state: {
    comments: [],
    loading: false,
  },
  effects: {
    *submitComment({ payload }, { call, put }) {
      try {
        const { id, data } = payload;
        const response = yield call(request, `/v1/pengajuan/${id}/komentar`, {
          method: 'POST',
          data,
        });
        return response;
      } catch (error) {
        throw error;
      }
    },
  },
  reducers: {
    setComments(state, { payload }) {
      return {
        ...state,
        comments: payload,
      };
    },
    setLoading(state, { payload }) {
      return {
        ...state,
        loading: payload,
      };
    },
  },
};
