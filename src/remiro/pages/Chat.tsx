import { useEffect } from "react";

import RemiroAiApp from "@/remiro-ai/App.jsx";

// Side-effect import: provides the full chat app styling.
import "@/remiro-ai/index.css";

export default function Chat() {
  useEffect(() => {
    document.body.classList.add("remiro-chat-page");

    return () => {
      document.body.classList.remove("remiro-chat-page");
    };
  }, []);

  return <RemiroAiApp />;
}

