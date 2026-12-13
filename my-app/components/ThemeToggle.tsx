"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark" | "system";

function applyTheme(theme: Theme) {
  const dark =
    theme === "dark" ||
    (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("system");

  useEffect(() => {
    let saved: Theme = "system";
    try {
      saved = (localStorage.getItem("theme") as Theme) || "system";
    } catch {}

    const timeout = window.setTimeout(() => {
      setTheme(saved);
      applyTheme(saved);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (theme !== "system") return;
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    mediaQuery.addEventListener("change", onChange);
    return () => mediaQuery.removeEventListener("change", onChange);
  }, [theme]);

  const choose = (nextTheme: Theme) => {
    setTheme(nextTheme);
    try {
      localStorage.setItem("theme", nextTheme);
    } catch {}
    applyTheme(nextTheme);
  };

  return (
    <div className="inline-flex overflow-hidden rounded border border-zinc-300 text-[11px] dark:border-zinc-700">
      {(["light", "dark", "system"] as Theme[]).map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => choose(option)}
          className={`px-2 py-1 capitalize ${
            theme === option
              ? "bg-yellow-400 text-black"
              : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
          }`}
          aria-pressed={theme === option}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
