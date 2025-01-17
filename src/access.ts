export default function access(initialState: { currentUser?: API.CurrentUser } | undefined) {
  const { currentUser } = initialState ?? {};
  const roles = currentUser?.access ?? [];

  return {
<<<<<<< HEAD
    canAdmin: currentUser && currentUser.access === 'admin',
    canPemohon: currentUser && currentUser.access === 'pemohon',
    canDekan: currentUser && currentUser.access === 'dekan',
    canSpvAkademik: currentUser && currentUser.access === 'spv akademik',
    canMTU: currentUser && currentUser.access === 'manajer tu',
    canDrafter: currentUser && currentUser.access === 'drafter',
=======
    isPemohon: roles.includes('pemohon'),
    isDekan:roles.includes('dekan'),
    isPetugasAka:roles.includes('petugas akademik'),
    isPetugasTu:roles.includes('petugas tu'),
    isWd1:roles.includes('wakil dekan 1'),
    isWd2:roles.includes('wakil dekan 2'),
    isSpvAka:roles.includes('supervisor akademik'),
    isKtu: roles.includes('manajer tu'),
    isUPA: roles.includes('upa'),
    isPetugas: roles.includes('dekan') || roles.includes('petugas akademik') || roles.includes('petugas tu') || roles.includes('wakil dekan 1') || roles.includes('wakil dekan 2') || roles.includes('supervisor akademik') || roles.includes('manajer tu') || roles.includes('upa'),
    canProcess: roles.includes('petugas akademik'),
    canVerif: roles.includes('petugas tu') || roles.includes('manajer tu'),
    canDisposisi: roles.includes('dekan') || roles.includes('supervisor akademik') || roles.includes('wakil dekan 1')|| roles.includes('wakil dekan 2'),
>>>>>>> main
  };
}
