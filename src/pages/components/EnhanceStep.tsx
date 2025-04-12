import React, { useState } from 'react';
import { Steps, Button, Modal, Typography, Descriptions, Space } from 'antd';
import { CalendarFold, Info } from 'lucide-react';
import { formatTanggal } from './FormatTanggalUmumIndo';

const { Step } = Steps;
const { Text } = Typography;

const stepStyles = {
  descriptionContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  dateContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    color: 'rgba(0, 0, 0, 0.45)'
  },
  scrollContainer: {
    overflowX: 'auto'
  },
  stepsWrapper: {
    minWidth: window.innerWidth <= 768 ? '300px' : '2500px'
  }
};

// Interface untuk tipe data step
interface StepData {
  title: string;
  description: string;
  status?: string;
  roleId: number;
}

const EnhancedSteps = ({ currentStep,  progresses = [], tipe_suratId }) => {
  const [selectedProgress, setSelectedProgress] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  let steps: StepData[] = [];

  if (tipe_suratId === 'ak15') {
    // ==== ALUR SURAT PENGANTAR PKL (AK15) ====
    steps = [
      {
        title: "Mahasiswa",
        description: "Pengajuan Berkas AK15",
        status: 'DISETUJUI_PEMOHON',
        roleId: 1
      },
      {
        title: "Supervisor Akademik",
        description: "Verifikasi Berkas AK15 oleh Supervisor Akademik",
        status : 'DISETUJUI_SUPERVISOR_AKADEMIK',
        roleId: 2
      },
      {
        title: "Petugas Akademik",
        description: "Pembuatan Surat Pengantar oleh Petugas Akademik",
        status: 'DISETUJUI',
        roleId: 9
      },
      {
        title: "Supervisor Akademik",
        description: "Verifikasi Surat Pengantar oleh Supervisor Akademik",
        status: 'DISETUJUI',
        roleId: 2
      },
      {
        title: "Manajer TU",
        description: "Verifikasi Surat Pengantar oleh Manajer Tata Usaha",
        status: 'DISETUJUI',
        roleId: 8
      },
      {
        title: "Wakil Dekan I",
        description: "Persetujuan Wakil Dekan I",
        status: 'DISETUJUI',
        roleId: 6
      },
      {
        title: "UPA",
        description: "Pemberian Nomor Surat Pengantar oleh UPA",
        status: 'DISETUJUI',
        roleId: 10
      },
      {
        title: "Mahasiswa",
        description: "Surat Dapat Diunduh",
        roleId: 1
      }
    ];
  } else if (tipe_suratId === 'ak8') {
    // ==== ALUR SURAT KETERANGAN LULUS (AK8) ====
    steps = [
      {
        title: "Mahasiswa",
        description: "Pengajuan Berkas AK008",
        status: 'DISETUJUI_PEMOHON',
        roleId: 1
      },
      {
        title: "Sekretaris Kadep",
        description: "Verifikasi Berkas AK008 oleh Sekretaris Kadep",
        status: 'MENUNGGU_VERIFIKASI_SEKRETARIS_KADEP',
        roleId: 13
      },
      {
        title: "Kadep",
        description: "Verifikasi Berkas AK008 oleh Kadep",
        status: 'MENUNGGU_VERIFIKASI_KADEP',
        roleId: 14
      },
      {
        title: "Manajer TU",
        description: "Verifikasi Berkas AK008 oleh Manajer Tata Usaha",
        status: 'MENUNGGU_VERIFIKASI_MANAJER_TU',
        roleId: 8
      },
      {
        title: "Supervisor Akademik",
        description: "Verifikasi Berkas AK008 oleh Supervisor Akademik",
        status: 'MENUNGGU_VERIFIKASI_SUPERVISOR_AKADEMIK',
        roleId: 2
      },
      {
        title: "Staff Akademik",
        description: "SKL diproses oleh Petugas Akademik",
        status: 'MENUNGGU_VERIFIKASI_PETUGAS_AKADEMIK',
        roleId: 9
      },
      {
        title: "Mahasiswa",
        description: "Surat Keterangan Lulus Dapat Diambil",
        roleId: 1
      }
    ];
  }

  const getProgressForStep = (step: StepData) => {
    // SURAT PENGANTAR PKL (AK15)
    if (tipe_suratId === 'ak15') {
      return progresses?.find((p) =>
        p.roleId === step.roleId &&
        p.status === step.status &&
        (
          p.status === 'DISETUJUI' ||
          p.status === 'DITOLAK' ||
          p.status === 'DISETUJUI_PEMOHON' ||
          p.status === 'DISETUJUI_SUPERVISOR_AKADEMIK'
        )
      );
    } 
    // SURAT KETERANGAN LULUS (AK8)
    else if (tipe_suratId === 'ak8') {
      return progresses?.find((p) =>
        p.roleId === step.roleId &&
        p.status === step.status &&
        (
          p.status === 'DISETUJUI_PEMOHON' ||
          p.status === 'MENUNGGU_VERIFIKASI_SEKRETARIS_KADEP' ||
          p.status === 'MENUNGGU_VERIFIKASI_KADEP' ||
          p.status === 'MENUNGGU_VERIFIKASI_MANAJER_TU' ||
          p.status === 'MENUNGGU_VERIFIKASI_SUPERVISOR_AKADEMIK' ||
          p.status === 'MENUNGGU_VERIFIKASI_PETUGAS_AKADEMIK'
        )
      );
    } 
    // Jika tidak ada tipe surat yang spesifik, kembalikan pencarian default
    else {
      return progresses?.find((p) =>
        p.roleId === step.roleId && p.status === step.status
      );
    }
  };
  

  const showProgressDetail = (progress) => {
    setSelectedProgress(progress);
    setIsModalVisible(true);
  };

  let stepsToRender = [];
  if (tipe_suratId === 'ak15') {
    stepsToRender = steps;
  } else if (tipe_suratId === 'ak8') {
    stepsToRender = steps;
  }

  return (
    <div>
      <div style={stepStyles.scrollContainer}>
        <div style={stepStyles.stepsWrapper}>
          <Steps current={currentStep}>
            {stepsToRender.map((step, index) => {
              const progress = getProgressForStep(step);
              const hasProgress = !!progress;
              return (
                <Step
                  key={index}
                  title={step.title}
                  description={
                    <div style={stepStyles.descriptionContainer}>
                      {hasProgress && (
                        <Space direction="vertical" size="small">
                          <div style={stepStyles.dateContainer}>
                            <CalendarFold style={{ width: 14, height: 14 }} />
                            <span>{formatTanggal(progress.createdAt)}</span>
                          </div>
                          <Button
                            size="small"
                            icon={<Info style={{ width: 14, height: 14 }} />}
                            onClick={() => showProgressDetail(progress)}
                          >
                            Detail
                          </Button>
                        </Space>
                      )}
                      <Text>{step.description}</Text>
                    </div>
                  }
                />
              );
            })}
          </Steps>
        </div>
      </div>

      <Modal
        title="Detail Progress"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
      >
        {selectedProgress && (
          <Descriptions bordered column={1}>
            <Descriptions.Item label="Tanggal">
              {formatTanggal(selectedProgress.createdAt)}
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              {selectedProgress.status}
            </Descriptions.Item>
            <Descriptions.Item label="Keterangan">
              {selectedProgress.keterangan || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Name">
              {selectedProgress.user?.name || '-'}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );

  // return (
  //   <div>
  //     <div style={stepStyles.scrollContainer}>
  //       <div style={stepStyles.stepsWrapper}>
  //         <Steps current={currentStep}>
  //           {(tipe_suratId === 'ak15' ? Ak15Steps : []).map((step, index) => {
  //             const progress = getProgressForStep(step);
  //             const hasProgress = !!progress;
  //             return (
  //               <Step
  //                 key={index}
  //                 title={step.title}
  //                 description={
  //                   <div style={stepStyles.descriptionContainer}>
  //                     {hasProgress && (
  //                       <Space direction="vertical" size="small">
  //                         <div style={stepStyles.dateContainer}>
  //                           <CalendarFold style={{ width: 14, height: 14 }} />
  //                           <span>{formatTanggal(progress.createdAt)}</span>
  //                         </div>
  //                         <Button
  //                           size="small"
  //                           icon={<Info style={{ width: 14, height: 14 }} />}
  //                           onClick={() => showProgressDetail(progress)}
  //                         >
  //                           Detail
  //                         </Button>
  //                       </Space>
  //                     )}
  //                     <Text>{step.description}</Text>
  //                   </div>
  //                 }
  //               />
  //             );
  //           })}
  //         </Steps>
  //       </div>
  //     </div>

  //     <Modal
  //       title="Detail Progress"
  //       open={isModalVisible}
  //       onCancel={() => setIsModalVisible(false)}
  //       footer={null}
  //     >
  //       {selectedProgress && (
  //         <Descriptions bordered column={1}>
  //           <Descriptions.Item label="Tanggal">
  //             {formatTanggal(selectedProgress.createdAt)}
  //           </Descriptions.Item>
  //           <Descriptions.Item label="Status">
  //             {selectedProgress.status}
  //           </Descriptions.Item>
  //           <Descriptions.Item label="Keterangan">
  //             {selectedProgress.keterangan || '-'}
  //           </Descriptions.Item>
  //           <Descriptions.Item label="Name">
  //             {selectedProgress.user?.name || '-'}
  //           </Descriptions.Item>
  //         </Descriptions>
  //       )}
  //     </Modal>
  //   </div>
  // );
};

export default EnhancedSteps;
