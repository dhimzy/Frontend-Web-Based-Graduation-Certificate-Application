import React, { useState } from 'react';
import {
  Modal,
  Form,
  Input,
  Button,
  message,
  Space
} from 'antd';
import {
  CommentOutlined,
  SendOutlined,
  CloseOutlined
} from '@ant-design/icons';
import { AxiosService } from '@/utils/axios';

const { TextArea } = Input;

const SendComment = ({ id, komentator, type = 'surat-masuk' }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values) => {
    try {
      setLoading(true);
      const axios = new AxiosService()
      let response =  await axios.post(`/v1/pengajuan/${id}/komentar`, {
        komentator: komentator,
        komentar: values.komentar,
        type: type
      });
      if (response.status === 201) {
        message.success({
          content: 'Komentar berhasil ditambahkan! Refresh halaman untuk melihat pembaruan.',
          duration: 4
        });
        form.resetFields();
        setIsModalOpen(false);
      }
    } catch (error) {
      message.error({
        content: 'Mohon maaf, komentar gagal ditambahkan. Silakan coba lagi.',
        duration: 4
      });
      console.error('Error submitting comment:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        type="default"
        icon={<CommentOutlined />}
        onClick={() => setIsModalOpen(true)}
        block
        className="hover:bg-gray-50"
      >
        Tambahkan Komentar
      </Button>

      <Modal
        title={
          <div className="text-center">
            <h2 className="text-xl font-bold">Tambahkan Komentar</h2>
            <p className="text-sm text-gray-500 mt-2">
              Komentar dapat dilihat oleh seluruh petugas dan mahasiswa
            </p>
          </div>
        }
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            komentator: komentator
          }}
        >
          <Form.Item
            name="komentar"
            rules={[
              {
                required: true,
                message: 'Komentar tidak boleh kosong'
              }
            ]}
          >
            <TextArea
              rows={4}
              placeholder="Tambahkan Komentar Anda"
              maxLength={500}
              showCount
            />
          </Form.Item>

          <div className="flex justify-end gap-2">
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                icon={<SendOutlined />}
                loading={loading}
                className="bg-green-500"
              >
                Tambahkan
              </Button>
              <Button
                danger
                icon={<CloseOutlined />}
                onClick={() => setIsModalOpen(false)}
              >
                Batal
              </Button>
            </Space>
          </div>
        </Form>
      </Modal>
    </>
  );
};

export default SendComment;
