import { AxiosService } from '@/utils/axios';
import { SuratMasuk } from '@/utils/data';
import { CalendarOutlined, CloseCircleOutlined, EyeOutlined, RollbackOutlined, SendOutlined, UserOutlined } from '@ant-design/icons';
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
  Timeline,
  Typography,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useParams } from '@umijs/max';
import SendComment from '@/pages/components/SendComment';
import { CommentsSection, ProgressSection } from '@/pages/components/CommentandProgress';

const { Title, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const SuratMasukDetail: React.FC<SuratMasukDetailProps> = () => {
  const [form] = Form.useForm();
  const [currentStep, setCurrentStep] = useState(1);
  const access = useAccess();
  const [data, setData] = useState<SuratMasuk | null>(null);
  const [detailData, setDetailData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const { id } = useParams();

  // Sample data - replace with your actual data
  const suratDetail = {
    nomor: 'SM/2025/001',
    tanggal: '2025-01-13',
    perihal: 'Undangan Rapat Koordinasi',
    pengirim: 'Direktur Utama',
    status: 'Dalam Proses',
    prioritas: 'Tinggi',
    lampiran: 2,
  };

  // const comments = [
  //   {
  //     user: 'Ahmad',
  //     content: 'Mohon ditindaklanjuti secepatnya',
  //     timestamp: '2025-01-13 09:00'
  //   },
  //   {
  //     user: 'Budi',
  //     content: 'Sedang dalam proses review',
  //     timestamp: '2025-01-13 10:30'
  //   }
  // ];

  const handleForward = async (values: any) => {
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
    { id: '2', title: 'Supervisor Akademik' }
  ];

  return (
    <div className="p-6">
      {/* Header Section */}
      <Title level={3}>Detail Surat Masuk</Title>
      <Divider />

      {/* Status and Progress */}
      {/* <Card className="mb-6">
        <Steps
          current={currentStep}
          items={[
            {
              title: 'Diterima',
              icon: <FileDoneOutlined />
            },
            {
              title: 'Diproses',
              icon: <CommentOutlined />
            },
            {
              title: 'Diteruskan',
              icon: <SendOutlined />
            }
          ]}
        />
      </Card> */}

      {/* Detail Informasi Surat */}
      {data && <Card title="Informasi Detail Surat" className="mb-6">
        <Descriptions bordered column={2}>
          <Descriptions.Item label="Nomor Surat">{data.id}</Descriptions.Item>
          <Descriptions.Item label="Tanggal">{data.tanggal_pengajuan}</Descriptions.Item>
          <Descriptions.Item label="Perihal">{data.tipe_suratId}</Descriptions.Item>
          <Descriptions.Item label="Pengirim">{data.nim_mahasiswa}</Descriptions.Item>
          <Descriptions.Item label="Status" span={2}>
            <Tag color="processing">{data.status}</Tag>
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
                  <Descriptions.Item label="Pengantar Untuk">
                    {detailData.pengatar_untuk}
                  </Descriptions.Item>
                  <Descriptions.Item label="Tujuan Surat">
                    {detailData.tujuan_surat}
                  </Descriptions.Item>
                  <Descriptions.Item label="Jabatan">{detailData.jabatan}</Descriptions.Item>
                  <Descriptions.Item label="Nama Instansi">{detailData.instansi}</Descriptions.Item>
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

              <Card title="Status Berkas">
                <Space>
                  <Tag color="blue">
                    Proposal: {detailData.proposal ? 'Terunggah' : 'Belum Diunggah'}
                  </Tag>
                  <Tag color="blue">KTM: {detailData.ktm ? 'Terunggah' : 'Belum Diunggah'}</Tag>
                </Space>
              </Card>
            </Space>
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
          >
            <TextArea
              rows={4}
              placeholder="Masukkan catatan atau instruksi tambahan"
              showCount
              maxLength={500}
            />
          </Form.Item>

          <Form.Item>
            <Space size="middle">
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
            </Space>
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
        <Col lg={12} md={24} sm={24}>
          <CommentsSection
            comments={data?.komentars}
            id={data?.id}
            komentator={"petugas"}
          />
        </Col>
        <Col lg={12} sm={24}>
          <ProgressSection progresses={data?.progresses} />
        </Col>
      </Row>}
    </div>
  );
};

export default SuratMasukDetail;
