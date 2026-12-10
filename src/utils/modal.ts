let openModals = 0

export const isModalOpen = () => openModals > 0
export const registerModal = () => {
  openModals += 1
  return () => {
    openModals -= 1
  }
}
