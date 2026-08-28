import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Button from './Button.jsx'
import { AppleIcon, RaycastMark, RaycastWordmark } from './icons.jsx'
import styles from './Navbar.module.css'

const LINKS = [
  'Store',
  'Pro',
  'AI',
  'iOS',
  'Windows',
  'Teams',
  'Enterprise',
  'Blog',
  'Pricing',
]

const COLLAPSED_HEIGHT = 58

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const navbarRef = useRef(null)

  // The bar animates its own height, so open needs a concrete px value, not auto.
  useLayoutEffect(() => {
    const navbar = navbarRef.current
    if (!navbar) return

    if (!menuOpen) {
      navbar.style.height = ''
      return
    }
    navbar.style.height = `${navbar.scrollHeight}px`
  }, [menuOpen])

  // Close on resize past the breakpoint, so desktop never inherits an inline height.
  useEffect(() => {
    if (!menuOpen) return

    const desktop = window.matchMedia('(min-width: 880px)')
    const close = () => setMenuOpen(false)
    desktop.addEventListener('change', close)

    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'

    return () => {
      desktop.removeEventListener('change', close)
      document.body.style.overflow = overflow
    }
  }, [menuOpen])

  return (
    <div
      className={`${styles.container} ${menuOpen ? styles.menuOpen : ''}`}
      id="navbar"
    >
      <nav
        ref={navbarRef}
        className={styles.navbar}
        style={menuOpen ? undefined : { height: COLLAPSED_HEIGHT }}
      >
        <div className={styles.logoContainer}>
          <a href="/" aria-label="Raycast">
            <RaycastMark className={styles.logoMark} />
            <RaycastWordmark className={styles.logoFull} />
          </a>

          <button
            type="button"
            className={styles.navToggle}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className={styles.navToggleLine} />
            <span className={styles.navToggleLine} />
            <span className={styles.navToggleLine} />
          </button>
        </div>

        <div className={styles.navigation}>
          {LINKS.map((label) => (
            <a key={label} href="#" className={styles.navLink}>
              {label}
            </a>
          ))}
        </div>

        <div className={styles.secondary}>
          <div className={styles.signedOutWide}>
            <a href="#" className={styles.navLink}>
              Log in
            </a>
            <Button variant="light" href="#" className={styles.downloadButton}>
              <AppleIcon />
              Download
            </Button>
          </div>

          <div className={styles.signedOutMedium}>
            <Button variant="light" href="#">
              Log in
            </Button>
          </div>
        </div>
      </nav>
    </div>
  )
}
