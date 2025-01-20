import { CommentsSection, ProgressSection } from '@/pages/components/CommentandProgress';
import { AxiosService } from '@/utils/axios';
import { SuratKeluar, SuratMasuk } from '@/utils/data';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  HistoryOutlined,
  PrinterOutlined,
} from '@ant-design/icons';
import { PDFViewer } from '@react-pdf/renderer';
import { useAccess } from '@umijs/max';
import {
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
  Tag,
  Timeline,
  Typography,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useParams } from 'umi';
import SuratPengantarAK15 from '../../akademik/pkl/pdf/SuratPengantar';

const { Title, Text } = Typography;
const { TextArea } = Input;

const DetailSuratKeluarDekan: React.FC = () => {
  const [form] = Form.useForm();
  const { id } = useParams();
  const access = useAccess();
  const [suratKeluar, setSuratKeluar] = useState<SuratKeluar | null>(null);
  const [data, setData] = useState<SuratMasuk | null>(null);
  const [detailData, setDetailData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [previewPdf, setPreviewPDF] = useState(false);

  const fetchSuratKeluar = async () => {
    try {
      setLoading(true);
      const axios = new AxiosService();
      const response = await axios.get(`/v1/pengajuan/surat-keluar/${id}`);
      setSuratKeluar(response.data.data);

      if (response) {
        const responseSuratMasuk = await axios.get(`/v1/pengajuan/${response.data.data?.surat_masuk_id}`);

        setData(responseSuratMasuk.data.data);
        const parsedInfo = JSON.parse(responseSuratMasuk.data.data.information || '{}');
        setDetailData(parsedInfo);
      }

    } catch (error) {
      console.log(error)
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

      // masih bisa berubah
      if (access.isDekan) {
        role = 5;
      } else if (access.isPetugasAka) {
        role = 9;
      } else if (access.isSpvAka) {
        role = 2;
      } else if (access.isWd1) {
        role = 6;
      } else if (access.isPetugasTu) {
        role = 4;
      } else if (access.isKtu) {
        role = 8;
      }

      const axios = new AxiosService();
      await axios.patch(`/v1/pengajuan/surat-keluar/${id}/changeStatus`, {
        status: action,
        role: role,
        roleTujuan: 10, //upa
        keterangan: values.keterangan
      });

      message.success(
        `Surat keluar berhasil ${action === 'DISETUJUI' ? 'diterbitkan' : 'ditolak'}`,
      );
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

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  return (
    <div className="p-6">
      <Row justify="space-between" align="middle" className="mb-4">
        <Col>
          <Title level={3}>Detail Surat Keluar</Title>
        </Col>
        <Col>
          <Space>
            <Button icon={<HistoryOutlined />} onClick={() => setHistoryVisible(true)}>
              Riwayat
            </Button>
            <Button icon={<PrinterOutlined />} onClick={() => window.print()}>
              Cetak
            </Button>
          </Space>
        </Col>
      </Row>
      <Divider />

      {suratKeluar && <Card className="mb-6">
        <Descriptions
          column={1}
          bordered
          title={<Space>Status Surat {getStatusBadge(suratKeluar?.status || '')}</Space>}
        >
          <Descriptions.Item label="Nomor Surat">
            {suratKeluar?.nomor_surat}
          </Descriptions.Item>
          <Descriptions.Item label="Tanggal Surat">{suratKeluar?.tanggal_surat}</Descriptions.Item>
          <Descriptions.Item label="Perihal">
            {suratKeluar?.hal}
          </Descriptions.Item>
          <Descriptions.Item label="Lampiran">{suratKeluar?.lampiran}</Descriptions.Item>
          <Descriptions.Item label="Tembusan">
            {suratKeluar?.tembusan?.join(', ')}
          </Descriptions.Item>
          <Descriptions.Item label="Penandatangan">
            {suratKeluar?.pemberi_ttd.jabatan}
          </Descriptions.Item>
          <Descriptions.Item label="Tujuan Surat">
            <div dangerouslySetInnerHTML={{ __html: suratKeluar?.tujuan_surat || '' }} />
          </Descriptions.Item>
        </Descriptions>
      </Card>}

      <Card title="Preview Isi Surat" className="mb-6">
        <Button type="primary" icon={<EyeOutlined />} onClick={() => setPreviewPDF(true)}>
          Preview Surat Pengantar
        </Button>
      </Card>

      <Card title="Tindakan">
        <Form
          form={form}
          layout="vertical"
          onFinish={(values) => handleAction('DISETUJUI', values)}
        >
          <Form.Item name="keterangan" label="Keterangan (opsional)">
            <TextArea rows={4} placeholder="Keterangan catatan jika diperlukan" />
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
                    onOk: () => handleAction('DITOLAK', form.getFieldsValue()),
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
          </Button>,
        ]}
      >
        <div className="p-4">
          <div dangerouslySetInnerHTML={{ __html: suratKeluar?.isi_surat || '' }} />
        </div>
      </Modal>
      <Modal
        title="Preview PDF Surat Pengantar"
        visible={previewPdf}
        onCancel={() => setPreviewPDF(false)}
        width={800}
        footer={[
          <Button key="close" onClick={() => setPreviewPDF(false)}>
            Tutup
          </Button>,
        ]}
      >
        {suratKeluar && (
          <PDFViewer width="100%" height="1000px">
            <SuratPengantarAK15 formData={suratKeluar} />
          </PDFViewer>
        )}
      </Modal>
      {/* Komentar dan Progress */}
      {suratKeluar && <Row gutter={16}>
        <Col lg={12} md={24} sm={24}>
          <CommentsSection
            comments={suratKeluar?.Komentar}
            id={suratKeluar?.id}
            komentator={"petugas"}
            type={"surat-keluar"}
          />
        </Col>
        <Col lg={12} sm={24}>
          <ProgressSection progresses={suratKeluar?.Progress} />
        </Col>
      </Row>}

      {/* <Modal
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
      </Modal> */}
    </div>
  );
};

export default DetailSuratKeluarDekan;
