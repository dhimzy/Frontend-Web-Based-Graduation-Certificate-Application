import { StepDataType } from '@/pages/form/step-form/data';
import { AxiosService } from '@/utils/axios';
import { EyeOutlined, UploadOutlined } from '@ant-design/icons';
import { PageContainer, ProForm, ProFormDatePicker, ProFormDateYearRangePicker, ProFormSelect, ProFormText, StepsForm } from '@ant-design/pro-components';
import { Alert, Button, Card, Col, Form, FormInstance, message, Modal, Row, Space, Spin, Upload, UploadFile, UploadProps } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import useStyles from '../../../form/advanced-form/style.style';
import { SuratMasuk } from '@/utils/data';
import SRBDetailDescriptions from '@/pages/components/SRBDetailData';
import { PDFDownloadLink, PDFViewer } from '@react-pdf/renderer';
import { generatePDF } from '@/helper/helper';
import PDFStatusViewer from '@/components/PDF/viewer';

type InternalNamePath = (string | number)[];

interface DetailData {
  nama?: string;
  nim?: string;
  tempat_lahir?: string;
  tanggal_lahir?: string;
  kontak?: string;
  tahun_akademik?: string;
  Departemen?: string;
  semester?: string;
  IPK?: string;
  IPS?: string;
  nama_beasiswa?: string;
}

interface ErrorField {
  name: InternalNamePath;
  errors: string[];
}

const fieldLabels = {
  name: 'Nama',
  nim: 'NIM',
  tempat_lahir: 'Tempat Lahir',
  tanggal_lahir: 'Tanggal Lahir',
  kontak: 'Kontak',
  tahun_akademik: 'Tahun Akademik Terdaftar sebagai Mahasiswa FSM Undip',
  Departemen: 'Departemen',
  semester: 'Semester',
  IPK: 'IPK',
  IPS: 'IPS',
  nama_beasiswa: 'Nama Beasiswa',
};

