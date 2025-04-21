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

// Pemetaan dari role ID ke properti user
const roleToUserProps = {
  'pemohon': { isPemohon: true },
  'dekan': { isDekan: true },
  'supervisor akademik': { isSpvAka: true },
  'supervisor kemahasiswaan': { isSpvKemahasiswaan: true },
  'wakil dekan 1': { isWd1: true },
  'wakil dekan 2': { isWd2: true },
  'manajer tu': { isKtu: true },
  'petugas akademik': { isPetugasAka: true },
  'upa': { isUPA: true },
  'petugas tu': { isPetugasTu: true },
  'prodi': { isProdi: true },
  'dosen pembimbing': { isDospem: true },
  'dosen koordinator': { isDosenKoordinator: true },
  'ketua prodi': { isKaprodi: true },
  'admin departemen': { isAdminDep: true },
  'ketua departemen': { isKadep: true }
};

const RoleSelector: React.FC = () => {
  const { initialState, setInitialState } = useModel('@@initialState');
  const [loading, setLoading] = useState<string | boolean>(false);
  const [roleOptions, setRoleOptions] = useState<RoleOption[]>([]);
  const [fetchingRoles, setFetchingRoles] = useState(true);

  useEffect(() => {
    // Mengambil role yang tersedia dari currentUser
    if (initialState?.currentUser) {
      const user = initialState.currentUser;

      // Mendeteksi role yang tersedia berdasarkan flag boolean
      const availableRoles = [];
      console.table(user.access);
      if (user.access?.includes('pemohon')) availableRoles.push('pemohon');
      if (user.access?.includes('dekan')) availableRoles.push('dekan');
      if (user.access?.includes('supervisor akademik')) availableRoles.push('supervisor akademik');
      if (user.access?.includes('supervisor kemahasiswaan')) availableRoles.push('supervisor kemahasiswaan');
      if (user.access?.includes('wakil dekan_1')) availableRoles.push('wakil dekan 1');
      if (user.access?.includes('wakil dekan_2')) availableRoles.push('wakil dekan 2');
      if (user.access?.includes('manajer tu')) availableRoles.push('manajer tu');
      if (user.access?.includes('petugas akademik')) availableRoles.push('petugas akademik');
      if (user.access?.includes('upa')) availableRoles.push('upa');
      if (user.access?.includes('petugas tu')) availableRoles.push('petugas tu');
      if (user.access?.includes('prodi')) availableRoles.push('prodi');
      if (user.access?.includes('dosen pembimbing')) availableRoles.push('dosen pembimbing');
      if (user.access?.includes('dosen koordinator')) availableRoles.push('dosen koordinator');
      if (user.access?.includes('ketua prodi')) availableRoles.push('ketua prodi');
      if (user.access?.includes('admin departemen')) availableRoles.push('admin departemen');
      if (user.access?.includes('ketua departemen')) availableRoles.push('ketua departemen');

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
      window.location.href = '/persuratan-mahasiswa/dashboard';
    }
  }, [initialState?.currentUser]);

  // Reset semua role flags menjadi false
  const resetAllRoleFlags = (user) => {
    const resetUser = { ...user };

    // Set semua flag role menjadi false
    resetUser.isPemohon = false;
    resetUser.isDekan = false;
    resetUser.isPetugasAka = false;
    resetUser.isPetugasTu = false;
    resetUser.isWd1 = false;
    resetUser.isWd2 = false;
    resetUser.isSpvAka = false;
    resetUser.isKtu = false;
    resetUser.isUPA = false;
    resetUser.isPetugas = false;
    resetUser.isProdi = false;
    resetUser.isDospem = false;
    resetUser.isKaprodi = false;
    resetUser.isDosenKoordinator = false;
    resetUser.isAdminDep = false;
    resetUser.isKadep = false;

    // Mengambil flag lain yang mungkin ada
    if (resetUser.canProcess !== undefined) resetUser.canProcess = false;
    if (resetUser.canVerif !== undefined) resetUser.canVerif = false;
    if (resetUser.canVerifSuratKeluar !== undefined) resetUser.canVerifSuratKeluar = false;
    if (resetUser.canDisposisi !== undefined) resetUser.canDisposisi = false;
    if (resetUser.isPartofProdi !== undefined) resetUser.isPartofProdi = false;

    return resetUser;
  };

  const handleRoleSelect = async (roleId: string) => {
    setLoading(roleId);
    try {
      const axios = new AxiosService();
      // API call untuk update role pengguna
      const response = await axios.post('/api/user/select-role', {
        role: roleId
      }, {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (response.status === 200) {
        // Update current user dengan peran yang dipilih
        let newCurrentUser = { ...initialState?.currentUser };

        // Reset semua role flags
        newCurrentUser = resetAllRoleFlags(newCurrentUser);

        // Set role yang dipilih
        if (roleToUserProps[roleId]) {
          newCurrentUser = { ...newCurrentUser, ...roleToUserProps[roleId] };
        }

        // Tambahkan role ID yang dipilih
        newCurrentUser.selectedRole = roleId;

        // Simpan di local storage
        localStorage.setItem('userRole', roleId);

        // Update initial state
        setInitialState((s) => ({
          ...s,
          currentUser: newCurrentUser,
        }));

        message.success(`Berhasil memilih peran sebagai ${roleId}`);
        window.location.href = '/persuratan-mahasiswa/pilih-akses';
      }
    } catch (error) {
      console.error('Error selecting role:', error);

      // Untuk development/testing, kita tetap simpan pilihan meskipun API gagal
      if (process.env.NODE_ENV === 'development') {
        // Update current user dengan peran yang dipilih
        let newCurrentUser = { ...initialState?.currentUser };

        // Reset semua role flags
        newCurrentUser = resetAllRoleFlags(newCurrentUser);

        // Set role yang dipilih
        if (roleToUserProps[roleId]) {
          newCurrentUser = { ...newCurrentUser, ...roleToUserProps[roleId] };
        }

        // Tambahkan role ID yang dipilih
        newCurrentUser.selectedRole = roleId;

        localStorage.setItem('userRole', roleId);
        setInitialState((s) => ({
          ...s,
          currentUser: newCurrentUser,
        }));
        message.warning('Mode pengembangan: Peran berhasil dipilih meskipun API gagal');
        window.location.href = '/persuratan-mahasiswa/pilih-akses';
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
