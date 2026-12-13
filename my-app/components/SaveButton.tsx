"use client";

import { useState } from "react";
import LoginRequiredModal from "@/components/LoginRequiredModal";

export default function SaveButton({
  captionId,
  isLoggedIn,
  initiallySaved = false,
}: {
  captionId: number;
  isLoggedIn: boolean;
  initiallySaved?: boolean;
}) {
  const [saved, setSaved] = useState(initiallySaved);
  const [showModal, setShowModal] = useState(false);

  const toggleSaved = async () => {
    if (!isLoggedIn) {
      setShowModal(true);
      return;
    }

    const nextSaved = !saved;
    const res = await fetch("/api/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ captionId, remove: !nextSaved }),
    });

    if (res.ok) {
      setSaved(nextSaved);
    } else {
      const result = await res.json().catch(() => null);
      alert(result?.error || "Unable to save this post.");
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={toggleSaved}
        className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
          saved
            ? "bg-yellow-400 text-black"
            : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
        }`}
        aria-label={saved ? "Remove from saved posts" : "Save post"}
        aria-pressed={saved}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
        </svg>
      </button>

      <LoginRequiredModal
        open={showModal}
        onClose={() => setShowModal(false)}
        message="Please log in to save posts. You will be redirected to the login page."
        next="/"
      />
    </>
  );
}
