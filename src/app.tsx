import { AvatarDropdown, AvatarName, Footer, Question, SelectLang } from '@/components';
import { LinkOutlined } from '@ant-design/icons';
import type { Settings as LayoutSettings } from '@ant-design/pro-components';
import { SettingDrawer } from '@ant-design/pro-components';
import type { RequestConfig, RunTimeLayoutConfig } from '@umijs/max';
import { history, Link } from '@umijs/max';
import defaultSettings from '../config/defaultSettings';
import { errorConfig } from './requestErrorConfig';
import { API } from './services/persuratan/api';
import { Page403 } from './pages/components/403';
import ThemeSwitcher from './components/RightContent/ThemeSwitcher';
import { AxiosService } from './utils/axios';
const isDev = process.env.NODE_ENV === 'production';
const loginPath = '/user/login';
const trackingPath = '/tracking';
const roleSelectorPath = '/pilih-akses';
import idID from './locales/id-ID';
import { ConfigProvider } from 'antd';

/**
 * @see  https://umijs.org/zh-CN/plugins/plugin-initial-state
 * */
export async function getInitialState(): Promise<{
  settings?: Partial<LayoutSettings>;
  currentUser?: API.CurrentUser;
  loading?: boolean;
  fetchUserInfo?: () => Promise<API.CurrentUser | undefined>;
}> {
  localStorage.setItem('umi_locale', 'id-ID');
  const fetchUserInfo = async () => {
    try {
      // Check for token in URL
      const params = new URLSearchParams(window.location.search);
      const token = params.get('token');
      const axios = new AxiosService();

      if (token) {

        const result = await axios.get(`/auth/callback?token=${token}`);
        console.log('Token found in URL:', result);

        history.replace('/');
      } else {
        console.log('No token found in URL');
      }

      // Add credentials and explicit content type
      const response = await axios.get('/currentUser', {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (response.status === 200) {
        const userData = response.data.data as API.CurrentUser;
        const savedRole = localStorage.getItem('userRole');

        if (userData.access && userData.access.length > 1 && !savedRole) {
          // Arahkan ke halaman pemilihan peran jika belum ada peran yang dipilih
          history.push(roleSelectorPath);
        } else if (savedRole) {
          // Gunakan peran yang disimpan di local storage
          userData.access = [savedRole];
        } else if (userData.access && userData.access.length === 1) {
          // Jika hanya ada satu peran, gunakan itu
          localStorage.setItem('userRole', userData.access[0]);
        }
        return userData;
      } else {
        history.push(loginPath);
        return undefined;
      }
    } catch (error) {
      console.error('Error in fetchUserInfo:', error);
      history.push(loginPath);
      return undefined;
    }
  };
  // 如果不是登录页面，执行
  const { location } = history;
  if (![loginPath, '/user/register', '/user/register-result'].includes(location.pathname)) {
    const currentUser = await fetchUserInfo();
    return {
      fetchUserInfo,
      currentUser,
      settings: defaultSettings as Partial<LayoutSettings>,
    };
  }
  return {
    fetchUserInfo,
    settings: defaultSettings as Partial<LayoutSettings>,
  };
}

// ProLayout 支持的api https://procomponents.ant.design/components/layout
export const layout: RunTimeLayoutConfig = ({ initialState, setInitialState }) => {

  return {
    locale: idID,
    // actionsRender: () => [<ThemeSwitcher key="theme" />],
    rightContentRender: () => [],
    avatarProps: {
      src: initialState?.currentUser?.avatar,
      title: (
        <span className="avatar-name-desktop"><AvatarName /></span>
      ),
      render: (_, avatarChildren) => {
        return <AvatarDropdown>{avatarChildren}</AvatarDropdown>;
      },
    },
    //  waterMarkProps: {
    //  content: initialState?.currentUser?.name,
    //},
    footerRender: () => <Footer />,
    onPageChange: () => {
      const { location } = history;
      if (!initialState?.currentUser && location.pathname !== loginPath) {
        const isTrackingPath = /^\/tracking(\/\d+)?$/.test(location.pathname);
        if (isTrackingPath) {
        } else {
          history.push(loginPath);
        }
      }
    },
    bgLayoutImgList: [
      {
        src: 'https://mdn.alipayobjects.com/yuyan_qk0oxh/afts/img/D2LWSqNny4sAAAAAAAAAAAAAFl94AQBr',
        left: 85,
        bottom: 100,
        height: '303px',
      },
      {
        src: 'https://mdn.alipayobjects.com/yuyan_qk0oxh/afts/img/C2TWRpJpiC0AAAAAAAAAAAAAFl94AQBr',
        bottom: -68,
        right: -45,
        height: '303px',
      },
      {
        src: 'https://mdn.alipayobjects.com/yuyan_qk0oxh/afts/img/F6vSTbj8KpYAAAAAAAAAAAAAFl94AQBr',
        bottom: 0,
        left: 0,
        width: '331px',
      },
    ],
    links: [],
    menuHeaderRender: undefined,
    // 自定义 403 页面
    unAccessible: <Page403 />,
    // 增加一个 loading 的状态
    childrenRender: (children) => {
      if (initialState?.loading) {
        return <div style={{ textAlign: 'center' }}>Loading...</div>;
      }
      return <>
        <ConfigProvider locale={{ locale: 'id-ID', ...idID }}>
          {children}
        </ConfigProvider>
      </>
    },
    ...initialState?.settings,
  };
};

/**
 * @name request 配置，可以配置错误处理
 * 它基于 axios 和 ahooks 的 useRequest 提供了一套统一的网络请求和错误处理方案。
 * @doc https://umijs.org/docs/max/request#配置
 */
export const request: RequestConfig = {
  baseURL: 'https://proapi.azurewebsites.net',
  ...errorConfig,
};
