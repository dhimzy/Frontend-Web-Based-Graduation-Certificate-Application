import { AxiosService } from '@/utils/axios';
import { CloseCircleOutlined, UploadOutlined } from '@ant-design/icons';
import {
  FooterToolbar,
  PageContainer,
  ProForm,
  ProFormDatePicker,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-components';
import { Button, Card, Col, message, Popover, Row, Upload, UploadFile, UploadProps } from 'antd';
import React, { useState } from 'react';
import useStyles from '../../../form/advanced-form/style.style';

type InternalNamePath = (string | number)[];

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

const FormSKL: React.FC<Record<string, any>> = () => {
  const { styles } = useStyles();
  const [error, setError] = useState<ErrorField[]>([]);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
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
      console.log(values);
      const data = {
        pemohon: '24060121140151',
        tipe_suratId: 'ak008',
        information: '{}',
      };
      await axios.post('/v1/pengajuan', data);
      // await fakeSubmitForm(values);
      message.success('Penambahan Surat berhasil');
    } catch (err: any) {
      console.log(err);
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
                name="tempat lahir"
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
                name="tanggal lahir"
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
        <Card title="Upload Berkas" className={styles.card} bordered={false}>
          <Row gutter={16}>
            <Col xl={6} lg={12} sm={24}>
              <p>
                <strong>File KTM</strong>
                <br />
                (Scan / foto / PDF Kartu Tanda Mahasiswa (KTM) yang masih aktif)
              </p>
              <Upload {...props} className={styles.upload}>
                <Button icon={<UploadOutlined />}>Upload KTM</Button>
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
                <strong>File Berita Acara Kelulusan</strong>
                <br />
                (Scan / foto / PDF berita acara kelulusan)
              </p>
              <Upload {...props} className={styles.upload}>
                <Button icon={<UploadOutlined />}>Upload Berita Acara Kelulusan</Button>
              </Upload>
            </Col>
          </Row>
          <Row gutter={16} style={{ marginTop: '24px' }}>
            <Col xl={6} lg={12} sm={24}>
              <p>
                <strong>File Berita Acara Ujian Sarjana</strong>
                <br />
                (Scan / foto / PDF berita acara ujian sarjana)
              </p>
              <Upload {...props} className={styles.upload}>
                <Button icon={<UploadOutlined />}>Upload Berita Acara Ujian Sarjana</Button>
              </Upload>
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
              <Upload {...props} className={styles.upload}>
                <Button icon={<UploadOutlined />}>Upload Daftar Prestasi Akademik</Button>
              </Upload>
            </Col>
          </Row>
        </Card>
      </PageContainer>
    </ProForm>
  );
};
export default FormSKL;
