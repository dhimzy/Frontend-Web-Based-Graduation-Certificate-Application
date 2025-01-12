import { SuratData } from "@/services/persuratan/api";
import { AxiosService } from "@/utils/axios";
import { PaginationParams } from "@/utils/data";
import { Table, Tag } from "antd";
import dayjs from "dayjs";
import { useEffect, useState } from "react";

const getStatusTag = (status: string) => {
  const statusConfig: Record<string, { color: string; text: string }> = {
    'DIAJUKAN': { color: 'blue', text: 'Diajukan' },
    'DIPROSES': { color: 'orange', text: 'Diproses' },
    'SELESAI': { color: 'green', text: 'Selesai' },
    'DITOLAK': { color: 'red', text: 'Ditolak' },
    'REVISI': { color: 'gold', text: 'Revisi' }
  };

  const config = statusConfig[status] || { color: 'default', text: status };
  return <Tag color={config.color}>{config.text}</Tag>;
};

const SuratMasuk = () => {
  const [data, setData] = useState<SuratData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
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
      title: 'Pemohon',
      dataIndex: 'nim_mahasiswa',
      key: 'pemohon',
    },
    {
      title: 'Surat',
      dataIndex: 'surat',
      key: 'surat',
    },
    {
      title: 'Tanggal Pengajuan',
      dataIndex: 'tanggal_pengajuan',
      key: 'tanggal_pengajuan',
    },
    {
      title: 'Tanggal Pengajuan',
      dataIndex: 'tanggal_pengajuan',
      key: 'tanggal_pengajuan',
      render: (date: string) => dayjs(date).format('DD MMMM YYYY'),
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
      render: (record: SuratData) => (
        <a onClick={() => console.log('View details:', record.id)}>View</a>
      ),
    },
  ];

  const fetchData = async (params: PaginationParams) => {
    try {
      setIsLoading(true);

      const axios = new AxiosService();
      const response = await axios.post<any>(
        `/v1/pengajuan/role`,
        {
          data: {
            role: 9
          },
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
  }, [pagination.page, pagination.size]);

  const handleTableChange = (paginate: any) => {
    setPagination({
      page: paginate.current,
      size: paginate.pageSize,
    });
  };

  return (<Table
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
  />)
}

export default SuratMasuk;
