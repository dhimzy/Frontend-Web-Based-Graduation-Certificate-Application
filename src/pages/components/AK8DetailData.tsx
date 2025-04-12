import React from 'react';
import { Card, Descriptions, Space } from 'antd';
import styled from 'styled-components';

const CompactDescriptions = styled(Descriptions)`
  .ant-descriptions-row > th,
  .ant-descriptions-row > td {
    padding-bottom: 1px !important;  // Reduced from default 16px
    padding-top: 1px !important;     // Reduced from default 16px
  }
`;
const AK8DetailDescriptions = ({ detailData }) => {
  if (!detailData) return null;
  console.log(detailData);

  return (
    <Space direction="vertical" size="small" style={{ width: '100%' }}>
      <Card title="Data Mahasiswa">
        <CompactDescriptions column={{ sm: 1, md: 2, lg: 2, xl: 2, xxl: 2 }}>
          <CompactDescriptions.Item label="Nama">{detailData.nama}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="NIM">{detailData.nim}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Tempat Lahir">{detailData.tempat_lahir}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Tanggal Lahir">{detailData.tanggal_lahir}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Alamat">{detailData.alamat}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Kontak">{detailData.kontak}</CompactDescriptions.Item>
        </CompactDescriptions>
      </Card>

      <Card title="Data Akademik">
        <CompactDescriptions column={{ sm: 1, md: 2, lg: 2, xl: 2, xxl: 2 }}>
          <CompactDescriptions.Item label="Departemen/Program studi">{detailData.departemen}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Tanggal Lulus">{detailData.tanggal_lulus}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="IPK">{detailData.ipk}</CompactDescriptions.Item>
        </CompactDescriptions>
      </Card>

      <Card title="Data Lanjutan">
        <CompactDescriptions column={{ sm: 1, md: 2, lg: 2, xl: 2, xxl: 2 }}>
          <CompactDescriptions.Item label="Nama Ketua Departemen">{detailData.nama_ketua_departemen}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="NIP Ketua Departemen">{detailData.nip_ketua_departemen}</CompactDescriptions.Item>
        </CompactDescriptions>
      </Card>
    </Space>
  );
};

export default AK8DetailDescriptions;
