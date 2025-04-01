import { ProLayoutProps } from '@ant-design/pro-components';

const getThemeTokens = (theme: 'light' | 'dark') => ({
  light: {
    header: {
      colorBgHeader: '#0079BD',
    },
    sider: {
      colorMenuBackground: '#FFFFFF',
    },
    bgLayout: "#ECEEF6",

  },
  dark: {
    header: {
      colorBgHeader: '#0079BD',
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
  title: '',
  splitMenus: false,
  pwa: true,
  logo: '/persuratan-mahasiswa/images/logo-fsm.png',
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
