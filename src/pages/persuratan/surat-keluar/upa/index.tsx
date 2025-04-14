import { AxiosService } from '@/utils/axios';
import { SuratKeluar } from '@/utils/data';
import {
  EyeOutlined,
  FileTextOutlined,
  HistoryOutlined,
  PrinterOutlined,
  SaveOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { PDFViewer } from '@react-pdf/renderer';
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Descriptions,
  Divider,
  Form,
  Input,
  message,
  Modal,
  Row,
  Space,
  Timeline,
  Typography,
  Tooltip,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useParams } from 'umi';
import SuratPengantarAK15 from '../../akademik/pkl/pdf/SuratPengantar';
import { formatTanggal } from '@/pages/components/FormatTanggalUmumIndo';
import SuratRekomendasiBeasiswa from '../../akademik/surat-rekomendasi-beasiswa/pdf/SuratRekomendasi';
import { getCurrentStep } from '@/constant/step';
import EnhancedSteps from '@/pages/components/EnhanceStep';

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
  const [currentCounter, setCurrentCounter] = useState<number>(0);

  const romanNumerals = [
    'I', 'II', 'III', 'IV', 'V', 'VI',
    'VII', 'VIII', 'IX', 'X', 'XI', 'XII'
  ];

  const generateSuratNumber = () => {
    const now = new Date();
    const month = now.getMonth(); // 0-11
    const year = now.getFullYear();
    const romanMonth = romanNumerals[month];

    // Increment counter for XXXX part
    const newCounter = currentCounter + 1;
    setCurrentCounter(newCounter);

    // Pad the counter with zeros
    const paddedCounter = newCounter.toString().padStart(4, '0');

    const generatedNumber = `XXXX/UN7.F8/AK/${romanMonth}/${year}`;

    form.setFieldsValue({
      nomor_surat: generatedNumber
    });
  };

  const fetchLatestCounter = async () => {
    try {
      const axios = new AxiosService();
      const response = await axios.get('/v1/pengajuan/latest-counter');
      setCurrentCounter(response.data.counter || 0);
    } catch (error) {
      console.error('Failed to fetch latest counter:', error);
      message.error('Gagal mengambil nomor urut terakhir');
    }
  };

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
    // fetchLatestCounter();
  }, []);

  const handleAssignNumber = async (values: any) => {
    try {
      setLoading(true);
      const axios = new AxiosService();
      await axios.patch(`/v1/pengajuan/surat-keluar/${id}/giveNoSurat`, {
        nomorSurat: values.nomor_surat,
        keterangan: values.keterangan,
        counter: currentCounter // Send the current counter to update on backend
      });

      message.success('Nomor surat berhasil ditetapkan');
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
      </Row>
      <Divider />

      <Card>
        <EnhancedSteps
          currentStep={getCurrentStep(suratKeluar?.surat_masuk?.tipe_suratId, suratKeluar?.surat_masuk || undefined)}
          progresses={suratKeluar?.surat_masuk?.progresses}
          tipe_suratId={suratKeluar?.surat_masuk?.tipe_suratId}
        />
      </Card>
      <Divider />

      <Card className="mb-6">
        <Descriptions
          bordered
          column={{ xxl: 2, xl: 2, lg: 2, md: 2, sm: 1, xs: 1 }}
          title={<Space>Status Surat {getStatusBadge(suratKeluar?.status || '')}</Space>}
        >
          <Descriptions.Item label="Tanggal Surat">{formatTanggal(suratKeluar?.tanggal_surat)}</Descriptions.Item>
          <Descriptions.Item label="Perihal" span={2}>
            {suratKeluar?.hal}
          </Descriptions.Item>
          <Descriptions.Item label="Lampiran">{suratKeluar?.lampiran}</Descriptions.Item>
          <Descriptions.Item label="Tujuan Surat" span={2}>
            <div dangerouslySetInnerHTML={{ __html: suratKeluar?.tujuan_surat || '' }} />
          </Descriptions.Item>
          <Descriptions.Item label="Tembusan" span={2}>
            {suratKeluar?.tembusan?.join(', ')}
          </Descriptions.Item>
          <Descriptions.Item label="Penandatangan" span={2}>
            {suratKeluar?.pemberi_ttd.jabatan}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="Preview Isi Surat" className="mb-6">
        <Button type="primary" icon={<EyeOutlined />} onClick={() => setPreviewVisible(true)}>
          Preview PDF
        </Button>
      </Card>

      <Card title="Form Pemberian Nomor Surat">
        <Form form={form} layout="vertical" onFinish={handleAssignNumber}>
          <Row gutter={16}>
            <Col span={24} lg={12}>
              <Form.Item
                name="nomor_surat"
                label="Nomor Surat"
                tooltip="Format: XXXX/UN7.F8/AK/I/2025"
                rules={[{ required: true, message: 'Masukkan nomor surat' }]}
              >
                <Input
                  prefix={<FileTextOutlined />}
                  placeholder="Contoh: 0001/UN7.F8/AK/I/2025"
                  suffix={
                    <Tooltip title="Generate nomor otomatis">
                      <Button
                        type="text"
                        icon={<ReloadOutlined />}
                        onClick={(e) => {
                          e.stopPropagation();
                          generateSuratNumber();
                        }}
                      />
                    </Tooltip>
                  }
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="keterangan" label="Keterangan (opsional)">
            <TextArea rows={4} placeholder="Tambahkan keterangan jika diperlukan" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" icon={<SaveOutlined />} htmlType="submit" loading={loading}>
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
          <Button key="close" onClick={() => setPreviewVisible(false)}>
            Tutup
          </Button>,
        ]}
      >
        {suratKeluar && (
            <PDFViewer width="100%" height="1000px">
              {suratKeluar?.surat_masuk?.tipe_suratId === "srb" ? (
                <SuratRekomendasiBeasiswa formData={suratKeluar} />
              ) : (
                <SuratPengantarAK15 formData={suratKeluar} />
              )}
            </PDFViewer>
          )}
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
              {item.notes && <p className="mt-2">Catatan: {item.notes}</p>}
            </Timeline.Item>
          ))}
        </Timeline>
      </Modal>
    </div>
  );
};

export default DetailSuratKeluarUPA;
