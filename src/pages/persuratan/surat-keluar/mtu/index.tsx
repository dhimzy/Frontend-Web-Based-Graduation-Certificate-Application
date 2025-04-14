import { CommentsSection, ProgressSection } from '@/pages/components/CommentandProgress';
import { AxiosService } from '@/utils/axios';
import { SignerOption, SuratKeluar } from '@/utils/data';
import { CheckOutlined, CloseOutlined, ExclamationCircleOutlined, EyeOutlined } from '@ant-design/icons';
import { PDFViewer } from '@react-pdf/renderer';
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
  Typography,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useParams } from 'umi';
import SuratPengantarAK15 from '../../akademik/pkl/pdf/SuratPengantar';
import { getStatusTag } from '@/pages/components/StatusTag';
import { formatTanggal } from '@/pages/components/FormatTanggalUmumIndo';
import { ResponsiveSpace } from '../../surat-masuk/detail';
import { getCurrentStep } from '@/constant/step';
import EnhancedSteps from '@/pages/components/EnhanceStep';
import SuratRekomendasiBeasiswa from '../../akademik/surat-rekomendasi-beasiswa/pdf/SuratRekomendasi';

const { Title } = Typography;

const SuratKeluarVerification: React.FC = () => {
  const [form] = Form.useForm();
  const { id } = useParams();
  const access = useAccess();
  const [suratKeluar, setSuratKeluar] = useState<SuratKeluar | null>(null);
  const [loading, setLoading] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewPdf, setPreviewPDF] = useState(false);
  const [roles, setRoles] = useState<SignerOption[]>([]);
  const [valueToSend, setValueToSend] = useState();
  const [petugas, setPetugas] = useState()


  const fetchSuratKeluar = async () => {
    try {
      setLoading(true);
      const axios = new AxiosService();
      const petugas = await axios.get(`/v1/role/petugas`);
      setPetugas(petugas.data.data)
      const response = await axios.get(`/v1/pengajuan/surat-keluar/${id}`);
      setSuratKeluar(response.data.data);
    } catch (error) {
      message.error('Gagal mengambil detail surat keluar');
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const axios = new AxiosService();
      const response = await axios.post('/v1/pegawai/daftar-pegawai', { roles: [5, 6, 7, 8, 2, 9] });
      setRoles(response.data.data);
    } catch (error) {
      message.error('Gagal mengambil daftar peran');
    }
  };

  useEffect(() => {
    fetchSuratKeluar();
    fetchRoles();
  }, []);


  const handleVerify = async (status: 'DISETUJUI' | 'DITOLAK') => {
    try {
      // Validate form fields first
      const values = await form.validateFields();

      let role = 0;
      // masih bisa berubah
      if (access.isDekan) {
        role = 5;
      } else if (access.isPetugasAka) {
        role = 9;
      } else if (access.isSpvAka) {
        role = 2;
      } else if (access.isWd1) {
        role = 6;
      } else if (access.isPetugasTu) {
        role = 4;
      } else if (access.isKtu) {
        role = 8;
      }

      Modal.confirm({
        title: status === 'DISETUJUI' ? 'Konfirmasi Persetujuan' : 'Konfirmasi Penolakan',
        icon: status === 'DISETUJUI' ? <CheckOutlined style={{ color: '#52c41a' }} /> : <CloseOutlined style={{ color: '#ff4d4f' }} />,
        content: status === 'DISETUJUI'
          ? 'Apakah Anda yakin ingin menyetujui dan meneruskan ke petugas selanjutnya?'
          : 'Apakah Anda yakin ingin menolak surat keluar ini?',
        okText: status === 'DISETUJUI' ? 'Ya, Setujui' : 'Ya, Tolak',
        okButtonProps: {
          type: 'primary',
          danger: status === 'DITOLAK',
        },
        cancelText: 'Batal',
        onOk: async () => {
          try {
            setLoading(true);
            const axios = new AxiosService();
            await axios.patch(`/v1/pengajuan/surat-keluar/${id}/changeStatus`, {
              status: status,
              role: role,
              roleTujuan: values.forward_to[0],
              keterangan: values.keterangan,
            });

            message.success(`Surat keluar berhasil ${status === 'DISETUJUI' ? 'disetujui' : 'ditolak'}`);
            // Refresh data after successful verification
            fetchSuratKeluar();
          } catch (error) {
            message.error(`Gagal ${status === 'DISETUJUI' ? 'menyetujui' : 'menolak'} surat keluar`);
            console.error(error);
          } finally {
            setLoading(false);
          }
        },
        onCancel() {
          setLoading(false);
        },
      });

    } catch (error) {
      if (error.isValidationError) {
        // Form validation error
        message.error('Mohon lengkapi semua field yang diperlukan');
      } else {
        // API or other errors
        message.error(`Gagal memproses surat keluar`);
        console.error(error);
      }
    }
  }

  const handlePreview = () => {
    setPreviewVisible(true);
  };

  const handlePreviewPDF = () => {
    setPreviewPDF(true);
  };
  const [isModalVisible, setIsModalVisible] = useState(false);

  const showRejectModal = (value) => {
    setValueToSend(value); // Store the value to be sent
    setIsModalVisible(true); // Show the modal
  };
  console.log("Data surat keluar:", suratKeluar);



  return (
    <div className="p-6">
      <Title level={3}>Verifikasi Surat Keluar</Title>
      <Divider />

      <Card>
        <EnhancedSteps
          currentStep={getCurrentStep(suratKeluar?.surat_masuk?.tipe_suratId, suratKeluar?.surat_masuk || undefined)}
          progresses={suratKeluar?.surat_masuk?.progresses}
          tipe_suratId={suratKeluar?.surat_masuk?.tipe_suratId}
        />
      </Card>
      <Divider />

      {
        suratKeluar &&
        <Card title="Detail Surat Keluar" className="mb-6">
          <Descriptions column={{ xxl: 2, xl: 2, lg: 2, md: 2, sm: 1, xs: 1 }} bordered>
            <Descriptions.Item label="Nomor Surat">{suratKeluar?.no_surat}</Descriptions.Item>
            <Descriptions.Item label="Tanggal Surat">{formatTanggal(suratKeluar?.tanggal_surat)}</Descriptions.Item>
            <Descriptions.Item label="Perihal">{suratKeluar?.hal}</Descriptions.Item>
            <Descriptions.Item label="Lampiran">{suratKeluar?.lampiran}</Descriptions.Item>
            <Descriptions.Item label="Tujuan Surat" span={2}>
              <div dangerouslySetInnerHTML={{ __html: suratKeluar?.tujuan_surat || '' }} />
            </Descriptions.Item>
            <Descriptions.Item label="Tembusan" span={2}>
              {suratKeluar?.tembusan.join(', ')}
            </Descriptions.Item>
            <Descriptions.Item label="Status">{getStatusTag(suratKeluar?.status)}</Descriptions.Item>
          </Descriptions>
        </Card>

      }

      {!access.isPetugasAka &&
        <Card title="Form Verifikasi" style={{ marginTop: 5 }}>
          <Form
            form={form}
            layout="vertical"
          >
            <Form.Item
              name="forward_to"
              label="Teruskan Ke"
              rules={[{ required: true, message: 'Pilih penerima surat' }]}
            >
              <Select placeholder="Pilih peran penerima" mode="multiple" optionFilterProp="children">
                {roles &&
                  roles.map((role) => (
                    <Select.Option key={role.uuid} value={role.HakAkses[0].role}>
                      {role.name} - {role.Pegawai.jabatan}
                    </Select.Option>
                  ))
                }
              </Select>
            </Form.Item>

            <Form.Item name="keterangan" label="Keterangan">
              <Input placeholder="Tambahkan keterangan (opsional)" />
            </Form.Item>

            <Form.Item>
              <Row justify="space-between" align="middle">
                <Col>
                  <ResponsiveSpace size="middle">
                    <Button type="primary" icon={<CheckOutlined />} htmlType="submit" onClick={() => handleVerify('DISETUJUI')} loading={loading}>
                      Setujui
                    </Button>
                    <Button
                      danger
                      icon={<CloseOutlined />}
                      onClick={() => handleVerify('DITOLAK')}
                      loading={loading}
                    >
                      Tolak
                    </Button>
                  </ResponsiveSpace>
                </Col>
                <Col>
                  <ResponsiveSpace size="middle">
                    <Button icon={<EyeOutlined />} onClick={handlePreview}>
                      Preview Data Surat Pengantar
                    </Button>
                    <Button icon={<EyeOutlined />} onClick={handlePreviewPDF}>
                      Preview Surat Pengantar
                    </Button>
                  </ResponsiveSpace>
                </Col>
              </Row>
            </Form.Item>
          </Form>
        </Card>
      }

      <Modal
        title="Preview Surat Keluar"
        visible={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        width={800}
        footer={[
          <Button key="close" onClick={() => setPreviewVisible(false)}>
            Tutup
          </Button>,
        ]}
      >
        <div dangerouslySetInnerHTML={{ __html: suratKeluar?.isi_surat || '' }} />
      </Modal>

      <Modal
        title="Preview PDF Surat Pengantar"
        visible={previewPdf}
        onCancel={() => setPreviewPDF(false)}
        width={800}
        footer={[
          <Button key="close" onClick={() => setPreviewPDF(false)}>
            Tutup
          </Button>,
        ]}
      >
        {suratKeluar && (
            <PDFViewer width="100%" height="1000px">
              {suratKeluar?.surat_masuk?.tipe_suratId === "srb" ? (
                <SuratRekomendasiBeasiswa formData={suratKeluar} />
              ) : (
                <SuratPengantarAK15 formData={suratKeluar} />
              )}
            </PDFViewer>
          )}
        </Modal>
      {/* Komentar dan Progress */}
      {suratKeluar && <Row gutter={16} style={{ marginTop: 5 }}>
        <Col span={24} lg={12} md={24} sm={24}>
          <CommentsSection
            comments={suratKeluar?.Komentar}
            id={suratKeluar?.id}
            komentator={petugas.nip}
            type={"surat-keluar"}
          />
        </Col>
        <Col span={24} lg={12} sm={24}>
          <ProgressSection progresses={suratKeluar?.Progress} />
        </Col>
      </Row>}
    </div>
  );
};

export default SuratKeluarVerification;
