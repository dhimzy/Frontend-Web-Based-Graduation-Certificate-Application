import React, { useEffect, useState } from 'react';
import { useParams, history } from 'umi'
import {
  Card,
  Typography,
  Descriptions,
  Button,
  Form,
  Input,
  Select,
  Space,
  Tag,
  Divider,
  message,
  DatePicker,
  Row,
  Col
} from 'antd';
import {
  SendOutlined,
  SaveOutlined,
  FileOutlined,
  UserOutlined
} from '@ant-design/icons';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { AxiosService } from '@/utils/axios';
import { SignerOption } from '@/utils/data';

const { Title } = Typography;
const { TextArea } = Input;




interface DispositionDetail {
  id: number,
  nip: string,
  id_surat: number,
  keterangan: string,
  status: string;
  createdAt: string;
}

const SuratKeluarCreate: React.FC = () => {
  const [form] = Form.useForm();
  const { id } = useParams();
  const [dispositionDetail, setDispositionDetail] = useState<DispositionDetail | null>(null);
  const [suratMasukDetail, setSuratMasukDetail] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [signers, setSigners] = useState<SignerOption[]>([]);



  const fetchDispositionDetail = async () => {
    try {
      setLoading(true);
      const axios = new AxiosService();
      const response = await axios.get(`/v1/pengajuan/disposisi/${id}`);
      if (response.status === 200) {
        const pengajuanResponse = await axios.get(`/v1/pengajuan/${response.data.data.id_surat}`);
        if (pengajuanResponse) {
          setSuratMasukDetail(pengajuanResponse.data.data)
        }
      }
      setDispositionDetail(response.data.data);
    } catch (error) {
      message.error('Gagal mengambil detail disposisi');
    } finally {
      setLoading(false);
    }
  };

  const fetchSigners = async () => {
    try {
      const axios = new AxiosService();
      // masih bisa berubah
      const response = await axios.post('/v1/pengajuan/daftar-petugas', { "roles": [5, 6, 7] })
      setSigners(response.data.data);
    } catch (error) {
      message.error('Gagal mengambil data penanda tangan');
    }
  };

  useEffect(() => {
    fetchDispositionDetail();
    fetchSigners();
  }, []);

  const handleSubmit = async (values: any) => {
    try {
      setLoading(true);
      const axios = new AxiosService();

      await axios.post('/v1/pengajuan/surat-keluar', {
        ...values,
        id_surat_masuk: suratMasukDetail?.id,
        tanggal_surat: values.tanggal_surat.format('YYYY-MM-DD'),
      });

      message.success('Surat keluar berhasil dibuat');
      // history.push('/surat-keluar');
    } catch (error) {
      message.error('Gagal membuat surat keluar');
    } finally {
      setLoading(false);
    }
  };

  const tagRender = (props: any) => {
    const { label, closable, onClose } = props;
    return (
      <Tag closable={closable} onClose={onClose} style={{ marginRight: 3 }}>
        {label}
      </Tag>
    );
  };

  return (
    <div className="p-6">
      <Title level={3}>Buat Surat Keluar - PKL</Title>
      <Divider />

      {/* Disposition Info */}
      <Card title="Detail Disposisi" className="mb-6">
        <Descriptions bordered>
          <Descriptions.Item label="Nomor Surat Masuk">
            {suratMasukDetail?.id}
          </Descriptions.Item>
          <Descriptions.Item label="Mahasiswa">
            {suratMasukDetail?.nim_mahasiswa} ({suratMasukDetail?.nim_mahasiswa})
          </Descriptions.Item>
          <Descriptions.Item label="Perihal">
            {suratMasukDetail?.tipe_suratId}
          </Descriptions.Item>
          <Descriptions.Item label="Catatan Disposisi">
            {dispositionDetail?.keterangan}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      {/* Outgoing Letter Form */}
      <Card title="Form Surat Keluar">
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="no_surat"
                label="Nomor Surat"
                rules={[{ required: true, message: 'Masukkan nomor surat' }]}
              >
                <Input placeholder="Masukkan nomor surat" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="tanggal_surat"
                label="Tanggal Surat"
                rules={[{ required: true, message: 'Pilih tanggal surat' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="lampiran"
                label="Lampiran"
              >
                <Input placeholder="Masukkan jumlah lampiran" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="hal"
                label="Hal"
                rules={[{ required: true, message: 'Masukkan perihal surat' }]}
              >
                <Input placeholder="Masukkan perihal surat" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="tujuan_surat"
            label="Tujuan Surat"
            rules={[{ required: true, message: 'Masukkan minimal satu tujuan' }]}
          >
            <Select
              mode="tags"
              placeholder="Masukkan tujuan surat"
              tagRender={tagRender}
              tokenSeparators={[',']}
            />
          </Form.Item>

          <Form.Item
            name="isi_surat"
            label="Isi Surat"
            rules={[{ required: true, message: 'Masukkan isi surat' }]}
          >
            <ReactQuill
              theme="snow"
              style={{ height: '200px', marginBottom: '50px' }}
            />
          </Form.Item>

          <Form.Item
            name="tembusan"
            label="Tembusan"
          >
            <Select
              mode="tags"
              placeholder="Masukkan tembusan surat"
              tagRender={tagRender}
              tokenSeparators={[',']}
            />
          </Form.Item>

          <Form.Item
            name="pemberi_tanda_tangan"
            label="Pemberi Tanda Tangan"
            rules={[{ required: true, message: 'Pilih pemberi tanda tangan' }]}
          >
            <Select placeholder="Pilih pemberi tanda tangan">
              {signers.map(signer => (
                <Select.Option key={signer.uuid} value={signer.uuid}>
                  {signer.name} - {signer.Pegawai.jabatan} ({signer.Pegawai.nip})
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item>
            <Space>
              <Button
                type="primary"
                icon={<SaveOutlined />}
                htmlType="submit"
                loading={loading}
              >
                Simpan
              </Button>
              <Button
                icon={<FileOutlined />}
                onClick={() => form.resetFields()}
              >
                Reset
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default SuratKeluarCreate;
