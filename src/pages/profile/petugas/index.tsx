import { PageContainer } from '@ant-design/pro-components';
import { ProForm, ProFormText, ProFormSelect } from '@ant-design/pro-components';
import { Card, Col, message, Row } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { AxiosService } from '@/utils/axios';
import { FormInstance } from 'antd/lib';

const ProfilePetugas = () => {
  const formRef = useRef<FormInstance>();
  const [petugas, setPetugas] = useState<any>(null);

  const fetchPetugas = async () => {
    try {
      const axios = new AxiosService();
      const response = await axios.get('/v1/pegawai'); 
      const data = response.data.data;
      setPetugas(data);

      formRef.current?.setFieldsValue({
        nip: data.nip,
        jabatan: data.jabatan,
        departemen: data.departemen,
      });
    } catch (error) {
      message.error('Gagal mengambil data petugas');
      console.error(error);
    }
  };

  const handleUpdate = async (values: any) => {
    try {
      const axios = new AxiosService();
      const response = await axios.patch('/v1/petugas/update-profile', values); 
      if (response) {
        message.success('Profil berhasil diperbarui');
        fetchPetugas();
      }
    } catch (error) {
      message.error('Gagal memperbarui profil');
      console.error(error);
    }
  };

  useEffect(() => {
    fetchPetugas();
  }, []);

  return (
    <PageContainer>
      <ProForm
        formRef={formRef}
        layout="vertical"
        onFinish={handleUpdate}
        submitter={{
          searchConfig: { submitText: 'Simpan Perubahan' },
        }}
      >
        <Card title="Profil Petugas">
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <ProFormText
                name="nip"
                label="NIP"
                disabled
                rules={[{ required: true, message: 'NIP wajib diisi' }]}
              />
            </Col>
            <Col xs={24} md={12}>
              <ProFormText
                name="jabatan"
                label="Jabatan"
                placeholder="Masukkan jabatan"
                rules={[{ required: true, message: 'Jabatan wajib diisi' }]}
              />
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <ProFormSelect
                name="departemen"
                label="Departemen"
                options={[
                  { label: 'Informatika', value: 'informatika' },
                  { label: 'Matematika', value: 'matematika' },
                  { label: 'Fisika', value: 'fisika' },
                  { label: 'Statistika', value: 'statistika' },
                  { label: 'Biologi', value: 'biologi' },
                  { label: 'Kimia', value: 'kimia' },
                ]}
                placeholder="Pilih departemen"
                rules={[{ required: true, message: 'Departemen wajib dipilih' }]}
              />
            </Col>
          </Row>
        </Card>
      </ProForm>
    </PageContainer>
  );
};

export default ProfilePetugas;
