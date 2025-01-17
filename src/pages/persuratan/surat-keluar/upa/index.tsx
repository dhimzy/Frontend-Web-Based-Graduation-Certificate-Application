import React, { useEffect, useState } from 'react';
import { useParams, history } from 'umi';
import {
  Card,
  Typography,
  Descriptions,
  Button,
  Form,
  Input,
  Space,
  message,
  Modal,
  Divider,
  Row,
  Col,
  Badge,
  Alert,
  Timeline
} from 'antd';
import {
  SaveOutlined,
  EyeOutlined,
  PrinterOutlined,
  HistoryOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import { AxiosService } from '@/utils/axios';
import { SuratKeluar } from '@/utils/data';

const { Title, Text } = Typography;
const { TextArea } = Input;


const DetailSuratKeluarUPA: React.FC = () => {
  const [form] = Form.useForm();
  const { id } = useParams();
  const [suratKeluar, setSuratKeluar] = useState<SuratKeluar | null>(null);
  const [loading, setLoading] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [latestNumber, setLatestNumber] = useState<string>('');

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

  const fetchLatestNumber = async () => {
    try {
      const axios = new AxiosService();
      const response = await axios.get('/v1/pengajuan/latest-number');
      setLatestNumber(response.data.latest_number);
    } catch (error) {
      message.error('Gagal mengambil nomor surat terakhir');
    }
  };

  useEffect(() => {
    fetchSuratKeluar();
    // fetchLatestNumber();
  }, []);

  const handleAssignNumber = async (values: any) => {
    try {
      setLoading(true);
      const axios = new AxiosService();
      await axios.patch(`/v1/pengajuan/surat-keluar/${id}/giveNoSurat`, {
        nomorSurat: values.nomor_surat,
      });

      message.success('Nomor surat berhasil ditetapkan');
      // history.push('/surat-keluar/upa');
    } catch (error) {
      message.error('Gagal menetapkan nomor surat');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'published':
        return <Badge status="success" text="Diterbitkan" />;
      case 'numbered':
        return <Badge status="processing" text="Sudah Diberi Nomor" />;
      default:
        return <Badge status="default" text={status} />;
    }
  };

  return (
    <div className="p-6">
      <Row justify="space-between" align="middle" className="mb-4">
        <Col>
          <Title level={3}>Pemberian Nomor Surat Keluar</Title>
        </Col>
        <Col>
          <Space>
            <Button
              icon={<HistoryOutlined />}
              onClick={() => setHistoryVisible(true)}
            >
              Riwayat
            </Button>
            <Button
              icon={<PrinterOutlined />}
              onClick={() => window.print()}
            >
              Cetak
            </Button>
          </Space>
        </Col>
      </Row>
      <Divider />

      {latestNumber && (
        <Alert
          message={`Nomor Surat Terakhir: ${latestNumber}`}
          type="info"
          showIcon
          className="mb-4"
        />
      )}

      <Card className="mb-6">
        <Descriptions
          bordered
          title={
            <Space>
              Status Surat {getStatusBadge(suratKeluar?.status || '')}
            </Space>
          }
        >
          <Descriptions.Item label="Tanggal Surat">
            {suratKeluar?.tanggal_surat}
          </Descriptions.Item>
          <Descriptions.Item label="Perihal" span={2}>
            {suratKeluar?.hal}
          </Descriptions.Item>
          <Descriptions.Item label="Lampiran">
            {suratKeluar?.lampiran}
          </Descriptions.Item>
          <Descriptions.Item label="Tujuan Surat" span={2}>
            {suratKeluar?.tujuan_surat?.join(', ')}
          </Descriptions.Item>
          <Descriptions.Item label="Tembusan" span={3}>
            {suratKeluar?.tembusan?.join(', ')}
          </Descriptions.Item>
          <Descriptions.Item label="Penandatangan">
            {suratKeluar?.pemberi_tanda_tangan}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="Preview Isi Surat" className="mb-6">
        <div className="border p-4 min-h-[200px] mb-4">
          <div dangerouslySetInnerHTML={{ __html: suratKeluar?.isi_surat || '' }} />
        </div>
        <Button
          type="primary"
          icon={<EyeOutlined />}
          onClick={() => setPreviewVisible(true)}
        >
          Preview Full
        </Button>
      </Card>

      <Card title="Form Pemberian Nomor Surat">
        <Form
          form={form}
          layout="vertical"
          onFinish={handleAssignNumber}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="nomor_agenda"
                label="Nomor Agenda"
                rules={[{ required: true, message: 'Masukkan nomor agenda' }]}
              >
                <Input
                  prefix={<FileTextOutlined />}
                  placeholder="Contoh: 001/UN35.4.3/AK/2025"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="nomor_surat"
                label="Nomor Surat"
                rules={[{ required: true, message: 'Masukkan nomor surat' }]}
              >
                <Input
                  prefix={<FileTextOutlined />}
                  placeholder="Contoh: 001/UN35.4/TU/2025"
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="catatan"
            label="Catatan (opsional)"
          >
            <TextArea rows={4} placeholder="Tambahkan catatan jika diperlukan" />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              icon={<SaveOutlined />}
              htmlType="submit"
              loading={loading}
            >
              Simpan Nomor Surat
            </Button>
          </Form.Item>
        </Form>
      </Card>

      <Modal
        title="Preview Surat Keluar"
        visible={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        width={800}
        footer={[
          <Button key="print" icon={<PrinterOutlined />} onClick={() => window.print()}>
            Cetak
          </Button>,
          <Button key="close" onClick={() => setPreviewVisible(false)}>
            Tutup
          </Button>
        ]}
      >
        <div className="p-4">
          <div dangerouslySetInnerHTML={{ __html: suratKeluar?.isi_surat || '' }} />
        </div>
      </Modal>

      <Modal
        title="Riwayat Surat"
        visible={historyVisible}
        onCancel={() => setHistoryVisible(false)}
        footer={null}
      >
        <Timeline>
          {suratKeluar?.tracking?.map((item, index) => (
            <Timeline.Item key={index}>
              <Text strong>{item.status}</Text>
              <br />
              <Text type="secondary">
                {item.timestamp} - {item.actor}
              </Text>
              {item.notes && (
                <p className="mt-2">Catatan: {item.notes}</p>
              )}
            </Timeline.Item>
          ))}
        </Timeline>
      </Modal>
    </div>
  );
};

export default DetailSuratKeluarUPA;
