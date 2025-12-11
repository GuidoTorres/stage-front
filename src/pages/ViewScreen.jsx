/**
 * @file ViewScreen.jsx
 * @description This component displays the timer and messages for a specific room.
 * It is intended to be used on a public screen, controlled by the ControlPanel.
 * It receives real-time updates via a WebSocket connection and displays the timer,
 * progress bar, and any messages sent from the control panel.
 * It also plays an alarm sound when the timer reaches zero if the alarm is enabled.
 */

import styles from './ViewScreen.module.css';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { useRoomSocket } from '../hooks/useRoomSocket';


import beepSound from '../assets/beep.wav';

// A very short beep sound encoded in Base64 to be used for the alarm.
// This avoids the need for an external audio file.
// const BEEP_SOUND_DATA_URI = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAQAEAAABAAgAAABIAAAACABkYXRhAAAAAA==';

/**
 * ViewScreen component
 * @returns {JSX.Element} The public view of the timer room.
 */
function ViewScreen() {
  const { roomId } = useParams();
  const { room, error } = useRoomSocket(roomId);
  const { t } = useTranslation();


  /**
   * Determines the background color of the screen based on the remaining time.
   * @returns {string} The CSS class for the background color.
   */
  const getBackgroundColor = () => {
    if (room?.status !== 'running') return styles['bg-default'];
    const percentage = (room.remainingTime / room.duration) * 100;
    if (percentage < 10) return styles['bg-red']; // Less than 10% remaining
    if (percentage < 30) return styles['bg-yellow']; // Less than 30% remaining
    return styles['bg-green']; // Default color
  };

  // This effect runs when the remaining time or alarm status changes.
  useEffect(() => {
    let intervalId;

    if (room && room.alarmEnabled && room.status === 'running') {
      if (room.remainingTime > 0 && room.remainingTime <= 2) {
        // Play sound immediately and then every second
        const audio = new Audio(beepSound);
        audio.play().catch(e => console.error("Error playing sound:", e));

        intervalId = setInterval(() => {
          const audio = new Audio(beepSound);
          audio.play().catch(e => console.error("Error playing sound:", e));
        }, 1000); // Play every second
      } else if (room.remainingTime === 0) {
        // Play sound once when timer reaches 0
        const audio = new Audio(beepSound);
        audio.play().catch(e => console.error("Error playing sound:", e));
      }
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [room?.remainingTime, room?.alarmEnabled, room?.status]);

  if (error) return <div className={styles.error}>{t('view_screen.error_loading_room')} {error}</div>;
  if (!room) return <div className={styles.loading}>{t('view_screen.loading_room')}</div>;

  // Calculate the progress percentage for the progress bar.
  const progressPercentage = (room.duration - room.remainingTime) / room.duration * 100;

  return (
    <div className={`${styles.container} ${getBackgroundColor()}`}>
      <div className={styles.logoCorner}>Dataway</div>
      <main className={styles.mainContent}>
        {/* Display the operator's message if it exists */}
        {room.operatorMessage && (
          <div className={styles.blockTitleContainer}>
            <p className={styles.blockTitle}>{room.operatorMessage}</p>
          </div>
        )}
        <div className={styles.textCenter}>
          {/* Display the formatted remaining time */}
          <div className={styles.timer}>
            {new Date(room.remainingTime * 1000).toISOString().substr(14, 5)}
          </div>
          {/* Display the quick message if it exists */}
          {room.quickMessage && (
            <div className={styles.messageContainer}>
              <p className={styles.message}>{room.quickMessage}</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default ViewScreen;
