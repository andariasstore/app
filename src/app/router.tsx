import { createBrowserRouter } from 'react-router-dom'
import { CartPage } from '../pages/CartPage'
import { HomePage } from '../pages/HomePage'
import { LoginPage } from '../pages/LoginPage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { ProductPage } from '../pages/ProductPage'
import { ProfilePage } from '../pages/ProfilePage'
import { RegisterPage } from '../pages/RegisterPage'
import { RoutePlaceholder } from '../pages/RoutePlaceholder'
import { SearchPage } from '../pages/SearchPage'
import { ShopPage } from '../pages/ShopPage'
import { WishlistPage } from '../pages/WishlistPage'

export const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  { path: '/shop', element: <ShopPage /> },
  { path: '/wishlist', element: <WishlistPage /> },
  { path: '/profile', element: <ProfilePage /> },
  { path: '/product/:id', element: <ProductPage /> },
  { path: '/cart', element: <CartPage /> },
  {
    path: '/checkout',
    element: (
      <RoutePlaceholder
        title="Checkout"
        layout="standalone"
        bottomActionLabel="Place Order"
      />
    ),
  },
  {
    path: '/livechat',
    element: (
      <RoutePlaceholder
        title="Livechat"
        layout="standalone"
        bottomActionLabel="Send Message"
      />
    ),
  },
  { path: '/search', element: <SearchPage /> },
  {
    path: '/orders',
    element: (
      <RoutePlaceholder
        title="Orders"
        layout="standalone"
        bottomActionLabel="Order Filter"
      />
    ),
  },
  {
    path: '/orders/:id',
    element: (
      <RoutePlaceholder
        title="Order Detail"
        layout="standalone"
        bottomActionLabel="Order Action"
      />
    ),
  },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '*', element: <NotFoundPage /> },
])
