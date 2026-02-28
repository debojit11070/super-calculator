import { useState, useRef, useEffect } from "react";
import styles from "../styles/Calculator.module.css";

export default function Display({ expression, result, error }) {
  const exprRef = useRef(null);

  useEffect(() => {
    if (exprRef.current) {
      exprRef.current.scrollLeft = exprRef.current.scrollWidth;
    }
  }, [expression]);

  return (
    <div className={styles.display}>
      <div className={styles.displayExpr} ref={exprRef}>
        {expression || "0"}
      </div>
      <div className={`${styles.displayResult} ${error ? styles.displayError : ""}`}>
        {error ? error : result !== null ? `= ${result}` : ""}
      </div>
    </div>
  );
}
