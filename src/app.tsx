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

/**
 * @see  https://umijs.org/zh-CN/plugins/plugin-initial-state
 * */
export async function getInitialState(): Promise<{
  settings?: Partial<LayoutSettings>;
  currentUser?: API.CurrentUser;
  loading?: boolean;
  fetchUserInfo?: () => Promise<API.CurrentUser | undefined>;
}> {
  const fetchUserInfo = async () => {
    try {
      // Check for token in URL
      const params = new URLSearchParams(window.location.search);
      const token = params.get('token');

      if (token) {
        // Try multiple cookie setting approaches
        try {
          // Approach 1: Basic cookie setting
          document.cookie = `auth=${token}`;
          console.log('Tried basic cookie setting');

          // Approach 2: More permissive settings
          document.cookie = `auth=${token}; path=/`;
          console.log('Tried with path');

          // Approach 3: Development-friendly settings
          if (window.location.hostname === 'localhost') {
            document.cookie = `auth=${token}; path=/; samesite=lax`;
          } else {
            document.cookie = `auth=${token}; path=/; secure; samesite=lax`;
          }
          console.log('Tried with security settings');

          // Debug: Log all cookies
          console.log('Current cookies:', document.cookie);

          // Verify cookie was set
          const cookies = document.cookie.split(';');
          const authCookie = cookies.find(cookie => cookie.trim().startsWith('auth='));

          if (!authCookie) {
            console.log('Cookie verification failed. Available cookies:', cookies);
            console.log('Cookie setting permission:', navigator.cookieEnabled);
            console.log('Protocol:', window.location.protocol);
            console.log('Hostname:', window.location.hostname);
          } else {
            console.log('Cookie set successfully:', authCookie);
          }
        } catch (cookieError) {
          console.error('Cookie setting error details:', cookieError);
        }

        // Remove token from URL regardless of cookie success
        history.replace(window.location.pathname);
      }

      const axios = new AxiosService();
      // Add credentials and explicit content type
      const response = await axios.get('/currentUser', {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json',
        }
      });

      console.log('API response:', response.data);
      const data = response.data as { data: API.CurrentUser };
      return data.data;
    } catch (error) {
      console.error('Error in fetchUserInfo:', error);
      history.push('/user/login');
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
    actionsRender: () => [<ThemeSwitcher key="theme" />],
    avatarProps: {
      src: initialState?.currentUser?.avatar,
      title: <AvatarName />,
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
      // 如果没有登录，重定向到 login
      if (!initialState?.currentUser && location.pathname !== loginPath) {
        if (location.pathname === trackingPath) {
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
      return children;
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
