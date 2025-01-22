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
const AK15DetailDescriptions = ({ detailData }) => {
  if (!detailData) return null;

  return (
    <Space direction="vertical" size="small" style={{ width: '100%' }}>
      <Card title="Data Akademik">
        <CompactDescriptions column={{ sm: 1, md: 2, lg: 2, xl: 2, xxl: 2 }}>
          <CompactDescriptions.Item label="Nama">{detailData.nama}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="NIM">{detailData.nim}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Semester">{detailData.semester}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="IPK">{detailData.ipk}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="SKS">{detailData.sks}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Departemen">{detailData.Departemen}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Program Studi">{detailData.Prodi}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Jenjang">{detailData.jenjang}</CompactDescriptions.Item>
        </CompactDescriptions>
      </Card>

      <Card title="Keperluan">
        <CompactDescriptions column={{ sm: 1, md: 2, lg: 2, xl: 2, xxl: 2 }}>
          <CompactDescriptions.Item label="Alamat">{detailData.Alamat}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Kontak">{detailData.kontak}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Pengantar Untuk">{detailData.pengatar_untuk}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Tujuan Surat">{detailData.tujuan_surat}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Jabatan">{detailData.jabatan}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Nama Instansi">{detailData.instansi}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Alamat Instansi">{detailData.alamat_instansi}</CompactDescriptions.Item>
        </CompactDescriptions>
      </Card>

      <Card title="Data Lanjutan">
        <CompactDescriptions column={{ sm: 1, md: 2, lg: 2, xl: 2, xxl: 2 }}>
          <CompactDescriptions.Item label="Judul">{detailData.judul}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Dosen Pembimbing">{detailData.nama_dosen_pembimbing}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="NIP Dosen Pembimbing">{detailData.nip_dosen_pembimbing}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Dosen Koordinator">{detailData.dosen_koordinator}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Nama Dosen Koordinator">{detailData.nama_dosen_koordinator}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="NIP Dosen Koordinator">{detailData.nip_dosen_koordinator}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Nama Kaprodi">{detailData.nama_kaprodi}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="NIP Kaprodi">{detailData.nip_dosen_koordinator}</CompactDescriptions.Item>
        </CompactDescriptions>
      </Card>
    </Space>
  );
};

export default AK15DetailDescriptions;
