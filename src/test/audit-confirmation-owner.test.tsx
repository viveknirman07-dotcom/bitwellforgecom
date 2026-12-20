import { act, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ThankYou from "@/pages/audit/ThankYou";

const mocks = vi.hoisted(() => ({ auth: { user: { id: "buyer-a" } as { id: string } | null, loading: false }, call: vi.fn() }));
vi.mock("@/hooks/use-auth", () => ({ useAuth: () => mocks.auth }));
vi.mock("@/hooks/use-seo", () => ({ useSEO: vi.fn() }));
vi.mock("@/pages/audit/shared", () => ({
  call: mocks.call, btn: "", btnStyle: {},
  Page: ({ children }: { children: React.ReactNode }) => <main>{children}</main>,
  Lead: ({ children }: { children: React.ReactNode }) => <p>{children}</p>,
  Note: ({ children }: { children: React.ReactNode }) => <p>{children}</p>,
  Progress: () => null,
}));
const paid = { payment_status: "paid", order_ref: "PRIVATE-ORDER-A", token: "private-intake-a" };
const page = () => <MemoryRouter initialEntries={["/audit/thank-you?order=order-a"]}><ThankYou /></MemoryRouter>;

describe("audit confirmation ownership", () => {
  beforeEach(() => { mocks.auth = { user: { id: "buyer-a" }, loading: false }; mocks.call.mockReset(); });
  it("removes the previous buyer's reference and intake link on sign-out", async () => {
    mocks.call.mockResolvedValue(paid);
    const view = render(page());
    await screen.findByText(paid.order_ref);
    expect(screen.getByRole("link", { name: "Complete Your Business Information" })).toHaveAttribute("href", "/audit/intake?t=private-intake-a");
    mocks.auth.user = null;
    view.rerender(page());
    expect(screen.queryByText(paid.order_ref)).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Complete Your Business Information" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sign in to continue" })).toBeInTheDocument();
  });
  it("hides loaded credentials when a different account's lookup fails", async () => {
    mocks.call.mockResolvedValueOnce(paid).mockRejectedValueOnce(new Error("Order not found"));
    const view = render(page());
    await screen.findByText(paid.order_ref);
    mocks.auth.user = { id: "buyer-b" };
    view.rerender(page());
    await screen.findByText("Order not found");
    expect(screen.queryByText(paid.order_ref)).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Complete Your Business Information" })).not.toBeInTheDocument();
  });
  it("ignores a previous account's response after an account switch", async () => {
    let resolveOld!: (value: typeof paid) => void;
    mocks.call.mockImplementationOnce(() => new Promise(resolve => { resolveOld = resolve; })).mockRejectedValueOnce(new Error("Order not found"));
    const view = render(page());
    await waitFor(() => expect(mocks.call).toHaveBeenCalledTimes(1));
    mocks.auth.user = { id: "buyer-b" };
    view.rerender(page());
    await screen.findByText("Order not found");
    await act(async () => { resolveOld(paid); });
    expect(screen.queryByText(paid.order_ref)).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Complete Your Business Information" })).not.toBeInTheDocument();
  });
});