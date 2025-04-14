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
import { formatTanggal } from '@/pages/components/FormatTanggalUmumIndo';
import { getStatusTag } from '@/pages/components/StatusTag';
import SuratRekomendasiBeasiswa from '../../akademik/surat-rekomendasi-beasiswa/pdf/SuratRekomendasi';
import EnhancedSteps from '@/pages/components/EnhanceStep';
import { getCurrentStep } from '@/constant/step';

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
  const [petugas, setPetugas] = useState();

  const fetchSuratKeluar = async () => {
    try {
      setLoading(true);
      const axios = new AxiosService();
      const petugas = await axios.get(`/v1/role/petugas`);
      setPetugas(petugas.data.data)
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
    Modal.confirm({
      title: `Apakah anda yakin ingin ${action === 'DISETUJUI' ? 'menyetujui' : 'menolak'} surat keluar ini?`,
      content: 'Tindakan ini tidak dapat dibatalkan',
      okText: 'Ya',
      cancelText: 'Tidak',
      onOk: async () => {
        try {
          setLoading(true);
          let role = 0;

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
        } catch (error) {
          message.error(`Gagal ${action === 'DITOLAK' ? 'menerbitkan' : 'menolak'} surat keluar`);
        } finally {
          setLoading(false);
        }
      }
    });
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
          <Title level={3}>Penerbitan Surat</Title>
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
                onClick={ () => handleAction('DITOLAK', form.getFieldsValue()) }
                loading={loading}
              >
                Tolak
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Card title="Preview Isi Surat" style={{marginTop: 5}}>
        <Button type="primary" icon={<EyeOutlined />} onClick={() => setPreviewPDF(true)}>
          Preview Surat Pengantar
        </Button>
      </Card>

      {suratKeluar && <Card style={{marginTop: 5}}>
        <Descriptions
          column={1}
          bordered
          title={<Space>Status Surat {getStatusTag(suratKeluar?.status || '')}</Space>}
        >
          <Descriptions.Item label="Nomor Surat">
            {suratKeluar?.nomor_surat}
          </Descriptions.Item>
          <Descriptions.Item label="Tanggal Surat">{ formatTanggal(suratKeluar?.tanggal_surat)}</Descriptions.Item>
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
              {suratKeluar?.surat_masuk?.tipe_suratId === "srb" ? (
                <SuratRekomendasiBeasiswa formData={suratKeluar} />
              ) : (
                <SuratPengantarAK15 formData={suratKeluar} />
              )}
            </PDFViewer>
          )}
        </Modal>
      {/* Komentar dan Progress */}
      {suratKeluar && <Row gutter={16} style={{marginTop: 5}}>
        <Col span={24} lg={12} md={24} sm={24}>
          <CommentsSection
            comments={suratKeluar?.Komentar}
            id={suratKeluar?.id}
            komentator={petugas.nip}
            type={"surat-keluar"}
          />
        </Col>
        <Col span={24} lg={12} sm={24}>
          <ProgressSection progresses={suratKeluar?.Progress} />
        </Col>
      </Row>}
    </div>
  );
};

export default DetailSuratKeluarDekan;
