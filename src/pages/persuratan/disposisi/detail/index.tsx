import { AxiosService } from '@/utils/axios';
import { SignerOption, SuratMasuk } from '@/utils/data';
import { EyeOutlined, FileOutlined, SaveOutlined } from '@ant-design/icons';
import { PDFViewer } from '@react-pdf/renderer';
import {
  Button,
  Card,
  Col,
  DatePicker,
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
import moment from 'moment';
import React, { useEffect, useMemo, useState } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { useParams } from 'umi';
import SuratPengantarAK15 from '../../akademik/pkl/pdf/SuratPengantar';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import {
  Bold,
  Italic,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Underline as UnderlineIcon
} from 'lucide-react';

const { Title } = Typography;
const { TextArea } = Input;

interface DispositionDetail {
  id: number;
  nip: string;
  id_surat: number;
  keterangan: string;
  status: string;
  createdAt: string;
}

const SuratKeluarCreate: React.FC = () => {
  const [form] = Form.useForm();
  const { id } = useParams();
  const [dispositionDetail, setDispositionDetail] = useState<DispositionDetail | null>(null);
  const [suratMasukDetail, setSuratMasukDetail] = useState<SuratMasuk>();
  const [detailData, setDetailData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [signers, setSigners] = useState<SignerOption[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isModalPDFloadVisible, setIsModalPDFVisible2] = useState(false);
  const [previewFormData, setPreviewFormData] = useState<any>(null);

  const MenuBar: React.FC<{ editor: any }> = ({ editor }) => {
    if (!editor) {
      return null;
    }

    return (
      <div className="border-b border-gray-200 p-2 mb-2 flex gap-2">
        <Button
          type="text"
          size="small"
          icon={<Bold className={editor.isActive('bold') ? 'text-blue-500' : ''} size={18} />}
          onClick={() => editor.chain().focus().toggleBold().run()}
        />
        <Button
          type="text"
          size="small"
          icon={<Italic className={editor.isActive('italic') ? 'text-blue-500' : ''} size={18} />}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        />
        <Button
          type="text"
          size="small"
          icon={<UnderlineIcon className={editor.isActive('underline') ? 'text-blue-500' : ''} size={18} />}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        />
        <Divider type="vertical" />
        <Button
          type="text"
          size="small"
          icon={<AlignLeft className={editor.isActive({ textAlign: 'left' }) ? 'text-blue-500' : ''} size={18} />}
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
        />
        <Button
          type="text"
          size="small"
          icon={<AlignCenter className={editor.isActive({ textAlign: 'center' }) ? 'text-blue-500' : ''} size={18} />}
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
        />
        <Button
          type="text"
          size="small"
          icon={<AlignRight className={editor.isActive({ textAlign: 'right' }) ? 'text-blue-500' : ''} size={18} />}
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
        />
      </div>
    );
  };

  const editor = useEditor({
    extensions: [StarterKit],
    editorProps: {
      attributes: {
        class: 'prose max-w-full p-4 border rounded-md min-h-[200px] focus:outline-none',
      },
    },
    onUpdate: ({ editor }) => {
      form.setFieldValue('isi_surat', editor.getHTML());
    },
  });


  const handleCancelPDF = () => {
    setIsModalPDFVisible2(false);
  };

  const fetchDispositionDetail = async () => {
    try {
      setLoading(true);
      const axios = new AxiosService();
      const response = await axios.get(`/v1/pengajuan/disposisi/${id}`);
      if (response.status === 200) {
        const pengajuanResponse = await axios.get(`/v1/pengajuan/${response.data.data.id_surat}`);
        if (pengajuanResponse) {
          setSuratMasukDetail(pengajuanResponse.data.data);
          setDetailData(JSON.parse(pengajuanResponse.data.data.information))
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
      const response = await axios.post('/v1/pengajuan/daftar-petugas', { roles: [5, 6, 7] });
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
        id_disposisi: dispositionDetail?.id,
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


  const isiSuratDefault = (pengatar_untuk: string, jenjang: string, prodi: string, departemen: string, nama: string, nim: string, judul: string,) => {

    return `<p>Sehubungan dengan kegiatan ${nama} mahasiswa Program Studi ${jenjang} ${prodi} Departemen ${departemen} Fakultas Sains dan Matematika Universitas Diponegoro tersebut di bawah ini:</p>
  <br/>
  <p>
  Nama&nbsp;&nbsp;:&nbsp;&nbsp; ${nama}<br/>
  NIM&nbsp;&nbsp;&nbsp;&nbsp;:&nbsp;&nbsp; ${nim}<br/>
  Judul&nbsp;&nbsp&nbsp;:&nbsp;&nbsp; ${judul}
  </p>
  <br>
  <p>dengan ini mohon diizinkan bagi mahasiswa tersebut untuk melaksanakan ${pengatar_untuk} di Instansi Saudara. Segala persyaratan dan konsekuensi yang ada menjadi tanggung jawab mahasiswa yang bersangkutan.</p>
  <br>
  <p>Atas perhatian Saudara kami ucapkan terimakasih.</p>`;
  }

  useEffect(() => {
    if (editor && detailData) {
      const defaultContent = isiSuratDefault(
        detailData.pengatar_untuk,
        detailData.jenjang,
        detailData.Prodi,
        detailData.Departemen,
        detailData.nama,
        detailData.nim,
        detailData.judul
      );
      editor.commands.setContent(defaultContent);
      form.setFieldValue('isi_surat', defaultContent);
    }
  }, [editor, detailData]);

  const tagRender = (props: any) => {
    const { label, closable, onClose } = props;
    return (
      <Tag closable={closable} onClose={onClose} style={{ marginRight: 3 }}>
        {label}
      </Tag>
    );
  };

  const showModal = () => {
    setIsModalVisible(true);
  };

  const showModalPDF = async () => {
    const values = await form.validateFields();
    setPreviewFormData(values);
    setIsModalPDFVisible2(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  const modules = {
    toolbar: [
      ['bold'],
    ],
  };

  const formats = [
    'font', 'size',
    'bold', 'italic', 'underline', 'strike',
    'color', 'background',
    'script', 'sub', 'super',
    'blockquote', 'code-block',
    'header', 'list', 'bullet',
    'indent', 'align',
    'direction',
    'link', 'image', 'video',
  ];


  return (
    <div className="p-6">
      <Title level={3}>Buat Surat Keluar - PKL</Title>
      <Divider />

      {/* Disposition Info */}
      <Card title="Detail Disposisi" className="mb-6">
        <Descriptions column={2} bordered>
          <Descriptions.Item label="Nomor Surat Masuk">{suratMasukDetail?.id}</Descriptions.Item>
          <Descriptions.Item label="Mahasiswa">
            {suratMasukDetail?.nim_mahasiswa} ({suratMasukDetail?.nim_mahasiswa})
          </Descriptions.Item>
          <Descriptions.Item span={2} label="Perihal">{suratMasukDetail?.tipe_suratId}</Descriptions.Item>
          <Descriptions.Item span={2} label="Catatan Disposisi">
            {dispositionDetail?.keterangan}
          </Descriptions.Item>
          <Descriptions.Item label="Lampiran" span={2}>
            {suratMasukDetail?.lampirans?.map((lampiran) => {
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
            </Space>
          )}
        </Modal>
      </Card>

      {/* Outgoing Letter Form */}
      {detailData && <Card title="Form Surat Keluar">
        <Form form={form} layout="vertical" onFinish={handleSubmit}
          initialValues={{
            hal: "Permohonan Izin " + detailData.pengatar_untuk,
            tujuan_surat: `Yth. ${detailData.tujuan_surat}<br/>${detailData.jabatan}<br/>${detailData.instansi}<br/>${detailData.alamat_instansi}`,
            lampiran: `-`,
            tanggal_surat: detailData ? moment(new Date()) : null,
            isi_surat: isiSuratDefault(detailData.pengatar_untuk, detailData.jenjang, detailData.Prodi, detailData.Departemen, detailData.nama, detailData.nim, detailData.judul)
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="no_surat"
                label="Nomor Surat"
                rules={[{ required: true, message: 'Isikan nomor surat' }]}
              >
                <Input placeholder="Masukkan nomor surat" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="lampiran" label="Lampiran">
                <Input placeholder="Masukkan jumlah lampiran" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="tanggal_surat"
                label="Tanggal Surat"
                rules={[{ required: true, message: 'Pilih tanggal surat' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="lampiran" label="Lampiran">
                <Input placeholder="Masukkan jumlah lampiran" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>

            <Col span={24}>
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
            <ReactQuill modules={modules}
              formats={formats} theme="snow" style={{ height: '150px', marginBottom: '50px' }} />
          </Form.Item>

          <Form.Item
            name="isi_surat"
            label="Isi Surat"
            rules={[
              {
                required: true,
                message: 'Masukkan isi surat'
              }
            ]}
          >
           <div style={{ border: '1px solid #d9d9d9', borderRadius: '4px', padding: '5px' }}>
              <MenuBar editor={editor} />
              <EditorContent editor={editor} />
            </div>
          </Form.Item>

          <Form.Item name="tembusan" label="Tembusan">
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
              {signers.map((signer) => (
                <Select.Option key={signer.uuid} value={signer.uuid}>
                  {signer.name} - {signer.Pegawai.jabatan} ({signer.Pegawai.nip})
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Modal
            title="Surat Pengantar Hasil AK.15"
            open={isModalPDFloadVisible}
            onCancel={handleCancelPDF}
            width={1000}
            footer={null}
          >
            {detailData && (
              <PDFViewer width="100%" height="1000px">
                <SuratPengantarAK15 formData={previewFormData} dataTambahan={detailData} />
              </PDFViewer>
            )}
          </Modal>

          <Form.Item>
            <Space>
              <Button type="primary" icon={<EyeOutlined />} loading={loading} onClick={showModalPDF} >
                Preview Hasil Surat Pengantar
              </Button>
              <Button type="primary" icon={<SaveOutlined />} htmlType="submit" loading={loading}>
                Simpan
              </Button>
              <Button icon={<FileOutlined />} onClick={() => form.resetFields()}>
                Reset
              </Button>
            </Space>
          </Form.Item>

        </Form>
      </Card>
      }
    </div>
  );
};

export default SuratKeluarCreate;
