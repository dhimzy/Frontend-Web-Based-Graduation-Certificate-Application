import { DingdingOutlined } from '@ant-design/icons';
import { GridContent } from '@ant-design/pro-components';
import { Button, Card, Descriptions, Result, Steps } from 'antd';
import { Fragment } from 'react';
import useStyles from './index.style';

const { Step } = Steps;

export default () => {
  const { styles } = useStyles();
  const desc1 = (
    <div className={styles.title}>
      <div
        style={{
          margin: '8px 0 4px',
        }}
      >
        <span>Rini Rina</span>
        <DingdingOutlined
          style={{
            marginLeft: 8,
            color: '#00A0E9',
          }}
        />
      </div>
      <div>2016-12-12 12:32</div>
    </div>
  );
  const desc2 = (
    <div
      style={{
        fontSize: 12,
      }}
      className={styles.title}
    >
      <div
        style={{
          margin: '8px 0 4px',
        }}
      >
        <span>Joko Widodo</span>
        <a href="">
          <DingdingOutlined
            style={{
              color: '#00A0E9',
              marginLeft: 8,
            }}
          />
          <span>Follow Up</span>
        </a>
      </div>
    </div>
  );
  const content = (
    <>
      <Descriptions title="Nama Proyek">
        <Descriptions.Item label="ID Proyek">23421</Descriptions.Item>
        <Descriptions.Item label="Penanggung Jawab">Rini Rina</Descriptions.Item>
        <Descriptions.Item label="Waktu Berlaku">2016-12-12 ~ 2017-12-12</Descriptions.Item>
      </Descriptions>
      <br />
      <Steps progressDot current={1}>
        <Step
          title={
            <span
              style={{
                fontSize: 14,
              }}
            >
              Membuat Proyek
            </span>
          }
          description={desc1}
        />
        <Step
          title={
            <span
              style={{
                fontSize: 14,
              }}
            >
              Pemeriksaan Departemen
            </span>
          }
          description={desc2}
        />
        <Step
          title={
            <span
              style={{
                fontSize: 14,
              }}
            >
              Pemeriksaan Keuangan
            </span>
          }
        />
        <Step
          title={
            <span
              style={{
                fontSize: 14,
              }}
            >
              Selesai
            </span>
          }
        />
      </Steps>
    </>
  );
  const extra = (
    <Fragment>
      <Button type="primary">Kembali ke Daftar</Button>
      <Button>Lihat Proyek</Button>
      <Button>Cetak</Button>
    </Fragment>
  );
  return (
    <GridContent>
      <Card bordered={false}>
        <Result
          status="success"
          title="Pengiriman Berhasil"
          subTitle="Halaman hasil pengiriman digunakan untuk memberikan umpan balik mengenai serangkaian tugas yang telah diproses. Jika hanya operasi sederhana, gunakan umpan balik global Message. Area teks ini dapat menampilkan penjelasan tambahan sederhana, jika ada kebutuhan untuk menampilkan 'dokumen', area abu-abu di bawah ini dapat menyajikan konten yang lebih kompleks."
          extra={extra}
          style={{
            marginBottom: 16,
          }}
        >
          {content}
        </Result>
      </Card>
    </GridContent>
  );
};
