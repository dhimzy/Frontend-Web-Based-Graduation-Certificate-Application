import { formatTanggal } from '@/pages/components/FormatTanggalUmumIndo';
import { getStatusTag } from '@/pages/components/StatusTag';
import { AxiosService } from '@/utils/axios';
import { PaginationParams } from '@/utils/data';
import { GridContent } from '@ant-design/pro-components';
import { render } from '@testing-library/react';
import { Link } from '@umijs/max';
import { Card, Col, Row, Table } from 'antd';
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
  const [isLoading, setIsLoading] = useState(loading);
  const [pagination, setPagination] = useState<PaginationParams>({
    page: 1,
    size: 5,
  });
  const [total, setTotal] = useState(0);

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
      title: 'Perihal',
      dataIndex: ['tipe_surat', 'nama_surat'],
      key: 'perihal',
    },
    {
      title: 'Tanggal Kirim',
      dataIndex: 'createdAt',
      render: (tanggal: string) => formatTanggal(tanggal)
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status)
    },
    {
      title: 'Aksi',
      key: 'action',
      dataIndex: 'id',
      render: (id: number) => <Link to={`/surat/detail-pengajuan/${id}`}>Detail</Link>,
    },
  ];

  const fetchData = async (params: PaginationParams) => {
    try {
      setIsLoading(true);

      const axios = new AxiosService();
      const getMahasiswa = await axios.get('/v1/role/mahasiswa');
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

  useEffect(() => {
    fetchData(pagination);
  }, [pagination.page, pagination.size, userId]);

  const handleTableChange = (paginate: any) => {
    setPagination({
      page: paginate.current,
      size: paginate.pageSize,
    });
  };

  return (
    <GridContent>
      <Card>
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
  );
};

export default DashboardPersuratan;
