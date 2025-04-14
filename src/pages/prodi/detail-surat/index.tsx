import AK15DetailDescriptions from '@/pages/components/AK15DetailData';
import { CommentsSection, ProgressSection } from '@/pages/components/CommentandProgress';
import { formatTanggal } from '@/pages/components/FormatTanggalUmumIndo';
import { getStatusTag } from '@/pages/components/StatusTag';
import { AxiosService } from '@/utils/axios';
import { SuratMasuk } from '@/utils/data';
import { CloseCircleOutlined, ExclamationCircleOutlined, EyeOutlined, SendOutlined, UserOutlined } from '@ant-design/icons';
import { useAccess } from '@umijs/max';
import {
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
  Select,
  Space,
  Spin,
  Tag,
  Typography,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useParams } from '@umijs/max';
import AK8DetailDescriptions from '@/pages/components/AK8DetailData';
import { getCurrentStep } from '@/constant/step';
import EnhancedSteps from '@/pages/components/EnhanceStep';

const { Title } = Typography;
const { TextArea } = Input;

interface Employee {
  uuid: string;
  name: string;
  position: string;
}

const DetailSuratProdi: React.FC = () => {
  const [form] = Form.useForm();
  const access = useAccess();
  const [data, setData] = useState<SuratMasuk | null>();
  const [petugas, setPetugas] = useState<any>();
  const [isLoading, setIsLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [detailData, setDetailData] = useState<any>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const { id } = useParams();
  const [rejectModalVisible, setRejectModalVisible] = useState(false);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const axios = new AxiosService();
      const petugas = await axios.get(`/v1/role/petugas`);
      setPetugas(petugas.data.data)
      const response = await axios.get<any>(`/v1/pengajuan/${id}`);
      setData(response.data.data);
      setDetailData(JSON.parse(response.data.data.information || '{}'));

      const responseDaftarPetugas = await axios.get<any>(`/v1/pegawai/9`);
      const mapping = responseDaftarPetugas.data.data.map((item: any) => {
        return {
          uuid: item.uuid,
          name: item.name,
          position: item.HakAkses[0]?.roleRef.nama || 'Unknown',
        };
      });
      setEmployees(mapping);
    } catch (error) {
      console.error('Error fetching data:', error);
      message.error('Gagal mengambil data surat');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSetuju = async (values: any) => {
    Modal.confirm({
      title: 'Konfirmasi Ulang',
      icon: <ExclamationCircleOutlined />,
      content: 'Apakah Anda yakin ingin melanjutkan ke petugas selanjutnya.',
      okText: 'Ya Teruskan',
      cancelText: 'Tidak',
      onOk: async () => {
        try {
          const axios = new AxiosService();
          const result = await axios.post<any>(`/v1/pengajuan/${id}/disposisi`, {
            uuids: values.employees,
            keterangan: values.note,
          });

          if (result) {
            message.success('Surat berhasil didisposisikan ke pegawai');
            form.resetFields();
          }
        } catch (error) {
          console.error('Error:', error);
          message.error('Gagal mendisposisikan surat');
        }
      },
    });

  };

  const handleReject = async () => {
    try {
      const reason = await form.validateFields(['note']);

      const axios = new AxiosService();
      const result = await axios.patch<any>(`/v1/pengajuan/${id}/changeStatus`, {
        status: 'REVISI',
        role: access.isDospem ? 21 : access.isDosenKoordinator ? 22 : access.isKadep ? 25 : access.isAdminDep ? 24 : 0,
        roleTujuan: 1,
        keterangan: reason.note,
        nip: access.isDospem ? detailData.nip_dosen_koordinator : access.isDosenKoordinator ? detailData.nip_kaprodi : ''
      });

      if (result) {
        message.success('Surat berhasil ditolak');
      } else {
        message.success('Surat gagal ditolak');
      }
      console.log('Rejecting letter with reason:', reason.note);

      setRejectModalVisible(false);
      form.resetFields();
    } catch (error) {
      if (error.errorFields) {
        message.error('Mohon isi catatan penolakan');
      } else {
        message.error('Gagal menolak surat');
        console.error('Error rejecting letter:', error);
      }
    }
  };

  const showModal = () => setIsModalVisible(true);
  const handleCancel = () => setIsModalVisible(false);

  if (!data) {
    return <Spin size="large" className="flex justify-center items-center min-h-screen" />;
  }

  return (
    <div className="p-6">
      <Title level={3}>
        Detail Surat - {access.isDospem
          ? 'Dosen Pembimbing'
          : access.isDosenKoordinator
            ? 'Dosen Koordinator'
            : access.isAdminDep
              ? 'Admin Departemen'
              : access.isKaprodi
                ? 'Kaprodi'
                : access.isProdi
                  ? 'Prodi'
                  : access.isKadep
                    ? 'Kepala Departemen'
                    : ''}
      </Title>
      <Divider />
      <Card>
        <EnhancedSteps
          currentStep={getCurrentStep(data?.tipe_surat.id, data || undefined)}
          progresses={data?.progresses}
          tipe_suratId={data?.tipe_surat.id}
        />
      </Card>
      <Divider />
      <Card title="Informasi Surat" className="mb-6">
        <Descriptions bordered column={{ xxl: 2, xl: 2, lg: 2, md: 2, sm: 1, xs: 1 }}>
          <Descriptions.Item label="Nomor Surat">{data.id}</Descriptions.Item>
          <Descriptions.Item label="Tanggal">{formatTanggal(data.tanggal_pengajuan)}</Descriptions.Item>
          <Descriptions.Item label="Perihal">{data.tipe_surat.nama_surat}</Descriptions.Item>
          <Descriptions.Item label="Status">
            {getStatusTag(data.status)}
          </Descriptions.Item>
          <Descriptions.Item label="Lampiran" span={2}>
            {data?.lampirans?.map((lampiran) => {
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

      {/* Preview Button */}
      <Card title="Aksi Surat" style={{ marginTop: 5 }}>
        <Row>
          <Col span={18}>
            <Space>
              <Button
                type="primary"
                onClick={() => {
                  Modal.confirm({
                    title: 'Konfirmasi Persetujuan',
                    icon: <ExclamationCircleOutlined />,
                    content: 'Apakah Anda yakin ingin menyetujui surat pengantar ini?',
                    okText: 'Ya, Setujui',
                    cancelText: 'Batal',
                    onOk: async () => {
                      try {
                        setIsLoading(true);
                        const axios = new AxiosService();
                        let result = undefined;
                        if (data.tipe_suratId === 'ak15') {
                          result = await axios.patch(`/v1/pengajuan/${id}/changeStatus`, {
                            status: 'DISETUJUI',
                            role: access.isDospem ? 21 : access.isDosenKoordinator ? 22 : access.isKaprodi ? 23 : access.isProdi ? 20 : access.isAdminDep ? 24 : access.isKadep ? 25 : 0,
                            roleTujuan: access.isDospem ? 22 : access.isDosenKoordinator ? 24 : access.isKaprodi ? 8 : access.isKadep ? 8 : access.isAdminDep ? 23 : 0,
                            nip: access.isDospem ? detailData.nip_dosen_koordinator : access.isDosenKoordinator ? '' : access.isAdminDep ? detailData.nip_kaprodi : ''
                          });
                        } else if (data.tipe_suratId === 'ak8') {
                          result = await axios.patch(`/v1/pengajuan/${id}/changeStatus`, {
                            status: 'DISETUJUI',
                            role: access.isDospem ? 21 : access.isDosenKoordinator ? 22 : access.isKaprodi ? 23 : access.isProdi ? 20 : access.isAdminDep ? 24 : access.isKadep ? 25 : 0,
                            roleTujuan: access.isDospem ? 22 : access.isDosenKoordinator ? 24 : access.isKaprodi ? 8 : access.isKadep ? 8 : access.isAdminDep ? 25 : 0,
                            nip: access.isDospem ? detailData.nip_dosen_koordinator : ''
                          });
                        }



                        if (result) {
                          message.success('Surat pengantar berhasil disetujui');
                          fetchData();
                        }
                      } catch (error) {
                        console.error('Error:', error);
                        message.error('Gagal menyetujui surat pengantar');
                      } finally {
                        setIsLoading(false);
                      }
                    },
                  });
                }}
                icon={<SendOutlined />}
                loading={isLoading}
              >
                Setujui Surat
              </Button>
              <Button
                danger
                icon={<CloseCircleOutlined />}
                onClick={() => setRejectModalVisible(true)}
              >
                Kembalikan ke Mahasiswa
              </Button>
            </Space>
          </Col>
          <Col span={6} style={{ textAlign: 'right' }}>
            <Button type="primary" icon={<EyeOutlined />} onClick={showModal}>
              Preview Detail Surat
            </Button>
          </Col>
        </Row>

        {/* Modal for letter details preview */}
        <Modal
          title="Detail Surat"
          open={isModalVisible}
          onCancel={handleCancel}
          width={1000}
          footer={null}
        >
          {detailData && (
            <>
              {data.tipe_suratId === 'ak15' && (
                <AK15DetailDescriptions detailData={detailData} />
              )}
              {data.tipe_suratId === 'ak8' && (
                <AK8DetailDescriptions detailData={detailData} />
              )}
            </>
          )}
        </Modal>

        {/* Modal for rejection reason */}
        <Modal
          title="Alasan Pengembalian Surat"
          open={rejectModalVisible}
          onOk={handleReject}
          onCancel={() => {
            setRejectModalVisible(false);
            form.resetFields(['note']);
          }}
          okText="Kembalikan"
          cancelText="Batal"
          okButtonProps={{ danger: true }}
        >
          <Form form={form}>
            <Form.Item
              name="note"
              label="Alasan Pengembalian"
              rules={[{ required: true, message: 'Mohon isi alasan pengembalian surat' }]}
            >
              <TextArea rows={4} placeholder="Masukkan alasan pengembalian surat ke mahasiswa" />
            </Form.Item>
          </Form>
        </Modal>
      </Card>

      {/* Komentar dan Progress */}
      {data && <Row gutter={16} style={{ marginTop: 5 }}>
        <Col span={24} lg={12} md={24} sm={24}>
          <CommentsSection
            comments={data?.komentars}
            id={data?.id}
            komentator={petugas.nip}
          />
        </Col>
        <Col span={24} lg={12} sm={24}>
          <ProgressSection progresses={data?.progresses} />
        </Col>
      </Row>}
    </div>
  );
};

export default DetailSuratProdi;
