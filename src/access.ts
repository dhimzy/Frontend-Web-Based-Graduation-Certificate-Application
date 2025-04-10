export default function access(initialState: { currentUser?: API.CurrentUser } | undefined) {
  const { currentUser } = initialState ?? {};
  const roles = currentUser?.access ?? [];

  return {
    isPemohon: roles.includes('pemohon'),
    isDekan: roles.includes('dekan'),
    isPetugasAka: roles.includes('petugas akademik'),
    isPetugasTu: roles.includes('petugas tu'),
    isWd1: roles.includes('wakil dekan 1'),
    isWd2: roles.includes('wakil dekan 2'),
    isSpvAka: roles.includes('supervisor akademik'),
    isKtu: roles.includes('manajer tu'),
    isUPA: roles.includes('upa'),
    isPetugas:
      roles.includes('dekan') ||
      roles.includes('petugas akademik') ||
      roles.includes('petugas tu') ||
      roles.includes('wakil dekan 1') ||
      roles.includes('wakil dekan 2') ||
      roles.includes('supervisor akademik') ||
      roles.includes('manajer tu') ||
      roles.includes('upa'),
    canProcess: roles.includes('petugas akademik'),
    canVerif:
      roles.includes('petugas tu') ||
      roles.includes('manajer tu'),
    canVerifSuratKeluar:
      roles.includes('supervisor akademik') ||
      roles.includes('manajer tu') ||
      roles.includes('petugas akademik'),
    canDisposisi:
      roles.includes('dekan') ||
      roles.includes('supervisor akademik') ||
      roles.includes('wakil dekan 1') ||
      roles.includes('wakil dekan 2'),
    isPartofProdi:
      roles.includes('prodi') ||
      roles.includes('dosen pembimbing') ||
      roles.includes('dosen koordinator') ||
      roles.includes('ketua prodi') ||
      roles.includes('ketua departemen') ||
      roles.includes('sekretaris kadep'),
    isProdi : roles.includes('prodi'),
    isDospem : roles.includes('dosen pembimbing'),
    isKaprodi : roles.includes('ketua prodi'),
    isDosenKoordinator : roles.includes('dosen koordinator'),
    isSekreKadep : roles.includes('sekretaris kadep'),
    // isSekreKadep: roles.some((roles) => roles.name === 'sekretaris kadep'),
    // isSekreKadep: roles.some((roleObj) => roleObj.name === 'sekretaris kadep'),
    isKadep : roles.includes('ketua departemen'),

  };
}
