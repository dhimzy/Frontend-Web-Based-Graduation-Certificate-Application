import AK15DetailDescriptions from '@/pages/components/AK15DetailData';
import SRBDetailDescriptions from '@/pages/components/SRBDetailData';
import { CommentsSection, ProgressSection } from '@/pages/components/CommentandProgress';
import EnhancedSteps from '@/pages/components/EnhanceStep';
import { formatTanggal } from '@/pages/components/FormatTanggalUmumIndo';
import SendComment from '@/pages/components/SendComment';
import { getStatusTag } from '@/pages/components/StatusTag';
import SuratPengantarAK15 from '@/pages/persuratan/akademik/pkl/pdf/SuratPengantar';
import { AxiosService } from '@/utils/axios';
import { SuratKeluar, SuratMasuk } from '@/utils/data';
import {
  CalendarOutlined,
  EyeOutlined,
  FileDoneOutlined,
  HistoryOutlined,
  PrinterOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { PDFDownloadLink, PDFViewer } from '@react-pdf/renderer';
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Descriptions,
  Divider,
  message,
  Modal,
  Row,
  Space,
  Steps,
  Tag,
  Timeline,
  Typography,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useParams } from 'umi';
import SuratRekomendasiBeasiswa from '@/pages/persuratan/akademik/surat-rekomendasi-beasiswa';

const { Title, Text, Paragraph } = Typography;
const { Step } = Steps;

