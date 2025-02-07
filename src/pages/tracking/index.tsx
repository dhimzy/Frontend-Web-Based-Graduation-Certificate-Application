import React, { useEffect, useState } from 'react';
import {
  Card,
  Input,
  Button,
  Steps,
  Descriptions,
  Alert,
  Space,
  Typography,
  Spin,
  Modal,
  Col,
  Row
} from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useParams } from '@umijs/max';
import { AxiosService } from '@/utils/axios';
import { SuratMasuk } from '@/utils/data';
import { formatTanggal } from '../components/FormatTanggalUmumIndo';
import { getStatusTag } from '../components/StatusTag';

const { Text } = Typography;
const { Step } = Steps;

const TrackingPage: React.FC = () => {
  const { id } = useParams();
  const [trackingId, setTrackingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [submissionData, setSubmissionData] = useState<SuratMasuk>(null);
  const [error, setError] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  const handleSearch = async (suratMasukID?: string) => {
    if (!suratMasukID) {
      suratMasukID = trackingId;
    }

    setLoading(true);
    setError('');

    try {
      const axios = new AxiosService();
      const response = await axios.get(`/v1/pengajuan/${suratMasukID}`);
      setSubmissionData(response.data.data);
    } catch (error) {
      console.log(error);
      setError('Pengajuan tidak ditemukan atau terjadi kesalahan');
      setSubmissionData(null);
    } finally {
      setLoading(false);
    }
  };


  const getCurrentStep = () => {
    if (!submissionData) return 0;
    switch (submissionData.status) {
      case 'DISETUJUI_PEMOHON':
        return 0;
      case 'MENUNGGU_VERIFIKASI_SUPERVISOR_AKADEMIK':
        return 1;
      case 'MENUNGGU_VERIFIKASI_PETUGAS_AKADEMIK':
        return 2;
      case 'SURAT_KELUAR_MENUNGGU_VERIFIKASI_SUPERVISOR_AKADEMIK':
        return 3;
      case 'SURAT_KELUAR_MENUNGGU_VERIFIKASI_MANAJER_TU':
        return 4;
      case 'SURAT_KELUAR_MENUNGGU_VERIFIKASI_WAKIL_DEKAN_1':
        return 5;
      case 'PENOMORAN':
        return 6;
      case 'DISETUJUI':
        return 7;
      default:
        return 0;
    }
  };

  useEffect(() => {
    if (id) {
      setTrackingId(id);
      handleSearch(id);
    }
  }, [id]);

  return (
    <div style={{
      backgroundColor: '#eddeca',
    }}>
      <Row justify="center" align="middle" style={{ minHeight: '100vh', width: '100%', margin: 0, paddingTop: 10 }}>
        <Col xs={24} sm={24} md={20} lg={16} xl={14}>
          <Card style={{ backgroundColor: '#f5f7fa', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', borderRadius: '8px' }}>
            <Typography.Title level={3} style={{ textAlign: 'center', marginBottom: 24 }}>
              Tracking Pengajuan Surat
            </Typography.Title>

            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              <div style={{ display: 'flex', gap: '16px' }}>
                <Input
                  placeholder="Masukkan ID Pengajuan"
                  value={trackingId}
                  defaultValue={id || ''}
                  onChange={(e) => setTrackingId(e.target.value)}
                  onPressEnter={() => handleSearch()}
                  prefix={<SearchOutlined />}
                  suffix={
                    <Button type="primary" onClick={() => handleSearch()}>
                      Cari
                    </Button>
                  }
                  style={{ width: '100%' }}
                />
              </div>

              {error && <Alert message={error} type="error" showIcon />}

              {loading && (
                <div style={{ textAlign: 'center' }}>
                  <Spin size="large" />
                </div>
              )}

              {submissionData && (
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  <Card>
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
                  </Card>
                  <Card>
                    <Descriptions
                      title="Detail Pengajuan"
                      bordered
                      column={{ xxl: 2, xl: 2, lg: 2, md: 1, sm: 1, xs: 1 }}
                    >
                      <Descriptions.Item label="ID Pengajuan">
                        {submissionData.id}
                      </Descriptions.Item>
                      <Descriptions.Item label="Status">
                        {getStatusTag(submissionData.status)}
                      </Descriptions.Item>
                      <Descriptions.Item label="Tanggal Pengajuan">
                        {formatTanggal(submissionData.tanggal_pengajuan)}
                      </Descriptions.Item>
                      <Descriptions.Item label="Jenis Surat">
                        {submissionData.tipe_surat?.nama_surat}
                      </Descriptions.Item>
                      <Descriptions.Item label="Pemohon">
                        {submissionData.mahasiswa?.user.name}
                      </Descriptions.Item>
                      <Descriptions.Item label="NIM">
                        {submissionData.mahasiswa?.nim}
                      </Descriptions.Item>
                      {submissionData.surat_keluar?.no_surat && (
                        <Descriptions.Item label="Nomor Surat" span={2}>
                          {submissionData.surat_keluar.no_surat}
                        </Descriptions.Item>
                      )}
                    </Descriptions>
                  </Card>

                  {submissionData.progresses && submissionData.progresses.length > 0 && (
                    <Card
                      title={
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span>Riwayat Status</span>
                          <Button
                            type="link"
                            onClick={() => setShowHistory(!showHistory)}
                          >
                            {showHistory ? 'Sembunyikan' : 'Lihat'}
                          </Button>
                        </div>
                      }
                    >
                      {showHistory && (
                        <Steps direction="vertical" size="small" current={submissionData.progresses.length - 1}>
                          {submissionData.progresses.map((progress: any, index: number) => (
                            <Step
                              key={index}
                              title={progress.status}
                              description={
                                <div>
                                  <Text>{progress.keterangan}</Text>
                                  <br />
                                  <Text type="secondary">{progress.created_at}</Text>
                                </div>
                              }
                            />
                          ))}
                        </Steps>
                      )}
                    </Card>
                  )}
                </Space>
              )}
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default TrackingPage;
