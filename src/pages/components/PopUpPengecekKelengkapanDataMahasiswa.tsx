import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Input, Alert, Descriptions, Spin, Progress, Typography } from 'antd';
import { CheckCircleOutlined, ExclamationCircleOutlined, InfoCircleOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

/**
 * PopUpPengecekKelengkapanDataMahasiswa Component
 * @param {Object} props - Component properties
 * @param {Object} props.mahasiswaData - Student data object
 * @param {boolean} props.visible - Control the visibility of the modal
 * @param {Function} props.onClose - Function to call when modal closes
 * @param {Function} props.onUpdate - Function to call when update button is clicked
 * @param {boolean} props.loading - Loading state for the component
 * @returns {JSX.Element} Popup modal component
 */
export const PopUpPengecekKelengkapanDataMahasiswa = ({
  mahasiswaData,
  visible = false,
  onClose,
  onUpdate,
  loading = false
}) => {
  const [completeness, setCompleteness] = useState({
    percentage: 0,
    missingFields: []
  });

  useEffect(() => {
    if (mahasiswaData) {
      calculateCompleteness(mahasiswaData);
    }
  }, [mahasiswaData]);

  const calculateCompleteness = (data) => {
    if (!data) return;

    const requiredFields = [
      { key: 'nim', label: 'NIM' },
      { key: 'departemen', label: 'Departemen' },
      { key: 'jenjang', label: 'Jenjang' },
      { key: 'prodi', label: 'Program Studi' },
      { key: 'tahunMasuk', label: 'Tahun Masuk' }
    ];

    const missingFields = requiredFields.filter(
      field => !data[field.key] || data[field.key] === ''
    );

    const completedFields = requiredFields.length - missingFields.length;
    const percentage = Math.round((completedFields / requiredFields.length) * 100);

    setCompleteness({
      percentage,
      missingFields: missingFields.map(field => field.label)
    });
  };

  const getStatusColor = (percentage) => {
    if (percentage < 60) return 'exception';
    if (percentage < 100) return 'warning';
    return 'success';
  };

  const renderCompletionStatus = () => {
    const { percentage, missingFields } = completeness;

    return (
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <Progress
          type="circle"
          percent={percentage}
          status={getStatusColor(percentage)}
          format={(percent) => `${percent}%`}
          style={{ marginBottom: 16 }}
        />

        <div style={{ marginTop: 16 }}>
          {percentage === 100 ? (
            <Alert
              message="Data lengkap"
              description="Semua data mahasiswa telah terisi dengan lengkap"
              type="success"
              showIcon
              icon={<CheckCircleOutlined />}
            />
          ) : (
            <Alert
              message="Data belum lengkap"
              description={
                <>
                  <Text>Silahkan lengkapi data berikut:</Text>
                  <ul style={{ marginTop: 8, paddingLeft: 24 }}>
                    {missingFields.map((field, index) => (
                      <li key={index}><Text type="danger">{field}</Text></li>
                    ))}
                  </ul>
                </>
              }
              type="warning"
              showIcon
              icon={<ExclamationCircleOutlined />}
            />
          )}
        </div>
      </div>
    );
  };

  const renderStudentData = () => {
    if (!mahasiswaData) return null;

    return (
      <Descriptions
        bordered
        size="small"
        column={1}
        title="Data Mahasiswa"
        style={{ marginBottom: 24 }}
      >
        <Descriptions.Item label="NIM">{mahasiswaData.nim || '-'}</Descriptions.Item>
        <Descriptions.Item label="Departemen">{mahasiswaData.departemen || '-'}</Descriptions.Item>
        <Descriptions.Item label="Jenjang">{mahasiswaData.jenjang || '-'}</Descriptions.Item>
        <Descriptions.Item label="Program Studi">{mahasiswaData.prodi || '-'}</Descriptions.Item>
        <Descriptions.Item label="Tahun Masuk">{mahasiswaData.tahunMasuk || '-'}</Descriptions.Item>
      </Descriptions>
    );
  };

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <InfoCircleOutlined style={{ marginRight: 8 }} />
          <span>Pengecekan Kelengkapan Data Mahasiswa</span>
        </div>
      }
      open={visible}
      onCancel={onClose}
      width={600}
      footer={[
        <Button key="close" onClick={onClose}>
          Tutup
        </Button>,
        <Button
          key="update"
          type="primary"
          onClick={onUpdate}
          disabled={completeness.percentage === 100}
        >
          Lengkapi Data
        </Button>
      ]}
    >
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <Spin size="large" />
          <div style={{ marginTop: 16 }}>Memuat data mahasiswa...</div>
        </div>
      ) : (
        <div>
          {renderCompletionStatus()}
          {renderStudentData()}

          <Alert
            message="Informasi"
            description="Kelengkapan data mahasiswa diperlukan untuk proses akademik. Silahkan lengkapi data yang masih kosong."
            type="info"
            showIcon
          />
        </div>
      )}
    </Modal>
  );
};

export default PopUpPengecekKelengkapanDataMahasiswa;