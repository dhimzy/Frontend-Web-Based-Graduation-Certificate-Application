import { getCurrentStep } from '@/constant/step';
import AK15DetailDescriptions from '@/pages/components/AK15DetailData';
import AK8DetailDescriptions from '@/pages/components/AK8DetailData';
import SRBDetailDescriptions from '@/pages/components/SRBDetailData';
import { CommentsSection, ProgressSection } from '@/pages/components/CommentandProgress';
import EnhancedSteps from '@/pages/components/EnhanceStep';
import { formatTanggal } from '@/pages/components/FormatTanggalUmumIndo';
import { getStatusTag } from '@/pages/components/StatusTag';
import { AxiosService } from '@/utils/axios';
import { SuratMasuk } from '@/utils/data';
import { CloseCircleOutlined, ExclamationCircleOutlined, EyeOutlined, RollbackOutlined, SendOutlined, UserOutlined } from '@ant-design/icons';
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
      
      const petugasResponse = await axios.get(`/v1/role/petugas`);
      const response = await axios.get<any>(`/v1/pengajuan/${id}`);
      console.log("masuk", response);
      
      const detailData = JSON.parse(response.data.data.information || '{}');

      const responseDaftarPetugas = await axios.get<any>(`/v1/pegawai/9`);
      const mapping = responseDaftarPetugas.data.data.map((item: any) => {
        return {
          uuid: item.uuid,
          name: item.name,
          position: item.HakAkses[0]?.roleRef.nama || 'Unknown',
        };
      });
      
      setState(prev => ({
        ...prev,
        data: response.data.data,
        petugas: petugasResponse.data.data,
        detailData: detailData,
        employees: mapping,
        isLoading: false
      }));
    } catch (error) {
      console.error('Error fetching data:', error);
      message.error('Gagal mengambil data surat');
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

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
          setState(prev => ({ ...prev, isLoading: true }));
          
          const result = await axios.patch(`/v1/pengajuan/${id}/changeStatus`, {
            status: 'DISETUJUI',
            role: 2,
            roleTujuan: 9,
            uuids: values.employees,
            keterangan: values.note
          });
          
          console.log(result);
          
          if (result) {
            message.success('Surat berhasil diteruskan ke pegawai');
            form.resetFields();
            await fetchData(); // Refresh data after successful disposition
          }
        } catch (error) {
          console.error('Error:', error);
          message.error('Gagal meneruskan surat');
        } finally {
          setState(prev => ({ ...prev, isLoading: false }));
        }
      }
    });
  };

  const handleReject = async () => {
    try {
      const { note } = await form.validateFields(['note']);
      const role = access.isSpvAka ? 2 : access.isKtu ? 8 : 0;
      
      setState(prev => ({ ...prev, isLoading: true }));

      const result = await axios.patch(`/v1/pengajuan/${id}/changeStatus`, {
        status: 'DITOLAK',
        role,
        keterangan: note,
      });

      if (result) {
        message.success('Surat berhasil ditolak');
        setState(prev => ({ 
          ...prev, 
          rejectModalVisible: false,
          isLoading: false
        }));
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
      setState(prev => ({ ...prev, isLoading: false }));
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
      <Card>
        <EnhancedSteps
          currentStep={getCurrentStep(state.data?.tipe_surat.id, state.data)}
          progresses={state.data?.progresses}
          tipe_suratId={state.data?.tipe_surat.id}
        />
      </Card>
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
          {state.detailData && (
            <>
              {state.data?.tipe_suratId === 'ak15' && (
                <AK15DetailDescriptions detailData={state.detailData} />
              )}
              {state.data?.tipe_suratId === 'ak8' && (
                <AK8DetailDescriptions detailData={state.detailData} />
              )}
              {state.data?.tipe_suratId === 'srb' && (
                <SRBDetailDescriptions detailData={state.detailData} />
              )}
            </>
          )}
        </Modal>
      </Card>

      <Card title="Aksi Surat" className="mb-6">
        <Form form={form} layout="vertical" onFinish={handleDisposition}>
          <Form.Item
            name="employees"
            label="Pilih Pegawai"
            rules={[{ required: true, message: 'Pilih minimal satu pegawai' }]}
          >
            <Select
              mode="multiple"
              placeholder="Pilih pegawai untuk ditugaskan"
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
            <TextArea rows={4} placeholder="Masukkan catatan atau instruksi untuk print/penolakan" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" icon={<SendOutlined />} loading={state.isLoading}>
                Teruskan ke Pegawai
              </Button>
              <Button
                danger
                icon={<CloseCircleOutlined />}
                onClick={() => setState(prev => ({ ...prev, rejectModalVisible: true }))}
              >
                Kembalikan ke Mahasiswa
              </Button>
              <Button
                icon={<RollbackOutlined />}
                onClick={() => form.resetFields()}
              >
                Batal
              </Button>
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
              komentator={state.petugas?.nip}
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