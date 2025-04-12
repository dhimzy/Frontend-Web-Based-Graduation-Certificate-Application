import { Footer } from '@/components';
import { API } from '@/services/persuratan/api';
import { UserOutlined, MailOutlined, NumberOutlined, BankOutlined, BookOutlined } from '@ant-design/icons';
import { LoginForm, ProFormText, ProFormSelect } from '@ant-design/pro-components';
import { FormattedMessage, Helmet, history, SelectLang, useIntl } from '@umijs/max';
import { Alert, message, Card } from 'antd';
import { createStyles } from 'antd-style';
import React, { useState } from 'react';
import { AxiosService } from '@/utils/axios';

const useStyles = createStyles(({ token }) => {
  return {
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
    }
  };
});

const Lang = () => {
  const { styles } = useStyles();

  return (
    <div className={styles.lang} data-lang>
      {SelectLang && <SelectLang />}
    </div>
  );
};

const RegisterMessage: React.FC<{
  content: string;
  type: 'error' | 'success';
}> = ({ content, type }) => {
  return (
    <Alert
      style={{
        marginBottom: 24,
      }}
      message={content}
      type={type}
      showIcon
    />
  );
};

const Register: React.FC = () => {
  const [registerStatus, setRegisterStatus] = useState<{
    status?: string;
    message?: string;
  }>({});
  const { styles } = useStyles();
  const intl = useIntl();

  const handleSubmit = async (values: any) => {
    try {
      const axios = new AxiosService();
      const response = await axios.post('/v1/mahasiswa', {
        emailSso: values.emailSso,
        nama: values.nama,
        nim: values.nim,
        departemen: values.departemen,
        jenjang: values.jenjang,
        prodi: values.prodi,
        tahunMasuk: values.tahunMasuk
      });

      if (response.status === 400){
        const errorMessage = 'Email sudah terdaftar';
        message.error(errorMessage);
        setRegisterStatus({
          status: 'error',
          message: errorMessage,
        });
        return;
      }

      if (response.status === 201) {
        const successMessage = 'Pendaftaran berhasil!';
        message.success(successMessage);
        setRegisterStatus({
          status: 'success',
          message: successMessage,
        });

        // Redirect to login page after successful registration
        setTimeout(() => {
          history.push('/user/login');
        }, 2000);
      }
    } catch (error: any) {
      console.error(error);
      const errorMessage = error.response?.data?.error || 'Pendaftaran gagal, silakan coba lagi';
      message.error(errorMessage);
      setRegisterStatus({
        status: 'error',
        message: errorMessage,
      });
    }
  };

  const jenjangOptions = [
    { label: 'S1', value: 'S1' },
    { label: 'S2', value: 'S2' },
    { label: 'S3', value: 'S3' },
  ];

  const departemenOptions = [
    { label: 'Informatika', value: 'Informatika' },
    { label: 'Matematika', value: 'Matematika' },
    { label: 'Fisika', value: 'Fisika' },
    { label: 'Kimia', value: 'Kimia' },
    { label: 'Biologi', value: 'Biologi' },
    { label: 'Statistika', value: 'Statistika' },
  ];

  const prodiOption = [
    {
      label: 'Matematika',
      value: 'matematika',
    },
    {
      label: 'Biologi',
      value: 'biologi',
    },
    {
      label: 'Kimia',
      value: 'kimia',
    },
    {
      label: 'Fisika',
      value: 'fisika',
    },
    {
      label: 'Statistika',
      value: 'statistika',
    },
    {
      label: 'Informatika',
      value: 'informatika',
    },
    {
      label: 'Bioteknologi',
      value: 'bioteknologi',
    },
    {
      label: 'Magister Matematika',
      value: 'magister matematika',
    },
    {
      label: 'Magister Biologi',
      value: 'magister biologi',
    },
    {
      label: 'Magister Kimia',
      value: 'magister kimia',
    },
    {
      label: 'Magister Fisika',
      value: 'magister fisika',
    },
    {
      label: 'Doktor Sains dan Matematika',
      value: 'doktor sains dan matematika',
    },
    {
      label: 'Profesi Fisikawan Medik',
      value: 'profesi fisikawan medik',
    },
  ]

  return (
    <div className={styles.container}>
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        marginTop: '300px',
        marginBottom: '32px',
        width: '100%'
      }}>
        <img
          src="/persuratan-mahasiswa/images/logo-fsm.png"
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
          Aplikasi Persuratan Akademik bagi Mahasiswa Fakultas Sains dan Matematika
        </p>
      </div>
      <Card
        style={{
          width: '100%',
          maxWidth: '600px',
          height: 'auto',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          justifyContent: 'center',
        }}
      >
        <LoginForm
          contentStyle={{
            height: 'auto',
            padding: '24px 0',
          }}
          title={
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <p style={{ fontSize: '3vh', margin: 0 }}>
                REGISTRASI
              </p>
            </div>
          }
          subTitle={
            <div style={{ textAlign: 'center', fontSize: '14px', color: '#666', marginBottom: '24px' }}>
              Mohon isi data diri anda dengan lengkap dan benar
            </div>
          }
          submitter={{
            searchConfig: {
              submitText: 'Daftar',
            },
          }}
          onFinish={async (values) => {
            await handleSubmit(values);
          }}
        >
          {registerStatus.status === 'error' && (
            <RegisterMessage
              content={registerStatus.message || 'Pendaftaran gagal'}
              type="error"
            />
          )}
          {registerStatus.status === 'success' && (
            <RegisterMessage
              content={registerStatus.message || 'Pendaftaran berhasil'}
              type="success"
            />
          )}

          <ProFormText
            name="emailSso"
            fieldProps={{
              size: 'large',
              prefix: <MailOutlined />,
            }}
            placeholder="Masukkan email SSO (contoh: nama@students.undip.ac.id)"
            rules={[
              {
                required: true,
                message: 'Email SSO wajib diisi',
              },
              {
                type: 'email',
                message: 'Format email tidak valid',
              },
              {
                pattern: /^[a-zA-Z0-9._%+-]+@students\.undip\.ac\.id$/,
                message: 'Harus menggunakan email students.undip.ac.id',
              },
            ]}
          />

          <ProFormText
            name="nama"
            fieldProps={{
              size: 'large',
              prefix: <UserOutlined />,
            }}
            placeholder="Masukkan nama lengkap"
            rules={[
              {
                required: true,
                message: 'Nama lengkap wajib diisi',
              },
            ]}
          />

          <ProFormText
            name="nim"
            fieldProps={{
              size: 'large',
              prefix: <NumberOutlined />,
            }}
            placeholder="Masukkan NIM"
            rules={[
              {
                required: true,
                message: 'NIM wajib diisi',
              },
              {
                pattern: /^\d{14}$/,
                message: 'NIM harus terdiri dari 14 digit angka',
              },
            ]}
          />

          <ProFormSelect
            name="departemen"
            fieldProps={{
              size: 'large',
              prefix: <BankOutlined />,
            }}
            placeholder="Pilih departemen"
            options={departemenOptions}
            rules={[
              {
                required: true,
                message: 'Departemen wajib dipilih',
              },
            ]}
          />

          <ProFormSelect
            name="jenjang"
            fieldProps={{
              size: 'large',
              prefix: <BookOutlined />,
            }}
            placeholder="Pilih jenjang pendidikan"
            options={jenjangOptions}
            rules={[
              {
                required: true,
                message: 'Jenjang pendidikan wajib dipilih',
              },
            ]}
          />

          <ProFormSelect
            name="prodi"
            fieldProps={{
              size: 'large',
              prefix: <BookOutlined />,
            }}
            placeholder="Pilih program studi"
            options={prodiOption}
            rules={[
              {
                required: true,
                message: 'Program studi wajib dipilih',
              },
            ]}
          />

          <ProFormSelect
            name="tahunMasuk"
            fieldProps={{
              size: 'large',
              prefix: <NumberOutlined />,
            }}
            placeholder="Pilih tahun masuk"
            options={Array.from({ length: 10 }, (_, i) => {
              const year = new Date().getFullYear() - i;
              return { label: year.toString(), value: year.toString() };
            })}
            rules={[
              {
                required: true,
                message: 'Tahun masuk wajib dipilih',
              },
            ]}
          />
        </LoginForm>
        <div style={{ textAlign: 'center', marginTop: '16px' }}>
          <a href="/user/login">
            Sudah punya akun? Login disini
          </a>
        </div>
      </Card>
      <Footer />
    </div>
  );
};

export default Register;