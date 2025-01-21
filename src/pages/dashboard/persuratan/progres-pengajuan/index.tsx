import { CommentsSection, ProgressSection } from '@/pages/components/CommentandProgress';
import SendComment from '@/pages/components/SendComment';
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

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'diproses':
        return <Badge status="processing" text="Sedang Diproses" />;
      case 'selesai':
        return <Badge status="success" text="Selesai" />;
      case 'ditolak':
        return <Badge status="error" text="Ditolak" />;
      default:
        return <Badge status="default" text={status} />;
    }
  };

  const getCurrentStep = () => {
    if (!suratMasuk?.surat_keluar) return 0;
    switch (suratMasuk.surat_keluar.status.toLowerCase()) {
      case 'draft':
        return 1;
      case 'review':
        return 2;
      case 'numbered':
        return 3;
      case 'published':
        return 4;
      default:
        return 0;
    }
  };

  const showModal = () => setIsModalVisible(true);
  const handleCancel = () => setIsModalVisible(false);

  const [showAllComments, setShowAllComments] = useState(false);
  const [showAllProgress, setShowAllProgress] = useState(false);

  const toggleShowAllComments = () => {
    setShowAllComments(!showAllComments);
  };

  const toggleShowAllProgress = () => {
    setShowAllProgress(!showAllProgress);
  };

  return (
    <div className="p-6">
      <Row justify="space-between" align="middle" className="mb-4">
        <Col>
          <Title level={3}>Detail Pengajuan Surat Pengantar PKL</Title>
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

      {suratMasuk?.surat_keluar && (
        <Card className="mb-6">
          <Title level={4}>Status Pemrosesan Surat Pengantar PKL</Title>
          <Steps current={getCurrentStep()} className="mb-4">
            <Step title="Diterima" description="Surat masuk diterima" />
            <Step title="Draft" description="Pembuatan surat pengantar" />
            <Step title="Review" description="Pemeriksaan surat" />
            <Step title="Penomoran" description="Pemberian nomor surat" />
            <Step title="Selesai" description="Surat dapat diunduh" />
          </Steps>

          {suratMasuk.surat_keluar.no_surat && (
            <Alert
              message="Nomor Surat Pengantar PKL"
              description={suratMasuk.surat_keluar.no_surat}
              type="success"
              showIcon
            />
          )}
        </Card>
      )}

      <Card className="mb-6">
        <Descriptions
          bordered
          title={<Space>Detail Surat Masuk {getStatusBadge(suratMasuk?.status || '')}</Space>}
        >
          <Descriptions.Item label="NIM">{suratMasuk?.mahasiswa.nim}</Descriptions.Item>
          <Descriptions.Item label="Nama">{suratMasuk?.mahasiswa.nim}</Descriptions.Item>
          <Descriptions.Item label="Program Studi">{detailData?.Prodi}</Descriptions.Item>
          <Descriptions.Item label="Nomor Surat">{suratMasuk?.id}</Descriptions.Item>
          <Descriptions.Item label="Tanggal Surat">
            {suratMasuk?.tanggal_pengajuan}
          </Descriptions.Item>
          <Descriptions.Item label="Asal Surat">{'Mahasiswa'}</Descriptions.Item>
          <Descriptions.Item label="Perihal" span={3}>
            {suratMasuk?.tipe_surat.nama_surat}
          </Descriptions.Item>
          <Descriptions.Item label="Lampiran">
            {suratMasuk?.lampirans?.map((lampiran) => {
              const fileName = lampiran.link_lampiran.split('/').pop(); // Extract file name from URL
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
      <Row gutter={16}>
        <Col lg={24} md={24}>
          <Card title="Isi Agenda" className="mb-6">
            <div className="border p-4 min-h-[200px] mb-4">
              <div dangerouslySetInnerHTML={{ __html: suratMasuk?.isi_surat || '' }} />
            </div>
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
              {detailData && (
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Card title="Data Akademik">
                    <Descriptions column={2}>
                      <Descriptions.Item label="Nama">{detailData.nama}</Descriptions.Item>
                      <Descriptions.Item label="NIM">{detailData.nim}</Descriptions.Item>
                      <Descriptions.Item label="Semester">{detailData.semester}</Descriptions.Item>
                      <Descriptions.Item label="IPK">{detailData.ipk}</Descriptions.Item>
                      <Descriptions.Item label="SKS">{detailData.sks}</Descriptions.Item>
                      <Descriptions.Item label="Departemen">
                        {detailData.Departemen}
                      </Descriptions.Item>
                      <Descriptions.Item label="Program Studi">
                        {detailData.Prodi}
                      </Descriptions.Item>
                      <Descriptions.Item label="Jenjang">{detailData.jenjang}</Descriptions.Item>
                    </Descriptions>
                  </Card>

                  <Card title="Keperluan">
                    <Descriptions column={2}>
                      <Descriptions.Item label="Alamat">{detailData.Alamat}</Descriptions.Item>
                      <Descriptions.Item label="Kontak">{detailData.kontak}</Descriptions.Item>
                      <Descriptions.Item label="Pengantar Untuk">
                        {detailData.pengatar_untuk}
                      </Descriptions.Item>
                      <Descriptions.Item label="Tujuan Surat">
                        {detailData.tujuan_surat}
                      </Descriptions.Item>
                      <Descriptions.Item label="Jabatan">{detailData.jabatan}</Descriptions.Item>
                      <Descriptions.Item label="Nama Instansi">
                        {detailData.instansi}
                      </Descriptions.Item>
                      <Descriptions.Item label="Alamat Instansi">
                        {detailData.alamat_instansi}
                      </Descriptions.Item>
                    </Descriptions>
                  </Card>

                  <Card title="Data Lanjutan">
                    <Descriptions column={2}>
                      <Descriptions.Item label="Judul">{detailData.judul}</Descriptions.Item>
                      <Descriptions.Item label="Dosen Pembimbing">
                        {detailData['Dosen Pembimbing']}
                      </Descriptions.Item>
                      <Descriptions.Item label="NIP Dosen Pembimbing">
                        {detailData['NIP Dosen Pembimbing']}
                      </Descriptions.Item>
                      <Descriptions.Item label="Dosen Koordinator">
                        {detailData.dosen_koordinator}
                      </Descriptions.Item>
                      <Descriptions.Item label="Nama Dosen Koordinator">
                        {detailData.nama_dosen_koordinator}
                      </Descriptions.Item>
                      <Descriptions.Item label="NIP Dosen Koordinator">
                        {detailData.nip_dosen_koordinator}
                      </Descriptions.Item>
                      <Descriptions.Item label="Nama Kaprodi">
                        {detailData.nama_kaprodi}
                      </Descriptions.Item>
                      <Descriptions.Item label="NIP Kaprodi">
                        {detailData.nip_dosen_koordinator}
                      </Descriptions.Item>
                    </Descriptions>
                  </Card>
                </Space>
              )}
            </Modal>
          </Card>
        </Col>
        <Col lg={24}>
          {suratMasuk?.SuratKeluar[0] && suratMasuk?.SuratKeluar[0].status == 'TERBIT' && (
            <Card title="Preview Surat Pengantar" className="mb-6">
              <div className="border p-4 min-h-[200px] mb-4">
                <div dangerouslySetInnerHTML={{ __html: suratMasuk?.isi_surat || '' }} />
              </div>
              <Button type="primary" icon={<EyeOutlined />} onClick={() => setPreviewVisible(true)}>
                Lihat Detail
              </Button>
            </Card>
          )}
        </Col>
      </Row>

      {suratMasuk?.SuratKeluar[suratMasuk?.SuratKeluar.length - 1] && suratMasuk?.SuratKeluar[suratMasuk?.SuratKeluar.length - 1].status === 'DISETUJUI' && (
        <Card
          title="Surat Pengantar PKL"
          extra={
            <Button icon={<HistoryOutlined />} onClick={() => setSuratKeluarHistoryVisible(true)}>
              Riwayat Surat Pengantar
            </Button>
          }
        >
          <Descriptions bordered column={1}>
            <Descriptions.Item label="Status">
              {getStatusBadge(suratMasuk.SuratKeluar[suratMasuk?.SuratKeluar.length - 1].status)}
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
                    document={<SuratPengantarAK15 formData={suratMasuk.SuratKeluar[suratMasuk?.SuratKeluar.length - 1]} />}
                    fileName="surat-pengantar.pdf"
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
            <SuratPengantarAK15 formData={suratMasuk.SuratKeluar[suratMasuk?.SuratKeluar.length - 1]} />
          </PDFViewer>
        )}
      </Modal>}

      {/* History */}
      <Row gutter={16}>
        <Col lg={12} md={24} sm={24}>
          <CommentsSection
            comments={suratMasuk?.komentars}
            id={suratMasuk?.id}
            komentator={suratMasuk?.mahasiswa.nim}
          />
        </Col>
        <Col lg={12} sm={24}>
          <ProgressSection progresses={suratMasuk?.progresses} />
        </Col>
      </Row>

      {/* <Modal
        title="Preview Surat"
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
          <div dangerouslySetInnerHTML={{ __html: suratMasuk?.isi_surat || '' }} />
        </div>
      </Modal> */}

      {/* <Modal
        title="Riwayat Surat Masuk"
        visible={historyVisible}
        onCancel={() => setHistoryVisible(false)}
        footer={null}
      >
        <Timeline>
          {suratMasuk?.tracking?.map((item, index) => (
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

      {/* <Modal
        title="Riwayat Surat Pengantar PKL"
        visible={suratKeluarHistoryVisible}
        onCancel={() => setSuratKeluarHistoryVisible(false)}
        footer={null}
      >
        <Timeline>
          {suratMasuk?.SuratKeluar?.map((item, index) => (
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
      </Modal> */}
    </div>
  );
};

export default DetailSuratMasukMahasiswa;
