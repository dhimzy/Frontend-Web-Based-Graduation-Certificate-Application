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
    component: './dashboard/persuratan',
  },
  {
    path: '/persuratan',
    name: 'persuratan',
    icon: 'DashboardOutlined',
    access: 'isAdmin',
    routes: [
      {
        path: '/persuratan/pengajuan-pkl-survey-penelitian',
        name: 'Pengajuan PKL, Survey, Penelitian',
        icon: 'TeamOutlined',
        component: './persuratan/akademik/pkl',
      },
    ],
  },
  {
    name: 'list.table-list',
    icon: 'TableOutlined',
    path: '/list',
    component: './user/login',
  },
  // Add your role-based menus
  {
    path: '/academic',
    name: 'academic',
    icon: 'BookOutlined',
    access: 'isAdmin',
    routes: [
      {
        path: '/academic/students',
        name: 'students',
        component: './user/login',
      },
      {
        path: '/academic/courses',
        name: 'courses',
        component: './user/login',
      },
    ],
  },
  {
    path: '/management',
    name: 'management',
    icon: 'ClusterOutlined',
    access: 'isAdmin',
    routes: [
      {
        path: '/management/approvals',
        name: 'approvals',
        icon: 'CheckCircleOutlined',
        component: './user/login',
      },
      {
        path: '/management/reports',
        name: 'reports',
        icon: 'BarChartOutlined',
        component: './user/login',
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
