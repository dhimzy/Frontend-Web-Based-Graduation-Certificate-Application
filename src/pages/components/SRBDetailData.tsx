import React from 'react';
import { Card, Descriptions, Space } from 'antd';
import styled from 'styled-components';
import moment from 'moment';

const CompactDescriptions = styled(Descriptions)`
  .ant-descriptions-row > th,
  .ant-descriptions-row > td {
    padding-bottom: 1px !important;  // Reduced from default 16px
    padding-top: 1px !important;     // Reduced from default 16px
  }
`;

const SRBDetailDescriptions = ({ detailData }) => {
  if (!detailData) return null;

  const tahunAkademik = detailData.tahun_akademik;
  let formattedTahunAkademik = 'N/A';
  if (Array.isArray(tahunAkademik) && tahunAkademik.length === 2) {
    const [startDate, endDate] = tahunAkademik;
    const startYear = moment(startDate).year();
    const endYear = moment(endDate).year();
    formattedTahunAkademik = `${startYear}/${endYear}`;
  }

  return (
    <Space direction="vertical" size="small" style={{ width: '100%' }}>
      <Card title="Data Mahasiswa">
        <CompactDescriptions column={{ sm: 1, md: 2, lg: 2, xl: 2, xxl: 2 }}>
          <CompactDescriptions.Item label="Nama">{detailData.nama}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="NIM">{detailData.nim}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Tempat Lahir">{detailData.tempat_lahir}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Tanggal Lahir">{detailData.tanggal_lahir}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Kontak">{detailData.kontak}</CompactDescriptions.Item>
        </CompactDescriptions>
      </Card>
      <Card title="Data Akademik">
        <CompactDescriptions column={{ sm: 1, md: 2, lg: 2, xl: 2, xxl: 2 }}>
          <CompactDescriptions.Item label="Tahun Akademik Terdaftar sebagai Mahasiswa FSM Undip">
            {formattedTahunAkademik}
          </CompactDescriptions.Item>
          <CompactDescriptions.Item label="Jurusan">{detailData.Departemen}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Semester">{detailData.semester}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="IPK">{detailData.IPK}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="IPS">{detailData.IPS}</CompactDescriptions.Item>
          <CompactDescriptions.Item label="Nama Beasiswa">{detailData.nama_beasiswa}</CompactDescriptions.Item>
        </CompactDescriptions>
      </Card>
    </Space>
  );
};
export default SRBDetailDescriptions;