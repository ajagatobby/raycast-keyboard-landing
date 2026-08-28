import { DEFAULTS, RANGES } from './config.js'
import styles from './TuningPanel.module.css'

export default function TuningPanel({ settings, onChange, onClose }) {
  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <span className={styles.title}>Settings</span>
        <button className={styles.close} onClick={onClose} aria-label="Close settings">
          ✕
        </button>
      </div>

      {Object.entries(RANGES).map(([name, [min, max, step]]) => (
        <label key={name} className={styles.row}>
          <span className={styles.label}>{name}</span>
          <span className={styles.value}>{settings[name]}</span>
          <input
            type="range"
            className={styles.slider}
            min={min}
            max={max}
            step={step}
            value={settings[name]}
            onChange={(event) => onChange(name, Number(event.target.value))}
          />
        </label>
      ))}

      <button className={styles.reset} onClick={() => onChange(null, DEFAULTS)}>
        Reset to defaults
      </button>
    </div>
  )
}
