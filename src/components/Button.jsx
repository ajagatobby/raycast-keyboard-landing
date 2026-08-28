import styles from './Button.module.css'

const VARIANTS = { light: styles.light, dark: styles.dark }

export default function Button({
  variant = 'light',
  href,
  className = '',
  children,
  ...rest
}) {
  const Tag = href ? 'a' : 'button'
  const classes = [styles.button, VARIANTS[variant], className]
    .filter(Boolean)
    .join(' ')

  return (
    <Tag href={href} className={classes} {...rest}>
      {children}
    </Tag>
  )
}
