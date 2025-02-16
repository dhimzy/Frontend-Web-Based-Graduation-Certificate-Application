import PDFStatusViewer from '@/components/PDF/viewer';
import { StepDataType } from '@/pages/form/step-form/data';
import { AxiosService } from '@/utils/axios';
import { PDFDownloadLink, PDFViewer } from '@react-pdf/renderer';
import { EyeOutlined, FilePdfOutlined, SendOutlined, UploadOutlined } from '@ant-design/icons';
import { PageContainer, ProFormDatePicker, ProFormSelect, ProFormText, StepsForm } from '@ant-design/pro-components';
import {
  Alert,
  Button,
  Card,
  Col,
  Descriptions,
  Divider,
  Form,
  FormInstance,
  message,
  Modal,
  Row,
  Space,
  Spin,
  Upload,
  UploadFile,
  UploadProps,
} from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import useStyles from '../../../form/advanced-form/style.style';
import { generatePDF } from '@/helper/helper';
import { Viewer } from '@pdfme/ui';
import { SuratMasuk } from '@/utils/data';
import AK08 from './pdf';

type InternalNamePath = (string | number)[];

interface DetailData {
  nama?: string;
  nim?: string;
  tempat_lahir?: string;
  tanggal_lahir?: string;
  alamat?: string;
  kontak?: string;

  departemen?: string;
  tanggal_lulus?: string;
  IPK?: string;

  prodi?: string;
  jenjang?: string;

  tanggal?: string;
  bulan?: string;
  tahun?: string;
  ktm?: string;

  nama_ketua_departemen?: string;
  nip_ketua_departemen?: string;
}

const fieldLabels = {
  name: 'Nama',
  nim: 'NIM',
  tempat_lahir: 'Tempat Lahir',
  tanggal_lahir: 'Tanggal Lahir',
  alamat: 'Alamat',
  kontak: 'Kontak',

  departemen: 'Departemen/Program Studi',
  tanggal_lulus: 'Tanggal Lulus',
  IPK: 'IPK',

  prodi: 'Prodi',
  jenjang: 'Jenjang',

  tanggal: 'Tanggal',
  bulan: 'Bulan',
  tahun: 'Tahun',
  ktm: 'KTM',

  nama_ketua_departemen: 'Nama Ketua Departemen',
  nip_ketua_departemen: 'NIP Ketua Departemen',
};

interface ErrorField {
  name: InternalNamePath;
  errors: string[];
}

