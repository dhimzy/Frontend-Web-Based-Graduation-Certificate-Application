import {
  PageContainer,
  ProForm,
  ProFormDatePicker,
  ProFormSelect,
  ProFormText,
  ProFormUploadButton,
} from '@ant-design/pro-components';
import { Navigate, useRequest } from '@umijs/max';
import { Card, Col, message, Row } from 'antd';
import type { FC } from 'react';
import { fakeSubmitForm } from './service';
import useStyles from './style.style';
import { useNavigate } from 'react-router-dom'; 

const skmForm: FC<Record<string, any>> = () => {
  const { styles } = useStyles();
  const navigate = useNavigate();
  const { run } = useRequest(fakeSubmitForm, {
    manual: true,
    onSuccess: () => {
      message.success('Form berhasil disubmit.');
      navigate('/dashboard/progress-pengajuan-surat');
    },
  });

  const onFinish = async (values: Record<string, any>) => {
    run(values);
  };

  return (
    <PageContainer content="">
      <Card
        bordered={false}
        style={{
          maxWidth: 800,
          margin: 'auto',
          overflowX: 'auto',
        }}
      >
        <ProForm
          hideRequiredMark
          style={{
            marginTop: 8,
          }}
          name="skm"
          layout="vertical"
          initialValues={{
            public: '1',
          }}
          onFinish={onFinish}
        >
          {/* Nama, Tempat Lahir, Tanggal Lahir */}
          <Row gutter={16}>
            <Col lg={8} md={12} sm={24}>
              <ProFormText
                label="Nama"
                name="name"
                rules={[
                  { required: true, message: 'Isikan nama' },
                ]}
                placeholder="Fara Della Anindia"
                style={{ maxWidth: '100%' }}
              />
            </Col>
            <Col lg={8} md={12} sm={24}>
              <ProFormText
                label="Tempat Lahir"
                name="birthplace"
                rules={[
                  { required: true, message: 'Isikan tempat lahir' },
                ]}
                placeholder="Isikan tempat lahir"
                style={{ maxWidth: '100%' }}
              />
            </Col>
            <Col lg={8} md={12} sm={24}>
              <ProFormDatePicker
                label="Tanggal Lahir"
                name="birthdate"
                rules={[
                  { required: true, message: 'Isikan tanggal lahir' },
                ]}
                placeholder="Pilih tanggal lahir"
                style={{ maxWidth: '100%' }}
              />
            </Col>
          </Row>

          {/* Alamat dan Tahun Akademik */}
          <Row gutter={16}>
            <Col lg={8} md={12} sm={24}>
              <ProFormText
                label="Alamat"
                name="address"
                rules={[
                  { required: true, message: 'Isikan alamat' },
                ]}
                placeholder="Isikan alamat"
                style={{ maxWidth: '100%' }}
              />
            </Col>
            <Col lg={16} md={12} sm={24}>
              <ProFormDatePicker
                label="Tahun Akademik Terdaftar sebagai Mahasiswa Fakultas Sains dan Matematika"
                name="academicyear"
                rules={[
                  {
                    required: true,
                    message: 'Isikan tahun akademik terdaftar mahasiswa',
                  },
                ]}
                placeholder="Pilih tahun"
                fieldProps={{
                  picker: 'year',
                  format: 'YYYY',
                }}
                style={{ maxWidth: '100%' }}
              />
            </Col>
          </Row>

          {/* Program Studi, NIM, Semester */}
          <Row gutter={16}>
            <Col lg={8} md={12} sm={24}>
              <ProFormText
                label="Departemen/Prodi/Jenjang"
                name="department"
                rules={[
                  { required: true, message: 'Isikan program studi' },
                ]}
                placeholder="Informatika"
                style={{ maxWidth: '100%' }}
              />
            </Col>
            <Col lg={8} md={12} sm={24}>
              <ProFormText
                label="NIM"
                name="nim"
                rules={[
                  { required: true, message: 'Isikan NIM' },
                ]}
                placeholder="24060121120002"
                style={{ maxWidth: '100%' }}
              />
            </Col>
            <Col lg={8} md={12} sm={24}>
              <ProFormSelect
                label="Semester"
                name="semester"
                rules={[
                  {
                    required: true,
                    message: 'Isikan semester',
                  },
                ]}
                options={Array.from({ length: 14 }, (_, i) => ({
                  label: `${i + 1}`,
                  value: `${i + 1}`,
                }))}
                placeholder="Pilih semester"
                style={{ maxWidth: '100%' }}
              />
            </Col>
          </Row>

          {/* Keterangan */}
          <ProFormText
            label="Keterangan ini diberikan untuk"
            name="keterangan"
            rules={[
              { required: true, message: 'Isikan keterangan' },
            ]}
            placeholder="Isikan keterangan"
            style={{ maxWidth: '100%' }}
          />

          {/* Upload Lampiran */}
          <ProFormUploadButton
            label="Lampiran Berkas Pendukung (Opsional)"
            name="file"
          />
        </ProForm>
      </Card>
    </PageContainer>
  );
};

export default skmForm;
