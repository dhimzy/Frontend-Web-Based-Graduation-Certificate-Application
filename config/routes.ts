import access from "@/access";
import component from "@/locales/bn-BD/component";

// config/routes.ts
export default [
  {
    path: '/user',
    layout: false,
    routes: [
      {
        name: 'login',
        path: '/user/login',
        component: './user/login',
      },
      {
        name: 'register',
        path: '/user/register',
        component: './user/register',
      }
    ],
  },
  {
    path: '/tracking/:id',
    layout: false,
    component: './tracking',
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    icon: 'DashboardOutlined',
    component: './dashboard/persuratan',
  },
  {
    path: '/persuratan',
    name: 'Persuratan',
    icon: 'FormOutlined',
    access: 'isPemohon',
    routes: [
      {
        path: '/persuratan/pengajuan-pkl-survey-penelitian',
        name: 'Surat Pengantar',
        icon: 'TeamOutlined',
        toolbar: 'Pengajuan Surat Pengantar PKL, Survey,dan Penelitian',
        component: './persuratan/akademik/pkl',
      },
      {
        name: 'Pengajuan Surat Keterangan Beasiswa',
        icon: 'smile',
        path: '/persuratan/pengajuan-surat-keterangan-beasiswa',
        component: './persuratan/akademik/surat-keterangan-beasiswa',
       },
       {
        name: 'Pengajuan Surat Rekomendasi Beasiswa',
        icon: 'smile',
        path: '/persuratan/pengajuan-surat-rekomendasi-beasiswa',
        component: './persuratan/akademik/surat-rekomendasi-beasiswa',
       },
       {
        path: '/persuratan/pengajuan-surat-keterangan-lulus',
        name: 'Pengajuan Surat Keterangan Lulus',
        icon: 'TeamOutlined',
        component: './persuratan/akademik/skl',
      },
    ],
  },
  {
    path: '/antrean-surat',
    name: 'Antrean Surat',
    icon: 'BookOutlined',
    access: 'isPartofProdi',
    component: './prodi',
  },
  // {
  //   path: '/disposisi',
  //   name: 'Disposisi',
  //   icon: 'BookOutlined',
  //   access: 'canProcess',
  //   routes: [
  //     {
  //       path: '/disposisi/daftar',
  //       name: 'daftar',
  //       component: './persuratan/disposisi',
  //     },
  //   ],
  // },
  {
    path: '/surat-masuk/petugas-akademik/:id',
    component: './persuratan/surat-masuk/petugas-aka-detail',
    access: 'isPetugasAka',
  },
  {
    path: '/persuratan/pengajuan-pkl-survey-penelitian/pdf',
    component: './persuratan/akademik/pkl/pdf',
  },
  {
    path: '/surat',
    name: 'Surat',
    icon: 'ClusterOutlined',
    access: 'isPetugas',
    routes: [
      {
        path: '/surat/surat-masuk',
        name: 'Surat Masuk',
        icon: 'CheckCircleOutlined',
        component: './persuratan/surat-masuk',
      },
      {
        path: '/surat/surat-keluar',
        name: 'Surat Keluar',
        icon: 'CheckCircleOutlined',
        component: './persuratan/surat-keluar',
      },
    ],
  },
  {
    path: '/',
    redirect: '/dashboard',
  },
  {
    path: '/surat/detail-pengajuan/:id',
    component: './dashboard/persuratan/progres-pengajuan',
    access: 'isPemohon',
  },
  {
    path: '/surat/surat-masuk/:id',
    component: './persuratan/surat-masuk/detail',
    access: 'canVerif',
  },
  {
    path: '/surat-masuk/disposisi/:id',
    component: './persuratan/surat-masuk/disposisi-detail',
    access: 'canDisposisi',
  },
  {
    path: '/surat-masuk/spv/:id',
    component: './persuratan/surat-masuk/spv-detail',
    access: 'canDisposisi',
  },
  {
    path: '/surat-masuk/dosen-pembimbing/:id',
    component: './prodi/detail-surat',
    access: 'isPartofProdi',
  },
  {
    path: '/surat-masuk/kaprodi/:id',
    component: './prodi/detail-surat',
    access: 'isPartofProdi',
  },
  {
    path: '/surat-masuk/sekretaris-kadep/:id',
    component: './prodi/detail-surat',
    access: 'isPartofProdi',
  },
  {
    path: '/surat-masuk/kadep/:id',
    component: './prodi/detail-surat',
    access: 'isPartofProdi',
  },
  {
    path: '/surat-keluar/petugas/:id',
    component: './persuratan/surat-keluar/petugas-aka',
    access: 'canProcess',
  },
  {
    path: '/surat-keluar/dekan/:id',
    component: './persuratan/surat-keluar/dekan',
    access: 'canDisposisi',
  },
  {
    path: '/surat-keluar/mtu/:id',
    component: './persuratan/surat-keluar/mtu',
    access: 'canVerifSuratKeluar',
  },
  {
    path: '/surat-keluar/upa/:id',
    component: './persuratan/surat-keluar/upa',
    access: 'isPetugas',
  },
  {
    path: '/mahasiswa/profile',
    component: './profile/mahasiswa',
    access: 'isPemohon',
  },
  {
    path: '*',
    layout: false,
    component: './404',
  },
];
