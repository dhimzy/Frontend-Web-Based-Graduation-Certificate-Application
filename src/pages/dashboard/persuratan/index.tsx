import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { Card, Table, Row, Col } from "antd";
import { GridContent } from '@ant-design/pro-components';
import axios from 'axios';
import { API } from '@/services/persuratan/api';
import { AxiosService } from '@/utils/axios';
import { PaginationParams } from '@/utils/data';
import { Link } from '@umijs/max';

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
  userId = '24060121120005' // Default value, should be passed as prop in production
}) => {
  const [data, setData] = useState<SuratData[]>([]);
  const [isLoading, setIsLoading] = useState(loading);
  const [pagination, setPagination] = useState<PaginationParams>({
    page: 1,
    size: 5
  });
  const [total, setTotal] = useState(0);

  const columns = [
    {
      title: 'No',
      render: (_: any, __: any, index: number) => (pagination.page - 1) * pagination.size + index + 1,
    },
    {
      title: 'No Surat',
      dataIndex: 'no_surat',
      key: 'no_surat',
    },
    {
      title: 'Perihal',
      dataIndex: 'perihal',
      key: 'perihal',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
    },
    {
      title: 'Aksi',
      key: 'action',
      dataIndex: 'id',
      render: (id: number) => (
        <Link to={`/surat/detail-pengajuan/${id}`}>View</Link>
      ),
    },
  ];

  const fetchData = async (params: PaginationParams) => {
    try {
      setIsLoading(true);

      const axios = new AxiosService();
      const response = await axios.get<ApiResponse>(
        `http://localhost:3077/v1/pengajuan/pemohon/${userId}`,
        {
          params: {
            page: params.page,
            size: params.size,
          },
        }
      );
      setData(response.data.data);
      setTotal(response.data.totalItems);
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
      <Row gutter={16} className="mb-4">
        <Col span={12}>
          <Card>
            <h3>Total Pengajuan</h3>
            <p>{total}</p>
          </Card>
        </Col>
        <Col span={12}>
          <Card>
            <h3>Total Pengajuan</h3>
            <p>{total}</p>
          </Card>
        </Col>
      </Row>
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
