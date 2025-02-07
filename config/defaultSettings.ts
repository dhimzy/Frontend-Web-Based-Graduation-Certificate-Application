import { ProLayoutProps } from '@ant-design/pro-components';

const getThemeTokens = (theme: 'light' | 'dark') => ({
  light: {
    header: {
      colorBgHeader: '#FFFFFF',
    },
    sider: {
      colorMenuBackground: '#FFFFFF',
    },
    bgLayout: '#f2f1f0',
  },
  dark: {
    header: {
      colorBgHeader: '#fff',
    },
    sider: {
      colorMenuBackground: '#fff',
    },
    bgLayout: '#eddeca',
  },
})[theme];

/**
 * @name Settings
 */
const Settings: ProLayoutProps & {
  pwa?: boolean;
  logo?: string;
} = {
  navTheme: 'light',
  colorPrimary: '#1890ff',
  layout: 'mix',
  contentWidth: 'Fluid',
  fixedHeader: true,
  fixSiderbar: true,
  colorWeak: false,
  title: 'Fakultas Sains dan Matematika / Universitas Diponegoro',
  pwa: false,
  logo: '/logo_undip.png',
  iconfontUrl: '',
  token: getThemeTokens('light'),
  // headerContentRender: (props, defaultDom) => (
  //   React.createElement(
  //     React.Fragment,
  //     {},
  //     React.createElement('header', {
  //       style: { background: '#00BFFF', height: '40px', width: '100%', marginTop: '0px' }
  //     }),
  //     defaultDom
  //   )
  // ),
};

export default Settings;
