import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeAll, describe, expect, it } from "vitest";

import Screen from "./PrivacyPolicy";

beforeAll(() => {
  if (!window.HTMLElement.prototype.scrollIntoView) {
    window.HTMLElement.prototype.scrollIntoView = () => {};
  }
});

function renderScreen() {
  return render(
    <MemoryRouter initialEntries={["/privacy-policy"]}>
      <Screen />
    </MemoryRouter>,
  );
}

describe("Privacy policy screen", () => {
  it("[AC-042] reaches a readable privacy policy page describing what data is collected and how it is used", () => {
    renderScreen();

    expect(screen.getByRole("heading", { name: "Privacy policy" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "What we collect" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "How we use it" })).toBeInTheDocument();
  });

  it("[AC-042] every section named in the contents is readable in the document body", () => {
    renderScreen();

    expect(screen.getByRole("heading", { name: "Scope of this policy" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Cookies and local storage" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "What other people can see" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "How long we keep it" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Your choices and how to reach us" }),
    ).toBeInTheDocument();
  });

  it("[AC-042] clicking a contents entry scrolls to and focuses its section", () => {
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: /Cookies and local storage/ }));

    const section = screen
      .getByRole("heading", { name: "Cookies and local storage" })
      .closest("section");
    expect(section).toHaveFocus();
  });

  it("[AC-042] searching the policy narrows the sections shown", () => {
    renderScreen();

    fireEvent.change(screen.getByLabelText("Search this policy"), {
      target: { value: "cookies" },
    });

    expect(screen.getByRole("heading", { name: "Cookies and local storage" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Scope of this policy" })).not.toBeInTheDocument();
  });

  it("[AC-042] an empty search shows no results and lets the visitor clear it", () => {
    renderScreen();

    fireEvent.change(screen.getByLabelText("Search this policy"), {
      target: { value: "zzz-not-in-policy" },
    });

    expect(screen.getByText("No section mentions that")).toBeInTheDocument();

    const clearButtons = screen.getAllByRole("button", { name: "Clear search" });
    fireEvent.click(clearButtons[clearButtons.length - 1]);

    expect(screen.getByRole("heading", { name: "Scope of this policy" })).toBeInTheDocument();
  });

  it("[AC-042] the data ledger tab describes what data is collected and why", () => {
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Data ledger" }));

    expect(screen.getByRole("heading", { name: "Field-level data ledger" })).toBeInTheDocument();
    expect(screen.getAllByText("users").length).toBeGreaterThan(0);
    expect(screen.getAllByText("password_hash").length).toBeGreaterThan(0);
  });

  it("[AC-042] the revision history tab loads and then shows the published versions", async () => {
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Revision history" }));

    expect(screen.getByText("Loading the revision log…")).toBeInTheDocument();

    expect(
      await screen.findByText("First published alongside the public beta."),
    ).toBeInTheDocument();
  });
});
