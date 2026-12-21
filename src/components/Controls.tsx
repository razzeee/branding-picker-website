import { useState } from "react";

const paths = {
  copy: "M9 9h11v12H9z M15 6V3H4v12h2",
  edit: "m4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1z M14 6l4 4",
  upload: "M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5",
  light:
    "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0",
  dark: "M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z",
  external: "M6 18 18 6M7 6h11v11",
  check: "m5 12 4 4L19 6",
  code: "m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
  reset: "M4 10a8 8 0 1 1 1 7M4 4v6h6",
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function Copy({ text, xml = false }: { text: string; xml?: boolean }) {
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied");
    } catch {
      setStatus("Copy failed");
    }
    setTimeout(() => setStatus(""), 2000);
  }
  const label = xml ? "Copy XML" : `Copy ${text}`;
  return (
    <button
      title={label}
      aria-label={status || label}
      className={xml ? "primary" : "relative"}
      onClick={copy}
    >
      <Icon name={status === "Copied" ? "check" : "copy"} />
      <span aria-live="polite" className={!xml && status ? "copy-note" : ""}>
        {status || (xml ? label : "")}
      </span>
    </button>
  );
}
