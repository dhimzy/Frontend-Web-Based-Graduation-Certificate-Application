
export default function access(initialState: { currentUser?: API.CurrentUser } | undefined) {
  const { currentUser } = initialState ?? {};

  return {
    canAdmin: currentUser && currentUser.access === 'admin',
    canPemohon: currentUser && currentUser.access === 'mahasiswa',
    canDekan: currentUser && currentUser.access === 'dekan',
    canSpvAkademik: currentUser && currentUser.access === 'spv akademik',
    canMTU: currentUser && currentUser.access === 'manajer tu',
    canDrafter: currentUser && currentUser.access === 'drafter',
  };
}
