import { SuratData } from "@/services/persuratan/api";
import { AxiosService } from "@/utils/axios";
import { PaginationParams } from "@/utils/data";
import { Table, Tag } from "antd";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { Link } from '@umijs/max';
import { useAccess } from "@umijs/max";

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
  const access = useAccess();
  const [pagination, setPagination] = useState<PaginationParams>({
    page: 1,
    size: 5
  });
  const [total, setTotal] = useState(0);


  const getLink = (id: string) => {
    console.log(access)
    if (access.canVerif) {
      return <Link to={`/surat/surat-masuk/${id}`}>View</Link>;
    } else if (access.canDisposisi) {
      if (access.isSpvAka) {
        return <Link to={`/surat-masuk/spv/${id}`}>View</Link>;
      }
      return <Link to={`/surat-masuk/disposisi/${id}`}>View</Link>;
    } else {
      return null; // or return a default link or message if needed
    }
  };


  const columns = [
    {
      title: 'No',
      render: (_: any, __: any, index: number) => (pagination.page - 1) * pagination.size + index + 1,
    },
    {
      title: 'Surat',
      dataIndex: 'id_surat',
      key: 'surat',
    },
    {
      title: 'Tanggal Disposisi',
      dataIndex: 'createdAt',
      key: 'tanggal_pengajuan',
    },

    {
      title: 'Aksi',
      key: 'action',
      dataIndex: 'id',
      render: (id: string) => getLink(id)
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
        role = 2
      } else if (access.isWd1) {
        role = 6
      } else if (access.isPetugasTu) {
        role = 4
      } else if (access.isKtu) {
        role = 8
      }

      const response = await axios.post<any>(
        `/v1/pengajuan/role`,
        {
          role: role
        },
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
