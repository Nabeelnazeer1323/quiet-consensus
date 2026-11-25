import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useAnonymousIdentity } from "@/hooks/useAnonymousIdentity";

/** Single-field passphrase login. autocomplete=current-password enables Face ID / keychain autofill. */
export function LoginModal({
  open,
  onOpenChange,
  prefill,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  prefill?: string | undefined;
  onSuccess?: () => void;
}) {
  const { login } = useAnonymousIdentity();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setValue(prefill ?? "");
      setError(null);
    }
  }, [open, prefill]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[400px] border-line bg-elevated text-fg">
        <DialogTitle className="font-headline text-xl font-normal">Log in with Passphrase</DialogTitle>
        <DialogDescription className="text-fg-muted">Your 5 words are the only key. No email, ever.</DialogDescription>
        <form
          className="flex flex-col gap-3"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            const res = await login(value);
            setBusy(false);
            if (res.ok) {
              onOpenChange(false);
              onSuccess?.();
            } else setError(res.error);
          }}
        >
          <label htmlFor="passphrase-login" className="sr-only">Enter your 5-word passphrase</label>
          <input
            id="passphrase-login"
            name="password"
            type="password"
            autoComplete="current-password"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Enter your 5-word passphrase"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError(null);
            }}
            aria-invalid={!!error}
            aria-describedby={error ? "passphrase-error" : undefined}
            className="min-h-12 rounded-xl border border-line bg-surface px-3 font-data text-sm text-fg placeholder:font-sans placeholder:text-fg-muted focus:border-line-active focus:outline-none"
          />
          {error && (
            <p id="passphrase-error" role="alert" className="text-sm text-anomaly">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy || !value.trim()}
            className="min-h-12 rounded-xl bg-signal text-sm font-medium text-signal-fg disabled:opacity-40"
          >
            Restore access
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
