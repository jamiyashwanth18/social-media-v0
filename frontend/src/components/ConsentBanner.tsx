import React from "react";
import { Link } from "react-router-dom";

import { Button } from "@/lib/ui";

const CONSENT_KEY = "cookie-consent";

function readStoredChoice(): string | null {
  try {
    return window.localStorage.getItem(CONSENT_KEY);
  } catch {
    return null;
  }
}

/**
 * AC-040/AC-041: shown on first load until the visitor accepts or declines;
 * once a choice is stored, it is not shown again in the same browser.
 */
export default function ConsentBanner() {
  const [choice, setChoice] = React.useState<string | null>(() => readStoredChoice());

  if (choice) return null;

  const respond = (value: "accepted" | "declined") => {
    try {
      window.localStorage.setItem(CONSENT_KEY, value);
    } catch {
      // ignore storage failures; the choice still hides the banner for this session
    }
    setChoice(value);
  };

  return (
    <div
      data-testid="consent-banner"
      className="fixed inset-x-0 bottom-0 z-50 flex flex-col gap-3 border-t bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
      style={{ borderColor: "var(--brand-border)" }}
    >
      <p className="text-sm">
        {"We use cookies to run this site. Read our "}
        <Link to="/privacy-policy" data-testid="consent-privacy-link" className="underline">
          {"privacy policy"}
        </Link>
        {"."}
      </p>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="secondary"
          data-testid="consent-decline"
          onClick={() => respond("declined")}
        >
          {"Decline"}
        </Button>
        <Button type="button" data-testid="consent-accept" onClick={() => respond("accepted")}>
          {"Accept"}
        </Button>
      </div>
    </div>
  );
}
