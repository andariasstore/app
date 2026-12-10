import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { LoadingState } from '../components/ui/StateView'
import { StandaloneLayout } from '../layouts/StandaloneLayout'
import { useAuth } from '../state/authStore'
import { useCommerce } from '../state/commerceStore'

export function ProfilePage() {
  const navigate = useNavigate()
  const {
    status,
    isAuthenticated,
    user,
    sessionExpired,
    logout,
    updateUserProfile,
    refreshProfile,
  } = useAuth()
  const { totalCartCount, wishlistIds } = useCommerce()

  const [editing, setEditing] = useState(false)
  const [fullNameInput, setFullNameInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  useEffect(() => {
    setFullNameInput(user?.full_name ?? user?.name ?? '')
  }, [user?.full_name, user?.name])

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault()
    const cleanName = fullNameInput.trim()
    if (!cleanName) {
      setFeedback({ type: 'error', text: 'Nama lengkap tidak boleh kosong.' })
      return
    }

    setSaving(true)
    setFeedback(null)
    try {
      await updateUserProfile({ full_name: cleanName })
      setEditing(false)
      setFeedback({ type: 'success', text: 'Profil berhasil diperbarui.' })
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memperbarui profil.',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = async () => {
    setLoggingOut(true)
    await logout()
    setLoggingOut(false)
  }

  return (
    <StandaloneLayout title="Profile">
      <div className="trx-page">
        {status === 'checking' ? (
          <LoadingState label="Memeriksa sesi akun..." />
        ) : !isAuthenticated ? (
          <>
            <Card>
              <h2 className="trx-auth-title">Akun TRX App</h2>
              <p className="trx-auth-subtitle">
                Masuk atau daftar untuk mengelola pesanan, profil, dan livechat.
              </p>

              {sessionExpired ? (
                <div className="trx-alert trx-alert--warning" role="status">
                  Sesi Anda telah berakhir. Silakan login ulang untuk melanjutkan.
                </div>
              ) : null}

              <div className="trx-hero-card__actions" style={{ marginTop: 12 }}>
                <Button fullWidth onClick={() => navigate('/login')}>
                  Login
                </Button>
                <Button
                  variant="secondary"
                  fullWidth
                  onClick={() => navigate('/register')}
                >
                  Register
                </Button>
              </div>
            </Card>

            <Card>
              <span className="trx-section-title" style={{ display: 'block', marginBottom: 8 }}>
                Akses Cepat
              </span>
              <div className="trx-menu-list">
                <Link to="/wishlist" className="trx-menu-item">
                  <span>Wishlist</span>
                  <Badge tone="neutral">{wishlistIds.length}</Badge>
                </Link>
                <Link to="/cart" className="trx-menu-item">
                  <span>Cart</span>
                  <Badge tone="neutral">{totalCartCount}</Badge>
                </Link>
              </div>
            </Card>
          </>
        ) : (
          <>
            <Card>
              <div className="trx-profile-header">
                <div className="trx-profile-avatar" aria-hidden="true">
                  {(user?.full_name || user?.name || user?.phone || 'U')
                    .charAt(0)
                    .toUpperCase()}
                </div>
                <div className="trx-profile-meta">
                  <h2 className="trx-profile-name">
                    {user?.full_name || user?.name || 'Pelanggan TRX'}
                  </h2>
                  <span className="trx-profile-phone">
                    {user?.phone || '-'}
                  </span>
                </div>
                <Badge tone="success">Aktif</Badge>
              </div>

              {feedback ? (
                <div
                  className={`trx-alert ${
                    feedback.type === 'error'
                      ? 'trx-alert--error'
                      : 'trx-alert--success'
                  }`}
                  role="status"
                >
                  {feedback.text}
                </div>
              ) : null}

              {editing ? (
                <form
                  className="trx-form-stack"
                  style={{ marginTop: 14 }}
                  onSubmit={(e) => void handleSaveProfile(e)}
                >
                  <Input
                    label="Nama Lengkap"
                    value={fullNameInput}
                    onChange={(e) => setFullNameInput(e.target.value)}
                  />
                  <div className="trx-bottom-action__row">
                    <Button
                      variant="secondary"
                      size="sm"
                      fullWidth
                      onClick={() => {
                        setEditing(false)
                        setFullNameInput(user?.full_name ?? user?.name ?? '')
                      }}
                    >
                      Batal
                    </Button>
                    <Button
                      type="submit"
                      size="sm"
                      fullWidth
                      loading={saving}
                    >
                      Simpan
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="trx-hero-card__actions" style={{ marginTop: 14 }}>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setEditing(true)}
                  >
                    Edit Nama
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => void refreshProfile()}
                  >
                    Muat Ulang Profil
                  </Button>
                </div>
              )}
            </Card>

            <Card>
              <span className="trx-section-title" style={{ display: 'block', marginBottom: 8 }}>
                Aktivitas &amp; Belanja
              </span>
              <div className="trx-menu-list">
                <Link to="/orders" className="trx-menu-item">
                  <span>Pesanan Saya</span>
                  <span className="trx-menu-item__arrow">›</span>
                </Link>
                <Link to="/wishlist" className="trx-menu-item">
                  <span>Wishlist</span>
                  <Badge tone="neutral">{wishlistIds.length}</Badge>
                </Link>
                <Link to="/cart" className="trx-menu-item">
                  <span>Cart</span>
                  <Badge tone="neutral">{totalCartCount}</Badge>
                </Link>
                <Link to="/livechat" className="trx-menu-item">
                  <span>Livechat</span>
                  <span className="trx-menu-item__arrow">›</span>
                </Link>
              </div>
            </Card>

            <Button
              variant="danger"
              fullWidth
              loading={loggingOut}
              onClick={() => void handleLogout()}
            >
              Logout
            </Button>
          </>
        )}
      </div>
    </StandaloneLayout>
  )
}
