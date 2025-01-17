import React, { useEffect, useState } from 'react';
import { useParams, history } from 'umi';
import {
  Card,
  Typography,
  Descriptions,
  Button,
  Form,
  Select,
  Space,
  message,
  Modal,
  Divider,
  Row,
  Col
} from 'antd';
import {
  CheckOutlined,
  CloseOutlined,
  EyeOutlined,
  SendOutlined
} from '@ant-design/icons';
import { AxiosService } from '@/utils/axios';
import { SignerOption } from '@/utils/data';
import { useAccess } from '@umijs/max';

const { Title } = Typography;

interface SuratKeluar {
  id: number;
  no_surat: string;
  tanggal_surat: string;
  hal: string;
  lampiran: string;
  tujuan_surat: string[];
  isi_surat: string;
  tembusan: string[];
  status: string;
  pemberi_tanda_tangan: string;
}

const SuratKeluarVerification: React.FC = () => {
  const [form] = Form.useForm();
  const { id } = useParams();
  const access = useAccess()
  const [suratKeluar, setSuratKeluar] = useState<SuratKeluar | null>(null);
  const [loading, setLoading] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [roles, setRoles] = useState<SignerOption[]>([]);

  const fetchSuratKeluar = async () => {
    try {
      setLoading(true);
      const axios = new AxiosService();
      const response = await axios.get(`/v1/pengajuan/surat-keluar/${id}`);
      setSuratKeluar(response.data.data);
    } catch (error) {
      message.error('Gagal mengambil detail surat keluar');
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const axios = new AxiosService();
      const response = await axios.post('/v1/pengajuan/daftar-petugas', { "roles": [5, 6, 7] })
      setRoles(response.data.data);
    } catch (error) {
      message.error('Gagal mengambil daftar peran');
    }
  };

  useEffect(() => {
    fetchSuratKeluar();
    fetchRoles();
  }, []);

  const handleVerify = async (status: 'DISETUJUI' | 'DITOLAK', values?: any) => {
    // catatan belum dikirm
    // change status surat keluar aja
    let role = 0;
    console.log(values)

    // masih bisa berubah
    if (access.isDekan) {
      role = 5;
    } else if (access.isPetugasAka) {
      role = 9;
    } else if (access.isSpvAka) {
      role = 2
    } else if (access.isWd1) {
      role = 6
    } else if (access.isPetugasTu) {
      role = 4
    } else if (access.isKtu) {
      role = 8
    }

    try {
      setLoading(true);

      const axios = new AxiosService();
      await axios.patch(`/v1/pengajuan/surat-keluar/${id}/changeStatus`, {
        "status": status,
        "role": role,
        "roleTujuan": values.forward_to[0]
      });

      message.success(`Surat keluar berhasil ${status === 'DISETUJUI' ? 'disetujui' : 'ditolak'}`);
      // history.push('/surat-keluar/verification');
    } catch (error) {
      message.error(`Gagal ${status === 'DISETUJUI' ? 'menyetujui' : 'menolak'} surat keluar`);
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = () => {
    setPreviewVisible(true);
  };

  return (
    <div className="p-6">
      <Title level={3}>Verifikasi Surat Keluar</Title>
      <Divider />

      <Card title="Detail Surat Keluar" className="mb-6">
        <Descriptions bordered>
          <Descriptions.Item label="Nomor Surat">
            {suratKeluar?.no_surat}
          </Descriptions.Item>
          <Descriptions.Item label="Tanggal Surat">
            {suratKeluar?.tanggal_surat}
          </Descriptions.Item>
          <Descriptions.Item label="Perihal">
            {suratKeluar?.hal}
          </Descriptions.Item>
          <Descriptions.Item label="Lampiran">
            {suratKeluar?.lampiran}
          </Descriptions.Item>
          <Descriptions.Item label="Tujuan Surat" span={2}>
            {suratKeluar?.tujuan_surat.join(', ')}
          </Descriptions.Item>
          <Descriptions.Item label="Tembusan" span={3}>
            {suratKeluar?.tembusan.join(', ')}
          </Descriptions.Item>
          <Descriptions.Item label="Status">
            {suratKeluar?.status}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="Form Verifikasi">
        <Form
          form={form}
          layout="vertical"
          onFinish={(values) => handleVerify('DISETUJUI', values)}
        >
          <Form.Item
            name="forward_to"
            label="Teruskan Ke"
            rules={[{ required: true, message: 'Pilih penerima surat' }]}
          >
            <Select
              placeholder="Pilih peran penerima"
              mode="multiple"
              optionFilterProp="children"
            >
              {roles.map(role => (
                <Select.Option key={role.uuid} value={role.HakAkses[0].roleRef.id}>
                  {role.name} - {role.Pegawai.jabatan}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="notes"
            label="Catatan"
          >
            <Select
              mode="tags"
              placeholder="Tambahkan catatan (opsional)"
              tokenSeparators={[',']}
            />
          </Form.Item>

          <Form.Item>
            <Space size="middle">
              <Button
                type="primary"
                icon={<CheckOutlined />}
                htmlType="submit"
                loading={loading}
              >
                Setujui
              </Button>
              <Button
                danger
                icon={<CloseOutlined />}
                onClick={() => handleVerify('DITOLAK')}
                loading={loading}
              >
                Tolak
              </Button>
              <Button
                icon={<EyeOutlined />}
                onClick={handlePreview}
              >
                Preview
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Modal
        title="Preview Surat Keluar"
        visible={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        width={800}
        footer={[
          <Button key="close" onClick={() => setPreviewVisible(false)}>
            Tutup
          </Button>
        ]}
      >
        <div dangerouslySetInnerHTML={{ __html: suratKeluar?.isi_surat || '' }} />
      </Modal>
    </div>
  );
};

export default SuratKeluarVerification;
