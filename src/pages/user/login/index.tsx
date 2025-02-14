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
import { FormattedMessage, Helmet, SelectLang, useIntl, useModel } from '@umijs/max';
import { Alert, message, Tabs } from 'antd';
import { createStyles } from 'antd-style';
import React, { useState } from 'react';
import { flushSync } from 'react-dom';
import Settings from '../../../../config/defaultSettings';
import { Card } from 'antd/es';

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
      backgroundImage: "url('/images/450.jpg')",
      backgroundSize: 'contain',
      backgroundPosition: 'top',
      backgroundRepeat: 'no-repeat',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#f0f2f5',
      '@media screen and (max-width: 768px)': {
        backgroundSize: '100% 50vh', // Makes background image take half height on mobile
        backgroundPosition: 'top center',
      },
      '@media screen and (min-width: 769px)': {
        backgroundSize: 'contain', // Keeps original sizing for desktop
      }
    },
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
  const { initialState, setInitialState } = useModel('@@initialState');
  const { styles } = useStyles();
  const intl = useIntl();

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
  };

  const handleSubmit = async (values: API.LoginParams) => {
    try {
      const api = new API();
      const msg = await api.login({ ...values, type });

      if (msg.status === 200) {
        document.cookie = `auth=${msg.data.data}; path=/; domain=.run.app; secure; samesite=none; max-age=${7 * 86400}`;

        const defaultLoginSuccessMessage = intl.formatMessage({
          id: 'pages.login.success',
          defaultMessage: '登录成功！',
        });
        message.success(defaultLoginSuccessMessage);
        await fetchUserInfo();

        const urlParams = new URL(window.location.href).searchParams;
        window.location.href = urlParams.get('redirect') || '/';
        return;
      }
      setUserLoginState(msg);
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
        marginBottom: '32px',
        width: '100%'
      }}>
        <img
          src="/images/logo-fsm.png"
          alt="logo"
          style={{
            width: '20%',
            maxWidth: '200px',
            marginBottom: '16px'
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
          Aplikasi Manajemen Penelitian, Pengabdian Kepada Masyarakat, dan WCU untuk Dosen dan Mahasiswa
        </p>
      </div>
      <Card
        style={{
          width: '100%',
          maxWidth: '500px',
          height: '60%',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          justifyContent: 'center',
        }}
      >
        <LoginForm
          contentStyle={{
            padding: '24px 0',
          }}
          title={
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <p style={{ fontSize: '3vh', margin: 0 }}>
                SIGN IN
              </p>
            </div>
          }
          subTitle={
            <div style={{ textAlign: 'center', fontSize: '14px', color: '#666', marginBottom: '24px' }}>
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
