import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { PostText } from "./postText";

function renderAt(text: string) {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/" element={<PostText text={text} />} />
        <Route path="/profile" element={<div>Profile screen</div>} />
        <Route path="/hashtag" element={<div>Hashtag screen</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("PostText", () => {
  it("[AC-022] renders a URL as a clickable external link", () => {
    renderAt("Check out https://example.com/notes for details");
    const link = screen.getByRole("link", { name: "https://example.com/notes" });
    expect(link).toHaveAttribute("href", "https://example.com/notes");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("[AC-023] renders an @mention as a link to the mentioned user's profile", () => {
    renderAt("Nice work @janedoe");
    const mention = screen.getByRole("button", { name: "@janedoe" });
    fireEvent.click(mention);
    expect(screen.getByText("Profile screen")).toBeInTheDocument();
  });

  it("[AC-024] renders a #hashtag as a link to the Hashtag screen for that tag", () => {
    renderAt("Loving this #craft today");
    const hashtag = screen.getByRole("button", { name: "#craft" });
    fireEvent.click(hashtag);
    expect(screen.getByText("Hashtag screen")).toBeInTheDocument();
  });

  it("leaves plain text unaffected", () => {
    renderAt("Just a plain thought with no links");
    expect(screen.getByText("Just a plain thought with no links")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("renders mixed content: a link, a mention and a hashtag together", () => {
    renderAt("See https://site.dev/x from @alice about #design");
    expect(screen.getByRole("link", { name: "https://site.dev/x" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "@alice" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "#design" })).toBeInTheDocument();
  });
});
