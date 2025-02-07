import { formatTanggal } from '@/pages/components/FormatTanggalUmumIndo';
import { getStatusTag } from '@/pages/components/StatusTag';
import { AxiosService } from '@/utils/axios';
import { PaginationParams, SuratMasuk } from '@/utils/data';
import { SearchOutlined } from '@ant-design/icons';
import { Link, useAccess } from '@umijs/max';
import { Button, Input, Space, Table } from 'antd';
import { useEffect, useState } from 'react';

interface TableFilters {
  search: string;
  status: string;
  dateRange: [string, string] | null;
}

const SuratMasukPage = () => {
  const [data, setData] = useState<SuratMasuk[]>([]);
  const [filters, setFilters] = useState<TableFilters>({
    search: '',
    status: '',
    dateRange: null,
  });
  const [isLoading, setIsLoading] = useState(false);
  const access = useAccess();
  const [pagination, setPagination] = useState<PaginationParams>({
    page: 1,
    size: 5,
  });
  const [total, setTotal] = useState(0);

  const getLink = (id: string) => {
    console.log(access);
    if (access.canVerif) {
      return <Link to={`/surat/surat-masuk/${id}`}>Detail</Link>;
    } else if (access.canDisposisi) {
      if (access.isSpvAka) {
        return <Link to={`/surat-masuk/spv/${id}`}>Detail</Link>;
      }
      return <Link to={`/surat-masuk/disposisi/${id}`}>Detail</Link>;
    } else {
      return null; // or return a default link or message if needed
    }
  };

  const columns = [
    {
      title: 'No',
      render: (_: any, __: any, index: number) =>
        (pagination.page - 1) * pagination.size + index + 1,
    },
    {
      title: 'Surat',
      dataIndex: ['tipe_surat', 'nama_surat'],
      key: 'surat',
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search surat"
            value={selectedKeys[0]}
            onChange={e => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <Space>
            <Button onClick={() => confirm()} type="primary" icon={<SearchOutlined />}>
              Search
            </Button>
            <Button onClick={() => clearFilters()}>Reset</Button>
          </Space>
        </div>
      ),
      onFilter: (value, record) =>
        record.tipe_surat.nama_surat.toLowerCase().includes(value.toLowerCase()),
    },
    {
      title: 'Pengirim',
      dataIndex: ['mahasiswa', 'user', 'name'],
      key: 'mahasiswa',
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search pengirim"
            value={selectedKeys[0]}
            onChange={e => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <Space>
            <Button onClick={() => confirm()} type="primary" icon={<SearchOutlined />}>
              Search
            </Button>
            <Button onClick={() => clearFilters()}>Reset</Button>
          </Space>
        </div>
      ),
      onFilter: (value, record) =>
        record.mahasiswa.user.name.toLowerCase().includes(value.toLowerCase()),
    },
    {
      title: 'Tanggal Masuk',
      dataIndex: 'updatedAt',
      key: 'tanggal_pengajuan',
      render: (tanggal: string) => formatTanggal(tanggal)
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'Status',
      render: (status: string) => getStatusTag(status)
    },
    {
      title: 'Aksi',
      key: 'action',
      dataIndex: 'id',
      render: (id: string) => getLink(id),
    },
  ];

  const fetchData = async (params: PaginationParams) => {
    try {
      setIsLoading(true);

      const axios = new AxiosService();

      let role = 0;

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
      }

      const response = await axios.post<any>(
        `/v1/pengajuan/role`,
        {
          role: role,
        },
        {
          params: {
            page: params.page,
            size: params.size,
          },
        },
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

  return (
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
  );
};

export default SuratMasukPage;
