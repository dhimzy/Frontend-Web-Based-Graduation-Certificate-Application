<<<<<<< HEAD
import { PlusOutlined } from '@ant-design/icons';
import type { ActionType, ProColumns, ProDescriptionsItemProps } from '@ant-design/pro-components';
import {
  FooterToolbar,
  ModalForm,
  PageContainer,
  ProDescriptions,
  ProFormText,
  ProFormTextArea,
  ProTable,
} from '@ant-design/pro-components';
import { Button, Drawer, Input, message } from 'antd';
import React, { useRef, useState } from 'react';

type TableListItem = {
  key: number;
  name: string;
  desc: string;
  callNo: number;
  status: number;
  updatedAt: string;
};
=======
import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { Card, Table, Row, Col } from "antd";
import { GridContent } from '@ant-design/pro-components';
import axios from 'axios';
import { API } from '@/services/persuratan/api';
import { AxiosService } from '@/utils/axios';
import { PaginationParams } from '@/utils/data';
import { Link } from '@umijs/max';
>>>>>>> main

interface DashboardPersuratanProps {
  loading?: boolean;
  userId?: string;
}

<<<<<<< HEAD
/**
 * Menambahkan data
 * @param fields
 */
const handleAdd = async (fields: TableListItem) => {
  const hide = message.loading('Sedang menambahkan...');

  try {
    hide();
    message.success('Berhasil ditambahkan');
    return true;
  } catch (error) {
    hide();
    message.error('Gagal menambahkan, silakan coba lagi!');
    return false;
  }
};

/**
 * Memperbarui data
 * @param fields
 */
const handleUpdate = async (fields: Partial<TableListItem>, currentRow?: TableListItem) => {
  const hide = message.loading('Sedang mengatur...');

  try {
    hide();
    message.success('Berhasil diperbarui');
    return true;
  } catch (error) {
    hide();
    message.error('Gagal memperbarui, silakan coba lagi!');
    return false;
  }
};

/**
 * Menghapus data
 * @param selectedRows
 */
const handleRemove = async (selectedRows: TableListItem[]) => {
  const hide = message.loading('Sedang menghapus...');
  if (!selectedRows) return true;

  try {
    hide();
    message.success('Berhasil dihapus, halaman akan diperbarui');
    return true;
  } catch (error) {
    hide();
    message.error('Gagal menghapus, silakan coba lagi');
    return false;
  }
};

const TableList: React.FC = () => {
  const [createModalVisible, handleModalVisible] = useState<boolean>(false);
  const [updateModalVisible, handleUpdateModalVisible] = useState<boolean>(false);
  const [showDetail, setShowDetail] = useState<boolean>(false);
  const actionRef = useRef<ActionType>();
  const [currentRow, setCurrentRow] = useState<TableListItem>();
  const [selectedRowsState, setSelectedRows] = useState<TableListItem[]>([]);

  const columns: ProColumns<TableListItem>[] = [
    {
      title: 'Nama Surat',
      dataIndex: 'name',
      tooltip: 'Nama aturan harus unik',
      render: (dom, entity) => {
        return (
          <a
            onClick={() => {
              setCurrentRow(entity);
              setShowDetail(true);
            }}
          >
            {dom}
          </a>
        );
      },
    },
    {
      title: 'Deskripsi',
      dataIndex: 'desc',
      valueType: 'textarea',
    },
    {
      title: 'Jumlah Pemanggilan Layanan',
      dataIndex: 'callNo',
      sorter: true,
      hideInForm: true,
      renderText: (val: string) => `${val} kali`,
=======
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
>>>>>>> main
    },
    {
      title: 'Status',
      dataIndex: 'status',
<<<<<<< HEAD
      hideInForm: true,
      valueEnum: {
        0: {
          text: 'Ditutup',
          status: 'Default',
        },
        1: {
          text: 'Berjalan',
          status: 'Processing',
        },
        2: {
          text: 'Sudah Online',
          status: 'Success',
        },
        3: {
          text: 'Error',
          status: 'Error',
        },
      },
    },
    {
      title: 'Waktu Pembaruan Terakhir',
      sorter: true,
      dataIndex: 'updatedAt',
      valueType: 'dateTime',
      renderFormItem: (item, { defaultRender, ...rest }, form) => {
        const status = form.getFieldValue('status');

        if (`${status}` === '0') {
          return false;
        }

        if (`${status}` === '3') {
          return <Input {...rest} placeholder="Masukkan alasan error!" />;
        }

        return defaultRender(item);
      },
    },
    {
      title: 'Aksi',
      dataIndex: 'option',
      valueType: 'option',
      render: (_, record) => [
        <a
          key="config"
          onClick={() => {
            handleUpdateModalVisible(true);
            setCurrentRow(record);
          }}
        >
          Atur
        </a>,
        <a key="subscribeAlert" href="https://procomponents.ant.design/">
          Langganan Peringatan
        </a>,
      ],
    },
  ];

  return (
    <PageContainer>
      <ProTable<TableListItem>
        headerTitle="Tabel Data"
        actionRef={actionRef}
        rowKey="key"
        search={{
          labelWidth: 120,
        }}
        toolBarRender={() => [
          <Button
            type="primary"
            key="primary"
            onClick={() => {
              handleModalVisible(true);
            }}
          >
            <PlusOutlined /> Tambah Baru
          </Button>,
        ]}
        request={async () => ({ data: [] })}
        columns={columns}
        rowSelection={{
          onChange: (_, selectedRows) => {
            setSelectedRows(selectedRows);
          },
        }}
      />
      {selectedRowsState?.length > 0 && (
        <FooterToolbar
          extra={
            <div>
              Telah dipilih{' '}
              <a style={{ fontWeight: 600 }}>{selectedRowsState.length}</a> item{' '}
              <span>
                Total jumlah panggilan layanan: {selectedRowsState.reduce((pre, item) => pre + item.callNo!, 0)} kali
              </span>
            </div>
          }
        >
          <Button
            onClick={async () => {
              await handleRemove(selectedRowsState);
              setSelectedRows([]);
              actionRef.current?.reloadAndRest?.();
            }}
          >
            Hapus yang Dipilih
          </Button>
          <Button type="primary">Setujui yang Dipilih</Button>
        </FooterToolbar>
      )}
      <ModalForm
        title="Tambah Aturan Baru"
        width="400px"
        open={createModalVisible}
        onVisibleChange={handleModalVisible}
        onFinish={async (value) => {
          const success = await handleAdd(value as TableListItem);
          if (success) {
            handleModalVisible(false);
            if (actionRef.current) {
              actionRef.current.reload();
            }
          }
        }}
      >
        <ProFormText
          rules={[{ required: true, message: 'Nama aturan wajib diisi' }]}
          width="md"
          name="name"
        />
        <ProFormTextArea width="md" name="desc" />
      </ModalForm>
      <Drawer
        width={600}
        open={showDetail}
        onClose={() => {
          setCurrentRow(undefined);
          setShowDetail(false);
        }}
        closable={false}
      >
        {currentRow?.name && (
          <ProDescriptions<TableListItem>
            column={2}
            title={currentRow?.name}
            request={async () => ({ data: currentRow || {} })}
            params={{
              id: currentRow?.name,
            }}
            columns={columns as ProDescriptionsItemProps<TableListItem>[]}
          />
        )}
      </Drawer>
    </PageContainer>
  );
};

const DashboardPersuratan: React.FC<DashboardPersuratanProps> = () => {
  return (
    <div>
      <TableList />
    </div>
  );
};

=======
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

>>>>>>> main
export default DashboardPersuratan;
