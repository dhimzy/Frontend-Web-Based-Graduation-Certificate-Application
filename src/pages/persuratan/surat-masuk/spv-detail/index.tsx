import { getCurrentStep } from '@/constant/step';
import AK15DetailDescriptions from '@/pages/components/AK15DetailData';
import AK8DetailDescriptions from '@/pages/components/AK8DetailData';
import { CommentsSection, ProgressSection } from '@/pages/components/CommentandProgress';
import EnhancedSteps from '@/pages/components/EnhanceStep';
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
import { useParams } from 'umi';
import suratMasuk from '..';

const { Title } = Typography;
const { TextArea } = Input;

interface Employee {
  uuid: string;
  name: string;
  position: string;
}

const SuratDetailSupervisor: React.FC = () => {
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

  const handleDisposition = async (values: any) => {
    Modal.confirm({
      title: 'Konfirmasi Ulang',
      icon: <ExclamationCircleOutlined />,
      content: 'Apakah Anda yakin ingin melanjutkan ke petugas selanjutnya.',
      okText: 'Ya Teruskan',
      cancelText: 'Tidak',
      onOk: async () => {
        try {
          console.log(values);
          const axios = new AxiosService();

          const result = await axios.patch(`/v1/pengajuan/${id}/changeStatus`, {
            status: 'DISETUJUI',
            role: 2,
            roleTujuan: 9,
            uuids: values.employees,
            keterangan: values.note
          })

          console.log(result);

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

      let role = 0;

      // masih bisa berubah
      if (access.isSpvAka) {
        role = 2;
      } else if (access.isKtu) {
        role = 8;
      }

      const axios = new AxiosService();
      const result = await axios.patch<any>(`/v1/pengajuan/${id}/changeStatus`, {
        status: 'DITOLAK',
        role: role,
        keterangan: reason.note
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

  const tagRender = (props: any) => {
    const { label, value, closable, onClose } = props;
    const employee = employees.find((emp) => emp.uuid === value);
    return (
      <Tag color="blue" closable={closable} onClose={onClose} style={{ marginRight: 3 }}>
        <Space>
          <UserOutlined />
          {label}
          <small>({employee?.position})</small>
        </Space>
      </Tag>
    );
  };

  const showModal = () => setIsModalVisible(true);
  const handleCancel = () => setIsModalVisible(false);

  if (!data) {
    return <Spin size="large" className="flex justify-center items-center min-h-screen" />;
  }

  return (
    <div className="p-6">
      <Title level={3}>Detail Surat - Supervisor Akademik</Title>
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
      <Card title="Preview Surat" style={{ marginTop: 5 }}>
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
            <>
              {data && data.tipe_suratId === 'ak15' && (
                <AK15DetailDescriptions detailData={detailData} />
              )}
              {data && data.tipe_suratId === 'ak8' && (
                <AK8DetailDescriptions detailData={detailData} />
              )}
            </>
          )}
        </Modal>
      </Card>

      <Card title="Form Disposisi Pegawai" style={{ marginTop: 5 }}>
        <Form form={form} layout="vertical" onFinish={handleDisposition}>
          <Form.Item
            name="employees"
            label="Pilih Pegawai"
            rules={[{ required: true, message: 'Pilih minimal satu pegawai' }]}
          >
            <Select
              mode="multiple"
              placeholder="Pilih pegawai untuk disposisi"
              tagRender={tagRender}
              style={{ width: '100%' }}
              options={employees.map((emp) => ({
                label: emp.name,
                value: emp.uuid,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="note"
            label="Catatan"
            rules={[{ required: true, message: 'Masukkan catatan' }]}
          >
            <TextArea rows={4} placeholder="Masukkan catatan atau instruksi untuk disposisi/penolakan" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" icon={<SendOutlined />} loading={isLoading}>
                Disposisi ke Pegawai
              </Button>
              <Button
                danger
                icon={<CloseCircleOutlined />}
                onClick={() => setRejectModalVisible(true)}
              >
                Kembalikan ke Mahasiswa
              </Button>
              <Button onClick={() => form.resetFields()}>Reset</Button>
            </Space>
          </Form.Item>

        </Form>
      </Card>

      <Modal
        title="Konfirmasi Penolakan"
        open={rejectModalVisible}
        onOk={handleReject}
        onCancel={() => setRejectModalVisible(false)}
        okText="Ya, Tolak"
        cancelText="Batal"
        okButtonProps={{ danger: true }}
      >
        <p>Apakah Anda yakin ingin menolak surat ini?</p>
        <p>Catatan yang Anda tulis akan digunakan sebagai alasan penolakan.</p>
      </Modal>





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

export default SuratDetailSupervisor;
