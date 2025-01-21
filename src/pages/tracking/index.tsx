import React, { useState } from 'react';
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
  Modal
} from 'antd';
import { QrcodeOutlined, SearchOutlined } from '@ant-design/icons';
import { History } from '@umijs/max';
import { AxiosService } from '@/utils/axios';
import QrReader from 'react-qr-reader';

const { Title, Text } = Typography;
const { Step } = Steps;

const TrackingPage: React.FC = () => {
  const [trackingId, setTrackingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [submissionData, setSubmissionData] = useState<any>(null);
  const [error, setError] = useState('');
  const [scannerVisible, setScannerVisible] = useState(false);

  const handleSearch = async () => {
    if (!trackingId) {
      setError('Silakan masukkan ID pengajuan');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const axios = new AxiosService();
      const response = await axios.get(`/v1/pengajuan/${trackingId}`);
      setSubmissionData(response.data.data);
    } catch (error) {
      setError('Pengajuan tidak ditemukan atau terjadi kesalahan');
      setSubmissionData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleScan = (data: string | null) => {
    if (data) {
      setTrackingId(data);
      setScannerVisible(false);
      handleSearch();
    }
  };

  const handleScanError = (err: any) => {
    console.error(err);
    setError('Gagal memindai QR code');
  };

  const getCurrentStep = () => {
    if (!submissionData?.surat_keluar) return 0;
    switch (submissionData.surat_keluar.status.toLowerCase()) {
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

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'diproses':
        return 'processing';
      case 'selesai':
        return 'success';
      case 'ditolak':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <Card>
        <Title level={3} className="text-center mb-6">
          Tracking Pengajuan Surat
        </Title>

        <Space direction="vertical" size="large" className="w-full">
          <div className="flex gap-4">
            <Input
              placeholder="Masukkan ID Pengajuan"
              value={trackingId}
              onChange={(e) => setTrackingId(e.target.value)}
              onPressEnter={handleSearch}
              prefix={<SearchOutlined />}
            />
            <Button type="primary" onClick={handleSearch}>
              Cari
            </Button>
            <Button icon={<QrcodeOutlined />} onClick={() => setScannerVisible(true)}>
              Scan QR
            </Button>
          </div>

          {error && <Alert message={error} type="error" showIcon />}

          {loading && (
            <div className="text-center">
              <Spin size="large" />
            </div>
          )}

          {submissionData && (
            <div className="space-y-6">
              <Card>
                <Steps current={getCurrentStep()}>
                  <Step title="Diterima" description="Surat masuk diterima" />
                  <Step title="Draft" description="Pembuatan surat" />
                  <Step title="Review" description="Pemeriksaan surat" />
                  <Step title="Penomoran" description="Pemberian nomor surat" />
                  <Step title="Selesai" description="Surat dapat diunduh" />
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
                    <Alert
                      message={submissionData.status}
                      type={getStatusColor(submissionData.status)}
                    />
                  </Descriptions.Item>
                  <Descriptions.Item label="Tanggal Pengajuan">
                    {submissionData.tanggal_pengajuan}
                  </Descriptions.Item>
                  <Descriptions.Item label="Jenis Surat">
                    {submissionData.tipe_surat?.nama_surat}
                  </Descriptions.Item>
                  <Descriptions.Item label="Pemohon">
                    {submissionData.mahasiswa?.nama}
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
                <Card title="Riwayat Status">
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
                </Card>
              )}
            </div>
          )}
        </Space>
      </Card>

      <Modal
        title="Scan QR Code"
        open={scannerVisible}
        onCancel={() => setScannerVisible(false)}
        footer={null}
      >
        <QrReader
          delay={300}
          onError={handleScanError}
          onScan={handleScan}
          style={{ width: '100%' }}
        />
      </Modal>
    </div>
  );
};

export default TrackingPage;
