import React from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import ConsentBanner from "@/components/ConsentBanner";

function renderBanner() {
  return render(
    <MemoryRouter>
      <ConsentBanner />
    </MemoryRouter>,
  );
}

describe("ConsentBanner", () => {
  beforeEach(() => {
    window.localStorage.clear();
    cleanup();
  });

  it("[AC-040] shows the banner when no choice has been stored", () => {
    renderBanner();
    expect(screen.getByTestId("consent-banner")).toBeInTheDocument();
    expect(screen.getByTestId("consent-privacy-link")).toBeInTheDocument();
  });

  it("[AC-040] accepting hides the banner and persists the choice", () => {
    renderBanner();
    fireEvent.click(screen.getByTestId("consent-accept"));
    expect(screen.queryByTestId("consent-banner")).not.toBeInTheDocument();
    expect(window.localStorage.getItem("cookie-consent")).toBe("accepted");
  });

  it("[AC-040] declining hides the banner and persists the choice", () => {
    renderBanner();
    fireEvent.click(screen.getByTestId("consent-decline"));
    expect(screen.queryByTestId("consent-banner")).not.toBeInTheDocument();
    expect(window.localStorage.getItem("cookie-consent")).toBe("declined");
  });

  it("[AC-041] does not show the banner again after a choice was already stored", () => {
    window.localStorage.setItem("cookie-consent", "accepted");
    renderBanner();
    expect(screen.queryByTestId("consent-banner")).not.toBeInTheDocument();
  });
});
