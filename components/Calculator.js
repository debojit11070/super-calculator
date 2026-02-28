import { useState, useCallback, useEffect } from "react";
import Display from "./Display";
import History from "./History";
import styles from "../styles/Calculator.module.css";

const BUTTONS = [
  // Row 1 - Memory & clear
  [
    { label: "MC", type: "memory", action: "mc" },
    { label: "MR", type: "memory", action: "mr" },
    { label: "M+", type: "memory", action: "m+" },
    { label: "M-", type: "memory", action: "m-" },
    { label: "C", type: "clear", action: "clear" },
    { label: "CE", type: "clear", action: "ce" },
  ],
  // Row 2 - Scientific
  [
    { label: "sin", type: "func", value: "sin(" },
    { label: "cos", type: "func", value: "cos(" },
    { label: "tan", type: "func", value: "tan(" },
    { label: "log", type: "func", value: "log10(" },
    { label: "ln", type: "func", value: "log(" },
    { label: "√", type: "func", value: "sqrt(" },
  ],
  // Row 3 - Scientific row 2
  [
    { label: "x²", type: "func", value: "^2" },
    { label: "xⁿ", type: "func", value: "^" },
    { label: "π", type: "const", value: "pi" },
    { label: "e", type: "const", value: "e" },
    { label: "(", type: "paren", value: "(" },
    { label: ")", type: "paren", value: ")" },
  ],
  // Row 4 - Numbers & operators
  [
    { label: "7", type: "num", value: "7" },
    { label: "8", type: "num", value: "8" },
    { label: "9", type: "num", value: "9" },
    { label: "÷", type: "op", value: "/" },
    { label: "⌫", type: "action", action: "backspace" },
    { label: "%", type: "op", value: "%" },
  ],
  // Row 5
  [
    { label: "4", type: "num", value: "4" },
    { label: "5", type: "num", value: "5" },
    { label: "6", type: "num", value: "6" },
    { label: "×", type: "op", value: "*" },
    { label: "!", type: "func", value: "factorial(" },
    { label: "abs", type: "func", value: "abs(" },
  ],
  // Row 6
  [
    { label: "1", type: "num", value: "1" },
    { label: "2", type: "num", value: "2" },
    { label: "3", type: "num", value: "3" },
    { label: "−", type: "op", value: "-" },
    { label: "asin", type: "func", value: "asin(" },
    { label: "acos", type: "func", value: "acos(" },
  ],
  // Row 7
  [
    { label: "0", type: "num", value: "0" },
    { label: ".", type: "num", value: "." },
    { label: "±", type: "action", action: "negate" },
    { label: "+", type: "op", value: "+" },
    { label: "atan", type: "func", value: "atan(" },
    { label: "=", type: "action", action: "equals" },
  ],
];

