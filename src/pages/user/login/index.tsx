import { Footer } from '@/components';
import { getFakeCaptcha } from '@/services/ant-design-pro/login';
import { API } from '@/services/persuratan/api';
import {
  AlipayCircleOutlined,
  LockOutlined,
  MobileOutlined,
  TaobaoCircleOutlined,
  UserOutlined,
  WeiboCircleOutlined,
} from '@ant-design/icons';
import {
  LoginForm,
  ProFormCaptcha,
  ProFormCheckbox,
  ProFormText,
} from '@ant-design/pro-components';
import { FormattedMessage, Helmet, history, SelectLang, useIntl, useModel } from '@umijs/max';
import { Alert, message, Tabs, Button, Divider } from 'antd';
import { createStyles } from 'antd-style';
import React, { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import Settings from '../../../../config/defaultSettings';
import { Card } from 'antd/es';
import { AxiosService } from '@/utils/axios';

const useStyles = createStyles(({ token }) => {
  return {
    action: {
      marginLeft: '8px',
      color: 'rgba(0, 0, 0, 0.2)',
      fontSize: '24px',
      verticalAlign: 'middle',
      cursor: 'pointer',
      transition: 'color 0.3s',
      '&:hover': {
        color: token.colorPrimaryActive,
      },
    },
    lang: {
      width: 42,
      height: 42,
      lineHeight: '42px',
      position: 'fixed',
      right: 16,
      borderRadius: token.borderRadius,
      ':hover': {
        backgroundColor: token.colorBgTextHover,
      },
    },
    container: {
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      overflow: 'auto',
      backgroundImage: "url('/persuratan-mahasiswa/images/450.jpg')",
      backgroundSize: 'contain',
      backgroundPosition: 'top',
      backgroundRepeat: 'no-repeat',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#f0f2f5',
      '@media screen and (max-width: 768px)': {
        backgroundSize: '100% 50vh',
        backgroundPosition: 'top center',
      },
      '@media screen and (min-width: 769px)': {
        backgroundSize: 'contain',
      }
    },
    ssoButton: {
      width: '100%',
      height: '40px',
      fontSize: '16px',
      fontWeight: 500,
      marginBottom: '24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
    }
  };
});

const ActionIcons = () => {
  const { styles } = useStyles();

  return (
    <>
      <AlipayCircleOutlined key="AlipayCircleOutlined" className={styles.action} />
      <TaobaoCircleOutlined key="TaobaoCircleOutlined" className={styles.action} />
      <WeiboCircleOutlined key="WeiboCircleOutlined" className={styles.action} />
    </>
  );
};

const Lang = () => {
  const { styles } = useStyles();

  return (
    <div className={styles.lang} data-lang>
      {SelectLang && <SelectLang />}
    </div>
  );
};

const LoginMessage: React.FC<{
  content: string;
}> = ({ content }) => {
  return (
    <Alert
      style={{
        marginBottom: 24,
      }}
      message={content}
      type="error"
      showIcon
    />
  );
};

const Login: React.FC = () => {
  const [userLoginState, setUserLoginState] = useState<API.LoginResult>({});
  const [type, setType] = useState<string>('account');
  const { initialState, refresh, setInitialState } = useModel('@@initialState');
  const { styles } = useStyles();
  const intl = useIntl();

  const handleSSOLogin = () => {
    // Replace this URL with your actual SSO endpoint
    const ssoUrl = `https://apps-fsm.undip.ac.id/sso/`
    const clientId = `2ec8804e-3ddf-4a06-aec9-5afc9bc4da84`;
    const redirectUri = `https://apps-fsm.undip.ac.id/persuratan-mahasiswa`;

    // Construct the SSO URL with query parameters
    const ssoLoginUrl = `${ssoUrl}/?client_id=${clientId}&redirect_uri=${redirectUri}`;

    // Redirect to SSO login page
    window.location.href = ssoLoginUrl;
  }

  const fetchUserInfo = async () => {
    const userInfo = await initialState?.fetchUserInfo?.();
    if (userInfo) {
      flushSync(() => {
        setInitialState((s) => ({
          ...s,
          currentUser: userInfo,
        }));
      });
    }
    return userInfo;
  };

  const handleSubmit = async (values: API.LoginParams) => {
    try {
      const api = new API();
      const msg = await api.login({ ...values, type });

      if (msg.status === 200) {
        const defaultLoginSuccessMessage = intl.formatMessage({
          id: 'pages.login.success',
          defaultMessage: '登录成功！',
        });
        message.success(defaultLoginSuccessMessage);
        const currentUser = await fetchUserInfo();

        if (currentUser) {
          const savedRole = localStorage.getItem('userRole');

          if (currentUser.access && currentUser.access.length > 1 && !savedRole) {
            // Arahkan ke halaman pemilihan peran jika belum ada peran yang dipilih
            window.location.href = '/persuratan-mahasiswa/pilih-akses';
          } else if (savedRole) {
            // Gunakan peran yang disimpan di local storage
            currentUser.access = [savedRole];
            history.push('/');
          } else if (currentUser.access && currentUser.access.length === 1) {
            // Jika hanya ada satu peran, gunakan itu
            localStorage.setItem('userRole', currentUser.access[0]);
            history.push('/');
          }
        }

        return;
      }
    } catch (error) {
      console.log(error);
      const defaultLoginFailureMessage = intl.formatMessage({
        id: 'pages.login.failure',
        defaultMessage: '登录失败，请重试！',
      });
      message.error(defaultLoginFailureMessage);
    }
  };
  const { status, type: loginType } = userLoginState;

  return (
    <div className={styles.container}>
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        marginTop: '32px',
        marginBottom: '32px',
        width: '100%'
      }}>
        <img
          src="/persuratan-mahasiswa/images/logo-fsm.png"
          alt="logo"
          style={{
            width: '20%',
            maxWidth: '200px',
            marginBottom: '16px',
          }}
        />
        <h1 style={
          {
            fontSize: '3vh',
            margin: 0,
            fontWeight: 'bold',
            textAlign: 'center',
            marginBottom: '16px',
            color: '#fff'
          }
        }>
          SELAMAT DATANG DI PERSURATAN MAHASISWA FSM UNDIP
        </h1>
        <p
          style={{
            fontSize: '1.5vh',
            margin: 0,
            fontWeight: 'bold',
            textAlign: 'center',
            marginBottom: '16px',
            color: '#fff'
          }}
        >
          Aplikasi Persuratan Akademik bagi Mahasiswa Fakultas Sains dan Matematika
        </p>
      </div>
      <Card
        style={{
          width: '100%',
          maxWidth: '500px',
          height: '100%',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          marginBottom: '10px',
          //padding: '8px 20px',
        }}
      >
        <LoginForm
          contentStyle={{
            height: 'auto',
            padding: '24px 0',
          }}
          title={
            <div style={{ textAlign: 'center', marginBottom: '8px' }}>
              <p style={{ fontSize: '24px', margin: 0, fontWeight: 'bold' }}>
                SIGN IN
              </p>
            </div>
          }
          subTitle={
            <div style={{ textAlign: 'center', fontSize: '14px', color: '#666', marginBottom: '12px' }}>
              Masukkan Email dan Password Anda
            </div>
          }
          initialValues={{
            autoLogin: true,
          }}
          onFinish={async (values) => {
            await handleSubmit(values as API.LoginParams);
          }}
        >
          <Button
            type="primary"
            className={styles.ssoButton}
            onClick={handleSSOLogin}
            style={{
              marginBottom: '12px',
              height: '40px',
            }}
          >
            <img
              src="/persuratan-mahasiswa/logo_undip.png"
              alt="UNDIP SSO"
              style={{ width: '24px' }}
            />
            Login dengan SSO UNDIP
          </Button>

          <Divider style={{ margin: '12px 0' }}>
            <span style={{ color: '#666', padding: '0 8px' }}>atau</span>
          </Divider>

          {status === 'error' && loginType === 'account' && (
            <LoginMessage
              content={"Akun tidak ditemukan!"}
            />
          )}
          {type === 'account' && (
            <>
              <ProFormText
                name="username"
                fieldProps={{
                  size: 'large',
                  prefix: <UserOutlined />,
                }}
                placeholder={"Masukkan email"}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.login.username.required"
                        defaultMessage="Mohon masukkan email"
                      />
                    ),
                  },
                ]}
              />
              <div style={{ height: '8px' }}></div>
              <ProFormText.Password
                name="password"
                fieldProps={{
                  size: 'large',
                  prefix: <LockOutlined />,
                }}
                placeholder={"Masukkan Password"}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.login.password.required"
                        defaultMessage="Mohon masukkan password"
                      />
                    ),
                  },
                ]}
              />
            </>
          )}
        </LoginForm>
      </Card>
      <Footer />
    </div>
  );
};

export default Login;