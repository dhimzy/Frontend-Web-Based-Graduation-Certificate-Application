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
  Timeline,
  Badge
} from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  HistoryOutlined,
  PrinterOutlined
} from '@ant-design/icons';
import { AxiosService } from '@/utils/axios';
import { useAccess } from '@umijs/max';
import { SuratKeluar } from '@/utils/data';

const { Title, Text } = Typography;
const { TextArea } = Input;

const DetailSuratKeluarDekan: React.FC = () => {
  const [form] = Form.useForm();
  const { id } = useParams();
  const access = useAccess();
  const [suratKeluar, setSuratKeluar] = useState<SuratKeluar | null>(null);
  const [loading, setLoading] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);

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

  useEffect(() => {
    fetchSuratKeluar();
  }, []);

  const handleAction = async (action: 'DISETUJUI' | 'DITOLAK', values?: any) => {
    try {
      setLoading(true);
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

      const axios = new AxiosService();
      await axios.patch(`/v1/pengajuan/surat-keluar/${id}/changeStatus`, {
        "status": action,
        "role": role,
        "roleTujuan": 10
      });

      message.success(`Surat keluar berhasil ${action === 'DISETUJUI' ? 'diterbitkan' : 'ditolak'}`);
      // history.push('/surat-keluar/dekan');
    } catch (error) {
      message.error(`Gagal ${action === 'DITOLAK' ? 'menerbitkan' : 'menolak'} surat keluar`);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'draft':
        return <Badge status="default" text="Draft" />;
      case 'pending':
        return <Badge status="processing" text="Menunggu Persetujuan" />;
      case 'published':
        return <Badge status="success" text="Diterbitkan" />;
      case 'rejected':
        return <Badge status="error" text="Ditolak" />;
      default:
        return <Badge status="default" text={status} />;
    }
  };

  return (
    <div className="p-6">
      <Row justify="space-between" align="middle" className="mb-4">
        <Col>
          <Title level={3}>Detail Surat Keluar</Title>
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

      <Card className="mb-6">
        <Descriptions
          bordered
          title={
            <Space>
              Status Surat {getStatusBadge(suratKeluar?.status || '')}
            </Space>
          }
        >
          <Descriptions.Item label="Nomor Surat" span={2}>
            {suratKeluar?.no_surat}
          </Descriptions.Item>
          <Descriptions.Item label="Tanggal Surat">
            {suratKeluar?.tanggal_surat}
          </Descriptions.Item>
          <Descriptions.Item label="Perihal" span={3}>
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

      <Card title="Tindakan">
        <Form
          form={form}
          layout="vertical"
          onFinish={(values) => handleAction('DISETUJUI', values)}
        >
          <Form.Item
            name="catatan"
            label="Catatan (opsional)"
          >
            <TextArea rows={4} placeholder="Tambahkan catatan jika diperlukan" />
          </Form.Item>

          <Form.Item>
            <Space size="middle">
              <Button
                type="primary"
                icon={<CheckCircleOutlined />}
                htmlType="submit"
                loading={loading}
              >
                Terbitkan Surat
              </Button>
              <Button
                danger
                icon={<CloseCircleOutlined />}
                onClick={() => {
                  Modal.confirm({
                    title: 'Konfirmasi Penolakan',
                    content: 'Apakah Anda yakin ingin menolak surat ini?',
                    onOk: () => handleAction('DITOLAK', form.getFieldsValue())
                  });
                }}
                loading={loading}
              >
                Tolak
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

export default DetailSuratKeluarDekan;
