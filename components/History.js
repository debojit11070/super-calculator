import styles from "../styles/Calculator.module.css";

export default function History({ history, onRecall, onClear }) {
  return (
    <div className={styles.historyPanel}>
      <div className={styles.historyHeader}>
        <h3>History</h3>
        <span className={styles.historyCount}>{history.length}/50</span>
        {history.length > 0 && (
          <button className={styles.historyClearBtn} onClick={onClear} title="Clear history">
            &#x1D5EB;
          </button>
        )}
      </div>
      <div className={styles.historyList}>
        {history.length === 0 ? (
          <p className={styles.historyEmpty}>No calculations yet</p>
        ) : (
          history.map((item, i) => (
            <button
              key={item.timestamp + "-" + i}
              className={styles.historyItem}
              onClick={() => onRecall(item)}
              title="Click to recall"
            >
              <span className={styles.historyExpr}>{item.expression}</span>
              <span className={styles.historyResult}>= {item.result}</span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
