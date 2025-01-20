import { PageContainer } from '@ant-design/pro-components';
import { Template } from '@pdfme/common';
import { Viewer } from '@pdfme/ui';
import { Button } from 'antd';
import React, { useEffect, useRef, useState } from 'react';

import { getPlugins } from '@/helper/helper';
import pdfFile from '@/templates/template_surat_pengantar.json';

interface PDFViewerProps {
  data: any;
  documentData: any;
  pdfFile?: any;
  role?: number;
  viewer: Viewer | null;
  setViewer: (viewer: Viewer | null) => void;
}

const PDFStatusViewer: React.FC<PDFViewerProps> = ({ data, documentData, viewer, setViewer }) => {
  const viewerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);
  const role = 1;

  useEffect(() => {
    const initializeViewer = async () => {
      if (viewerRef.current) {
        const template: Template = {
          basePdf: (pdfFile || pdfFile).basePdf,
          pdfmeVersion: (pdfFile || pdfFile).pdfmeVersion,
          schemas: (pdfFile || pdfFile).schemas,
        };

        const newViewer = new Viewer({
          domContainer: viewerRef.current,
          template,
          inputs: [documentData],
          options: {
            lang: 'en',
            theme: {
              token: {
                colorPrimary: '#25c2a0',
              },
            },
          },
          plugins: getPlugins(), // Assuming getPlugins is imported from your helper
        });

        setViewer(newViewer);
      }
    };

    initializeViewer();

    return () => {
      viewer?.destroy();
    };
  }, []);

  // const convertImageUrlToBase64 = async (imageUrl: string): Promise<string> => {
  //   try {
  //     const axios = new AxiosService();
  //     const response = await axios.get(imageUrl, { responseType: 'blob' });
  //     const blob = response.data;

  //     return new Promise((resolve, reject) => {
  //       const reader = new FileReader();
  //       reader.onloadend = () => resolve(reader.result as string);
  //       reader.onerror = reject;
  //       reader.readAsDataURL(blob);
  //     });
  //   } catch (error) {
  //     console.error('Error converting image to base64:', error);
  //     throw error;
  //   }
  // };

  // const generatePDF = async (currentViewer: Viewer | null) => {
  //   if (!currentViewer) return;

  //   try {
  //     setLoading(true);
  //     const pdf = await currentViewer.exportPDF();
  //     const blob = new Blob([pdf], { type: 'application/pdf' });
  //     const url = URL.createObjectURL(blob);

  //     const link = document.createElement('a');
  //     link.href = url;
  //     link.download = 'generated-document.pdf';
  //     link.click();

  //     URL.revokeObjectURL(url);
  //   } catch (error) {
  //     message.error('Failed to generate PDF');
  //     console.error(error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // const giveSignature = async (currentRef: Viewer | null) => {
  //   if (!currentRef) return;
  //   setLoading(true);

  //   try {
  //     const signatureUrl = `${REACT_APP_API_URL}${data.signatureLink}`; // Use environment variable
  //     const signatureBase64 = await convertImageUrlToBase64(signatureUrl);

  //     const inputMapping: { [key: string]: string }[] = [
  //       Object.fromEntries(
  //         await Promise.all(pdfFile.schemas[0].map(async (field: any) => {
  //           const value = JSON.parse(documentData)[field.name];

  //           if (field.type === 'image') {
  //             const signatureRoleNumber = field.name.match(/\d+/)?.[0];
  //             if (signatureRoleNumber == role) {
  //               return [field.name, signatureBase64];
  //             } else {
  //               throw new Error("Tidak memiliki wewenang");
  //             }
  //           }
  //           return [field.name, value !== undefined ? String(value) : ''];
  //         }))
  //       )
  //     ];

  //     // Update PDF viewer input with signature mapping
  //     currentRef.setInputs(inputMapping);

  //     const axios = new AxiosService();
  //     const response = await axios.patch(`/v1/pengajuan/${data.id}/changeInformation`, {
  //       information: currentRef.getInputs()
  //     });

  //     if (response.status === 200) {
  //       message.success({
  //         content: 'Tanda Tangan Berhasil Ditambahkan. Refresh halaman untuk melihat pembaruan!',
  //         duration: 3,
  //       });
  //       // Optionally reload the page or refetch data
  //       history.reload();
  //     } else {
  //       message.error('Mohon maaf, tanda tangan gagal ditambahkan');
  //     }
  //   } catch (error) {
  //     console.error('Error updating signature input:', error);
  //     message.error(`Terjadi kesalahan saat memproses tanda tangan: ${error}`);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  return (
    <PageContainer>
      {/* {data && data.status === 'DISETUJUI' && (
        <Button
          type="primary"
          style={{ backgroundColor: '#4CAF50' }}
          block
          size="large"
          loading={loading}
        // onClick={() => generatePDF(viewer)}
        >
          Cetak Surat
        </Button>
      )} */}

      {/* {data && data.status === 'ANTREAN' && (
        <Button
          type="primary"
          style={{ backgroundColor: '#FFC107' }}
          block
          size="large"
          loading={loading}
        // onClick={() => giveSignature(viewer)}
        >
          Berikan Tanda Tangan
        </Button>
      )} */}

      <div className="mt-4" ref={viewerRef} style={{ height: '1000px', width: '100%' }}>
        {!pdfFile && <div>No PDF loaded</div>}
      </div>
    </PageContainer>
  );
};

export default PDFStatusViewer;
