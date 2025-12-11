import React from 'react';
import styles from './PaymentOptions.module.css';
import { useTranslation } from 'react-i18next';

const PaymentOptions = () => {
  const { t } = useTranslation();

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>{t('payment_options.title')}</h1>
        <p className={styles.description}>{t('payment_options.description')}</p>
        <div className={styles.optionsList}>
          <div className={styles.optionItem}>
            <h2>{t('payment_options.option1_title')}</h2>
            <p>{t('payment_options.option1_description')}</p>
          </div>
          <div className={styles.optionItem}>
            <h2>{t('payment_options.option2_title')}</h2>
            <p>{t('payment_options.option2_description')}</p>
          </div>
          <div className={styles.optionItem}>
            <h2>{t('payment_options.option3_title')}</h2>
            <p>{t('payment_options.option3_description')}</p>
          </div>
        </div>
        <p className={styles.contactInfo}>{t('payment_options.contact_info')}</p>
      </div>
    </div>
  );
};

export default PaymentOptions;