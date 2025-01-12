import {
  FooterToolbar,
  PageContainer,
  ProForm,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-components';
import { Alert, Button, Card, Col, Descriptions, Divider, Popover, Result, Row, Statistic, message, Upload, UploadProps, UploadFile } from 'antd';
import React, { useRef, useState } from 'react';
import useStyles from '../../../form/advanced-form/style.style';
import { CloseCircleOutlined, UploadOutlined } from '@ant-design/icons';
import { AxiosService } from '@/utils/axios';

type InternalNamePath = (string | number)[];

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


const tableData = [
  {
    key: '1',
    workId: '00001',
    name: 'John Brown',
    department: 'New York No. 1 Lake Park',
  },
  {
    key: '2',
    workId: '00002',
    name: 'Jim Green',
    department: 'London No. 1 Lake Park',
  },
  {
    key: '3',
    workId: '00003',
    name: 'Joe Black',
    department: 'Sidney No. 1 Lake Park',
  },
];

interface ErrorField {
  name: InternalNamePath;
  errors: string[];
}

const FormPKL: React.FC<Record<string, any>> = () => {
  const { styles } = useStyles();
  const [error, setError] = useState<ErrorField[]>([]);
  const [fileList, setFileList] = useState<UploadFile[]>([])
  const axios = new AxiosService();

  const getErrorInfo = (errors: ErrorField[]) => {
    const errorCount = errors.filter((item) => item.errors.length > 0).length;
    if (!errors || errorCount === 0) {
      return null;
    }
    const scrollToField = (fieldKey: string) => {
      const labelNode = document.querySelector(`label[for="${fieldKey}"]`);
      if (labelNode) {
        labelNode.scrollIntoView(true);
      }
    };
    const errorList = errors.map((err) => {
      if (!err || err.errors.length === 0) {
        return null;
      }
      const key = err.name[0] as 'name' | 'url' | 'owner' | 'approver' | 'dateRange' | 'type';
      return (
        <li key={key} className={styles.errorListItem} onClick={() => scrollToField(key)}>
          <CloseCircleOutlined className={styles.errorIcon} />
          <div className={styles.errorMessage}>{err.errors[0]}</div>
          <div className={styles.errorField}>{fieldLabels[key]}</div>
        </li>
      );
    });
    return (
      <span className={styles.errorIcon}>
        <Popover
          title="表单校验信息"
          content={errorList}
          overlayClassName={styles.errorPopover}
          trigger="click"
          getPopupContainer={(trigger: HTMLElement) => {
            if (trigger && trigger.parentNode) {
              return trigger.parentNode as HTMLElement;
            }
            return trigger;
          }}
        >
          <CloseCircleOutlined />
        </Popover>
        {errorCount}
      </span>
    );
  };

  const props: UploadProps = {
    onRemove: (file) => {
      const index = fileList.indexOf(file);
      const newFileList = fileList.slice();
      newFileList.splice(index, 1);
      setFileList(newFileList);
    },
    beforeUpload: (file) => {
      setFileList([...fileList, file]);

      return false;
    },
    fileList,
  };

  const onFinish = async (values: Record<string, any>) => {
    setError([]);
    try {
      console.log(values)
      const data = {
        "pemohon"   : "24060121120005",
        "tipe_suratId" : "ak15",
        "information" : "{}"
    }
      await axios.post('/v1/pengajuan',data)
      // await fakeSubmitForm(values);
      message.success('Penambahan Surat berhasil');
    } catch (err: any) {
      console.log(err)
    }
  };
  const onFinishFailed = (errorInfo: any) => {
    setError(errorInfo.errorFields);
  };

  return (

    <ProForm
      layout="vertical"
      hideRequiredMark
      submitter={{
        render: (props, dom) => {
          return (
            <FooterToolbar>
              {getErrorInfo(error)}
              {dom}
            </FooterToolbar>
          );
        },
      }}
      initialValues={{
        members: tableData,
      }}
      onFinish={onFinish}
      onFinishFailed={onFinishFailed}
    >
      <PageContainer>
        <p>
          Yth. Mahasiswa<br />
          Fakultas Sains dan Matematika Undip<br />
          Sehubungan dengan layanan permohonan surat pengantar magang/ PKL/ KP/ TA/ Ethical Clearance di Lingkungan Fakultas Sains dan Matematika Universitas Diponegoro, Bersama ini diinformasikan kepada mahasiswa sebagai berikut :<br />
          1. Mahasiswa (Pemohon) mengisi lengkap formulir ini. Siapkan lampiran File Scan KTM dan File Proposal.<br />
          2. Setelah mengisi formulir dan submit, Silahkan anda cetak hasil input di form ini.<br />
          4. Silahkan proses Dokumen AK.015 dengan tandatangan lengkap<br />
          5. Berkas AK.015 lengkap (ttd) beserta lampirannya dikumpulkan ke Halaman selanjutnya (tetap akan tersimpan)<br />
          6. Cek berkala halaman dasbor anda, apabila telah selesai dapat di-download<br />
          7. Selesai<br />
          Demikian, semoga bermanfaat.<br />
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
            <Col
              xl={6}
              lg={8}
              md={12}
              sm={24}
            >
              <ProFormText
                label={fieldLabels.nama_dosen_pembimbing}
                tooltip="Nama dan Gelar Lengkap"
                name="Dosen Pembimbing"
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
                name="NIP Dosen Pembimbing"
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
            <Col
              xl={6}
              lg={8}
              md={24}
              sm={24}
            >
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
            <Col
              xl={6}
              lg={8}
              md={24}
              sm={24}
            >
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
        </Card>
        <Card title="Upload Berkas" className={styles.card} bordered={false}>
          <Row gutter={16}>
            <Col
              xl={6}
              lg={8}
              sm={24}
            >
              <p>
                File Proposal<br />
                Format PDF maksimum size file 100 MB
              </p>
              <Upload {...props} className={styles.upload}>
                <Button icon={<UploadOutlined />}>Pilih Proposal</Button>
              </Upload>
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
                File KTM<br />
                Scan / foto / PDF Kartu Tanda Mahasiswa (KTM) yang masih aktif
              </p>
              <Upload {...props} className={styles.upload}>
                <Button icon={<UploadOutlined />}>Pilih KTM</Button>
              </Upload>
            </Col>
          </Row>
        </Card>
      </PageContainer>
    </ProForm>
  );
};
export default FormPKL;
