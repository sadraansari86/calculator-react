import { useState } from "react";
import { calculate } from "./calculator.js";

const BUTTONS = [
    "7",
    "8",
    "9",
    "÷",
    "C",
    "4",
    "5",
    "6",
    "×",
    "⌫",
    "1",
    "2",
    "3",
    "-",
    "(",
    "0",
    ".",
    "**",
    "+",
    ")",
    "=",
];

export default function Body() {
    const [expression, setExpression] = useState("");
    const [error, setError] = useState("");
    const [isResult, setIsResult] = useState(false);

    function update(value) {
        setExpression(value);
        setError("");
        setIsResult(false);
    }

    function showResult() {
        if (!expression.trim()) return;
        try {
            setExpression(String(calculate(expression)));
            setError("");
            setIsResult(true);
        } catch (err) {
            setError(err.message);
        }
    }

    function handleClick(key) {
        if (key === "=") showResult();
        else if (key === "C") update("");
        else if (key === "⌫")
            update(expression.slice(0, expression.endsWith("**") ? -2 : -1));
        else if (isResult && /[0-9.(]/.test(key)) update(key);
        else update(expression + key);
    }

    function handleChange(event) {
        update(event.target.value.replace(/[^0-9.+\-*/×÷()^e ]/g, ""));
    }

    function handleSubmit(event) {
        event.preventDefault();
        showResult();
    }

    return (
        <div className="body">
            <form onSubmit={handleSubmit}>
                <div className="input_div">
                    <input
                        type="text"
                        dir="ltr"
                        value={expression}
                        onChange={handleChange}
                        placeholder="0"
                        aria-label="عبارت محاسباتی"
                        autoFocus
                    />
                </div>
                <p className="error" role="alert">
                    {error}
                </p>
                <div className="buttons">
                    {BUTTONS.map((key) => (
                        <button
                            type="button"
                            key={key}
                            className={key === "=" ? "equals" : undefined}
                            onClick={() => handleClick(key)}
                        >
                            {key}
                        </button>
                    ))}
                </div>
            </form>
        </div>
    );
}
