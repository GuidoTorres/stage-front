import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './LoginPage.module.css';
import { useTranslation } from 'react-i18next';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState(1); // 1: email, 2: code
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setMessage('');
    try {
      const response = await fetch('/api/auth/magic-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Error requesting code.');
      
      setMessage(data.message);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, token: code }),
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Error verifying code.');
      
      localStorage.setItem('sessionToken', data.token); 
      
      navigate('/control/new'); 

    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.loginBox}>
        <h2 className={styles.title}>{step === 1 ? t('login.title') : t('login.verify_title')}</h2>
        <p className={styles.subtitle}>
          {step === 1 ? t('login.subtitle') : t('login.verify_subtitle')}
        </p>

        {/* <div className={styles.separator}>{t('login.or_separator')}</div> */}

        {step === 1 ? (
          <form onSubmit={handleRequestCode} className={styles.form}>
            <input
              type="email"
              placeholder={t('login.email_placeholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={styles.input}
            />
            <button type="submit" className={styles.button} disabled={isLoading}>
              {isLoading ? t('login.sending') : t('login.send_code')}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyCode} className={styles.form}>
            <input
              type="text"
              placeholder={t('login.code_placeholder')}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              className={styles.input}
            />
            <button type="submit" className={styles.button} disabled={isLoading}>
              {isLoading ? t('login.verifying') : t('login.verify_and_login')}
            </button>
          </form>
        )}

        {message && <p className={styles.message}>{message}</p>}
        {error && <p className={styles.error}>{error}</p>}

        {step === 2 && (
          <button onClick={() => setStep(1)} className={styles.backButton}>
            {t('login.back_to_email')}
          </button>
        )}
      </div>
    </div>
  );
};

export default LoginPage;