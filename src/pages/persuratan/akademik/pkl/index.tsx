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
import AK15 from './pdf';

type InternalNamePath = (string | number)[];

interface DetailData {
  nama?: string;
  nim?: string;
  semester?: string;
  ipk?: string;
  sks?: string;
  Departemen?: string;
  Prodi?: string;
  jenjang?: string;
  Alamat?: string;
  kontak?: string;
  pengatar_untuk?: string;
  tujuan_surat?: string;
  jabatan?: string;
  instansi?: string;
  alamat_instansi?: string;
  judul?: string;
  nama_dosen_pembimbing?: string;
  nip_dosen_pembimbing?: string;
  dosen_koordinator?: string;
  nama_dosen_koordinator?: string;
  nip_dosen_koordinator?: string;
  nama_kaprodi?: string;
  nip_kaprodi?: string;
  tanggal: string;
}

const fieldLabels = {
  name: 'Nama',
  nim: 'NIM',
  semester: 'Semester',
  SKS: 'SKS',
  IPK: 'IPK',
  departemen: 'Departemen',
  prodi: 'Prodi',
  jenjang: 'Jenjang',
  alamat: 'Alamat',
  kontak: 'Kontak',
  pengatar_untuk: 'Pengantar Untuk',
  tujuan_surat: 'Tujuan Surat',
  jabatan: 'Jabatan',
  nama_instansi: 'Nama Instansi',
  alamat_instansi: 'Alamat Instansi',
  judul: 'Judul',
  proposal: 'Proposal',
  nama_dosen_pembimbing: 'Nama Dosen Pembimbing',
  nip_dosen_pembimbing: 'NIP Dosen Pembimbing',
  dosen_koordinator: 'Dosen Koordinator         ',
  nama_dosen_koordinator: 'Nama Dosen Koordinator',
  nip_dosen_koordinator: 'NIP Dosen Koordinator',
  nama_kaprodi: 'Nama Kaprodi',
  nip_kaprodi: 'NIP Kaprodi',
  tanggal: 'Tanggal',
  bulan: 'Bulan',
  tahun: 'Tahun',
  ktm: 'KTM',
};

interface ErrorField {
  name: InternalNamePath;
  errors: string[];
}

