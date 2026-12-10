import { RouterProvider } from 'react-router-dom'
import { router } from './app/router'
import { AuthProvider } from './state/authStore'
import { CatalogProvider } from './state/catalogStore'
import { CommerceProvider } from './state/commerceStore'

export default function App() {
  return (
    <AuthProvider>
      <CatalogProvider>
        <CommerceProvider>
          <RouterProvider router={router} />
        </CommerceProvider>
      </CatalogProvider>
    </AuthProvider>
  )
}
