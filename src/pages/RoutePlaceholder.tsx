import { Link, useLocation, useParams } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { MainLayout } from '../layouts/MainLayout'
import { StandaloneLayout } from '../layouts/StandaloneLayout'

type RoutePlaceholderProps = {
  title: string
  layout: 'main' | 'standalone'
  bottomActionLabel?: string
}

const ROUTE_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Shop', path: '/shop' },
  { label: 'Search', path: '/search' },
  { label: 'Product #1', path: '/product/1' },
  { label: 'Wishlist', path: '/wishlist' },
  { label: 'Cart', path: '/cart' },
  { label: 'Checkout', path: '/checkout' },
  { label: 'Profile', path: '/profile' },
  { label: 'Orders', path: '/orders' },
  { label: 'Order Detail', path: '/orders/sample' },
  { label: 'Livechat', path: '/livechat' },
  { label: 'Login', path: '/login' },
  { label: 'Register', path: '/register' },
] as const

export function RoutePlaceholder({
  title,
  layout,
  bottomActionLabel,
}: RoutePlaceholderProps) {
  const location = useLocation()
  const params = useParams()

  const content = (
    <div className="trx-page">
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <span className="trx-section-title">Phase 2 · Design System &amp; Layout</span>
          <Badge tone={layout === 'main' ? 'primary' : 'neutral'}>
            {layout === 'main' ? 'MainLayout' : 'StandaloneLayout'}
          </Badge>
        </div>

        <h2 style={{ margin: '0 0 6px', fontSize: 22, letterSpacing: '-0.03em' }}>
          {title}
        </h2>
        <p style={{ margin: '0 0 12px', fontSize: 14, color: 'var(--trx-text-secondary)', lineHeight: 1.5 }}>
          Shell layout aktif untuk route <code>{location.pathname}</code>
          {params.id ? ` (id: ${params.id})` : ''}. Modul fitur halaman ini akan
          diimplementasikan pada fase berikutnya.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Badge tone="success">Flex Column 100%</Badge>
          <Badge tone="neutral">
            {layout === 'main' ? 'BottomNav Active' : 'No BottomNav'}
          </Badge>
          {bottomActionLabel ? (
            <Badge tone="primary">Non-Fixed BottomAction</Badge>
          ) : null}
        </div>
      </Card>

      {layout === 'standalone' && bottomActionLabel ? (
        <Card>
          <span className="trx-section-title" style={{ display: 'block', marginBottom: 10 }}>
            Keyboard &amp; Input Shell Check
          </span>
          <Input
            label="Uji input mobile (16px anti-zoom)"
            placeholder="Ketuk untuk verifikasi posisi BottomAction..."
          />
        </Card>
      ) : null}

      <Card>
        <span className="trx-section-title" style={{ display: 'block', marginBottom: 10 }}>
          Navigasi Seluruh Route ({ROUTE_LINKS.length})
        </span>
        <div className="trx-route-grid">
          {ROUTE_LINKS.map((item) => (
            <Link key={item.path} to={item.path} className="trx-route-link">
              <strong>{item.label}</strong>
              <span>{item.path}</span>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  )

  if (layout === 'main') {
    return <MainLayout>{content}</MainLayout>
  }

  const bottomAction = bottomActionLabel ? (
    <div className="trx-bottom-action__row">
      <span style={{ fontSize: 13, color: 'var(--trx-text-secondary)', fontWeight: 500 }}>
        Slot: {bottomActionLabel}
      </span>
      {title === 'Page Not Found' ? (
        <Link to="/" className="trx-btn trx-btn--primary trx-btn--sm">
          Back to Home
        </Link>
      ) : (
        <Badge tone="primary">Non-Fixed Ready</Badge>
      )}
    </div>
  ) : undefined

  return (
    <StandaloneLayout title={title} bottomAction={bottomAction}>
      {content}
    </StandaloneLayout>
  )
}
