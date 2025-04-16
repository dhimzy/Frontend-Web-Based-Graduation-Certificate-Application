import React, { useState, useEffect } from 'react';
import { Card, Button, Typography, message, Row, Col, Spin } from 'antd';
import { history, useModel } from '@umijs/max';
import {
  UserOutlined,
  TeamOutlined,
  BookOutlined,
  AuditOutlined,
  SolutionOutlined,
  FileTextOutlined,
  BankOutlined,
  UserSwitchOutlined
} from '@ant-design/icons';
import { AxiosService } from '@/utils/axios';
import access from '@/access';

const { Title, Paragraph } = Typography;

interface RoleOption {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
}

// Memetakan role ke deskripsi dan icon
const roleDescriptions: Record<string, {description: string, icon: React.ReactNode}> = {
  'pemohon': {
    description: 'Ajukan dan pantau permohonan surat dan dokumen',
    icon: <FileTextOutlined style={{ fontSize: 36 }} />
  },
  'dekan': {
    description: 'Kelola dan tinjau permohonan tingkat fakultas',
    icon: <BankOutlined style={{ fontSize: 36 }} />
  },
  'supervisor akademik': {
    description: 'Supervisi dan evaluasi kegiatan akademik',
    icon: <BookOutlined style={{ fontSize: 36 }} />
  },
  'supervisor kemahasiswaan': {
    description: 'Supervisi dan koordinasi kegiatan kemahasiswaan',
    icon: <TeamOutlined style={{ fontSize: 36 }} />
  },
  'wakil dekan 1': {
    description: 'Pengelolaan bidang akademik fakultas',
    icon: <AuditOutlined style={{ fontSize: 36 }} />
  },
  'wakil dekan 2': {
    description: 'Pengelolaan bidang administrasi dan keuangan',
    icon: <SolutionOutlined style={{ fontSize: 36 }} />
  },
  'manajer tu': {
    description: 'Koordinasi administrasi tata usaha',
    icon: <UserSwitchOutlined style={{ fontSize: 36 }} />
  },
  'petugas akademik': {
    description: 'Pengelolaan administrasi akademik',
    icon: <BookOutlined style={{ fontSize: 36 }} />
  },
  'upa': {
    description: 'Pengelolaan unit pelayanan akademik',
    icon: <TeamOutlined style={{ fontSize: 36 }} />
  },
  'petugas tu': {
    description: 'Pengelolaan administrasi tata usaha',
    icon: <FileTextOutlined style={{ fontSize: 36 }} />
  },
  'prodi': {
    description: 'Pengelolaan program studi',
    icon: <BookOutlined style={{ fontSize: 36 }} />
  },
  'dosen pembimbing': {
    description: 'Pembimbingan akademik dan tugas akhir mahasiswa',
    icon: <UserOutlined style={{ fontSize: 36 }} />
  },
  'dosen koordinator': {
    description: 'Koordinasi mata kuliah dan kegiatan akademik',
    icon: <TeamOutlined style={{ fontSize: 36 }} />
  },
  'ketua prodi': {
    description: 'Pengelolaan dan pengembangan program studi',
    icon: <UserSwitchOutlined style={{ fontSize: 36 }} />
  },
  'admin departemen': {
    description: 'Pengelolaan administrasi departemen',
    icon: <SolutionOutlined style={{ fontSize: 36 }} />
  },
  'ketua departemen': {
    description: 'Pengelolaan dan pengembangan departemen',
    icon: <BankOutlined style={{ fontSize: 36 }} />
  }
};

const RoleSelector: React.FC = () => {
  const { initialState, setInitialState } = useModel('@@initialState');
  const [loading, setLoading] = useState(false);
  const [roleOptions, setRoleOptions] = useState<RoleOption[]>([]);
  const [fetchingRoles, setFetchingRoles] = useState(true);

  useEffect(() => {
    // Mengambil role yang tersedia dari currentUser
    if (initialState?.currentUser?.access) {
      const availableRoles = initialState.currentUser.access;

      // Membuat opsi role berdasarkan akses yang tersedia
      const options = availableRoles.map(role => ({
        id: role,
        name: role.charAt(0).toUpperCase() + role.slice(1), // Kapitalisasi nama role
        description: roleDescriptions[role]?.description || `Akses untuk ${role}`,
        icon: roleDescriptions[role]?.icon || <UserOutlined style={{ fontSize: 36 }} />
      }));

      setRoleOptions(options);
      setFetchingRoles(false);
    }
  }, [initialState?.currentUser]);

  useEffect(() => {
    // Arahkan ke dashboard jika sudah ada peran yang dipilih
    const savedRole = localStorage.getItem('userRole');
    if (savedRole && initialState?.currentUser) {
      history.push('/dashboard');
    }
  }, [initialState?.currentUser]);

  const handleRoleSelect = async (roleId: string) => {
    setLoading(true);
    try {
      const axios = new AxiosService();
      // API call bisa disesuaikan dengan kebutuhan backend
      const response = await axios.get('/currentUser', {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (response.status === 200) {
        console.log(roleId);
        // Update current user dengan peran yang dipilih
        const newCurrentUser = {
          ...initialState?.currentUser,
          access: [roleId],
        };

        // Simpan di local storage
        localStorage.setItem('userRole', roleId);

        // Update initial state
        setInitialState((s) => ({
          ...s,
          currentUser: newCurrentUser,
        }));

        message.success(`Berhasil memilih peran sebagai ${roleId}`);
        history.push('/dashboard');
      }
    } catch (error) {
      console.error('Error selecting role:', error);

      // Untuk development/testing, kita tetap simpan pilihan meskipun API gagal
      if (process.env.NODE_ENV === 'development') {
        const newCurrentUser = {
          ...initialState?.currentUser,
          role: roleId,
        };
        localStorage.setItem('userRole', roleId);
        setInitialState((s) => ({
          ...s,
          currentUser: newCurrentUser,
        }));
        message.warning('Mode pengembangan: Peran berhasil dipilih meskipun API gagal');
        history.push('/dashboard');
      } else {
        message.error('Gagal memilih peran');
      }
    } finally {
      setLoading(false);
    }
  };

  if (fetchingRoles) {
    return (
      <div style={{ padding: '40px 20px', maxWidth: 800, margin: '0 auto', textAlign: 'center' }}>
        <Spin size="large" />
        <p style={{ marginTop: 20 }}>Memuat peran yang tersedia...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 20px', maxWidth: 1000, margin: '0 auto' }}>
      <Card bordered={false}>
        <Title level={2} style={{ textAlign: 'center', marginBottom: 40 }}>
          Pilih Peran Anda
        </Title>
        <Paragraph style={{ textAlign: 'center', marginBottom: 40 }}>
          Anda memiliki akses ke beberapa peran. Silakan pilih peran yang ingin Anda gunakan saat ini.
        </Paragraph>

        <Row gutter={[16, 16]} justify="center">
          {roleOptions.map((role) => (
            <Col xs={24} sm={12} md={8} key={role.id} style={{ marginBottom: 16 }}>
              <Card
                hoverable
                style={{ textAlign: 'center', height: '100%' }}
                onClick={() => handleRoleSelect(role.id)}
              >
                <div style={{ padding: '20px 0' }}>
                  {role.icon}
                  <Title level={4} style={{ marginTop: 16 }}>
                    {role.name}
                  </Title>
                  <Paragraph style={{ height: '60px', overflow: 'hidden' }}>
                    {role.description}
                  </Paragraph>
                  <Button type="primary" loading={loading === role.id}>
                    Pilih Peran Ini
                  </Button>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </Card>
    </div>
  );
};

export default RoleSelector;
