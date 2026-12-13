"use client";

import { useState } from "react";
import LoginRequiredModal from "@/components/LoginRequiredModal";

export default function VoteButtons({
  captionId,
  isLoggedIn,
  initialUpvotes,
  initialDownvotes,
  initialVote,
}: {
  captionId: number;
  isLoggedIn: boolean;
  initialUpvotes: number;
  initialDownvotes: number;
  initialVote?: "up" | "down";
}) {
  const [voted, setVoted] = useState<"up" | "down" | null>(initialVote ?? null);
  const [score, setScore] = useState(initialUpvotes - initialDownvotes);
  const [showModal, setShowModal] = useState(false);

  const vote = async (voteType: "up" | "down") => {
    if (!isLoggedIn) {
      setShowModal(true);
      return;
    }

    const isSameVote = voted === voteType;

    if (isSameVote) {
      const res = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ captionId, voteType, remove: true }),
      });

      if (res.ok) {
        setVoted(null);
        setScore((current) => (voteType === "up" ? current - 1 : current + 1));
      }
      return;
    }

    const res = await fetch("/api/vote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ captionId, voteType }),
    });

    if (res.ok) {
      if (voted === "up" && voteType === "down") {
        setScore((current) => current - 2);
      } else if (voted === "down" && voteType === "up") {
        setScore((current) => current + 2);
      } else if (voted === null) {
        setScore((current) => (voteType === "up" ? current + 1 : current - 1));
      }

      setVoted(voteType);
    }
  };

  const buttonBase = "flex h-8 w-8 items-center justify-center rounded-md transition-colors";
  const inactive = "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white";
  const active = "bg-yellow-400 text-black";

  return (
    <> 
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => vote("up")}
          className={`${buttonBase} ${voted === "up" ? active : inactive}`}
          aria-label="Upvote"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m18 15-6-6-6 6" />
          </svg>
        </button>

        <div className="flex h-8 min-w-8 items-center justify-center text-lg font-bold text-zinc-900 dark:text-white">
          {score}
        </div>

        <button
          type="button"
          onClick={() => vote("down")}
          className={`${buttonBase} ${voted === "down" ? active : inactive}`}
          aria-label="Downvote"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>

      <LoginRequiredModal
        open={showModal}
        onClose={() => setShowModal(false)}
        message="Please log in to vote on captions. You will be redirected to the login page."
        next="/"
      />
    </>
  );
}