export default function access(initialState: { currentUser?: API.CurrentUser } | undefined) {
  const { currentUser } = initialState ?? {};

  console.log(currentUser)

  const roles = currentUser?.access ?? [];

  console.log(roles)

  return {
    canAdmin: currentUser && roles.includes('admin'),
    isPemohon: roles.includes('pemohon'),
    canDisposisi: roles.includes('dekan') || roles.includes('supervisor akademik') || roles.includes('wakil dekan 1')|| roles.includes('manajer tu'),
    canSpvAkademik: currentUser && roles.includes('spv akademik'),
    canMTU: currentUser && roles.includes('manajer tu'),
    canDrafter: currentUser && roles.includes('drafter'),
    canApproval: roles.includes('petugas akademik') || roles.includes('dekan') || roles.includes('supervisor akademik') || roles.includes('wakil dekan 1')|| roles.includes('manajer tu'),
  };
}
