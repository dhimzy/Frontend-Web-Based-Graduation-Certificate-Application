import React, { useEffect, useState } from 'react';
import { useParams } from 'umi';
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
import {
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  EyeOutlined,
  SendOutlined,
  UserOutlined,
} from '@ant-design/icons';

import { AxiosService } from '@/utils/axios';
import { SuratMasuk } from '@/utils/data';
import { formatTanggal } from '@/pages/components/FormatTanggalUmumIndo';
import { getStatusTag } from '@/pages/components/StatusTag';
import { CommentsSection, ProgressSection } from '@/pages/components/CommentandProgress';
import AK15DetailDescriptions from '@/pages/components/AK15DetailData';
import SRBDetailDescriptions from '@/pages/components/SRBDetailData';

const { Title } = Typography;
const { TextArea } = Input;

interface Employee {
  uuid: string;
  name: string;
  position: string;
}

interface SuratDetailState {
  data: SuratMasuk | null;
  petugas: any;
  detailData: any;
  employees: Employee[];
  isLoading: boolean;
  isModalVisible: boolean;
  rejectModalVisible: boolean;
}

const SuratDetailSupervisor: React.FC = () => {
  const [form] = Form.useForm();
  const access = useAccess();
  const { id } = useParams();
  
  const [state, setState] = useState<SuratDetailState>({
    data: null,
    petugas: null,
    detailData: null,
    employees: [],
    isLoading: false,
    isModalVisible: false,
    rejectModalVisible: false,
  });

  const axios = new AxiosService();

  const fetchData = async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));
      
      const [petugasRes, suratRes, daftarPetugasRes] = await Promise.all([
        axios.get('/v1/role/petugas'),
        axios.get(`/v1/pengajuan/${id}`),
        axios.get('/v1/pengajuan/petugas/9'),
      ]);

      const mappedEmployees = daftarPetugasRes.data.data.map((item: any) => ({
        uuid: item.uuid,
        name: item.name,
        position: item.HakAkses[0]?.roleRef.nama || 'Unknown',
      }));

      setState(prev => ({
        ...prev,
        petugas: petugasRes.data.data,
        data: suratRes.data.data,
        detailData: JSON.parse(suratRes.data.data.information || '{}'),
        employees: mappedEmployees,
      }));
    } catch (error) {
      console.error('Error fetching data:', error);
      message.error('Gagal mengambil data surat');
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleDisposition = async (values: { employees: string[], note: string }) => {
    try {
      await Modal.confirm({
        title: 'Konfirmasi Ulang',
        icon: <ExclamationCircleOutlined />,
        content: 'Apakah Anda yakin ingin melanjutkan ke petugas selanjutnya.',
        okText: 'Ya Teruskan',
        cancelText: 'Tidak',
        onOk: async () => {
          const result = await axios.post(`/v1/pengajuan/${id}/disposisi`, {
            uuids: values.employees,
            keterangan: values.note,
          });
          
          if (result) {
            message.success('Surat berhasil didisposisikan ke pegawai');
            form.resetFields();
            await fetchData(); // Refresh data after successful disposition
          }
        },
      });
    } catch (error) {
      console.error('Error:', error);
      message.error('Gagal mendisposisikan surat');
    }
  };

  const handleReject = async () => {
    try {
      const { note } = await form.validateFields(['note']);
      const role = access.isSpvAka ? 2 : access.isKtu ? 8 : 0;

      const result = await axios.patch(`/v1/pengajuan/${id}/changeStatus`, {
        status: 'DITOLAK',
        role,
        keterangan: note,
      });

      if (result) {
        message.success('Surat berhasil ditolak');
        setState(prev => ({ ...prev, rejectModalVisible: false }));
        form.resetFields();
        await fetchData(); // Refresh data after rejection
      }
    } catch (error) {
      if (error.errorFields) {
        message.error('Mohon isi catatan penolakan');
      } else {
        console.error('Error rejecting letter:', error);
        message.error('Gagal menolak surat');
      }
    }
  };

  const tagRender = ({ label, value, closable, onClose }: any) => {
    const employee = state.employees.find((emp) => emp.uuid === value);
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

  if (state.isLoading || !state.data) {
    return <Spin size="large" className="flex justify-center items-center min-h-screen" />;
  }

  return (
    <div className="p-6">
      <Title level={3}>Detail Surat - Supervisor Akademik</Title>
      <Divider />

      <Card title="Informasi Surat" className="mb-6">
        <Descriptions bordered column={{ xxl: 2, xl: 2, lg: 2, md: 2, sm: 1, xs: 1 }}>
          <Descriptions.Item label="Nomor Surat">{state.data.id}</Descriptions.Item>
          <Descriptions.Item label="Tanggal">{formatTanggal(state.data.tanggal_pengajuan)}</Descriptions.Item>
          <Descriptions.Item label="Perihal">{state.data.tipe_surat.nama_surat}</Descriptions.Item>
          <Descriptions.Item label="Status">{getStatusTag(state.data.status)}</Descriptions.Item>
          <Descriptions.Item label="Lampiran" span={2}>
            {state.data?.lampirans?.map((lampiran) => {
              const fileName = lampiran.link_lampiran.split('/').pop();
              return (
                <div key={lampiran.id} className="mb-2">
                  <a href={lampiran.link_lampiran} target="_blank" rel="noreferrer">
                    {fileName || `Lampiran ${lampiran.id}`}
                  </a>
                </div>
              );
            })}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="Preview Surat" className="mb-6">
        <Button
          type="primary"
          icon={<EyeOutlined />}
          onClick={() => setState(prev => ({ ...prev, isModalVisible: true }))}
        >
          Preview Detail Surat
        </Button>

        <Modal
          title="Detail Surat"
          open={state.isModalVisible}
          onCancel={() => setState(prev => ({ ...prev, isModalVisible: false }))}
          width={1000}
          footer={null}
        >
          {state.data.tipe_surat.nama_surat === 'Surat Rekomendasi Beasiswa' ? (
            <SRBDetailDescriptions detailData={state.detailData} />
          ) : (
            <AK15DetailDescriptions detailData={state.detailData} />
          )}
        </Modal>
      </Card>

      <Card title="Form Disposisi Pegawai" className="mb-6">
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
              options={state.employees.map((emp) => ({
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
              <Button type="primary" htmlType="submit" icon={<SendOutlined />} loading={state.isLoading}>
                Disposisi ke Pegawai
              </Button>
              <Button
                danger
                icon={<CloseCircleOutlined />}
                onClick={() => setState(prev => ({ ...prev, rejectModalVisible: true }))}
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
        open={state.rejectModalVisible}
        onOk={handleReject}
        onCancel={() => setState(prev => ({ ...prev, rejectModalVisible: false }))}
        okText="Ya, Tolak"
        cancelText="Batal"
        okButtonProps={{ danger: true }}
      >
        <p>Apakah Anda yakin ingin menolak surat ini?</p>
        <p>Catatan yang Anda tulis akan digunakan sebagai alasan penolakan.</p>
      </Modal>

      {state.data && (
        <Row gutter={16}>
          <Col span={24} lg={12} md={24} sm={24}>
            <CommentsSection
              comments={state.data.komentars}
              id={state.data.id}
              komentator={state.petugas.nip}
            />
          </Col>
          <Col span={24} lg={12} sm={24}>
            <ProgressSection progresses={state.data.progresses} />
          </Col>
        </Row>
      )}
    </div>
  );
};

export default SuratDetailSupervisor;