import { Suspense, lazy } from 'react'
import Button from './Button.jsx'
import StaticScene from './keyboard/StaticScene.jsx'
import useMediaQuery from '../hooks/useMediaQuery.js'
import { SCENE_MEDIA_QUERY } from './keyboard/config.js'
import { PlayIcon, RaycastNuphyLockup } from './icons.jsx'
import styles from './Hero.module.css'

// three, fiber and drei are the bulk of the bundle and none of it is needed to
// paint the banner, so the scene streams in behind the copy above it.
const KeyboardScene = lazy(() => import('./keyboard/KeyboardScene.jsx'))

export default function Hero() {
  const canRenderScene = useMediaQuery(SCENE_MEDIA_QUERY)

  return (
    <div className={styles.container}>
      <div className={`container ${styles.content}`}>
        <div className={styles.animate}>
          <RaycastNuphyLockup className={styles.logos} />
        </div>

        <h1 className={`${styles.heading} ${styles.animate}`}>
          The Raycast Keyboard
        </h1>

        <p className={`${styles.subHeading} ${styles.animate}`}>
          A low-profile mechanical keyboard designed for instant access to your
          favorite commands.
        </p>

        <div className={`${styles.actions} ${styles.animate}`}>
          <Button variant="light" href="#">
            <span className={`${styles.price} ${styles.soldOutPrice}`}>
              $149.95
            </span>
            Join the waitlist
          </Button>
          <Button variant="dark">
            <PlayIcon />
            Watch video
          </Button>
        </div>

        <p className={`${styles.shippingNotice} ${styles.animate}`}>
          <span className={styles.soldOutNotice}>Sold out.</span> Join the
          waitlist for the next batch.
        </p>
      </div>

      {canRenderScene ? (
        <div className={styles.sceneSlot}>
          <Suspense fallback={null}>
            <KeyboardScene />
          </Suspense>
        </div>
      ) : (
        <StaticScene />
      )}
    </div>
  )
}
