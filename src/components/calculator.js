const PRECEDENCE = { "+": 1, "-": 1, "×": 2, "÷": 2, neg: 3, "^": 4 };

export function tokenize(expression) {
    const text = expression
        .replaceAll("**", "^")
        .replaceAll("*", "×")
        .replaceAll("/", "÷");
    const pattern =
        /\s*(?:((?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)|([-+×÷^()]))\s*/y;
    const tokens = [];
    while (pattern.lastIndex < text.length) {
        const match = pattern.exec(text);
        if (!match) throw new Error("ورودی نامعتبر");
        tokens.push(match[1] !== undefined ? Number(match[1]) : match[2]);
    }
    return tokens;
}

export function toPostfix(tokens) {
    const output = [];
    const stack = [];
    let expectNumber = true;
    for (const token of tokens) {
        if (typeof token === "number") {
            if (!expectNumber) throw new Error("عبارت اشتباه است");
            output.push(token);
            expectNumber = false;
        } else if (token === "(") {
            if (!expectNumber) throw new Error("قبل از پرانتز عملگر بگذار");
            stack.push(token);
        } else if (token === ")") {
            if (expectNumber) throw new Error("عبارت ناقص است");
            while (stack.length && stack.at(-1) !== "(")
                output.push(stack.pop());
            if (!stack.length) throw new Error("پرانتز اضافه است");
            stack.pop();
        } else if (expectNumber) {
            if (token === "-") stack.push("neg");
            else if (token !== "+") throw new Error("عبارت اشتباه است");
        } else {
            while (
                stack.length &&
                (PRECEDENCE[stack.at(-1)] > PRECEDENCE[token] ||
                    (token !== "^" &&
                        PRECEDENCE[stack.at(-1)] === PRECEDENCE[token]))
            ) {
                output.push(stack.pop());
            }
            stack.push(token);
            expectNumber = true;
        }
    }

    if (expectNumber) throw new Error("عبارت ناقص است");
    while (stack.length) {
        const operator = stack.pop();
        if (operator === "(") throw new Error("پرانتز بسته نشده");
        output.push(operator);
    }
    return output;
}

export function evaluatePostfix(postfix) {
    const stack = [];

    for (const token of postfix) {
        if (typeof token === "number") {
            stack.push(token);
            continue;
        }
        if (token === "neg") {
            stack.push(-stack.pop());
            continue;
        }

        const b = stack.pop();
        const a = stack.pop();
        if (token === "+") stack.push(a + b);
        else if (token === "-") stack.push(a - b);
        else if (token === "×") stack.push(a * b);
        else if (token === "^") stack.push(a ** b);
        else {
            if (b === 0) throw new Error("تقسیم بر صفر ممکن نیست");
            stack.push(a / b);
        }
    }
    return stack[0];
}

export function calculate(expression) {
    const result = evaluatePostfix(toPostfix(tokenize(expression)));
    if (!Number.isFinite(result)) throw new Error("عدد خیلی بزرگ است");
    return Number(result.toPrecision(12));
}
