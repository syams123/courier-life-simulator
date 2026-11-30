import { useRegisterSW } from 'virtual:pwa-register/react'

export function useOfflineUpdate() {
  const { needRefresh: [updateAvailable], updateServiceWorker } = useRegisterSW({
    onRegisterError(error: unknown) {
      console.error('Pendaftaran service worker gagal.', error)
    },
  })

  return { updateAvailable, updateServiceWorker }
}
