import React, { useEffect, useState } from 'react';
import { useParams } from 'umi';
import {
  Card,
  Typography,
  Descriptions,
  Button,
  Space,
  message,
  Modal,
  Divider,
  Row,
  Col,
  Badge,
  Steps,
  Timeline,
  Alert,
  Tag
} from 'antd';
import {
  EyeOutlined,
  PrinterOutlined,
  HistoryOutlined,
  FileDoneOutlined,
  FileSearchOutlined
} from '@ant-design/icons';
import { AxiosService } from '@/utils/axios';
import { SuratKeluar } from '@/utils/data';

const { Title, Text, Paragraph } = Typography;
const { Step } = Steps;

interface SuratMasuk {
  id: number;
  no_surat: string;
  tanggal_surat: string;
  perihal: string;
  asal_surat: string;
  lampiran: string;
  isi_surat: string;
  status: string;
  mahasiswa: {
    nama: string;
    nim: string;
    prodi: string;
  };
  tracking: TrackingItem[];
  surat_keluar?: {
    id: number;
    no_surat: string;
    status: string;
    tracking: TrackingItem[];
  };
}

interface TrackingItem {
  status: string;
  timestamp: string;
  actor: string;
  notes?: string;
}

const DetailSuratMasukMahasiswa: React.FC = () => {
  const { id } = useParams();
  const [suratMasuk, setSuratMasuk] = useState<SuratMasuk | null>(null);
  const [suratKeluar, setSuratKeluar] = useState<SuratKeluar | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [detailData, setDetailData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [suratKeluarHistoryVisible, setSuratKeluarHistoryVisible] = useState(false);

  const fetchSuratMasuk = async () => {
    try {
      setLoading(true);
      const axios = new AxiosService();
      const response = await axios.get(`/v1/pengajuan/${id}`);
      setSuratMasuk(response.data.data);
      setDetailData(JSON.parse(response.data.data.information || '{}'));

      const responseSuratKeluar = await axios.get(`/v1/pengajuan/surat-keluar/${suratMasuk?.surat_keluar?.id}`);
      setSuratKeluar(responseSuratKeluar.data.data);

    } catch (error) {
      message.error('Gagal mengambil detail surat masuk');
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

  return (
    <div className="p-6">
      <Row justify="space-between" align="middle" className="mb-4">
        <Col>
          <Title level={3}>Detail Pengajuan Surat Pengantar PKL</Title>
        </Col>
        <Col>
          <Space>
            <Button
              icon={<HistoryOutlined />}
              onClick={() => setHistoryVisible(true)}
            >
              Riwayat Surat Masuk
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
          title={
            <Space>
              Detail Surat Masuk {getStatusBadge(suratMasuk?.status || '')}
            </Space>
          }
        >
          <Descriptions.Item label="NIM">
            {suratMasuk?.mahasiswa.nim}
          </Descriptions.Item>
          <Descriptions.Item label="Nama" span={2}>
            {suratMasuk?.mahasiswa.nama}
          </Descriptions.Item>
          <Descriptions.Item label="Program Studi" span={3}>
            {suratMasuk?.mahasiswa.prodi}
          </Descriptions.Item>
          <Descriptions.Item label="Nomor Surat">
            {suratMasuk?.no_surat}
          </Descriptions.Item>
          <Descriptions.Item label="Tanggal Surat">
            {suratMasuk?.tanggal_surat}
          </Descriptions.Item>
          <Descriptions.Item label="Asal Surat">
            {suratMasuk?.asal_surat}
          </Descriptions.Item>
          <Descriptions.Item label="Perihal" span={3}>
            {suratMasuk?.perihal}
          </Descriptions.Item>
          <Descriptions.Item label="Lampiran">
            {suratMasuk?.lampiran}
          </Descriptions.Item>
        </Descriptions>
      </Card>
      <Row>
        <Col lg={12}>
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
                      <Descriptions.Item label="Departemen">{detailData.Departemen}</Descriptions.Item>
                      <Descriptions.Item label="Program Studi">{detailData.Prodi}</Descriptions.Item>
                      <Descriptions.Item label="Jenjang">{detailData.jenjang}</Descriptions.Item>
                    </Descriptions>
                  </Card>

                  <Card title="Keperluan">
                    <Descriptions column={2}>
                      <Descriptions.Item label="Alamat">{detailData.Alamat}</Descriptions.Item>
                      <Descriptions.Item label="Kontak">{detailData.kontak}</Descriptions.Item>
                      <Descriptions.Item label="Pengantar Untuk">{detailData.pengatar_untuk}</Descriptions.Item>
                      <Descriptions.Item label="Tujuan Surat">{detailData.tujuan_surat}</Descriptions.Item>
                      <Descriptions.Item label="Jabatan">{detailData.jabatan}</Descriptions.Item>
                      <Descriptions.Item label="Nama Instansi">{detailData.instansi}</Descriptions.Item>
                      <Descriptions.Item label="Alamat Instansi">{detailData.alamat_instansi}</Descriptions.Item>
                    </Descriptions>
                  </Card>

                  <Card title="Data Lanjutan">
                    <Descriptions column={2}>
                      <Descriptions.Item label="Judul">{detailData.judul}</Descriptions.Item>
                      <Descriptions.Item label="Dosen Pembimbing">{detailData['Dosen Pembimbing']}</Descriptions.Item>
                      <Descriptions.Item label="NIP Dosen Pembimbing">{detailData['NIP Dosen Pembimbing']}</Descriptions.Item>
                      <Descriptions.Item label="Dosen Koordinator">{detailData.dosen_koordinator}</Descriptions.Item>
                      <Descriptions.Item label="Nama Dosen Koordinator">{detailData.nama_dosen_koordinator}</Descriptions.Item>
                      <Descriptions.Item label="NIP Dosen Koordinator">{detailData.nip_dosen_koordinator}</Descriptions.Item>
                      <Descriptions.Item label="Nama Kaprodi">{detailData.nama_kaprodi}</Descriptions.Item>
                      <Descriptions.Item label="NIP Kaprodi">{detailData.nip_dosen_koordinator}</Descriptions.Item>
                    </Descriptions>
                  </Card>

                  <Card title="Status Berkas">
                    <Space>
                      <Tag color="blue">Proposal: {detailData.proposal ? 'Terunggah' : 'Belum Diunggah'}</Tag>
                      <Tag color="blue">KTM: {detailData.ktm ? 'Terunggah' : 'Belum Diunggah'}</Tag>
                    </Space>
                  </Card>
                </Space>
              )}
            </Modal>
          </Card>
        </Col>
        <Col lg={12}>
          <Card title="Isi Surat" className="mb-6">
            <div className="border p-4 min-h-[200px] mb-4">
              <div dangerouslySetInnerHTML={{ __html: suratMasuk?.isi_surat || '' }} />
            </div>
            <Button
              type="primary"
              icon={<EyeOutlined />}
              onClick={() => setPreviewVisible(true)}
            >
              Lihat Detail
            </Button>
          </Card>
        </Col>
      </Row>

      {suratMasuk?.surat_keluar && (
        <Card title="Surat Pengantar PKL" extra={
          <Button
            icon={<HistoryOutlined />}
            onClick={() => setSuratKeluarHistoryVisible(true)}
          >
            Riwayat Surat Pengantar
          </Button>
        }>
          <Descriptions bordered>
            <Descriptions.Item label="Status">
              {getStatusBadge(suratMasuk.surat_keluar.status)}
            </Descriptions.Item>
            <Descriptions.Item label="Nomor Surat" span={2}>
              {suratMasuk.surat_keluar.no_surat || 'Belum diberi nomor'}
            </Descriptions.Item>
          </Descriptions>

          {suratMasuk.surat_keluar.status.toLowerCase() === 'published' && (
            <div className="mt-4">
              <Button type="primary" icon={<FileDoneOutlined />}>
                Unduh Surat Pengantar
              </Button>
            </div>
          )}
        </Card>
      )}

      <Modal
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
          </Button>
        ]}
      >
        <div className="p-4">
          <div dangerouslySetInnerHTML={{ __html: suratMasuk?.isi_surat || '' }} />
        </div>
      </Modal>

      <Modal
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
              {item.notes && (
                <p className="mt-2">Catatan: {item.notes}</p>
              )}
            </Timeline.Item>
          ))}
        </Timeline>
      </Modal>

      <Modal
        title="Riwayat Surat Pengantar PKL"
        visible={suratKeluarHistoryVisible}
        onCancel={() => setSuratKeluarHistoryVisible(false)}
        footer={null}
      >
        <Timeline>
          {suratMasuk?.surat_keluar?.tracking?.map((item, index) => (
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

export default DetailSuratMasukMahasiswa;