const FormRekomendasiBeasiswa: React.FC<Record<string, any>> = () => {
  const { styles } = useStyles();
  const [error, setError] = useState<ErrorField[]>([]);
  const [fileProposal, setFileProposal] = useState<UploadFile[]>([]);
  const [listLampiran, setListLampiran] = useState<string[]>([]);
  const [existingApplication, setExistingApplication] = useState<SuratMasuk>();
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [detailData, setDetailData] = useState<DetailData>(null);

  const [stepData, setStepData] = useState<StepDataType>({
    payAccount: 'ant-design@alipay.com',
    receiverAccount: 'test@example.com',
    receiverName: 'Alex',
    amount: '500',
    receiverMode: 'alipay',
  });

  const formRef = useRef<FormInstance>();

  useEffect(() => {
    if (existingApplication) {
      setCurrent(2);
    }
  }, [existingApplication]);

  const mapExistingApplicationToForm = (existingApplication: SuratMasuk | null) => {
    if (!existingApplication) {
      return null;
    }

    try {
      const parsedInfo: DetailData = JSON.parse(existingApplication.information || '{}');

      const formData = {
        nama: parsedInfo.nama || '',
        nim: parsedInfo.nim || '',
        tempat_lahir: parsedInfo.tempat_lahir || '',
        tanggal_lahir: parsedInfo.tanggal_lahir || '',
        kontak: parsedInfo.kontak || '',
        tahun_akademik: parsedInfo.tahun_akademik || '',
        Departemen: parsedInfo.Departemen || '',
        semester: parsedInfo.semester || '',
        IPK: parsedInfo.IPK || '',
        IPS: parsedInfo.IPS || '',
        nama_beasiswa: parsedInfo.nama_beasiswa || '',
      };

      return formData;
    } catch (error) {
      console.error('Error mapping existing application:', error);
      return null;
    }
  };

  const checkExistingApplication = async () => {
    try {
      const axios = new AxiosService();
      const getMahasiswa = await axios.get('/v1/role/mahasiswa');
      if (getMahasiswa) {
        const response = await axios.get(`/v1/pengajuan/pemohon/${getMahasiswa.data.data.nim}`);
        const result = response.data.data.find(
          (app) => app.tipe_suratId === 'srb' && ['MENUNGGU_VERIFIKASI_SUPERVISOR_AKADEMIK', 'MENUNGGU_VERIFIKASI_WAKIL_DEKAN_1', 'MENUNGGU_VERIFIKASI_PETUGAS_AKADEMIK', 'PERLU_DIREVISI_UPA'].includes(app.status),
        );

        if (result) {
          console.log('Found existing application:', result);
          setExistingApplication(result);
          setCurrent(2);

          const mappedFormData = mapExistingApplicationToForm(result);
          if (mappedFormData) {
            setDetailData(mappedFormData);
            formRef.current?.setFieldsValue(mappedFormData);

            if (result.listLampiran) {
              const attachments = result.listLampiran.split(',');
              setListLampiran(attachments);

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
              });
            }
          }
        }
      }
    } catch (error) {
      console.error(error);
      message.error('Gagal memeriksa pengajuan yang ada');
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
    action: 'http://localhost:8080/v1/pengajuan/lampiran/upload',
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

        if (info.file.response.status === 200) {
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

  const onFinish = async (values: Record<string, any>) => {
    setDetailData(values);
    handleNext();
  };

  const onFinishFailed = (errorInfo: any) => {
    setError(errorInfo.errorFields);
  };

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  const handleNext = () => {
    setCurrent(current + 1);
  };

  const handleFormSubmission = async () => {
    try {
      const formData = new FormData();
      formData.append('tipe_suratId', 'srb');
      formData.append('information', JSON.stringify(detailData));
      formData.append('listLampiran', listLampiran.toString());

      const axios = new AxiosService();
      const response = await axios.post('/v1/pengajuan', formData);

      if (response.status === 201) {
        message.success('Pengajuan Rekomendasi Beasiswa berhasil diserahkan ke Fakultas');
        setExistingApplication(response.data.data);
        handleNext();
      } else {
        message.error('Pengajuan Rekomendasi Beasiswa gagal diserahkan ke Fakultas');
      }
    } catch (err) {
      console.error(err);
      message.error('Terjadi kesalahan saat mengirim pengajuan');
    }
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

  return (
    <PageContainer style={{ width: '90%' }}>
      <StepsForm
        current={current}
        onCurrentChange={(value) => {
          if (existingApplication && value < 2) {
            message.info('Pengajuan sudah dalam proses');
            return;
          }
          setCurrent(value);
        }}
        containerStyle={{ maxWidth: window.innerWidth > 768 ? '100%' : '80%' }}
      >
        <StepsForm.StepForm
          formRef={formRef}
          title="Isi Form Rekomendasi Beasiswa"
          initialValues={stepData}
          onFinish={onFinish}
          onFinishFailed={onFinishFailed}
          style={{
            maxWidth: window.innerWidth > 768 ? '100%' : '70%',
            padding: '0 8px',
            margin: '0'
          }}
        >
          <p>
            Yth. Mahasiswa<br />
            Fakultas Sains dan Matematika Undip<br />
            Sehubungan dengan layanan permohonan surat keterangan beasiswa di Lingkungan Fakultas Sains dan Matematika Universitas Diponegoro, bersama ini diinformasikan kepada mahasiswa sebagai berikut :<br />
            1. Mahasiswa (Pemohon) mengisi lengkap formulir ini.<br />
            2. Setelah mengisi formulir dan memastikan data benar, submit formulir.<br />
            3. Cek berkala halaman dasbor Anda, apabila status telah selesai maka Surat Rekomendasi Beasiswa dapat Anda download<br />
            4. Selesai<br />
            Demikian, semoga bermanfaat.<br />
          </p>
          <Card title="Data Mahasiswa" className={styles.card} bordered={false}>
            <Row gutter={16}>
              <Col span={24} sm={24} md={12} lg={6}>
                <ProFormText
                  label={fieldLabels.name}
                  name="nama"
                  rules={[{ required: true, message: 'Mohon diisi' }]}
                  placeholder=""
                />
              </Col>
              <Col span={24} xl={{ span: 6, offset: 2 }} lg={{ span: 8 }} md={{ span: 12 }} sm={24}>
                <ProFormText
                  label={fieldLabels.nim}
                  name="nim"
                  rules={[{ required: true, message: 'Mohon diisi' }]}
                  placeholder=""
                />
              </Col>
              <Col span={24} xl={{ span: 8, offset: 2 }} lg={{ span: 10 }} md={{ span: 24 }} sm={24}>
                <ProFormText
                  label={fieldLabels.tempat_lahir}
                  name="tempat_lahir"
                  rules={[{ required: true, message: 'Mohon diisi' }]}
                  placeholder=""
                />
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={24} sm={24} lg={6} md={12}>
                <ProFormDatePicker
                  label={fieldLabels.tanggal_lahir}
                  name="tanggal_lahir"
                  rules={[{ required: true, message: 'Mohon diisi' }]}
                  placeholder=""
                />
              </Col>
              <Col span={24} xl={{ span: 6, offset: 2 }} lg={{ span: 8 }} md={{ span: 12 }} sm={24}>
                <ProFormText
                  label={fieldLabels.kontak}
                  name="kontak"
                  tooltip="Tuliskan nomor kontak aktif (Telp/Hp/ Whatsapp) yang dapat dihubungi petugas"
                  rules={[{ required: true, message: 'Mohon diisi' }]}
                />
              </Col>
            </Row>
          </Card>
          <Card title="Data Akademik" className={styles.card} bordered={false}>
            <Row gutter={16} align="bottom">
              <Col span={24} lg={6} md={12} sm={24}>
                <ProFormDateYearRangePicker
                  label={fieldLabels.tahun_akademik}
                  name="tahun_akademik"
                  tooltip="Contoh: 2021/2022"
                  rules={[{ required: true, message: 'Mohon diisi' }]}
                />
              </Col>
              <Col span={24} xl={{ span: 6, offset: 2 }} lg={{ span: 10 }} md={{ span: 24 }} sm={24}>
                <ProFormSelect
                  label={fieldLabels.Departemen}
                  name="Departemen"
                  rules={[{ required: true, message: 'Mohon dipilih' }]}
                  options={[
                    { label: 'Matematika', value: 'Matematika' },
                    { label: 'Biologi', value: 'Biologi' },
                    { label: 'Kimia', value: 'Kimia' },
                    { label: 'Fisika', value: 'Fisika' },
                    { label: 'Statistika', value: 'Statistika' },
                    { label: 'Informatika', value: 'Informatika' },
                    { label: 'Doktor Sains dan Matematika', value: 'Doktor Sains dan Matematika' },
                  ]}
                  placeholder="Pilih Jurusan"
                />
              </Col>
              <Col span={24} xl={{ span: 6, offset: 2 }} lg={{ span: 8 }} md={{ span: 12 }} sm={24}>
                <ProFormText
                label={fieldLabels.semester}
                name="semester"
                rules={[{ required: true, message: 'Mohon diisi' }]}
                placeholder=""
              />
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={24} lg={6} md={12} sm={24}>
              <ProFormText
                label={fieldLabels.IPK}
                name="IPK"
                rules={[{ required: true, message: 'Mohon diisi' }]}
                placeholder=""
              />
            </Col>
            <Col span={24} xl={{ span: 6, offset: 2 }} lg={{ span: 8 }} md={{ span: 12 }} sm={24}>
              <ProFormText
                label={fieldLabels.IPS}
                name="IPS"
                rules={[{ required: true, message: 'Mohon diisi' }]}
                placeholder=""
              />
            </Col>
            <Col span={24} xl={{ span: 6, offset: 2 }} lg={{ span: 8 }} md={{ span: 12 }} sm={24}>
              <ProFormText
                label={fieldLabels.nama_beasiswa}
                name="nama_beasiswa"
                rules={[{ required: true, message: 'Mohon diisi' }]}
                placeholder=""
              />
            </Col>
          </Row>
        </Card>
        <Card title="Lampiran Berkas Pendukung (Opsional)" className={styles.card} bordered={false}>
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item label="Upload Berkas Pendukung" tooltip="File PDF maksimum size 100MB">
                <Upload {...proposalUploadProps}>
                  <Button icon={<UploadOutlined />}>Select File</Button>
                </Upload>
              </Form.Item>
            </Col>
          </Row>
        </Card>
      </StepsForm.StepForm>

      <StepsForm.StepForm
        title="Tinjau Kembali Isian Formulir"
        style={{
          maxWidth: '80%',
          padding: '0 8px',
          margin: '0'
        }}
        onFinish={handleFormSubmission}
      >
        <Alert
          message="Instruksi Penting"
          description="Silakan tinjau informasi Anda di bawah ini, submit formulir jika data sudah benar."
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
          </Row>

          <Modal
            title="Detail Surat"
            open={isModalVisible}
            onCancel={handleCancel}
            width={1000}
            footer={null}
          >
            {detailData && <SRBDetailDescriptions detailData={detailData} />}
          </Modal>
        </Card>
      </StepsForm.StepForm>

      <StepsForm.StepForm
        title="Sedang diproses Fakultas"
        style={{
          maxWidth: window.innerWidth > 768 ? '100%' : '70%',
          margin: '0 auto',
          padding: '24px'
        }}
      >
        <Card>
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <Spin size="large" />
            </div>
          ) : existingApplication ? (
            <>
              <div style={{ minHeight: '200px' }}>
                <Space
                  direction="vertical"
                  style={{
                    width: '100%',
                    marginBottom: '24px'
                  }}
                >
                  {/* <Alert
                    message="Pengajuan Sedang Diproses"
                    description={`Status: ${existingApplication.status.replace(/_/g, ' ')}`}
                    type="info"
                    showIcon
                  /> */}
                  <p>Pengajuan Surat anda sedang di proses fakultas</p>
                  {existingApplication.keterangan_surat && (
                    <Alert
                      message="Keterangan"
                      description={existingApplication.keterangan_surat}
                      type="warning"
                      showIcon
                    />
                  )}
                </Space>
              </div>

              <Button
                type="default"
                icon={<EyeOutlined />}
                size="large"
                onClick={() => {
                  if (existingApplication?.id) {
                    window.location.href = `/surat/detail-pengajuan/${existingApplication.id}`;
                  } else {
                    message.error('ID pengajuan tidak ditemukan');
                  }
                }}
              >
                Lihat Detail
              </Button>
            </>
          ) : (
            <Alert
              message="Error"
              description="Tidak dapat memuat data pengajuan"
              type="error"
              showIcon
            />
          )}
        </Card>
      </StepsForm.StepForm>
    </StepsForm>
  </PageContainer>
);
};

export default FormRekomendasiBeasiswa;