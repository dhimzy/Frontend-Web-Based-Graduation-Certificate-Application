import { formatTanggal } from '@/pages/components/FormatTanggalUmumIndo';
import { getStatusTag } from '@/pages/components/StatusTag';
import { AxiosService } from '@/utils/axios';
import { PaginationParams } from '@/utils/data';
import { GridContent } from '@ant-design/pro-components';
import { Link, useAccess } from '@umijs/max';
import { Card, Table } from 'antd';
import type { FC } from 'react';
import { useEffect, useState } from 'react';

interface DashboardPersuratanProps {
  loading?: boolean;
  userId?: string;
}

interface SuratData {
  id: string;
  no_surat: string;
  perihal: string;
  status: string;
}

interface ApiResponse {
  data: SuratData[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
}

const DashboardPersuratan: FC<DashboardPersuratanProps> = ({
  loading = false,
  userId = '24060121120005', // Default value, should be passed as prop in production
}) => {
  const [data, setData] = useState<SuratData[]>([]);
  const [dataDasbor, setDataDasbor] = useState<any>([]);
  const [dataDasborSuratKeluar, setDataDasborSuratKeluar] = useState<any>([]);
  const [isLoading, setIsLoading] = useState(loading);
  const [pagination, setPagination] = useState<PaginationParams>({
    page: 1,
    size: 5,
  });
  const [total, setTotal] = useState(0);
  const access = useAccess();

  const columns = [
    {
      title: 'No',
      render: (_: any, __: any, index: number) =>
        (pagination.page - 1) * pagination.size + index + 1,
    },
    {
      title: 'No Surat',
      dataIndex: 'id',
      key: 'no_surat',
    },
    {
      // sorting tipe surat berdasarkan abjad A-Z (pertama klik), abjad Z-A (kedua klik)
      title: 'Perihal',
      dataIndex: ['tipe_surat', 'nama_surat'],
      key: 'perihal',
      sorter: (a, b) => a.tipe_surat.nama_surat.localeCompare(b.tipe_surat.nama_surat),
    },
    {
      // sorting tanggal berdasarkan waktu terbaru (pertama klik), waktu terlama (kedua klik)
      title: 'Tanggal Kirim',
      dataIndex: 'createdAt',
      render: (tanggal: string) => formatTanggal(tanggal),
      sorter: (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status),
    },
    {
      title: 'Aksi',
      key: 'action',
      dataIndex: 'id',
      render: (id: number) => <Link to={`/surat/detail-pengajuan/${id}`}>Detail</Link>,
    },
  ];

  const dashboardColumns = [
    {
      title: 'No',
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: 'Kode Surat',
      dataIndex: ['tipe_surat'],
      key: 'kode_surat',
    },
    {
      title: 'Jenis Surat',
      dataIndex: 'nama_surat',
      key: 'nama_surat',
    },
    {
      title: 'Jumlah Pengajuan',
      dataIndex: 'jumlah',
      key: 'jumlah',
    },
  ];

  const fetchData = async (params: PaginationParams) => {
    try {
      setIsLoading(true);

      const axios = new AxiosService();
      const getMahasiswa: any = await axios.get('/v1/role/mahasiswa');
      // Replace '12345' with actual NIM from user context/session
      if (getMahasiswa) {
        const response = await axios.get<ApiResponse>(
          `/v1/pengajuan/pemohon/${getMahasiswa.data.data.nim}`,
          {
            params: {
              page: params.page,
              size: params.size,
            },
          },
        );
        setData(response.data.data);
        setTotal(response.data.totalItems);
      }

    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDataDasbor = async () => {
    try {
      setIsLoading(true);

      // get by role
      const axios = new AxiosService();
      const getPetugas: any = await axios.get('/v1/role/petugas');

      let role = 0;

      console.table(access);
      if (access.isDekan) {
        role = 5;
      } else if (access.isPetugasAka) {
        role = 9;
      } else if (access.isSpvAka) {
        role = 2;
      } else if (access.isWd1) {
        role = 6;
      } else if (access.isPetugasTu) {
        role = 4;
      } else if (access.isKtu) {
        role = 8;
      } else if (access.isDospem) {
        role = 21;
      } else if (access.isDosenKoordinator) {
        role = 22;
      } else if (access.isKaprodi) {
        role = 23;
      }
      else if (access.isAdminDep) {
        role = 24;
      }
      else if (access.isKadep) {
        role = 25;
      }

      if (getPetugas) {
        const response = await axios.get(`/v1/pengajuan/dasbor/${role}`);
        setDataDasbor(response.data.data);
        const responseSuratKeluar = await axios.get(`/v1/pengajuan/dasbor/surat-keluar/${role}`);
        setDataDasborSuratKeluar(responseSuratKeluar.data.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (access.isPemohon) {
      fetchData(pagination);
    } else {
      fetchDataDasbor();
    }
  }, [pagination.page, pagination.size, userId]);

  const handleTableChange = (paginate: any) => {
    setPagination({
      page: paginate.current,
      size: paginate.pageSize,
    });
  };

  return (
    <>
      {/* menampilkan data ke dalam tabel untuk mahasiswa */}
      {access.isPemohon ? ( 
        <GridContent>
          <Card title="Daftar Pengajuan Surat">
            <Table
              dataSource={data}
              columns={columns}
              loading={isLoading}
              rowKey="id"
              pagination={{
                total: total,
                pageSize: pagination.size,
                current: pagination.page,
                showSizeChanger: true,
                showTotal: (total) => `Total ${total} items`,
              }}
              onChange={handleTableChange}
            />
          </Card>
        </GridContent>
      ) : (
        // menampilkan data ke dalam tabel untuk petugas
        <GridContent style={{ gap: 24 }}>
          <Card title="Daftar Antrean Surat Masuk" style={{marginBottom: 5}}>
            <Table
              dataSource={dataDasbor}
              columns={dashboardColumns}
              loading={isLoading}
              rowKey={(record) => record.tipe_surat.id}
              pagination={false}
              onChange={handleTableChange}
            />
          </Card>
          <Card title="Daftar Antrean Surat Keluar">
            <Table
              dataSource={dataDasborSuratKeluar}
              columns={dashboardColumns}
              loading={isLoading}
              rowKey={(record) => record.tipe_surat.id}
              pagination={false}
              onChange={handleTableChange}
            />
          </Card>
        </GridContent>
      )}
    </>
  );
};

export default DashboardPersuratan;
