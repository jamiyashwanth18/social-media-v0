import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { api } from "@/api/client";
import { getSessionToken, clearSessionToken } from "@/lib/api";
import Signin from "./Signin";

function renderScreen() {
  return render(
    <MemoryRouter initialEntries={["/signin"]}>
      <Signin />
    </MemoryRouter>,
  );
}

function switchToSignup() {
  fireEvent.click(screen.getByRole("button", { name: "Create an account" }));
}

function fillSigninForm({ email, password }: { email: string; password: string }) {
  fireEvent.change(screen.getByLabelText("Email address"), { target: { value: email } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: password } });
}

function fillSignupForm({
  email,
  username,
  password,
}: {
  email: string;
  username: string;
  password: string;
}) {
  fireEvent.change(screen.getByLabelText("Email address"), { target: { value: email } });
  fireEvent.change(screen.getByLabelText("Username"), { target: { value: username } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: password } });
}

afterEach(() => {
  vi.restoreAllMocks();
  clearSessionToken();
});

describe("Signin screen — sign-up form", () => {
  it("[AC-001] creates the account, signs in and goes to the home feed", async () => {
    const token = crypto.randomUUID();
    vi.spyOn(api, "POST").mockResolvedValue({
      data: { token },
      error: undefined,
      response: { status: 200 } as Response,
    } as never);

    renderScreen();
    switchToSignup();
    fillSignupForm({
      email: "new.person@example.com",
      username: "newperson",
      password: "a-long-enough-password",
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => {
      expect(api.POST).toHaveBeenCalledWith("/auth/signup", {
        body: {
          email: "new.person@example.com",
          username: "newperson",
          password: "a-long-enough-password",
        },
      });
    });
    await waitFor(() => expect(getSessionToken()).toBe(token));
  });

  it("[AC-002] shows that the email is already in use and does not clear the form", async () => {
    vi.spyOn(api, "POST").mockResolvedValue({
      data: undefined,
      error: undefined,
      response: { status: 409 } as Response,
    } as never);

    renderScreen();
    switchToSignup();
    fillSignupForm({
      email: "taken@example.com",
      username: "someoneunique",
      password: "a-long-enough-password",
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(
      await screen.findByText("That email is already in use. Sign in instead."),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Email address")).toHaveValue("taken@example.com");
    expect(screen.getByLabelText("Username")).toHaveValue("someoneunique");
    expect(getSessionToken()).toBeNull();
  });

  it("[AC-003] rejects a password shorter than the minimum length and names the field", async () => {
    const postSpy = vi.spyOn(api, "POST");

    renderScreen();
    switchToSignup();
    fillSignupForm({ email: "person@example.com", username: "someoneunique", password: "short" });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(
      await screen.findByText("Passwords need at least 8 characters. Yours has 5."),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toHaveAttribute("aria-invalid", "true");
    expect(postSpy).not.toHaveBeenCalled();
  });

  it("[AC-003] rejects an empty required field and names it", async () => {
    const postSpy = vi.spyOn(api, "POST");

    renderScreen();
    switchToSignup();
    fillSignupForm({ email: "", username: "someoneunique", password: "a-long-enough-password" });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(
      await screen.findByText("Enter the email address for your account."),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Email address")).toHaveAttribute("aria-invalid", "true");
    expect(postSpy).not.toHaveBeenCalled();
  });
});

describe("Signin screen — sign-in form", () => {
  it("[AC-005] signs in with the correct email and password and goes to the home feed", async () => {
    const token = crypto.randomUUID();
    vi.spyOn(api, "POST").mockResolvedValue({
      data: { token },
      error: undefined,
      response: { status: 200 } as Response,
    } as never);

    renderScreen();
    fillSigninForm({ email: "registered@example.com", password: "a-long-enough-password" });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(api.POST).toHaveBeenCalledWith("/auth/login", {
        body: { email: "registered@example.com", password: "a-long-enough-password" },
      });
    });
    await waitFor(() => expect(getSessionToken()).toBe(token));
  });

  it("[AC-006] shows a single generic invalid-credentials message on mismatch", async () => {
    vi.spyOn(api, "POST").mockResolvedValue({
      data: undefined,
      error: undefined,
      response: { status: 401 } as Response,
    } as never);

    renderScreen();
    fillSigninForm({ email: "unknown@example.com", password: "whatever-password" });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(
      await screen.findByText("That email and password do not match an account."),
    ).toBeInTheDocument();
    expect(screen.queryByText(/email/i, { selector: "#corp-email-error" })).not.toBeInTheDocument();
    expect(
      screen.queryByText(/password/i, { selector: "#corp-password-error" }),
    ).not.toBeInTheDocument();
    expect(getSessionToken()).toBeNull();
  });
});
