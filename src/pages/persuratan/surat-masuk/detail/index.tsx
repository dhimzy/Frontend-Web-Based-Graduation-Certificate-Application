import { AxiosService } from '@/utils/axios';
import { SuratMasuk } from '@/utils/data';
import { CalendarOutlined, CloseCircleOutlined, ExclamationCircleOutlined, EyeOutlined, RollbackOutlined, SendOutlined, UserOutlined } from '@ant-design/icons';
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
  Tag,
  Typography,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useParams } from '@umijs/max';
import { CommentsSection, ProgressSection } from '@/pages/components/CommentandProgress';
import AK15DetailDescriptions from '@/pages/components/AK15DetailData';
import { getStatusTag } from '@/pages/components/StatusTag';
import { formatTanggal } from '@/pages/components/FormatTanggalUmumIndo';

const { Title } = Typography;
const { TextArea } = Input;
const { Option } = Select;

import styled from 'styled-components';
import SRBDetailDescriptions from '@/pages/components/SRBDetailData';
import AK8DetailDescriptions from '@/pages/components/AK8DetailData';
import { getCurrentStep } from '@/constant/step';
import EnhancedSteps from '@/pages/components/EnhanceStep';

export const ResponsiveSpace = styled(Space)`
  @media (max-width: 768px) {
    display: flex;
    flex-direction: column;
    width: 100%;

    .ant-btn {
      width: 100%;
      margin-right: 0 !important;
      margin-bottom: 8px;
    }
  }
`;

