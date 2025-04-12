import React, { useState, useEffect, useRef } from 'react';
import { Steps, Button, Modal, Typography, Descriptions, Space } from 'antd';
import { CalendarFold, Info, ChevronDown, ChevronUp } from 'lucide-react';
import { formatTanggal } from './FormatTanggalUmumIndo';
import { Ak15Steps, ak8Steps, srbSteps } from '@/constant/step';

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
  showPreviousButton: {
    marginBottom: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  }
};

// Interface untuk tipe data step
interface StepData {
  title: string;
  description: string;
  status?: string;
  roleId: number;
}

const EnhancedSteps = ({ currentStep, progresses = [], tipe_suratId }) => {
  const [selectedProgress, setSelectedProgress] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [showPreviousSteps, setShowPreviousSteps] = useState(false);
  const [wrapperWidth, setWrapperWidth] = useState('auto');

  console.log('current step', currentStep);
  console.log('progresses', progresses);
  console.log('tipe surat', tipe_suratId);

  // Reference to the container
  const stepsContainerRef = useRef(null);

  // Determine which steps set to use
  const allSteps = tipe_suratId === 'ak15' ? Ak15Steps :
    tipe_suratId === 'ak8' ? ak8Steps :
      tipe_suratId === 'srb' ? srbSteps : [];

  // Filter steps based on showPreviousSteps state
  const visibleSteps = showPreviousSteps
    ? allSteps
    : allSteps.filter((_, index) => index >= currentStep);

  // Calculate the appropriate width based on number of visible steps
  useEffect(() => {
    // Base width per step in pixels (you can adjust this value)
    const baseStepWidth = 200;

    // Add some padding
    const padding = 200;

    // Get container width
    const containerWidth = stepsContainerRef.current?.offsetWidth || window.innerWidth;

    // Calculate width based on number of visible steps
    const calculatedWidth = (visibleSteps.length * baseStepWidth) + padding;

    // If calculated width is less than container, use "auto", otherwise use calculated width
    if (calculatedWidth < containerWidth) {
      setWrapperWidth('auto');
    } else {
      setWrapperWidth(`${calculatedWidth}px`);
    }
  }, [visibleSteps.length]);

  const getProgressForStep = (step) => {
    return progresses?.find(p =>
      p.roleId === step.roleId &&
      p.status === step.status &&
      (p.status === 'DISETUJUI' || p.status === 'DITOLAK' || p.status === 'DISETUJUI_PEMOHON' || p.status === 'DISETUJUI_SUPERVISOR_AKADEMIK')
    );
  };

  const showProgressDetail = (progress) => {
    setSelectedProgress(progress);
    setIsModalVisible(true);
  };

  return (
    <div>
      {currentStep > 0 && (
        <Button
          type="link"
          style={stepStyles.showPreviousButton}
          onClick={() => setShowPreviousSteps(!showPreviousSteps)}
          icon={showPreviousSteps ? <ChevronUp /> : <ChevronDown />}
        >
          {showPreviousSteps ? 'Sembunyikan Langkah Sebelumnya' : 'Tampilkan Langkah Sebelumnya'}
        </Button>
      )}

      <div style={stepStyles.scrollContainer} ref={stepsContainerRef}>
        <div style={{ minWidth: typeof window !== 'undefined' && window.innerWidth <= 768 ? '300px' : wrapperWidth }}>
          <Steps current={currentStep} initial={showPreviousSteps ? 0 : currentStep}>
            {visibleSteps.map((step, index) => {
              const actualIndex = showPreviousSteps ? index : index + currentStep;
              const progress = getProgressForStep(step);
              const hasProgress = !!progress;

              return (
                <Step
                  key={actualIndex}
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