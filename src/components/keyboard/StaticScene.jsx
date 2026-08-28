import { ASSETS } from './config.js'
import styles from './StaticScene.module.css'

// Narrow-viewport stand-in: skips the model, audio and the whole three.js bundle.
export default function StaticScene() {
  return (
    <div className={styles.staticScene}>
      <img className={styles.bg} src={ASSETS.bg} alt="" draggable={false} />
      <img
        className={styles.keyboard}
        src={ASSETS.staticKeyboard}
        alt="The Raycast Keyboard"
        draggable={false}
      />
    </div>
  )
}
