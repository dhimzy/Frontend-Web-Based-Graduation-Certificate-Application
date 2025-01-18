import { CommentsSection, ProgressSection } from '@/pages/components/CommentandProgress';
import { AxiosService } from '@/utils/axios';
import { SuratMasuk } from '@/utils/data';
import { EyeOutlined, SendOutlined, UserOutlined } from '@ant-design/icons';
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

const SuratDetailSupervisor: React.FC = () => {
  const [form] = Form.useForm();
  const access = useAccess();
  const [data, setData] = useState<SuratMasuk | null>();
  const [isLoading, setIsLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [detailData, setDetailData] = useState<any>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const { id } = useParams();

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const axios = new AxiosService();
      const response = await axios.get<any>(`/v1/pengajuan/${id}`);
      setData(response.data.data);
      setDetailData(JSON.parse(response.data.data.information || '{}'));

      const responseDaftarPetugas = await axios.get<any>(`/v1/pengajuan/petugas/9`);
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
    try {
      console.log(values);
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

      <Card title="Informasi Surat" className="mb-6">
        <Descriptions bordered column={2}>
          <Descriptions.Item label="Nomor Surat">{data.id}</Descriptions.Item>
          <Descriptions.Item label="Tanggal">{data.tanggal_pengajuan}</Descriptions.Item>
          <Descriptions.Item label="Perihal">{data.tipe_suratId}</Descriptions.Item>
          <Descriptions.Item label="Status">
            <Tag color={data.status === 'DITOLAK' ? 'error' : 'processing'}>{data.status}</Tag>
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
      <Card title="Preview Surat" className="mb-6">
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
              options={employees.map((emp) => ({
                label: emp.name,
                value: emp.uuid,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="note"
            label="Catatan Disposisi"
            rules={[{ required: true, message: 'Masukkan catatan disposisi' }]}
          >
            <TextArea rows={4} placeholder="Masukkan catatan atau instruksi untuk pegawai" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" icon={<SendOutlined />} loading={isLoading}>
                Disposisi ke Pegawai
              </Button>
              <Button onClick={() => form.resetFields()}>Reset</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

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

export default SuratDetailSupervisor;
