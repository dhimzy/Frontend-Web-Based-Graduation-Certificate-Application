import React, { useEffect, useState } from 'react';
import { useParams } from 'umi';
import {
  Card,
  Steps,
  Typography,
  Descriptions,
  Button,
  Timeline,
  Form,
  Input,
  Select,
  Space,
  Tag,
  Divider,
  message,
  Row,
  Col,
  Modal
} from 'antd';
import {
  SendOutlined,
  CalendarOutlined,
  UserOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { AxiosService } from '@/utils/axios';
import { useAccess } from '@umijs/max';

const { Title, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;


const SuratMasukDetail: React.FC<SuratMasukDetailProps> = () => {
  const [form] = Form.useForm();
  const [currentStep, setCurrentStep] = useState(1);
  const access = useAccess();
  const [data, setData] = useState<any>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [detailData, setDetailData] = useState<any>(null);

  const { id } = useParams();


  // Sample data - replace with your actual data
  const suratDetail = {
    nomor: 'SM/2025/001',
    tanggal: '2025-01-13',
    perihal: 'Undangan Rapat Koordinasi',
    pengirim: 'Direktur Utama',
    status: 'Dalam Proses',
    prioritas: 'Tinggi',
    lampiran: 2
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
    console.log(values)
    const axios = new AxiosService();
    const result = await axios.patch<any>(
      `/v1/pengajuan/${id}/changeStatus`,
      {
        "status": "DISETUJUI",
        "role": role,
        "roleTujuan": parseInt(values.tujuan)
      }
    );

    if(result){
      message.success("Surat berhasil diserahkan")
    }else{
      message.success("Surat gagal diserahkan")
    }
  };

  const fetchData = async () => {
    try {
      setIsLoading(true);

      const axios = new AxiosService();
      const response = await axios.get<any>(
        `/v1/pengajuan/${id}`,
      );
      setData(response.data.data);
      const parsedInfo = JSON.parse(response.data.data.information || '{}');
      setDetailData(parsedInfo);
      console.log(parsedInfo)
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
      <Card title="Informasi Detail Surat" className="mb-6">
        <Descriptions bordered column={2}>
          <Descriptions.Item label="Nomor Surat">
            {data.keterangan_surat}
          </Descriptions.Item>
          <Descriptions.Item label="Tanggal">
            {data.tanggal_pengajuan}
          </Descriptions.Item>
          <Descriptions.Item label="Perihal">
            {data.tipe_suratId}
          </Descriptions.Item>
          <Descriptions.Item label="Pengirim">
            {data.nim_mahasiswa}
          </Descriptions.Item>
          <Descriptions.Item label="Status">
            <Tag color="processing">{data.status}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Prioritas">
            <Tag color="error">{suratDetail.prioritas}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Jumlah Lampiran">
            {suratDetail.lampiran} file
          </Descriptions.Item>
        </Descriptions>
      </Card>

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



      {/* Form Kirim Surat */}
      <Card title="Teruskan Surat">
        <Form
          form={form}
          layout="vertical"
          onFinish={handleForward}
        >
          <Form.Item
            name="tujuan"
            label="Tujuan"
            rules={[{ required: true, message: 'Pilih tujuan' }]}
          >
            <Select placeholder="Pilih tujuan">
              <Option value="5">Dekan</Option>
              <Option value="6">Wakil Dekan Akademik</Option>
              <Option value="8">Manajer Tata Usaha</Option>
              <Option value="2">Supervisor Akademik</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="catatan"
            label="Catatan"
            rules={[{ required: true, message: 'Masukkan catatan' }]}
          >
            <TextArea rows={4} placeholder="Masukkan catatan" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" icon={<SendOutlined />}>
                Teruskan Surat
              </Button>
              <Button>Batal</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      {/* Komentar dan Progress */}
      <Row gutter={16}>
        <Col lg={12}>
          <Card title="Komentar" className="mb-6">
            <Timeline
              items={data.komentars?.map(comment => ({
                color: 'blue',
                children: (
                  <>
                    <p>
                      <UserOutlined /> {comment.komentator}
                      <br />
                      <small>
                        <CalendarOutlined /> {comment.tanggal}
                      </small>
                    </p>
                    <p>{comment.komentar}</p>
                  </>
                )
              }))}
            />
          </Card>
        </Col>
        <Col lg={12}>
          <Card title="Progress" className="mb-6">
            <Timeline
              items={data.progresses?.map(progress => ({
                color: 'blue',
                children: (
                  <>
                    <p>
                      <UserOutlined /> {progress.role.nama}
                      <br />
                      <small>
                        <CalendarOutlined /> {progress.tanggal}
                      </small>
                    </p>
                    <p>{progress.status}</p>
                  </>
                )
              }))}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default SuratMasukDetail;
