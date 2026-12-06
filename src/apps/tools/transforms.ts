export type Category = "text" | "numbers";
export type Transform = {
  id: string;
  label: string;
  description: string;
  run: (value: string, custom: string) => string;
};

function formatNumber(value: string, decimal: string, separator: string) {
  const trimmed = value.trim();
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(trimmed)) {
    throw new Error(
      "Enter a number with a dot for decimals and no grouping separators, for example −12345.67 (use a standard minus sign).",
    );
  }
  const sign = /^[+-]/.test(trimmed) ? trimmed[0] : "";
  const [integer, fraction] = trimmed.replace(/^[+-]/, "").split(".");
  return (
    sign +
    (integer || "0").replace(/\B(?=(\d{3})+(?!\d))/g, separator) +
    (fraction !== undefined ? decimal + fraction : "")
  );
}
function phone(value: string, style: "spaces" | "dashes" | "parentheses") {
  if (!/^[+\d\s().-]+$/.test(value.trim()))
    throw new Error(
      "Enter a phone number using digits, spaces, +, parentheses, or dashes.",
    );
  const digits = value.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 13)
    throw new Error(
      "Use a 10-digit phone number, optionally preceded by a 1–3 digit country code.",
    );
  const local = digits.slice(-10);
  const prefix =
    digits.length > 10
      ? `+${digits.slice(0, -10)} `
      : value.trim().startsWith("+")
        ? "+"
        : "";
  const [area, first, last] = [
    local.slice(0, 3),
    local.slice(3, 6),
    local.slice(6),
  ];
  return (
    prefix +
    (style === "parentheses"
      ? `(${area}) ${first}-${last}`
      : [area, first, last].join(style === "spaces" ? " " : "-"))
  );
}
export const transforms: Record<Category, Transform[]> = {
  text: [
    {
      id: "spaces",
      label: "Remove all spaces",
      description: "Remove spaces, tabs, and line breaks.",
      run: (v) => v.replace(/\s/g, ""),
    },
    {
      id: "trim",
      label: "Trim edges",
      description: "Remove whitespace at the start and end.",
      run: (v) => v.trim(),
    },
    {
      id: "extra",
      label: "Clean extra spaces",
      description: "Collapse repeated whitespace into one space.",
      run: (v) => v.trim().replace(/\s+/g, " "),
    },
    {
      id: "breaks",
      label: "Remove line breaks",
      description: "Turn multiple lines into a single line.",
      run: (v) => v.replace(/\r\n|[\r\n]/g, " "),
    },
    {
      id: "upper",
      label: "UPPERCASE",
      description: "Convert all letters to uppercase.",
      run: (v) => v.toUpperCase(),
    },
    {
      id: "lower",
      label: "lowercase",
      description: "Convert all letters to lowercase.",
      run: (v) => v.toLowerCase(),
    },
    {
      id: "special",
      label: "Remove special characters",
      description: "Keep letters, numbers, and whitespace.",
      run: (v) => v.replace(/[^\p{L}\p{M}\p{N}\s]/gu, ""),
    },
    {
      id: "accents",
      label: "Remove accents",
      description: "Convert accented letters to plain letters.",
      run: (v) => v.normalize("NFD").replace(/\p{M}/gu, ""),
    },
    {
      id: "custom",
      label: "Remove chosen characters",
      description: "Remove every occurrence of each character you specify.",
      run: (v, custom) => {
        if (!custom)
          throw new Error("Enter the characters you want to remove.");
        const chars = new Set(custom);
        return [...v].filter((c) => !chars.has(c)).join("");
      },
    },
  ],
  numbers: [
    {
      id: "digits",
      label: "Digits only",
      description:
        "Remove everything except 0–9, including signs and decimals.",
      run: (v) => v.replace(/\D/g, ""),
    },
    {
      id: "commas",
      label: "1,234.56",
      description: "Group thousands with commas. Input decimal: dot.",
      run: (v) => formatNumber(v, ".", ","),
    },
    {
      id: "dots",
      label: "1.234,56",
      description: "Group thousands with dots. Input decimal: dot.",
      run: (v) => formatNumber(v, ",", "."),
    },
    {
      id: "groups",
      label: "1 234.56",
      description: "Group thousands with spaces. Input decimal: dot.",
      run: (v) => formatNumber(v, ".", " "),
    },
    {
      id: "phone-spaces",
      label: "555 123 4567",
      description: "Phone: 10 local digits, optional country code.",
      run: (v) => phone(v, "spaces"),
    },
    {
      id: "phone-dashes",
      label: "555-123-4567",
      description: "Phone: separate digit groups with dashes.",
      run: (v) => phone(v, "dashes"),
    },
    {
      id: "phone-parentheses",
      label: "(555) 123-4567",
      description: "Phone: put the area code in parentheses.",
      run: (v) => phone(v, "parentheses"),
    },
  ],
};