const DetailSuratMasukMahasiswa: React.FC = () => {
  const { id } = useParams();
  const [suratMasuk, setSuratMasuk] = useState<SuratMasuk | null>(null);
  const [suratKeluar, setSuratKeluar] = useState<SuratKeluar | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [detailData, setDetailData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewSuratPengantar, setPreviewSuratPengantar] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [suratKeluarHistoryVisible, setSuratKeluarHistoryVisible] = useState(false);
  const [errorCondition, setErrorCondition] = useState('wait');

  const fetchSuratMasuk = async () => {
    try {
      setLoading(true);
      const axios = new AxiosService();
      const response = await axios.get(`/v1/pengajuan/${id}`);
      setSuratMasuk(response.data.data);
      setDetailData(JSON.parse(response.data.data.information || '{}'));

      if (response.data.data && !response.data.data.surat_keluar.id !== undefined) {
        const responseSuratKeluar = await axios.get(
          `/v1/pengajuan/surat-keluar/${response.data.data.surat_keluar?.id}`,
        );
        setSuratKeluar(responseSuratKeluar.data.data);
      }
    } catch (error) {
      console.log(error)
      // message.error('Gagal mengambil detail surat masuk');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuratMasuk();
  }, []);

  const getCurrentStep = () => {
    if (!suratMasuk) return 0;
    if (suratMasuk.status === 'DISETUJUI_PEMOHON') {
      return 0;
    } else if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_SUPERVISOR_AKADEMIK') {
      return 1;
    } else if (suratMasuk.status === 'MENUNGGU_VERIFIKASI_PETUGAS_AKADEMIK') {
      return 2;
    } else if (suratMasuk.status === 'SURAT_KELUAR_MENUNGGU_VERIFIKASI_SUPERVISOR_AKADEMIK') {
      return 3;
    } else if (suratMasuk.status === 'SURAT_KELUAR_MENUNGGU_VERIFIKASI_MANAJER_TU') {
      return 4;
    } else if (suratMasuk.status === 'SURAT_KELUAR_MENUNGGU_VERIFIKASI_WAKIL_DEKAN_1') {
      return 5;
    } else if (suratMasuk.status === 'PENOMORAN') {
      return 6;
    } else if (suratMasuk.status === 'DISETUJUI') {
      return 7;
    } else if (suratMasuk.status === 'DITOLAK') {
      const lastProgress = suratMasuk?.progresses[0];
      if (lastProgress?.roleId === 2) {
        return 1;
      } else if (lastProgress?.roleId === 8) {
        return 4;
      } else {
        return 0;
      }
    } else {
      return 0;
    }
  };

  const showModal = () => setIsModalVisible(true);
  const handleCancel = () => setIsModalVisible(false);

  return (
    <div className="p-6">
      <Row justify="space-between" align="middle" className="mb-4">
        <Col>
        Detail Pengajuan {suratMasuk?.tipe_suratId === 'srb' ? 'Surat Rekomendasi Beasiswa' : 'Surat Pengantar PKL'}
        </Col>
        {/* <Col>
          <Space>
            <Button icon={<HistoryOutlined />} onClick={() => setHistoryVisible(true)}>
              Riwayat Surat Masuk
            </Button>
            <Button icon={<PrinterOutlined />} onClick={() => window.print()}>
              Cetak
            </Button>
          </Space>
        </Col> */}
      </Row>
      <Divider />

      <Card>
        {suratMasuk?.tipe_suratId === 'ak15' ? (
          <Steps direction='vertical' current={getCurrentStep()}>
            <Step title="Pengajuan" description="Pengajuan Berkas AK15" />
            <Step title="Verifikasi" description="Verifikasi Berkas AK15 oleh Supervisor Akademik" />
            <Step title="Pembuatan" description="Pembuatan Surat Pengantar oleh Petugas Akademik" />
            <Step title="Verifikasi" description="Verifikasi Surat Pengantar oleh Supervisor Akademik" />
            <Step title="Verifikasi" description="Verifikasi Surat Pengantar oleh Manajer Tata Usaha" />
            <Step title="Persetujuan" description="Persetujuan Wakil Dekan I" />
            <Step title="Penomoran" description="Pemberian Nomor Surat Pengantar oleh UPA" />
            <Step title="Selesai" description="Surat Dapat Diunduh" />
          </Steps>
        ) : suratMasuk?.tipe_suratId === 'srb' ? (
          <Steps direction='vertical' current={getCurrentStep()}>
            <Step title="Pengajuan" description="Pengajuan Form Rekomendasi Beasiswa" />
            <Step title="Verifikasi" description="Verifikasi Form Rekomendasi Beasiswa oleh Supervisor Akademik" />
            <Step title="Pembuatan" description="Pembuatan Surat Rekomendasi Beasiswa oleh Petugas Akademik" />
            <Step title="Verifikasi" description="Verifikasi Surat Rekomendasi Beasiswa oleh Supervisor Akademik" />
            <Step title="Verifikasi" description="Verifikasi Surat Rekomendasi Beasiswa oleh Manajer Tata Usaha" />
            <Step title="Persetujuan" description="Persetujuan Wakil Dekan I" />
            <Step title="Penomoran" description="Pemberian Nomor Surat Rekomendasi Beasiswa oleh UPA" />
            <Step title="Selesai" description="Surat Dapat Diunduh" />
          </Steps>
        ) : null}
        <EnhancedSteps
          currentStep={getCurrentStep()}
          progresses={suratMasuk?.progresses}
        />
      </Card>

      <Card style={{ marginTop: 5 }}>
        <Descriptions
          bordered
          layout={window.innerWidth > 768 ? "horizontal" : "vertical"}
          column={{ xl: 3, lg: 3, md: 2, sm: 1, xs: 1 }}
          title={
            window.innerWidth > 768 ? (
              <Space>Detail Surat Masuk {getStatusTag(suratMasuk?.status || '')}</Space>
            ) : (
              <div>
                <div>Detail Surat Masuk</div>
                <div>{getStatusTag(suratMasuk?.status || '')}</div>
              </div>
            )
          }
        >
          <Descriptions.Item label="NIM">{suratMasuk?.mahasiswa?.nim}</Descriptions.Item>
          <Descriptions.Item label={suratMasuk?.tipe_suratId === 'ak15' ? "Nama" : "Nama"}>
            {suratMasuk?.tipe_suratId === 'ak15' ? suratMasuk?.mahasiswa?.user.name : detailData?.nama}
          </Descriptions.Item>
          
          {/* Cek tipe_suratId untuk menentukan label */}
          <Descriptions.Item label={suratMasuk?.tipe_suratId === 'ak15' ? "Program Studi" : "Departemen"}>
            {suratMasuk?.tipe_suratId === 'ak15' ? detailData?.Prodi : detailData?.Departemen}
          </Descriptions.Item>

          <Descriptions.Item label="Nomor Surat">{suratMasuk?.id}</Descriptions.Item>
          <Descriptions.Item label="Tanggal Surat">
            {formatTanggal(suratMasuk?.tanggal_pengajuan)}
          </Descriptions.Item>
          <Descriptions.Item label="Asal Surat">{'Mahasiswa'}</Descriptions.Item>
          <Descriptions.Item label="Perihal" span={3}>
            {suratMasuk?.tipe_surat?.nama_surat}
          </Descriptions.Item>
          
          <Descriptions.Item label="Lampiran">
            {suratMasuk?.lampirans?.map((lampiran) => {
              const fileName = lampiran.link_lampiran.split('/').pop(); // Ambil nama file dari URL
              return (
                <div key={lampiran.id} style={{ marginBottom: '8px' }}>
                  <a href={lampiran.link_lampiran} target="_blank" rel="noreferrer">
                    {fileName ? fileName : `Lampiran ${lampiran.id}`}
                  </a>
                </div>
              );
            })}
          </Descriptions.Item>
        </Descriptions>
      </Card>
      <Card title="Data Surat" style={{ marginTop: 5 }}>
        <Button type="primary" icon={<EyeOutlined />} onClick={showModal}>
          Preview Detail Surat
        </Button>

        <Modal
          title="Detail Surat"
          open={isModalVisible}
          onCancel={handleCancel}
          width={1000}
          footer={null}
        >
          {detailData && suratMasuk?.tipe_suratId === 'srb' ? (
            <SRBDetailDescriptions detailData={detailData} />
          ) : (
            <AK15DetailDescriptions detailData={detailData} />
          )}
        </Modal>
      </Card>

      {suratMasuk?.SuratKeluar[suratMasuk?.SuratKeluar.length - 1] && suratMasuk?.SuratKeluar[suratMasuk?.SuratKeluar.length - 1].status === 'DISETUJUI' && (
        <Card
          title="Surat Pengantar PKL"
          style={{ marginTop: 5 }}
        >
          <Descriptions bordered column={1}>
            <Descriptions.Item label="Status">
              {getStatusTag(suratMasuk.SuratKeluar[suratMasuk?.SuratKeluar.length - 1].status)}
            </Descriptions.Item>
            <Descriptions.Item label="Nomor Surat">
              {suratMasuk.SuratKeluar[suratMasuk?.SuratKeluar.length - 1].nomor_surat || 'Belum diberi nomor'}
            </Descriptions.Item>
            <Descriptions.Item label="Surat Pengantar">
              <Button type="primary" icon={<EyeOutlined />} onClick={() => setPreviewSuratPengantar(true)}>
                Preview PDF
              </Button>
              <Divider></Divider>
              <Button type="primary" icon={<FileDoneOutlined />}
              >
              <PDFDownloadLink
                document={
                  suratMasuk?.tipe_suratId === "srb" ? (
                    <SuratRekomendasiBeasiswa formData={suratMasuk.SuratKeluar[suratMasuk?.SuratKeluar.length - 1]} />
                  ) : (
                    <SuratPengantarAK15 formData={suratMasuk.SuratKeluar[suratMasuk?.SuratKeluar.length - 1]} />
                  )
                }
                fileName={suratMasuk?.tipe_suratId === "srb" ? "surat-rekomendasi-beasiswa.pdf" : "surat-pengantar.pdf"}
              >
                  Unduh Surat Pengantar
                </PDFDownloadLink>
              </Button>
            </Descriptions.Item>
          </Descriptions>
        </Card>
      )}

      {suratMasuk?.SuratKeluar[suratMasuk?.SuratKeluar.length - 1] && <Modal
        title="Preview Surat Keluar"
        visible={previewSuratPengantar}
        onCancel={() => setPreviewSuratPengantar(false)}
        width={800}
        footer={[
          <Button key="print" icon={<PrinterOutlined />} onClick={() => window.print()}>
            Cetak
          </Button>,
          <Button key="close" onClick={() => setPreviewSuratPengantar(false)}>
            Tutup
          </Button>,
        ]}
      >
        {suratMasuk.SuratKeluar[suratMasuk?.SuratKeluar.length - 1] && (
          <PDFViewer width="100%" height="1000px">
            {suratMasuk?.tipe_suratId === "srb" ? (
              <SuratRekomendasiBeasiswa formData={suratMasuk.SuratKeluar[suratMasuk?.SuratKeluar.length - 1]} />
            ) : (
              <SuratPengantarAK15 formData={suratMasuk.SuratKeluar[suratMasuk?.SuratKeluar.length - 1]} />
            )}
          </PDFViewer>
        )}
      </Modal>}

      {/* History */}
      <Row gutter={16} style={{ marginTop: 5 }}>
        <Col span={24} xl={12}>
          <CommentsSection
            comments={suratMasuk?.komentars}
            id={suratMasuk?.id}
            komentator={suratMasuk?.mahasiswa.nim}
          />
        </Col>
        <Col span={24} xl={12} style={{
          marginTop: window.innerWidth <= 768 ? 5 : 0
        }}>
          <ProgressSection progresses={suratMasuk?.progresses} />
        </Col>
      </Row>
    </div>
  );
};

export default DetailSuratMasukMahasiswa;
