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

type DashboardPersuratanProps = {
  loading: boolean;
};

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
    },
    {
      title: 'Status',
      dataIndex: 'status',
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

export default DashboardPersuratan;
