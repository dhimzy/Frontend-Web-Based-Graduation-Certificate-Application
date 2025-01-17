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
    ],
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    icon: 'DashboardOutlined',
    access: 'isPemohon',
    component: './dashboard/persuratan',
  },
  {
    path: '/persuratan',
    name: 'persuratan',
    icon: 'FormOutlined',
    access: 'isPemohon',
    routes: [
      {
        path: '/persuratan/pengajuan-pkl-survey-penelitian',
        name: 'Pengajuan PKL, Survey, Penelitian',
        icon: 'TeamOutlined',
        component: './persuratan/akademik/pkl',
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
    path: '/disposisi',
    name: 'Disposisi',
    icon: 'BookOutlined',
    access: 'canDisposisi',
    routes: [
      {
        path: '/disposisi/daftar',
        name: 'daftar',
        component: './user/login',
      },
    ],
  },
  {
    path: '/surat',
    name: 'surat',
    icon: 'ClusterOutlined',
    access: 'canApproval',
    routes: [
      {
        path: '/surat/surat-masuk',
        name: 'surat masuk',
        icon: 'CheckCircleOutlined',
        component: './persuratan/surat-masuk',
      },
    ],
  },
  {
    path: '/',
    redirect: '/dashboard',
  },
  {
    path: '*',
    layout: false,
    component: './404',
  },
];
