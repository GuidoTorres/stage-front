import styles from './Header.module.css';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function Header({ showNav, showCreate }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');

  const isHome = location.pathname === '/';
  const isView = location.pathname.startsWith('/view');

  if (isView) {
    return null;
  }

  const showNavResolved = showNav !== undefined ? showNav : isHome;
  const showCreateResolved = showCreate !== undefined ? showCreate : isHome;

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  const handleCreateRoom = async () => {
    setIsCreating(true);
    setError('');
    try {
      const res = await fetch('/api/rooms', { method: 'POST' });
      if (!res.ok) throw new Error('Error creating room');
      const data = await res.json();
      const roomId = data.roomId || data.id || data._id;
      if (roomId) {
        navigate(`/control/${roomId}`);
      } else {
        throw new Error('Could not get room ID from response.');
      }
    } catch (err) {
      setError(err.message);
      setIsCreating(false);
    }
  };

  return (
    <header className={styles.header}>
      <Link to="/" className={styles.logo}>Dataway</Link>

      {showNavResolved && (
        <nav className={styles.nav}>
          <a href="#">Features</a>
          <a href="#">How it works</a>
          <a href="#">Updates</a>
          <a href="#">Help</a>
        </nav>
      )}

      {!showNavResolved && !location.pathname.startsWith('/view') && (
        <div className={styles.languageSwitcher}>
          <button
            onClick={() => changeLanguage('en')}
            className={i18n.language.startsWith('en') ? styles.activeLang : ''}
          >
            EN
          </button>
          <button
            onClick={() => changeLanguage('es')}
            className={i18n.language.startsWith('es') ? styles.activeLang : ''}
          >
            ES
          </button>
        </div>
      )}

      {showCreateResolved && (
        <button
          className={styles.createRoomButton}
          onClick={handleCreateRoom}
          disabled={isCreating}
        >
          {isCreating ? t('home.creating_room') || 'Creating...' : t('home.create_room_button') || 'Create room'}
        </button>
      )}

      {error && <p className={styles.error}>{error}</p>}
    </header>
  );
}