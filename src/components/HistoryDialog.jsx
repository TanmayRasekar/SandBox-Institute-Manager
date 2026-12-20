import styles from "./HistoryDialog.module.css";

const HistoryDialog = ({ student, onClose }) => {
  if (!student) return null;

  const formatDateTime = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const history = [...(student.history || [])].reverse();

  const getInitials = (name) => {
    if (!name) return "S";

    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  return (
    <div className={styles.overlay} onMouseDown={onClose}>
      <div className={styles.modal} onMouseDown={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div>
            <h2>Enquiry History</h2>
            <p>
              Change records for <strong>{student.name}</strong>
            </p>
            <span className={styles.studentId}>{student.id}</span>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className={styles.historyContent}>
          {history.length > 0 ? (
            <div className={styles.historyList}>
              {history.map((entry, index) => (
                <div className={styles.historyItem} key={entry.id}>
                  <div className={styles.timeline}>
                    <span className={styles.timelineDot}></span>

                    {index !== history.length - 1 && (
                      <span className={styles.timelineLine}></span>
                    )}
                  </div>

                  <div className={styles.historyCard}>
                    <div className={styles.historyTop}>
                      <strong>{entry.field}</strong>
                      <span>{formatDateTime(entry.changedAt)}</span>
                    </div>

                    <div className={styles.changeDetails}>
                      <div>
                        <span className={styles.label}>Previous Value</span>
                        <p>{entry.oldValue || "—"}</p>
                      </div>

                      <div>
                        <span className={styles.label}>New Value</span>
                        <p className={styles.newValue}>
                          {entry.newValue || "—"}
                        </p>
                      </div>
                    </div>

                    <div className={styles.changedBy}>
                      <div className={styles.employeeAvatar}>
                        {getInitials(entry.changedBy)}
                      </div>

                      <div>
                        <span className={styles.label}>Changed By</span>
                        <p>{entry.changedBy || "Unknown Employee"}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.emptyHistory}>
              <div className={styles.emptyIcon}>↻</div>
              <h3>No History Available</h3>
              <p>Changes made to this enquiry will appear here.</p>
            </div>
          )}
        </div>

        <div className={styles.footer}>
          <button
            type="button"
            className={styles.closeFooterButton}
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default HistoryDialog;
