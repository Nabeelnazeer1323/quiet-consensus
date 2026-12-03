import { act, fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { clearAllAppData } from "@/platform/storage";
import { LOGIN_ERROR, getActiveAccount } from "@/services/identityService";
import { renderApp } from "@/test/renderApp";

beforeEach(() => {
  clearAllAppData();
  window.history.replaceState(null, "", "/");
});

async function openSheet() {
  fireEvent.click(await screen.findByLabelText("Open settings"));
  return screen.findByTestId("life-mirror");
}

describe("Life Mirror sheet", () => {
  it("passphrase is hidden until tapped, and keychain form has the right autofill fields", async () => {
    renderApp();
    const sheet = await openSheet();
    const pass = getActiveAccount()!.passphrase;
    expect(within(sheet).getByTestId("passphrase")).not.toHaveTextContent(pass);
    fireEvent.click(within(sheet).getByRole("button", { name: "Reveal passphrase" }));
    expect(within(sheet).getByTestId("passphrase")).toHaveTextContent(pass);
    const user = sheet.querySelector('input[autocomplete="username"]') as HTMLInputElement;
    const pw = sheet.querySelector('input[autocomplete="new-password"]') as HTMLInputElement;
    expect(user.value).toBe(getActiveAccount()!.profile.handle);
    expect(pw.type).toBe("password");
    expect(pw.value).toBe(pass);
    expect(within(sheet).getByTestId("recovery-card").dataset["restoreUrl"]).toMatch(new RegExp(`/#restore=${pass}$`));
  });

  it("wrong passphrase shows the quiet inline error", async () => {
    renderApp();
    const sheet = await openSheet();
    fireEvent.click(within(sheet).getByRole("button", { name: "Switch / Log In" }));
    const input = await screen.findByPlaceholderText("Enter your 5-word passphrase");
    expect(input).toHaveAttribute("autocomplete", "current-password");
    fireEvent.change(input, { target: { value: "wrong words go right here" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Restore access" })));
    expect(await screen.findByRole("alert")).toHaveTextContent(LOGIN_ERROR);
  });

  it("fresh session isolates votes; logging back in restores them without a reload", async () => {
    renderApp();
    const card = await screen.findByTestId("card-q-cashier-twenty");
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Say nothing and leave" })));
    const a = getActiveAccount()!;

    let sheet = await openSheet();
    fireEvent.click(within(sheet).getByRole("button", { name: "Start Fresh Session" }));
    await act(async () => fireEvent.click(await screen.findByRole("button", { name: "Start fresh" })));
    expect(getActiveAccount()!.profile.id).not.toBe(a.profile.id);
    expect((await screen.findByTestId("card-q-cashier-twenty")).dataset["state"]).toBe("blind");

    sheet = await openSheet();
    fireEvent.click(within(sheet).getByRole("button", { name: "Switch / Log In" }));
    fireEvent.change(await screen.findByPlaceholderText("Enter your 5-word passphrase"), {
      target: { value: a.passphrase.split("-").join("  ").toUpperCase() },
    });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Restore access" })));
    expect(getActiveAccount()!.profile.id).toBe(a.profile.id);
    fireEvent.click(screen.getByRole("tab", { name: "Stream" }));
    expect((await screen.findByTestId("stream-q-cashier-twenty")).dataset["state"]).toBe("revealed");
  }, 20000); // walks many cards through a 50-question feed

  it("#restore= link prefills the login and is scrubbed from the URL", async () => {
    window.history.replaceState(null, "", "/#restore=velvet-harbor-citrus-lantern-echo");
    renderApp();
    const input = await screen.findByPlaceholderText("Enter your 5-word passphrase");
    expect(input).toHaveValue("velvet-harbor-citrus-lantern-echo");
    expect(window.location.hash).toBe("");
  });

  it("outliers and answered count reflect my votes", async () => {
    renderApp();
    const card = await screen.findByTestId("card-q-cashier-twenty");
    await act(async () => fireEvent.click(within(card).getByRole("button", { name: "Say nothing and leave" })));
    fireEvent.click(screen.getByRole("tab", { name: "Mirror" }));
    const panel = await screen.findByTestId("mirror-panel");
    expect(panel).toHaveTextContent("1 question answered");
    const sheet = await openSheet();
    expect(within(sheet).queryByText("Your Life Mirror")).toBeNull();
    expect(within(panel).getByTestId("outliers")).toHaveTextContent("You disagreed with 58% of your peers on");
  });
});