const SuratMasukDetail: React.FC<SuratMasukDetailProps> = () => {
  const [form] = Form.useForm();
  const access = useAccess();
  const [data, setData] = useState<SuratMasuk | null>(null);
  const [detailData, setDetailData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [petugas, setPetugas] = useState();

  const { id } = useParams();

  const handleForward = async (values: any) => {
    Modal.confirm({
      title: 'Konfirmasi Ulang',
      icon: <ExclamationCircleOutlined />,
      content: 'Apakah Anda yakin ingin melanjutkan ke petugas selanjutnya.',
      okText: 'Ya Teruskan',
      cancelText: 'Tidak',
      onOk: async () => {
        let role = 0;

        // masih bisa berubah
        if (access.isPetugasTu) {
          role = 4;
        } else if (access.isKtu) {
          role = 8;
        }

        const axios = new AxiosService();
        const result = await axios.patch<any>(`/v1/pengajuan/${id}/changeStatus`, {
          status: 'DISETUJUI',
          role: role,
          roleTujuan: parseInt(values.tujuan),
        });

        if (result) {
          message.success('Surat berhasil diserahkan');
        } else {
          message.success('Surat gagal diserahkan');
        }
      },
    });
  };

  const handleReject = async () => {
    try {
      const reason = await form.validateFields(['catatan']);
      setLoading(true);

      let role = 0;

      // masih bisa berubah
      if (access.isPetugasTu) {
        role = 4;
      } else if (access.isKtu) {
        role = 8;
      }

      const axios = new AxiosService();
      const result = await axios.patch<any>(`/v1/pengajuan/${id}/changeStatus`, {
        status: 'DITOLAK',
        role: role,
        keterangan: reason.catatan
      });

      if (result) {
        message.success('Surat berhasil ditolak');
      } else {
        message.success('Surat gagal ditolak');
      }
      console.log('Rejecting letter with reason:', reason.catatan);

      setRejectModalVisible(false);
      form.resetFields();
    } catch (error) {
      if (error.errorFields) {
        message.error('Mohon isi catatan penolakan');
      } else {
        message.error('Gagal menolak surat');
        console.error('Error rejecting letter:', error);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchData = async () => {
    try {
      setIsLoading(true);

      const axios = new AxiosService();
      const petugas = await axios.get(`/v1/role/petugas`);
      setPetugas(petugas.data.data)
      const response = await axios.get(`/v1/pengajuan/${id}`);
      setData(response.data.data);
      const parsedInfo = JSON.parse(response.data.data.information || '{}');
      setDetailData(parsedInfo);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };


  const recipientOptions = [
    { id: '5', title: 'Dekan' },
    { id: '6', title: 'Wakil Dekan Akademik' },
    { id: '8', title: 'Manajer Tata Usaha' },
    { id: '2', title: 'Supervisor Akademik' },
    { id: '1', title: 'Mahasiswa' }
  ];

  return (
    <div className="p-6">
      {/* Header Section */}
      <Title level={3}>Detail Surat Masuk</Title>
      <Divider />

      <Card>
        <EnhancedSteps
          currentStep={getCurrentStep(data?.tipe_surat.id, data || undefined)}
          progresses={data?.progresses}
          tipe_suratId={data?.tipe_surat.id}
        />
      </Card>
      <Divider />
      {/* Detail Informasi Surat */}
      {data && <Card title="Informasi Detail Surat" className="mb-6">
        <Descriptions bordered column={{ xxl: 2, xl: 2, lg: 2, md: 2, sm: 1, xs: 1 }}>
          <Descriptions.Item label="Nomor Surat">{data.id}</Descriptions.Item>
          <Descriptions.Item label="Tanggal">{formatTanggal(data.tanggal_pengajuan)}</Descriptions.Item>
          <Descriptions.Item label="Perihal">{data.tipe_surat.nama_surat}</Descriptions.Item>
          <Descriptions.Item label="Pengirim">{data.nim_mahasiswa}</Descriptions.Item>
          <Descriptions.Item label="Status" span={2}>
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
      </Card>}

      <Card title="preview surat">
        <Button type="primary" icon={<EyeOutlined />} onClick={showModal}>
          Preview Data
        </Button>

        <Modal
          title="Detail Surat"
          open={isModalVisible}
          onCancel={handleCancel}
          width={1000}
          footer={null}
        >
          {detailData && (
            <>
              {data?.tipe_suratId === 'ak15' && (
                <AK15DetailDescriptions detailData={detailData} />
              )}
              {data?.tipe_suratId === 'ak8' && (
                <AK8DetailDescriptions detailData={detailData} />
              )}
              {data?.tipe_suratId === 'srb' && (
                <SRBDetailDescriptions detailData={detailData} />
              )}
            </>
          )}
        </Modal>
      </Card>

      {/* Form Kirim Surat */}
      <Card
        title="Teruskan Surat"
        className="shadow-sm"
        headStyle={{
          backgroundColor: '#f5f5f5',
          borderBottom: '1px solid #e8e8e8'
        }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleForward}
          requiredMark="optional"
        >
          <Form.Item
            name="tujuan"
            label="Tujuan"
            rules={[{ required: true, message: 'Pilih tujuan' }]}
          >
            <Select
              placeholder="Pilih tujuan"
              showSearch
              optionFilterProp="children"

            >
              {recipientOptions.map(option => (
                <Option key={option.id} value={option.id}>
                  {option.title}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="catatan"
            label="Catatan"
            rules={[{ required: true, message: 'Masukkan catatan' }]}
            hasFeedback
            validateFirst
          >
            <TextArea
              rows={4}
              placeholder="Masukkan catatan atau instruksi tambahan"
              showCount
              maxLength={500}
              autoFocus
            />
          </Form.Item>

          <Form.Item>
            <ResponsiveSpace size="middle">
              <Button
                type="primary"
                htmlType="submit"
                icon={<SendOutlined />}
                loading={loading}
              >
                Teruskan Surat
              </Button>
              <Button
                danger
                icon={<CloseCircleOutlined />}
                onClick={() => setRejectModalVisible(true)}
                loading={loading}
              >
                Kembalikan ke Mahasiswa
              </Button>
              <Button
                icon={<RollbackOutlined />}
                onClick={() => form.resetFields()}
              >
                Batal
              </Button>
            </ResponsiveSpace>
          </Form.Item>
        </Form>
      </Card>


      <Modal
        title="Konfirmasi Penolakan"
        open={rejectModalVisible}
        onOk={handleReject}
        onCancel={() => setRejectModalVisible(false)}
        confirmLoading={loading}
        okText="Ya, Tolak"
        cancelText="Batal"
        okButtonProps={{ danger: true }}
      >
        <p>Apakah Anda yakin ingin menolak surat ini?</p>
        <p>Catatan yang Anda tulis akan digunakan sebagai alasan penolakan.</p>
      </Modal>

      {/* Komentar dan Progress */}
      {data && <Row gutter={16}>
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

export default SuratMasukDetail;