const FormPKL: React.FC<Record<string, any>> = () => {
  const { styles } = useStyles();
  const [error, setError] = useState<ErrorField[]>([]);
  const [fileProposal, setFileProposal] = useState<UploadFile[]>([]);
  const [fileKTM, setFileKTM] = useState<UploadFile[]>([]);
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
        // Data Akademik
        nama: parsedInfo.nama || '',
        nim: parsedInfo.nim || '',
        semester: parsedInfo.semester || '',
        ipk: parsedInfo.ipk || '',
        sks: parsedInfo.sks || '',
        Departemen: parsedInfo.Departemen || '',
        Prodi: parsedInfo.Prodi || '',
        jenjang: parsedInfo.jenjang || '',

        // Keperluan
        Alamat: parsedInfo.Alamat || '',
        kontak: parsedInfo.kontak || '',
        pengatar_untuk: parsedInfo.pengatar_untuk || '',
        tujuan_surat: parsedInfo.tujuan_surat || '',
        jabatan: parsedInfo.jabatan || '',
        instansi: parsedInfo.instansi || '',
        alamat_instansi: parsedInfo.alamat_instansi || '',

        // Data Lanjutan
        tanggal: parsedInfo.tanggal || new Date(),
        judul: parsedInfo.judul || '',
        nama_dosen_pembimbing: parsedInfo.nama_dosen_pembimbing || '',
        nip_dosen_pembimbing: parsedInfo.nip_dosen_pembimbing || '',
        dosen_koordinator: parsedInfo.dosen_koordinator || '',
        nama_dosen_koordinator: parsedInfo.nama_dosen_koordinator || '',
        nip_dosen_koordinator: parsedInfo.nip_dosen_koordinator || '',
        nama_kaprodi: parsedInfo.nama_kaprodi || '',
        nip_kaprodi: parsedInfo.nip_dosen_koordinator || '',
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
      const response = await axios.get('/v1/pengajuan/pemohon/24060121120005');

      const result = response.data.data.find(
        (app) => app.tipe_suratId === 'ak15' && ['MENUNGGU_LAMPIRAN_TANDA_TANGAN', 'MENUNGGU_VERIFIKASI_MANAJER_TU', 'MENUNGGU_VERIFIKASI_SUPERVISOR_AKADEMIK', 'MENUNGGU_VERIFIKASI_WAKIL_DEKAN_1', 'MENUNGGU_VERIFIKASI_PETUGAS_AKADEMIK', 'PERLU_DIREVISI_UPA'].includes(app.status),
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
              if (attachment.toLowerCase().includes('proposal')) {
                setFileProposal([
                  {
                    uid: '-1',
                    name: 'Existing Proposal',
                    status: 'done',
                    url: attachment,
                  },
                ]);
              }
              if (attachment.toLowerCase().includes('ktm')) {
                setFileKTM([
                  {
                    uid: '-1',
                    name: 'Existing KTM',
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

  const proposalUploadProps: UploadProps = {
    name: 'file',
    maxCount: 1,
    action: 'http://localhost:3077/v1/pengajuan/lampiran/upload',
    method: 'post',
    fileList: fileProposal,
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

      setFileProposal([file]);
      return true;
    },
    onChange(info) {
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
      setFileProposal([]);
    },
  };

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
    const formData = new FormData();
    formData.append('tipe_suratId', 'ak15');
    formData.append('information', JSON.stringify(values));
    formData.append('listLampiran', listLampiran.toString());

    const axios = new AxiosService();
    const response = await axios.post('/v1/pengajuan', formData);

    if (!response.status) {
      throw new Error('Upload failed');
    }

    message.success('Form submitted successfully');
    setFileProposal([]);
    setFileKTM([]);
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
    // >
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
          title="Isi Form PKL"
          initialValues={stepData}
          onFinish={onFinish}
          onFinishFailed={onFinishFailed}
        >
          <p>
            Yth. Mahasiswa
            <br />
            Fakultas Sains dan Matematika Undip
            <br />
            Sehubungan dengan layanan permohonan surat pengantar magang/ PKL/ KP/ TA/ Ethical
            Clearance di Lingkungan Fakultas Sains dan Matematika Universitas Diponegoro, Bersama
            ini diinformasikan kepada mahasiswa sebagai berikut :<br />
            1. Mahasiswa (Pemohon) mengisi lengkap formulir ini. Siapkan lampiran File Scan KTM dan
            File Proposal.
            <br />
            2. Setelah mengisi formulir dan submit, Silahkan anda cetak hasil input di form ini.
            <br />
            4. Silahkan proses Dokumen AK.015 dengan tandatangan lengkap
            <br />
            5. Berkas AK.015 lengkap (ttd) beserta lampirannya dikumpulkan ke Halaman selanjutnya
            (tetap akan tersimpan)
            <br />
            6. Cek berkala halaman dasbor anda, apabila telah selesai dapat di-download
            <br />
            7. Selesai
            <br />
            Demikian, semoga bermanfaat.
            <br />
          </p>
          <Card title="Data Akademik" className={styles.card} bordered={false}>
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
                  label={fieldLabels.semester}
                  name="semester"
                  tooltip="Anda saat ini semester berapa ?"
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
                  label={fieldLabels.SKS}
                  name="sks"
                  tooltip="Tuliskan jumlah SKS yang sudah anda tempuh hingga saat ini (cek di Transkrip Terbaik pada akun SIAP)"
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
                <ProFormSelect
                  label={fieldLabels.departemen}
                  name="Departemen"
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
            </Row>
            <Row gutter={16}>
              <Col lg={6} md={12} sm={24}>
                <ProFormSelect
                  label={fieldLabels.prodi}
                  name="Prodi"
                  rules={[
                    {
                      required: true,
                      message: 'Mohon dipilih',
                    },
                  ]}
                  options={[
                    {
                      label: 'Matematika',
                      value: 'Matematika',
                    },
                    {
                      label: 'Biologi',
                      value: 'Biologi',
                    },
                    {
                      label: 'Kimia',
                      value: 'Kimia',
                    },
                    {
                      label: 'Fisika',
                      value: 'Fisika',
                    },
                    {
                      label: 'Statistika',
                      value: 'Statistika',
                    },
                    {
                      label: 'Informatika',
                      value: 'Informatika',
                    },
                    {
                      label: 'Bioteknologi',
                      value: 'Bioteknologi',
                    },
                    {
                      label: 'Magister Matematika',
                      value: 'Magister Matematika',
                    },
                    {
                      label: 'Magister Biologi',
                      value: 'Magister Biologi',
                    },
                    {
                      label: 'Magister Kimia',
                      value: 'Magister Kimia',
                    },
                    {
                      label: 'Magister Fisika',
                      value: 'Magister Fisika',
                    },
                    {
                      label: 'Doktor Sains dan Matematika',
                      value: 'Doktor Sains dan Matematika',
                    },
                    {
                      label: 'Profesi Fisikawan Medik',
                      value: 'Profesi Fisikawan Medik',
                    },
                  ]}
                  placeholder="Pilih Program Studi"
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
                  span: 24,
                }}
                sm={24}
              >
                <ProFormSelect
                  label={fieldLabels.jenjang}
                  name="jenjang"
                  rules={[
                    {
                      required: true,
                      message: 'Mohon dipilih',
                    },
                  ]}
                  options={[
                    {
                      label: 'S1',
                      value: 'S1',
                    },
                    {
                      label: 'S2',
                      value: 'S2',
                    },
                    {
                      label: 'S3',
                      value: 'S3',
                    },
                    {
                      label: 'Profesi',
                      value: 'Profesi',
                    },
                  ]}
                  placeholder="Pilih Jenjang"
                />
              </Col>
            </Row>
          </Card>
          <Card title="Keperluan" className={styles.card} bordered={false}>
            <Row gutter={16}>
              <Col lg={24} md={24} sm={24}>
                <ProFormText
                  label={fieldLabels.alamat}
                  name="Alamat"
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
            </Row>
            <Row gutter={16}>
              <Col lg={6} md={12} sm={24}>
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
              <Col
                xl={{
                  span: 6,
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
                <ProFormSelect
                  label={fieldLabels.pengatar_untuk}
                  name="pengatar_untuk"
                  rules={[
                    {
                      required: true,
                      message: 'Silahkan dipilih',
                    },
                  ]}
                  options={[
                    {
                      label: 'Survei',
                      value: 'Survei',
                    },
                    {
                      label: 'Praktek Kerja Lapangan (PKL)',
                      value: 'PKL',
                    },
                    {
                      label: 'Kerja Praktik (KP)',
                      value: 'KP',
                    },
                    {
                      label: 'Penelitian Tugas Akhir',
                      value: 'penelitian tugas akhir',
                    },
                    {
                      label: 'Magang',
                      value: 'Magang',
                    },
                    {
                      label: 'Ethical Clearance',
                      value: 'Ethical Clearance',
                    },
                  ]}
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
                  label={fieldLabels.tujuan_surat}
                  tooltip="Tuliskan pihak yang dituju, bisa sebut Nama atau Kepala/ Pimpinan Instansi"
                  name="tujuan_surat"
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
                <ProFormText
                  label={fieldLabels.jabatan}
                  tooltip="Tuliskan jabatan pihak yang dituju. Pihak yang akan dikirimi surat tersebut jabatan sebagai apa ?"
                  name="jabatan"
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
                  label={fieldLabels.nama_instansi}
                  tooltip="Tuliskan nama Instansi lengkap, minimalisir singkatan."
                  name="instansi"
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
              <Col lg={24} md={24} sm={24}>
                <ProFormText
                  label={fieldLabels.alamat_instansi}
                  name="alamat_instansi"
                  tooltip="Tuliskan alamat instansi yang dituju secara lengkap. Upayakan standar alamat POS."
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
              <Col lg={24} md={24} sm={24}>
                <ProFormText
                  label={fieldLabels.judul}
                  name="judul"
                  tooltip="Tuliskan Judul / Tema Penelitian/ KP/ PKL/ Survey/ Magang"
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
              <Col xl={6} lg={8} md={12} sm={24}>
                <ProFormText
                  label={fieldLabels.nama_dosen_pembimbing}
                  tooltip="Nama dan Gelar Lengkap"
                  name="nama_dosen_pembimbing"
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
                  label={fieldLabels.nip_dosen_pembimbing}
                  tooltip="Silahkan lihat website Prodi anda"
                  name="nip_dosen_pembimbing"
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
              <Col xl={6} lg={8} md={24} sm={24}>
                <ProFormSelect
                  label={fieldLabels.dosen_koordinator}
                  name="dosen_koordinator"
                  tooltip="Disesuaikan dengan ketentuan di Prodi. Koordinator KP/PKL/TA yang ditunjuk khusus oleh Prodi atau Kepala Laboratorium terkait tema/ judul anda."
                  rules={[
                    {
                      required: true,
                      message: 'Mohon dipilih',
                    },
                  ]}
                  options={[
                    {
                      label: 'Kepala Laboratorium',
                      value: 'Kepala Laboratorium',
                    },
                    {
                      label: 'Koordinator KP',
                      value: 'Koordinator KP',
                    },
                    {
                      label: 'Koordinator PKL',
                      value: 'Koordinator PKL',
                    },
                    {
                      label: 'Koordinator Tugas Akhir',
                      value: 'Koordinator Tugas Akhir',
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
                  label={fieldLabels.nama_dosen_koordinator}
                  tooltip="Tuliskan nama lengkap dengan gelar"
                  name="nama_dosen_koordinator"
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
                  label={fieldLabels.nip_dosen_koordinator}
                  name="nip_dosen_koordinator"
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
              <Col xl={6} lg={8} md={24} sm={24}>
                <ProFormText
                  label={fieldLabels.nama_kaprodi}
                  tooltip="Tuliskan nama lengkap dengan Gelar Ketua Program Studi anda saat ini"
                  name="nama_kaprodi"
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
                  label={fieldLabels.nip_kaprodi}
                  tooltip="Tuliskan nama Instansi lengkap, minimalisir singkatan."
                  name="nip_kaprodi"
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
                <ProFormDatePicker
                  label={fieldLabels.tanggal}
                  tooltip="Tuliskan tanggal hari kerja (dinas). Jangan hari libur."
                  name="tanggal"
                  rules={[
                    {
                      required: true,
                      message: 'Mohon diisi',
                    },
                  ]}
                  placeholder="Pilih tanggal"
                />
              </Col>
            </Row>
          </Card>
          <Card title="Upload Berkas" className={styles.card} bordered={false}>
            <Row gutter={16}>
              <Col xl={6} lg={8} sm={24}>
                <p>
                  File Proposal
                  <br />
                  Format PDF maksimum size file 100 MB
                </p>
                <Form.Item label="Upload Proposal" required tooltip="File PDF maksimum size 100MB">
                  <Upload {...proposalUploadProps}>
                    <Button icon={<UploadOutlined />}>Select Proposal</Button>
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
                  File KTM
                  <br />
                  Scan / foto / PDF Kartu Tanda Mahasiswa (KTM) yang masih aktif
                </p>
                <Form.Item label="Upload KTM" required tooltip="JPG/PNG/PDF maksimum size 5MB">
                  <Upload {...ktmUploadProps}>
                    <Button icon={<UploadOutlined />}>Select KTM</Button>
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
                  message.success("Pengajuan PKl Berhasil diserahkan ke Fakultas")
                } else {
                  message.error("Pengajuan PKl Gagal diserahkan ke Fakultas")
                }
              } catch (err) {
                console.log(err)
              }
            }


          }}
        >
          <Alert
            message="Intruksi Penting"
            description="Silakan tinjau informasi Anda di bawah ini, lalu unduh, cetak, dan tandatangani formulir aplikasi surat pengantar Anda sebelum mengunggahnya."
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
                  Lihat AK.15
                </Button>
              </Col>
            </Row>

            <Modal
              title="PDF AK.15"
              open={isModalPDFloadVisible}
              onCancel={handleCancelPDF}
              width={1000}
              footer={null}
            >
              {detailData && (
                <PDFViewer width="100%" height="1000px">
                  <AK15 formData={detailData} />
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
                  <Card title="Data Akademik">
                    <Descriptions column={2}>
                      <Descriptions.Item label="Nama">{detailData.nama}</Descriptions.Item>
                      <Descriptions.Item label="NIM">{detailData.nim}</Descriptions.Item>
                      <Descriptions.Item label="Semester">{detailData.semester}</Descriptions.Item>
                      <Descriptions.Item label="IPK">{detailData.ipk}</Descriptions.Item>
                      <Descriptions.Item label="SKS">{detailData.sks}</Descriptions.Item>
                      <Descriptions.Item label="Departemen">
                        {detailData.Departemen}
                      </Descriptions.Item>
                      <Descriptions.Item label="Program Studi">
                        {detailData.Prodi}
                      </Descriptions.Item>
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
                      <Descriptions.Item label="Nama Instansi">
                        {detailData.instansi}
                      </Descriptions.Item>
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
                      document={<AK15 formData={detailData} />}
                      fileName="surat-pengantar.pdf"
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
                  Pengajuan Surat anda sedang di proses fakultas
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
      </StepsForm >
    </PageContainer >
  );
};
export default FormPKL;
