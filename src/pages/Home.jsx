import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import styles from './Home.module.css';

export default function Home() {
  const { t } = useTranslation();

  return (
    <div className={styles.container}>
      <main className={styles.main}>
        <div className={styles.hero}>
          <h1 className={styles.title}>Minimal timers.<br/>Maximum focus.</h1>
          <p className={styles.subtitle}>
            Run real-time team timers with zero fuss. Create a room in a click or join instantly. Stay synced, stay sharp—no clutter, just pure productivity.
          </p>
          <div className={styles.actions}>
            <Link to="/login" className={`${styles.button} ${styles.startNow}`}>Start now</Link>
            <Link to="/login" className={`${styles.button} ${styles.join}`}>Join</Link>
          </div>
        </div>
        <div className={styles.imageWrapper}>
          <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="Person using a tablet" className={styles.image} />
        </div>
      </main>
    </div>
  );
}
