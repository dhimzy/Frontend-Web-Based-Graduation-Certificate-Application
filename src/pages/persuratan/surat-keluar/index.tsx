import { formatTanggal } from '@/pages/components/FormatTanggalUmumIndo';
import { getStatusTag } from '@/pages/components/StatusTag';
import { SuratData } from '@/services/persuratan/api';
import { AxiosService } from '@/utils/axios';
import { PaginationParams } from '@/utils/data';
import { Link, useAccess, useModel } from '@umijs/max';
import { Table, Tag } from 'antd';
import { useEffect, useState } from 'react';

const SuratKeluar = () => {
  const [data, setData] = useState<SuratData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { initialState } = useModel('@@initialState');
  const access = useAccess();
  const [pagination, setPagination] = useState<PaginationParams>({
    page: 1,
    size: 5,
  });
  const [total, setTotal] = useState(0);

  const getLink = (id: string) => {
    if (access.canVerifSuratKeluar) {
      return <Link to={`/surat-keluar/mtu/${id}`}>Detail</Link>;
    } else if (access.canProcess) {
      // return <Link to={`/surat-keluar/petugas/${id}`}>Detail</Link>;
      return <Link to={`/surat-keluar/mtu/${id}`}>Detail</Link>;
    } else if (access.canDisposisi) {
      return <Link to={`/surat-keluar/dekan/${id}`}>Detail</Link>;
    } else if (access.isPetugas) {
      return <Link to={`/surat-keluar/upa/${id}`}>Detail</Link>;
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
      title: 'Hal',
      dataIndex: 'hal',
      key: 'hal',
      render: (hal: string) => {
        return <p>{hal}</p>;
      },
    },
    {
      title: 'Tanggal Dibuat',
      dataIndex: 'createdAt',
      key: 'tanggal_surat',
      render: (tanggal: string) => formatTanggal(tanggal)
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
      } else if (access.isUPA) {
        role = 10;
      }
      console.log(role);

      // instead nip this is uuid
      const response = await axios.post<any>(
        `/v1/pengajuan/surat-keluar/role`,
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
      console.log(response);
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

export default SuratKeluar;
