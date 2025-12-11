import styles from './App.module.css';
import Header from './components/Header';
import AppContent from './AppContent';

function App() {
  return (
    <div className={styles.appContainer}>
      <Header />
      <main className={styles.content}>
        <AppContent />
      </main>
    </div>
  );
}

export default App;

