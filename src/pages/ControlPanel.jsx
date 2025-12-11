/**
 * @file ControlPanel.jsx
 * @description This component serves as the main interface for controlling a timer room.
 * It allows the user to manage the timer (start, pause, reset), send messages,
 * create and manage a schedule of timed events, and view the room's status.
 * It communicates with the backend via a WebSocket connection and HTTP requests.
 */

import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useRoomSocket } from "../hooks/useRoomSocket";
import { QRCodeSVG } from "qrcode.react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlay,
  faPause,
  faRedo,
  faPlus,
  faTrash,
  faForward,
  faBell,
  faPaperPlane,
  faClock,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";


import styles from "./ControlPanel.module.css";
import { useTranslation } from "react-i18next";

// The base URL for the API, loaded from environment variables or defaulting to localhost.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

/**
 * ControlPanel component
 * @returns {JSX.Element} The main control interface for a timer room.
 */
function ControlPanel() {
  const { t } = useTranslation();
  const { roomId } = useParams(); // Gets the room ID from the URL.
  const { room, error } = useRoomSocket(roomId); // Custom hook to manage the WebSocket connection.

  // State for the quick message input.
  const [message, setMessage] = useState("");
  // State for the history of sent messages.
  const [messageHistory, setMessageHistory] = useState([]);
  // State for the schedule of timed events.
  const [schedule, setSchedule] = useState([]);

  // State for the duration of a new schedule item.
  const [newScheduleDuration, setNewScheduleDuration] = useState(1);
  // State for the message of a new schedule item.
  const [newScheduleMessage, setNewScheduleMessage] = useState("");
  // State for predefined quick messages.
  const [quickMessages, setQuickMessages] = useState([
    "Quedan 5 minutos",
    "Ve cerrando",
    "No se escucha",
  ]);

  // Predefined templates for schedules.
  const timerTemplates = {
    pomodoro: [
      { duration: 25, message: "Trabajo" },
      { duration: 5, message: "Descanso Corto" },
      { duration: 25, message: "Trabajo" },
      { duration: 5, message: "Descanso Corto" },
      { duration: 25, message: "Trabajo" },
      { duration: 5, message: "Descanso Corto" },
      { duration: 25, message: "Trabajo" },
      { duration: 15, message: "Descanso Largo" },
    ],
    meeting: [
      { duration: 10, message: "Introducción" },
      { duration: 30, message: "Discusión" },
      { duration: 5, message: "Preguntas y Respuestas" },
    ],
  };

  /**
   * Loads a predefined template into the schedule.
   * @param {string} templateName - The name of the template to load.
   */
  const handleLoadTemplate = (templateName) => {
    if (timerTemplates[templateName]) {
      setSchedule(timerTemplates[templateName]);
      console.log(`Plantilla '${templateName}' cargada.`);
    }
  };

  /**
   * Sends a command to the backend API (e.g., 'start', 'pause', 'reset').
   * @param {string} command - The command to send.
   */
  const sendCommand = (command) => {
    fetch(`${API_URL}/api/rooms/${roomId}/${command}`, { method: "POST" });
  };

  /**
   * Sends a quick message to be displayed on the view screen.
   */
  const handleUpdateMessage = () => {
    fetch(`${API_URL}/api/rooms/${roomId}/message`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });
    setMessageHistory((prevHistory) => [...prevHistory, message]);
    setMessage("");
  };

  /**
   * Adds a new item to the schedule.
   */
  const handleAddScheduleItem = () => {
    if (newScheduleDuration > 0) {
      setSchedule((prevSchedule) => [
        ...prevSchedule,
        { duration: newScheduleDuration, message: newScheduleMessage },
      ]);
      setNewScheduleDuration(1);
      setNewScheduleMessage("");
    }
  };

  /**
   * Removes an item from the schedule.
   * @param {number} indexToRemove - The index of the item to remove.
   */
  const handleRemoveScheduleItem = (indexToRemove) => {
    setSchedule((prevSchedule) =>
      prevSchedule.filter((_, index) => index !== indexToRemove)
    );
  };

  /**
   * Clears the entire schedule.
   */
  const handleClearSchedule = () => {
    setSchedule([]);
    console.log("Cronograma limpiado.");
  };

  /**
   * Toggles the alarm for a specific schedule item.
   * @param {number} indexToToggle - The index of the item to toggle the alarm for.
   */
  const handleToggleScheduleAlarm = (indexToToggle) => {
    setSchedule((prevSchedule) =>
      prevSchedule.map((item, index) =>
        index === indexToToggle
          ? { ...item, alarmEnabled: !item.alarmEnabled }
          : item
      )
    );
  };

  /**
   * Applies the current schedule to the room, sending it to the backend.
   */
  const handleApplySchedule = async () => {
    if (schedule.length > 0) {
      try {
        // Send the entire schedule to the backend
        const response = await fetch(
          `${API_URL}/api/rooms/${roomId}/schedule`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ schedule }),
          }
        );

        if (!response.ok) {
          throw new Error("Failed to update schedule on backend.");
        }

        console.log("Schedule updated on backend. Now starting timer...");
        // After updating the schedule, send the start command
        await fetch(`${API_URL}/api/rooms/${roomId}/start`, { method: "POST" });
        console.log("Timer started with first schedule item.");
      } catch (err) {
        console.error("Error applying schedule:", err);
        // Optionally, display an error message to the user
      }
    } else {
      console.log("No schedule items to apply.");
    }
  };

  /**
   * Plays a specific block from the schedule.
   * @param {number} blockIndex - The index of the block to play.
   */
  const handlePlaySpecificBlock = async (blockIndex) => {
    console.log(`Attempting to play block at index: ${blockIndex}`);
    if (schedule.length === 0) {
      console.log("No hay temporizadores programados para iniciar.");
      return;
    }

    try {
      // 1. Send the entire schedule to the backend first
      console.log("Sending schedule to backend:", schedule);
      const updateScheduleResponse = await fetch(
        `${API_URL}/api/rooms/${roomId}/schedule`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ schedule }),
        }
      );

      if (!updateScheduleResponse.ok) {
        const errorData = await updateScheduleResponse.json();
        throw new Error(
          errorData.message ||
          "Failed to update schedule on backend before playing block."
        );
      }
      console.log(
        "Schedule synchronized with backend. Now sending play command..."
      );

      // 2. Then, send the command to play the specific block
      console.log(`Sending play command for block index: ${blockIndex}`);
      const playBlockResponse = await fetch(
        `${API_URL}/api/rooms/${roomId}/play/${blockIndex}`,
        {
          method: "POST",
        }
      );
      if (!playBlockResponse.ok) {
        const errorData = await playBlockResponse.json();
        throw new Error(errorData.message || "Failed to play specific block.");
      }
      console.log(`Playing block ${blockIndex + 1}.`);
    } catch (err) {
      console.error("Error playing block:", err);
      // Optionally, display an error message to the user
    }
  };

  /**
   * Advances to the next block in the schedule.
   */
  const handleNextBlock = async () => {
    try {
      const response = await fetch(`${API_URL}/api/rooms/${roomId}/next`, {
        method: "POST",
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Failed to advance to next block."
        );
      }
      console.log("Advanced to next block.");
    } catch (err) {
      console.error("Error advancing block:", err);
      // Optionally, display an error message to the user
    }
  };

  // The URL for the view screen, to be displayed as a link and QR code.
  const viewUrl = `${window.location.origin}/view/${roomId}`;

  if (error) return <div className={styles.error}>Error: {error}</div>;
  if (!room) return <div className={styles.loading}>Cargando sala...</div>;

  return (
    <div className={styles.container}>

      <div className={styles.topHeaderRow}>
        <p className={styles.title}>
          {t("control_panel.room_id")} {roomId}
        </p>
      </div>

      <div className={styles.mainLayout}>
        <div className={styles.leftColumn}>


          <div className={styles.qrLinkBox}>
            <div style={{ backgroundColor: "white", padding: "5px", borderRadius: "8px" }}>
              <QRCodeSVG value={viewUrl} size={80} level="H" />
            </div>
            <div>
              <h2 className={styles.cardTitle} >
                {t("control_panel.presenter_link_title")}
              </h2>
              <Link to={`/view/${roomId}`} target="_blank" className={styles.link}>
                {viewUrl}
              </Link>
            </div>
          </div>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>
              {t("control_panel.timer_status_title")}
            </h2>
            {room.operatorMessage && (
              <p className={styles.currentBlockTitle}>{room.operatorMessage}</p>
            )}
            <div className={styles.circularTimerContainer}>
              <svg className={styles.circularProgress} viewBox="0 0 100 100">
                <circle
                  className={styles.circularProgressBg}
                  cx="50"
                  cy="50"
                  r="45"
                ></circle>
                <circle
                  className={styles.circularProgressBar}
                  cx="50"
                  cy="50"
                  r="45"
                  style={{
                    strokeDashoffset: `calc(283 * (1 - ${room.remainingTime / room.duration}))`,
                  }}
                ></circle>
              </svg>
              <p className={styles.timer}>
                {new Date(room.remainingTime * 1000)
                  .toISOString()
                  .substr(14, 5)}
              </p>
            </div>
            <p className={styles.status}>
              {t("control_panel.status")} {" "}
              <span className={styles.statusValue}>{t(`status_${room.status}`) || room.status}</span>
            </p>
            <div className={styles.controls}>
              <button
                onClick={() => {
                  if (room.status === "running") {
                    sendCommand("pause");
                  } else {
                    schedule.length > 0 && sendCommand("start");
                  }
                }}
                className={`${styles.button} ${styles.start} ${room.status === "running" ? styles.pauseActive : ""}`}
                title={room.status === "running" ? t("control_panel.pause_button") : t("control_panel.start_button")}
                disabled={schedule.length === 0}
              >
                {room.status === "running" ? (
                  <FontAwesomeIcon icon={faPause} />
                ) : (
                  <FontAwesomeIcon icon={faPlay} />
                )}
              </button>
              <button
                onClick={() => sendCommand("reset")}
                className={`${styles.button} ${styles.reset}`}
                title={t("control_panel.reset_button")}
              >
                <FontAwesomeIcon icon={faRedo} />
              </button>
              <button
                onClick={handleNextBlock}
                className={`${styles.button} ${styles.nextBlock}`}
                title={t("control_panel.next_block_button")}
              >
                <FontAwesomeIcon icon={faForward} />
              </button>
            </div>
          </div>

        </div>


        <div className={styles.centerColumn}>
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>
              {t("control_panel.quick_message_title")}
            </h2>
            <div className={styles.inputGroupRow}>
              <div className={styles.inputLabelAndBox}>
                <label htmlFor="quickMessageInput" className={styles.inputLabel}>
                  {t("message_label")}
                </label>
                <textarea
                  id="quickMessageInput"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className={styles.input}
                  placeholder={t("control_panel.quick_message_placeholder")}
                  rows={3}
                  style={{ resize: "vertical", minHeight: "40px" }}
                />
              </div>
              <div className={styles.inputButtonMessage}>

                <button
                  onClick={handleUpdateMessage}
                  className={styles.button}
                  title={t("control_panel.send_button")}                >
                  <FontAwesomeIcon icon={faPaperPlane} />
                </button>
              </div>
            </div>
            <div className={styles.quickMessageContainer}>
              <strong style={{ color: "#7EA6CC", fontSize: "1rem" }}>{t("quick_messages_title")}</strong>
              <div className={styles.quickMessageButtons}>
                {quickMessages.map((qMsg, index) => (
                  <button
                    key={index}
                    onClick={() => setMessage(t(`quick_message_${index}`) || qMsg)}
                    className={`${styles.button} ${styles.quickMessageButton}`}
                  >
                    {t(`quick_message_${index}`) || qMsg}
                  </button>
                ))}
              </div>
            </div>
            <h3 className={styles.messageHistoryTitle}>
              {t("control_panel.message_history_title")}
            </h3>
            <div className={styles.messageHistory}>
              {messageHistory.length === 0 ? (
                <p className={styles.noMessages}>
                  {t("control_panel.no_messages_sent")}
                </p>
              ) : (
                <ul className={styles.messageList}>
                  {messageHistory.map((msg, index) => (
                    <li key={index} className={styles.messageItem}>
                      {msg}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
        <div className={styles.rightColumn}>

          <div className={styles.card}>
            <div className={styles.flexGrowTemplates}>
              <h2 className={styles.cardTitle}>
                {t("control_panel.timer_templates_title")}
              </h2>
              <div className={styles.templateButtons}>
                <button
                  onClick={() => handleLoadTemplate("pomodoro")}
                  className={`${styles.button} ${styles.templateButton}`}
                  title={t("control_panel.pomodoro_template")}
                >
                  {t("control_panel.pomodoro_template")}
                </button>
                <button
                  onClick={() => handleLoadTemplate("meeting")}
                  className={`${styles.button} ${styles.templateButton}`}
                  title={t("control_panel.meeting_template")}
                >
                  {t("control_panel.meeting_template")}
                </button>
              </div>
              <hr />
              <h2 className={styles.cardTitle}>
                {t("control_panel.schedule_timers_title")}
              </h2>
              <div className={styles.scheduleInputGroup}>
                <div>
                  <label htmlFor="scheduleMessageInput" className={styles.inputLabel}>
                    {t("message_label")}
                  </label>
                  <input
                    id="scheduleMessageInput"
                    type="text"
                    value={newScheduleMessage}
                    onChange={(e) => setNewScheduleMessage(e.target.value)}
                    className={styles.input}
                    placeholder={t("control_panel.message_optional_placeholder")}
                  />
                </div>
                <div>
                  <label htmlFor="scheduleDurationInput" className={styles.inputLabel}>
                    {t("control_panel.duration_placeholder")}
                  </label>
                  <input
                    id="scheduleDurationInput"
                    type="number"
                    value={newScheduleDuration}
                    onChange={(e) => setNewScheduleDuration(parseInt(e.target.value))}
                    className={styles.input}
                    placeholder={t("control_panel.duration_placeholder")}
                    min="1"
                  />
                </div>
                <button
                  onClick={handleAddScheduleItem}
                  className={`${styles.button} ${styles.green}`}
                  title={t("control_panel.add_button")}
                >
                  <FontAwesomeIcon icon={faPlus} />
                </button>
              </div>
              <div className={styles.scheduleListContainer}>
                {schedule.length === 0 ? (
                  <p className={styles.noMessages}>
                    {t("control_panel.no_timers_scheduled")}
                  </p>
                ) : (
                  <ul className={styles.scheduleList}>
                    {schedule.map((item, index) => (
                      <li key={index} className={styles.scheduleItem}>
                        <span>
                          {item.duration} min{" "}
                          {item.message && `(${item.message})`}
                        </span>
                        <div className={styles.scheduleItemActions}>
                          <button
                            onClick={() => handlePlaySpecificBlock(index)}
                            className={`${styles.button} ${styles.playScheduleItem}`}
                          >
                            <FontAwesomeIcon icon={faPlay} />
                          </button>
                          <button
                            onClick={() => handleToggleScheduleAlarm(index)}
                            className={`${styles.button} ${styles.alarmToggleBtn} ${item.alarmEnabled ? styles.alarmActive : ""}`}
                          >
                            <FontAwesomeIcon icon={faBell} />
                          </button>
                          <button
                            onClick={() => handleRemoveScheduleItem(index)}
                            className={`${styles.button} ${styles.red}`}
                          >
                            <FontAwesomeIcon icon={faTrash} />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}

export default ControlPanel;