const FormSKL: React.FC<Record<string, any>> = () => {
  const { styles } = useStyles();
  const [error, setError] = useState<ErrorField[]>([]);
  const [fileKTM, setFileKTM] = useState<UploadFile[]>([]);
  const [fileBeritaAcaraKelulusan, setFileBeritaAcaraKelulusan] = useState<UploadFile[]>([]);
  const [fileBeritaAcaraUjian, setFileBeritaAcaraUjian] = useState<UploadFile[]>([]);
  const [fileDaftarPrestasi, setFileDaftarPrestasi] = useState<UploadFile[]>([]);
  const [fileSignedDocument, setFileSignedDocument] = useState<UploadFile[]>([]);
  const [listLampiran, setListLampiran] = useState<string[]>([]);
  const [signedLampiran, setSignedLampiran] = useState<string>('');
  const [existingApplication, setExistingApplication] = useState<SuratMasuk>();
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isModalPDFloadVisible, setIsModalPDFVisible2] = useState(false);
  const [detailData, setDetailData] = useState<DetailData>(null);
  const [pdfData, setPdfData] = useState(null);

  const [stepData, setStepData] = useState<StepDataType>({
      payAccount: 'ant-design@alipay.com',
      receiverAccount: 'test@example.com',
      receiverName: 'Alex',
      amount: '500',
      receiverMode: 'alipay',
  });

  const formRef = useRef<FormInstance>();
  const [viewer, setViewer] = useState<Viewer | null>(null);

  const mapExistingApplicationToForm = (existingApplication: SuratMasuk | null) => {
    if (!existingApplication) {
      return null;
    }

    try {
      // Parse the information JSON string
      const parsedInfo: DetailData = JSON.parse(existingApplication.information || '{}');

      // Map the parsed data to form fields
      const formData = {
        // Data Mahasiswa
        nama: parsedInfo.nama || '',
        nim: parsedInfo.nim || '',
        tempat_lahir: parsedInfo.tempat_lahir || '',
        tanggal_lahir: parsedInfo.tanggal_lahir || '',
        alamat: parsedInfo.alamat || '',
        kontak: parsedInfo.kontak || '',
        
        // Data Akademik
        departemen: parsedInfo.departemen || '',
        tanggal_lulus: parsedInfo.tanggal_lulus || '',
        ipk: parsedInfo.IPK || '',

        // Data Lanjutan
        nama_ketua_departemen: parsedInfo.nama_ketua_departemen || '',
        nip_ketua_departemen: parsedInfo.nip_ketua_departemen || '',
      };

      return formData;
    } catch (error) {
      console.error('Error mapping existing application:', error);
      return null;
    }
  };

  const handleGeneratePDF = async () => {
    try {
      setLoading(true);
      // Create a blob URL for the PDF
      const blob = new Blob([await response.blob()], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);

      // Open PDF in new tab
      window.open(url, '_blank');

    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkExistingApplication = async () => {
    try {
      const axios = new AxiosService();
      // Replace '12345' with actual NIM from user context/session
      const response = await axios.get('/v1/pengajuan/pemohon/24060121120011');

      const result = response.data.data.find(
        (app) => app.tipe_suratId === 'ak8' && ['MENUNGGU_LAMPIRAN_TANDA_TANGAN', 'MENUNGGU_VERIFIKASI_MANAJER_TU', 'MENUNGGU_VERIFIKASI_SUPERVISOR_AKADEMIK', 'MENUNGGU_VERIFIKASI_WAKIL_DEKAN_1', 'MENUNGGU_VERIFIKASI_PETUGAS_AKADEMIK', 'PERLU_DIREVISI_UPA'].includes(app.status),
      );




      setExistingApplication(result);
      if (result) {

        const existMappedSurat = result as SuratMasuk;

        if (existMappedSurat.status === 'MENUNGGU_LAMPIRAN_TANDA_TANGAN') {
          setCurrent(1)
        } else {
          setCurrent(2)
        }

        const mappedFormData = mapExistingApplicationToForm(result);
        if (mappedFormData) {
          setDetailData(mappedFormData);
          console.log(mappedFormData);
          // Set the form values using formRef
          formRef.current?.setFieldsValue(mappedFormData);

          // If there are existing attachments, set them
          if (result.listLampiran) {
            const attachments = result.listLampiran.split(',');
            setListLampiran(attachments);

            // Map existing attachments to file lists if needed
            attachments.forEach((attachment) => {
              if (attachment.toLowerCase().includes('KTM')) {
                setFileKTM([
                  {
                    uid: '-1',
                    name: 'Existing KTM',
                    status: 'done',
                    url: attachment,
                  },
                ]);
              }
              if (attachment.toLowerCase().includes('Berita Acara Kelulusan')) {
                setFileBeritaAcaraKelulusan([
                  {
                    uid: '-1',
                    name: 'Existing Berita Acara Kelulusan',
                    status: 'done',
                    url: attachment,
                  },
                ]);
              }
              if (attachment.toLowerCase().includes('Berita Acara Ujian')) {
                setFileBeritaAcaraUjian([
                  {
                    uid: '-1',
                    name: 'Existing Berita Acara Ujian',
                    status: 'done',
                    url: attachment,
                  },
                ]);
              }
              if (attachment.toLowerCase().includes('Berita Daftar Prestasi')) {
                setFileDaftarPrestasi([
                  {
                    uid: '-1',
                    name: 'Existing Daftar Prestasi',
                    status: 'done',
                    url: attachment,
                  },
                ]);
              }
            });
          }


        }
      }
    } catch (error) {
      console.log(error);
      message.error('Failed to check existing applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkExistingApplication();
  }, []);

  const ktmUploadProps: UploadProps = {
      name: 'file',
      maxCount: 1,
      fileList: fileKTM,
      action: 'http://localhost:3077/v1/pengajuan/lampiran/upload',
      method: 'post',
      beforeUpload: (file) => {
        const isValidType = ['image/jpeg', 'image/png', 'application/pdf'].includes(file.type);
        const isLt5M = file.size / 1024 / 1024 < 5;
  
        if (!isValidType) {
          message.error('You can only upload JPG/PNG/PDF files!');
          return Upload.LIST_IGNORE;
        }
  
        if (!isLt5M) {
          message.error('File must be smaller than 5MB!');
          return Upload.LIST_IGNORE;
        }
  
        setFileKTM([file]);
        return true;
      },
      onChange(info) {
        console.log("hey")
        if (info.file.status !== 'uploading') {
          console.log(info.file, info.fileList);
        }
        if (info.file.status === 'done') {
          message.success(`${info.file.name} file uploaded successfully`);
  
          if (info.file.response) {
            setListLampiran([...listLampiran, info.file.response.data.location]);
          }
        } else if (info.file.status === 'error') {
          message.error(`${info.file.name} file upload failed.`);
        }
      },
      onRemove: () => {
        setFileKTM([]);
      },
    };

    const BeritaAcaraKelulusanUploadProps: UploadProps = {
      name: 'file',
      maxCount: 1,
      fileList: fileBeritaAcaraKelulusan,
      action: 'http://localhost:3077/v1/pengajuan/lampiran/upload',
      method: 'post',
      beforeUpload: (file) => {
        const isPDF = file.type === 'application/pdf';
        const isLt100M = file.size / 1024 / 1024 < 100;
  
        if (!isPDF) {
          message.error('You can only upload PDF files!');
          return Upload.LIST_IGNORE;
        }
  
        if (!isLt100M) {
          message.error('File must be smaller than 100MB!');
          return Upload.LIST_IGNORE;
        }
  
        setFileBeritaAcaraKelulusan([file]);
        return true;
      },
      onChange(info) {
        console.log("hey")
        if (info.file.status !== 'uploading') {
          console.log(info.file, info.fileList);
        }
        if (info.file.status === 'done') {
          message.success(`${info.file.name} file uploaded successfully`);
  
          if (info.file.response) {
            setListLampiran([...listLampiran, info.file.response.data.location]);
          }
        } else if (info.file.status === 'error') {
          message.error(`${info.file.name} file upload failed.`);
        }
      },
      onRemove: () => {
        setFileBeritaAcaraKelulusan([]);
      },
    };

    const BeritaAcaraUjianUploadProps: UploadProps = {
      name: 'file',
      maxCount: 1,
      fileList: fileBeritaAcaraUjian,
      action: 'http://localhost:3077/v1/pengajuan/lampiran/upload',
      method: 'post',
      beforeUpload: (file) => {
        const isPDF = file.type === 'application/pdf';
        const isLt100M = file.size / 1024 / 1024 < 100;
  
        if (!isPDF) {
          message.error('You can only upload PDF files!');
          return Upload.LIST_IGNORE;
        }
  
        if (!isLt100M) {
          message.error('File must be smaller than 100MB!');
          return Upload.LIST_IGNORE;
        }
  
        setFileBeritaAcaraUjian([file]);
        return true;
      },
      onChange(info) {
        console.log("hey")
        if (info.file.status !== 'uploading') {
          console.log(info.file, info.fileList);
        }
        if (info.file.status === 'done') {
          message.success(`${info.file.name} file uploaded successfully`);
  
          if (info.file.response) {
            setListLampiran([...listLampiran, info.file.response.data.location]);
          }
        } else if (info.file.status === 'error') {
          message.error(`${info.file.name} file upload failed.`);
        }
      },
      onRemove: () => {
        setFileBeritaAcaraUjian([]);
      },
    };

    const DaftarPrestasiUploadProps: UploadProps = {
      name: 'file',
      maxCount: 1,
      fileList: fileDaftarPrestasi,
      action: 'http://localhost:3077/v1/pengajuan/lampiran/upload',
      method: 'post',
      beforeUpload: (file) => {
        const isPDF = file.type === 'application/pdf';
        const isLt100M = file.size / 1024 / 1024 < 100;
  
        if (!isPDF) {
          message.error('You can only upload PDF files!');
          return Upload.LIST_IGNORE;
        }
  
        if (!isLt100M) {
          message.error('File must be smaller than 100MB!');
          return Upload.LIST_IGNORE;
        }
  
        setFileDaftarPrestasi([file]);
        return true;
      },
      onChange(info) {
        console.log("hey")
        if (info.file.status !== 'uploading') {
          console.log(info.file, info.fileList);
        }
        if (info.file.status === 'done') {
          message.success(`${info.file.name} file uploaded successfully`);
  
          if (info.file.response) {
            setListLampiran([...listLampiran, info.file.response.data.location]);
          }
        } else if (info.file.status === 'error') {
          message.error(`${info.file.name} file upload failed.`);
        }
      },
      onRemove: () => {
        setFileDaftarPrestasi([]);
      },
    };

    const documentTandaTanganProps: UploadProps = {
      name: 'file',
      maxCount: 1,
      fileList: fileSignedDocument,
      action: 'http://localhost:3077/v1/pengajuan/lampiran/upload',
      method: 'post',
      beforeUpload: (file) => {
        const isValidType = ['image/jpeg', 'image/png', 'application/pdf'].includes(file.type);
        const isLt5M = file.size / 1024 / 1024 < 5;
  
        if (!isValidType) {
          message.error('You can only upload JPG/PNG/PDF files!');
          return Upload.LIST_IGNORE;
        }
  
        if (!isLt5M) {
          message.error('File must be smaller than 5MB!');
          return Upload.LIST_IGNORE;
        }
  
        setFileSignedDocument([file]);
        return true;
      },
      onChange(info) {
        console.log(info)
        if (info.file.status !== 'uploading') {
          console.log(info.file, info.fileList);
        }
        if (info.file.status === 'done') {
          message.success(`${info.file.name} file uploaded successfully`);
  
          if (info.file.response) {
            setSignedLampiran(info.file.response.data.location);
          }
        } else if (info.file.status === 'error') {
          message.error(`${info.file.name} file upload failed.`);
        }
      },
      onRemove: () => {
        setFileSignedDocument([]);
      },
    };
  
    const onFinish = async (values: Record<string, any>) => {
      console.log(values)
      const formData = new FormData();
      formData.append('tipe_suratId', 'ak8');
      formData.append('information', JSON.stringify(values));
      formData.append('listLampiran', listLampiran.toString());
  
      const axios = new AxiosService();
      const response = await axios.post('/v1/pengajuan', formData);
  
      if (!response.status) {
        throw new Error('Upload failed');
      }
  
      message.success('Form submitted successfully');
      setFileKTM([]);
      setFileBeritaAcaraKelulusan([]);
      setFileBeritaAcaraUjian([]);
      setFileDaftarPrestasi([]);
      setListLampiran([]);
    };
    const onFinishFailed = (errorInfo: any) => {
      setError(errorInfo.errorFields);
    };

    if (loading) {
      return (
        <PageContainer>
          <div className="flex justify-center items-center h-64">
            <Spin size="large" />
          </div>
        </PageContainer>
      );
    }
    
    const showModalPDF = () => {
      setIsModalPDFVisible2(true);
    };
  
    const showModal = () => {
      setIsModalVisible(true);
    };
  
    const handleCancelPDF = () => {
      setIsModalPDFVisible2(false);
    };
  
    const handleCancel = () => {
      setIsModalVisible(false);
    };
  
    const handleNext = () => {
      setCurrent(current + 1);
    };
  
    const handleDetailPage = () => {
      message.info("Cek halaman dashboard progress")
      // history.push(`/detail/${existingApplication?.id}`);
    };
  
    const CustomSubmitter = ({ form, onSubmit }: any) => {
      if (!existingApplication) {
  
        return (
          <Button type="primary" onClick={() => {
            handleNext()
            form?.submit()
          }}>
            Selanjutnya
          </Button>
        );
      }
  
      // Custom submitter for existing applications
      return (
        <Space>
          <Button type="primary" onClick={handleNext}>
            Ke Halaman Selanjutnya
          </Button>
          <Button onClick={() => form?.submit()}>Kirim Ulang</Button>
        </Space>
      );
    };

    return (
      <PageContainer>
        <StepsForm
          current={current}
          onCurrentChange={setCurrent}
          submitter={{
            render: (props, dom) => {
              if (props.step === 1) {
                return dom;
              } else if (props.step === 2) {
                return null;
              }
              return <CustomSubmitter form={props.form} onSubmit={props.submit} />;
            },
          }}
        >
          <StepsForm.StepForm<StepDataType>
            formRef={formRef}
            title="Isi Form Surat Keterangan Lulus"
            initialValues={stepData}
            onFinish={onFinish}
            onFinishFailed={onFinishFailed}
          >
            <p>
              Yth. Mahasiswa
              <br />
              Fakultas Sains dan Matematika Undip
              <br />
              Sehubungan dengan layanan permohonan surat keterangan lulus di Lingkungan Fakultas Sains
              dan Matematika Universitas Diponegoro, bersama ini diinformasikan kepada mahasiswa sebagai
              berikut :<br />
              1. Mahasiswa (Pemohon) mengisi lengkap formulir ini. Siapkan lampiran File Scan KTM,
              Berita Acara Kelulusan, Berita Acara Ujian Sarjana, Daftar Prestasi Akademik yang
              ditandatangani Dekan.
              <br />
              2. Setelah mengisi formulir dan submit, Silahkan anda cetak hasil input di form ini.
              <br />
              4. Silahkan proses Dokumen AK.008 dengan tandatangan lengkap
              <br />
              5. Berkas AK.008 lengkap (ttd) beserta lampirannya dikumpulkan ke Halaman selanjutnya
              (tetap akan tersimpan)
              <br />
              6. Cek berkala halaman dasbor anda, apabila telah selesai dapat di-download
              <br />
              7. Selesai
              <br />
              Demikian, semoga bermanfaat.
              <br />
            </p>
            <Card title="Data Mahasiswa" className={styles.card} bordered={false}>
              <Row gutter={16}>
                <Col lg={6} md={12} sm={24}>
                  <ProFormText
                    label={fieldLabels.name}
                    name="nama"
                    rules={[
                      {
                        required: true,
                        message: 'Mohon diisi',
                      },
                    ]}
                    placeholder=""
                  />
                </Col>
                <Col
                  xl={{
                    span: 6,
                    offset: 2,
                  }}
                  lg={{
                    span: 8,
                  }}
                  md={{
                    span: 12,
                  }}
                  sm={24}
                >
                  <ProFormText
                    label={fieldLabels.nim}
                    name="nim"
                    rules={[
                      {
                        required: true,
                        message: 'Mohon diisi',
                      },
                    ]}
                    placeholder=""
                  />
                </Col>
                <Col
                  xl={{
                    span: 8,
                    offset: 2,
                  }}
                  lg={{
                    span: 10,
                  }}
                  md={{
                    span: 24,
                  }}
                  sm={24}
                >
                  <ProFormText
                    label={fieldLabels.tempat_lahir}
                    name="tempat_lahir"
                    // tooltip="Anda saat ini semester berapa ?"
                    rules={[
                      {
                        required: true,
                        message: 'Mohon diisi',
                      },
                    ]}
                    placeholder=""
                  />
                </Col>
              </Row>
              <Row gutter={16}>
                <Col lg={6} md={12} sm={24}>
                  <ProFormDatePicker
                    label={fieldLabels.tanggal_lahir}
                    name="tanggal_lahir"
                    // tooltip="Tuliskan jumlah SKS yang sudah anda tempuh hingga saat ini (cek di Transkrip Terbaik pada akun SIAP)"
                    rules={[
                      {
                        required: true,
                        message: 'Mohon diisi',
                      },
                    ]}
                    placeholder=""
                  />
                </Col>
                <Col
                  xl={{
                    span: 6,
                    offset: 2,
                  }}
                  lg={{
                    span: 10,
                  }}
                  md={{
                    span: 12,
                  }}
                  sm={24}
                >
                  <ProFormText
                    label={fieldLabels.alamat}
                    name="alamat"
                    tooltip="Tuliskan Alamat anda (Sesuai KTP)"
                    rules={[
                      {
                        required: true,
                        message: 'Mohon diisi',
                      },
                    ]}
                    placeholder=""
                  />
                </Col>
                <Col
                  xl={{
                    span: 6,
                    offset: 2,
                  }}
                  lg={{
                    span: 8,
                  }}
                  md={{
                    span: 12,
                  }}
                  sm={24}
                >
                  <ProFormText
                    label={fieldLabels.kontak}
                    name="kontak"
                    tooltip="Tuliskan nomor kontak aktif (Telp/Hp/ Whatsapp) yang dapat dihubungi petugas"
                    rules={[
                      {
                        required: true,
                        message: 'Mohon diisi',
                      },
                    ]}
                  />
                </Col>
              </Row>
            </Card>
            <Card title="Data Akademik" className={styles.card} bordered={false}>
              <Row gutter={24}>
                <Col lg={10} md={12} sm={24}>
                  <ProFormSelect
                    label={fieldLabels.departemen}
                    name="Departemen/Program Studi"
                    tooltip="Telah dinyatakan lulus ujian Sarjana pada Departemen/Program Studi"
                    rules={[
                      {
                        required: true,
                        message: 'Mohon dipilih',
                      },
                    ]}
                    options={[
                      {
                        label: 'Biologi',
                        value: 'Biologi',
                      },
                      {
                        label: 'Fisika',
                        value: 'Fisika',
                      },
                      {
                        label: 'Informatika',
                        value: 'Informatika',
                      },
                      {
                        label: 'Kimia',
                        value: 'Kimia',
                      },
                      {
                        label: 'Matematika',
                        value: 'Matematika',
                      },
                      {
                        label: 'Statistika',
                        value: 'Statistika',
                      },
                    ]}
                    placeholder=""
                  />
                </Col>
                <Col lg={6} md={12} sm={24}>
                  <ProFormDatePicker
                    label={fieldLabels.tanggal_lulus}
                    name="tanggal lulus"
                    tooltip="Tanggal bahwa Anda dinyatakan telah lulus"
                    rules={[
                      {
                        required: true,
                        message: 'Mohon diisi',
                      },
                    ]}
                    placeholder=""
                  />
                </Col>
                <Col lg={6} md={12} sm={24}>
                  <ProFormText
                    label={fieldLabels.IPK}
                    name="ipk"
                    tooltip="Tuliskan IPK anda sesuai yang tertera di Transkrip Terbaik pada akun SIAP"
                    rules={[
                      {
                        required: true,
                        message: 'Mohon diisi',
                      },
                    ]}
                    placeholder=""
                  />
                </Col>
              </Row>
            </Card>
            <Card title="Data Lanjutan" className={styles.card} bordered={false}>
              <Row gutter={16}>
                <Col lg={6} md={12} sm={24}>
                  <ProFormText
                    label={fieldLabels.nama_ketua_departemen}
                    name="nama_ketua_departemen"
                    tooltip="Nama dan Gelar Lengkap"
                    rules={[
                      {
                        required: true,
                        message: 'Mohon diisi',
                      },
                    ]}
                    placeholder=""
                  />
                </Col>
                <Col
                  xl={{
                    span: 6,
                    offset: 2,
                  }}
                  lg={{
                    span: 8,
                  }}
                  md={{
                    span: 12,
                  }}
                  sm={24}
                >
                  <ProFormText
                    label={fieldLabels.nip_ketua_departemen}
                    tooltip="Silahkan lihat website Prodi anda"
                    name="nip_ketua_departemen"
                    rules={[
                      {
                        required: true,
                        message: 'Mohon diisi',
                      },
                    ]}
                    placeholder=""
                  />
                </Col>
              </Row>
            </Card>
            <Card title="Upload Berkas" className={styles.card} bordered={false}>
              <Row gutter={16}>
                <Col xl={6} lg={12} sm={24}>
                  <p>
                    <strong>File KTM</strong>
                    <br />
                    (Scan / foto / PDF Kartu Tanda Mahasiswa (KTM) yang masih aktif)
                  </p>
                  <Form.Item label="Upload KTM" required tooltip="JPG/PNG/PDF maksimum size 5MB">
                    <Upload {...ktmUploadProps}>
                      <Button icon={<UploadOutlined />}>Select KTM</Button>
                    </Upload>
                  </Form.Item>
                </Col>
                <Col
                  xl={{
                    span: 6,
                    offset: 2,
                  }}
                  lg={{
                    span: 8,
                  }}
                  md={{
                    span: 12,
                  }}
                  sm={24}
                >
                  <p>
                    <strong>File Berita Acara Kelulusan</strong>
                    <br />
                    (Scan / foto / PDF berita acara kelulusan)
                  </p>
                  <Form.Item label="Upload Berita Acara Kelulusan" required tooltip="File PDF maksimum size 100MB">
                    <Upload {...BeritaAcaraKelulusanUploadProps}>
                      <Button icon={<UploadOutlined />}>Select Berita Acara Kelulusan</Button>
                    </Upload>
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16} style={{ marginTop: '24px' }}>
                <Col xl={6} lg={12} sm={24}>
                  <p>
                    <strong>File Berita Acara Ujian Sarjana</strong>
                    <br />
                    (Scan / foto / PDF berita acara ujian sarjana)
                  </p>
                  <Form.Item label="Upload Berita Acara Ujian Sarjana" required tooltip="File PDF maksimum size 100MB">
                    <Upload {...BeritaAcaraUjianUploadProps}>
                      <Button icon={<UploadOutlined />}>Select Berita Acara Ujian Sarjana</Button>
                    </Upload>
                  </Form.Item>
                </Col>
                <Col
                  xl={{
                    span: 6,
                    offset: 2,
                  }}
                  lg={{
                    span: 10,
                  }}
                  md={{
                    span: 12,
                  }}
                  sm={24}
                >
                  <p>
                    <strong>File Daftar Prestasi Akademik</strong>
                    <br />
                    (Scan / foto / PDF daftar prestasi akademik yang ditandatangani dekan)
                  </p>
                  <Form.Item label="Upload Daftar Prestasi Akademik" required tooltip="File PDF maksimum size 100MB">
                    <Upload {...DaftarPrestasiUploadProps}>
                      <Button icon={<UploadOutlined />}>Select Daftar Prestasi Akademik</Button>
                    </Upload>
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </StepsForm.StepForm>
          <StepsForm.StepForm
            title="Submit Lampiran"
            style={{ width: '100%', maxWidth: '1000px', margin: '0 auto' }}
            onFinish={async (value) => {
              if (signedLampiran === '') {
                message.error("Mohon masukkan dokumen yang telah ditandangani")
              } else {
                try {
                  const axios = new AxiosService();
                  const result = await axios.post(`/v1/pengajuan/surat-masuk/${existingApplication?.id}/lampiran`, {
                    "link_lampiran": signedLampiran
                  })

                  if (result.status == 201) {
                    message.success("Pengajuan SKL Berhasil diserahkan ke Fakultas")
                  } else {
                    message.error("Pengajuan SKL Gagal diserahkan ke Fakultas")
                  }
                } catch (err) {
                  console.log(err)
                }
              }


            }}
        > 
            <Alert
              message="Intruksi Penting"
              description="Silakan tinjau informasi Anda di bawah ini, lalu unduh, cetak, dan tandatangani formulir surat keterangan lulus Anda sebelum mengunggahnya."
              type="info"
              showIcon
              className="mb-6"
            />

            <Card title="Data Preview" className="mb-6">
              <Row gutter={16}>
                <Col>
                  <Button type="primary" icon={<EyeOutlined />} onClick={showModal}>
                    Lihat Data
                  </Button>
                </Col>
                <Col>
                  <Button type="primary" icon={<EyeOutlined />} onClick={showModalPDF}>
                    Lihat AK.08
                  </Button>
                </Col>
              </Row>

              <Modal
                title="PDF AK.08"
                open={isModalPDFloadVisible}
                onCancel={handleCancelPDF}
                width={1000}
                footer={null}
              >
                {detailData && (
                  <PDFViewer width="100%" height="1000px">
                    <AK08 formData={detailData} />
                  </PDFViewer>
                )}
              </Modal>

              <Modal
                title="Detail Surat"
                open={isModalVisible}
                onCancel={handleCancel}
                width={1000}
                footer={null}
              >
                {detailData && (
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Card title="Data Mahasiswa">
                      <Descriptions column={2}>
                        <Descriptions.Item label="Nama">{detailData.nama}</Descriptions.Item>
                        <Descriptions.Item label="NIM">{detailData.nim}</Descriptions.Item>
                        <Descriptions.Item label="Tempat Lahir">{detailData.tempat_lahir}</Descriptions.Item>
                        <Descriptions.Item label="Tanggal Lahir">{detailData.tanggal_lahir}</Descriptions.Item>
                        <Descriptions.Item label="Alamat">{detailData.alamat}</Descriptions.Item>
                        <Descriptions.Item label="Kontak">{detailData.kontak}</Descriptions.Item>
                      </Descriptions>
                    </Card>

                    <Card title="Data Akademik">
                      <Descriptions column={2}>
                        <Descriptions.Item label="Departemen">{detailData.departemen}</Descriptions.Item>
                        <Descriptions.Item label="Tanggal Lulus">{detailData.tanggal_lulus}</Descriptions.Item>
                        <Descriptions.Item label="IPK">{detailData.IPK}</Descriptions.Item>
                      </Descriptions>
                    </Card>
                  </Space>
                )}
              </Modal>
            </Card>

            <Card title="Document Actions" className="mb-6">
              <Row gutter={[16, 16]} justify="center">
                <Col>
                  <Space direction="vertical" align="center">
                    <Button
                      type="primary"
                      icon={<FilePdfOutlined />}
                      size="large"
                    >
                      <PDFDownloadLink
                        document={<AK08 formData={detailData} />}
                        fileName="surat-keterangan.pdf"
                        className="text-blue-600 hover:text-blue-800 underline"
                      >
                        Download Form
                      </PDFDownloadLink>
                    </Button>
                    <span className="text-gray-500">Langkah 1: Unduh formulir</span>
                    <span className="text-gray-500">Langkah 2: Cetak dan tanda tangani</span>
                    <span className="text-gray-500">Langkah 3: Unggah di sini</span>
                  </Space>
                </Col>
              </Row>
            </Card>

            <Card title="Unggah Dokumen yang Ditandatangani">
              <Alert
                message="Persyaratan Dokumen"
                description="Pastikan semua tanda tangan yang diperlukan telah lengkap sebelum mengunggah. Hanya file PDF yang diterima."
                type="warning"
                showIcon
                className="mb-4"
              />

              <Form layout="vertical">
                <Form.Item
                  label="Unggah Dokumen yang Ditandatangani"
                  required
                  tooltip="Unggah formulir aplikasi PKL yang telah ditandatangani dalam format PDF"
                >
                  <Upload {...documentTandaTanganProps}>
                    <Button icon={<UploadOutlined />} size="large">
                      Pilih Dokumen yang Ditandatangani
                    </Button>
                  </Upload>
                </Form.Item>

                <Divider />
              </Form>
            </Card>
            </StepsForm.StepForm>
            <StepsForm.StepForm
              title=
              "Sedang diproses Fakultas"
  
              style={{
                width: '100%',
                maxWidth: '1000px',
                margin: '0 auto',
                padding: '24px'
              }}
              onFinish={async (values) => {
                // Handle form submission here
                console.log('Form values:', values);
              }}
            >
  
              <Card>
  
                <div style={{ minHeight: '200px' }}>
                  <Space
                    direction="vertical"
                    style={{
                      width: '100%',
                      marginBottom: '24px'
                    }}
                  >
                    Pengajuan Surat Keterangan Lulus anda sedang di proses fakultas
                  </Space>
                </div>
  
                <Button
                  type="default"
                  icon={<EyeOutlined />}
                  size="large"
                  onClick={handleDetailPage}
                >
                  Lihat Progress
                </Button>
              </Card>
            </StepsForm.StepForm>
        </StepsForm>
      </PageContainer>
    );
  };
export default FormSKL;
