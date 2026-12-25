"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { MessageCircleQuestion } from "lucide-react";

const ChatPanel = dynamic(() => import("./ChatPanel"), { ssr: false });

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);

  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => opener.current?.focus());
  };

  return (
    <div className="fixed right-4 bottom-4 z-40 md:right-6 md:bottom-6">
      {open ? (
        <ChatPanel onClose={close} />
      ) : (
        <button
          ref={opener}
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ask the AI"
          className="button w-13 px-0 roomy:w-auto roomy:px-5"
        >
          <MessageCircleQuestion className="size-5 roomy:hidden" />
          <span className="hidden roomy:inline">Ask the AI</span>
        </button>
      )}
    </div>
  );
}
