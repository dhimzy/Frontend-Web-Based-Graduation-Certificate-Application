import { Footer } from '@/components';
import { API } from '@/services/persuratan/api';
import { UserOutlined, MailOutlined, NumberOutlined, BankOutlined, BookOutlined } from '@ant-design/icons';
import { LoginForm, ProFormText, ProFormSelect, ProForm, PageContainer } from '@ant-design/pro-components';
import { FormattedMessage, Helmet, history, SelectLang, useIntl } from '@umijs/max';
import { Alert, message, Card, Col, FormInstance } from 'antd';
import { createStyles } from 'antd-style';
import React, { useEffect, useRef, useState } from 'react';
import { AxiosService } from '@/utils/axios';
import { Row } from 'antd/lib';
import { Mahasiswa } from '@/utils/data';


const useStyles = createStyles(() => {
  return {
    card: {
      marginBottom: '24px',
      '.ant-legacy-form-item .ant-legacy-form-item-control-wrapper': {
        width: '100%',
      },
    },
  };
});

const Profile: React.FC = () => {
  const { styles } = useStyles();
  const [mahasiswa, setMahasiswa] = useState<Mahasiswa>();
  const formRef = useRef<FormInstance>();

  const getMahasiswa = async () => {
    try {
      const axios = new AxiosService();
      const getMahasiswa = await axios.get<Mahasiswa>('/v1/mahasiswa');
      if (getMahasiswa) {
        setMahasiswa(getMahasiswa.data.data);
      }

      formRef.current?.setFieldsValue({
        nim: getMahasiswa.data.data.nim,
        departemen: getMahasiswa.data.data.departemen,
        jenjang: getMahasiswa.data.data.jenjang,
        prodi: getMahasiswa.data.data.prodi,
        tahunMasuk: getMahasiswa.data.data.tahunMasuk,
      })

    } catch (error) {
      console.error('Error getting mahasiswa:', error);
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      const axios = new AxiosService();
      const updateMahasiswa = await axios.patch<Mahasiswa>('/v1/mahasiswa/update-profile', values);
      console.log(updateMahasiswa);
      if (updateMahasiswa) {
        message.success('Berhasil mengupdate data');
        getMahasiswa();
      }
    } catch (error) {
      console.error('Error updating mahasiswa:', error);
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

  useEffect(() => {
    getMahasiswa();
  }, []);

  return (
    <PageContainer
      style={{ width: '100%' }}
    >
      <ProForm
        formRef={formRef}
        style={{
          margin: 'auto',
          marginTop: 8,
        }}
        name="basic"
        layout="vertical"
        onFinish={handleSubmit}
      >
        <Card title="Data Akademik" className={styles.card}>
          <Row gutter={16}>
            <Col span={24} sm={24} md={12} lg={10} >
              <ProFormText
                name="nim"
                label="NIM"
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
            </Col>
            <Col
              span={24}
              xl={{
                span: 10,
                offset: 2,
              }}
              lg={{
                span: 10,
              }}
              md={{
                span: 12,
              }}
              sm={24}
            >

              <ProFormSelect
                name="departemen"
                label="Departemen"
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
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={24} sm={24} md={12} lg={10} >
              <ProFormSelect
                name="jenjang"
                label="Jenjang"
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
            </Col>
            <Col
              span={24}
              xl={{
                span: 10,
                offset: 2,
              }}
              lg={{
                span: 10,
                offset: 2
              }}
              md={{
                span: 12,
              }}
              sm={24}
            >
              <ProFormSelect
                name="prodi"
                label="Program Studi"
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
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={24} sm={24} md={12} lg={10} >


              <ProFormSelect
                name="tahunMasuk"
                label="Tahun Masuk"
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
            </Col>
          </Row>
        </Card>
      </ProForm>
    </PageContainer>
  );
};

export default Profile;