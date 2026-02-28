import { create, all } from "mathjs";

const math = create(all, {
  number: "BigNumber",
  precision: 64,
});

export default function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { expression } = req.body;

  if (!expression || typeof expression !== "string") {
    return res.status(400).json({ error: "Missing or invalid expression" });
  }

  // Security: block dangerous patterns
  const blocked = /require|import|process|global|eval|Function|__proto__|constructor/i;
  if (blocked.test(expression)) {
    return res.status(400).json({ error: "Expression contains blocked keywords" });
  }

  try {
    const result = math.evaluate(expression);
    const formatted =
      typeof result === "object" && result.toString
        ? result.toString()
        : String(result);

    return res.status(200).json({
      result: formatted,
      expression,
      timestamp: Date.now(),
    });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
}