export default function Calculator() {
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const [memory, setMemory] = useState("0");
  const [showHistory, setShowHistory] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("calc_history");
      if (saved) setHistory(JSON.parse(saved));
      const savedMem = localStorage.getItem("calc_memory");
      if (savedMem) setMemory(savedMem);
    } catch {}
  }, []);

  // Save history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("calc_history", JSON.stringify(history));
    } catch {}
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem("calc_memory", memory);
    } catch {}
  }, [memory]);

  const calculate = useCallback(
    async (expr) => {
      if (!expr.trim()) return;
      setIsLoading(true);
      setError(null);

      try {
        const res = await fetch("/api/calculate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ expression: expr }),
        });
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || "Calculation error");
          setIsLoading(false);
          return;
        }

        setResult(data.result);
        setHistory((prev) => {
          const entry = {
            expression: expr,
            result: data.result,
            timestamp: data.timestamp,
          };
          const updated = [entry, ...prev];
          return updated.slice(0, 50); // Keep max 50 entries
        });
      } catch (err) {
        setError("Network error — please try again");
      }
      setIsLoading(false);
    },
    []
  );

  const handleButton = useCallback(
    (btn) => {
      // Clear actions
      if (btn.action === "clear") {
        setExpression("");
        setResult(null);
        setError(null);
        return;
      }
      if (btn.action === "ce") {
        setExpression("");
        setError(null);
        return;
      }

      // Memory
      if (btn.action === "mc") {
        setMemory("0");
        return;
      }
      if (btn.action === "mr") {
        setExpression((prev) => prev + memory);
        return;
      }
      if (btn.action === "m+") {
        if (result !== null) {
          try {
            const sum = parseFloat(memory) + parseFloat(result);
            setMemory(String(sum));
          } catch {}
        }
        return;
      }
      if (btn.action === "m-") {
        if (result !== null) {
          try {
            const diff = parseFloat(memory) - parseFloat(result);
            setMemory(String(diff));
          } catch {}
        }
        return;
      }

      // Backspace
      if (btn.action === "backspace") {
        setExpression((prev) => prev.slice(0, -1));
        return;
      }

      // Negate
      if (btn.action === "negate") {
        setExpression((prev) => {
          if (prev.startsWith("-")) return prev.slice(1);
          return "-" + prev;
        });
        return;
      }

      // Equals
      if (btn.action === "equals") {
        calculate(expression);
        return;
      }

      // If we just got a result and the user presses a number, start fresh
      if (result !== null && btn.type === "num") {
        setResult(null);
        setError(null);
        setExpression(btn.value);
        return;
      }

      // If we just got a result and the user presses an operator, continue from result
      if (result !== null && (btn.type === "op" || btn.type === "func")) {
        setExpression(result + (btn.value || ""));
        setResult(null);
        setError(null);
        return;
      }

      // Default: append value
      if (btn.value !== undefined) {
        setExpression((prev) => prev + btn.value);
        setError(null);
      }
    },
    [expression, result, memory, calculate]
  );

  const handleRecall = useCallback((item) => {
    setExpression(item.expression);
    setResult(item.result);
    setError(null);
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  // Keyboard support
  useEffect(() => {
    const handleKey = (e) => {
      const key = e.key;
      if ("0123456789".includes(key)) {
        handleButton({ type: "num", value: key });
      } else if (key === "+") {
        handleButton({ type: "op", value: "+" });
      } else if (key === "-") {
        handleButton({ type: "op", value: "-" });
      } else if (key === "*") {
        handleButton({ type: "op", value: "*" });
      } else if (key === "/") {
        e.preventDefault();
        handleButton({ type: "op", value: "/" });
      } else if (key === ".") {
        handleButton({ type: "num", value: "." });
      } else if (key === "(" || key === ")") {
        handleButton({ type: "paren", value: key });
      } else if (key === "Enter" || key === "=") {
        e.preventDefault();
        calculate(expression);
      } else if (key === "Backspace") {
        handleButton({ action: "backspace" });
      } else if (key === "Escape") {
        handleButton({ action: "clear" });
      } else if (key === "^") {
        handleButton({ type: "func", value: "^" });
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [handleButton, expression, calculate]);

  const getButtonClass = (btn) => {
    const classes = [styles.btn];
    if (btn.type === "num") classes.push(styles.btnNum);
    if (btn.type === "op") classes.push(styles.btnOp);
    if (btn.type === "func") classes.push(styles.btnFunc);
    if (btn.type === "const") classes.push(styles.btnConst);
    if (btn.type === "memory") classes.push(styles.btnMemory);
    if (btn.type === "clear") classes.push(styles.btnClear);
    if (btn.type === "paren") classes.push(styles.btnParen);
    if (btn.action === "equals") classes.push(styles.btnEquals);
    if (btn.action === "backspace") classes.push(styles.btnBackspace);
    return classes.join(" ");
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.calculator}>
        {/* Top bar */}
        <div className={styles.topBar}>
          <h1 className={styles.title}>Super Calculator</h1>
          <div className={styles.topBarRight}>
            {memory !== "0" && <span className={styles.memoryIndicator}>M</span>}
            <button
              className={`${styles.historyToggle} ${showHistory ? styles.historyToggleActive : ""}`}
              onClick={() => setShowHistory((v) => !v)}
              title="Toggle history"
            >
              &#128339;
            </button>
          </div>
        </div>

        <Display expression={expression} result={result} error={error} />

        {isLoading && <div className={styles.loader} />}

        {/* Buttons */}
        <div className={styles.buttons}>
          {BUTTONS.map((row, ri) => (
            <div className={styles.btnRow} key={ri}>
              {row.map((btn, bi) => (
                <button
                  key={`${ri}-${bi}`}
                  className={getButtonClass(btn)}
                  onClick={() => handleButton(btn)}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* History sidebar */}
      <div className={`${styles.historySidebar} ${showHistory ? styles.historySidebarOpen : ""}`}>
        <History history={history} onRecall={handleRecall} onClear={handleClearHistory} />
      </div>
    </div>
  );
}
