import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { buttonStyles } from "@/components/common/buttonStyles";
import { CONTROL } from "@/components/common/controlStyles";
import { Field } from "@/components/common/Field";
import { validity } from "@/components/common/fieldState";
import { signIn } from "@/services/studioApi";
import type { StudioSession } from "@/services/studioSession";
import { cn } from "@/utils/cn";
import { Notice } from "./Notice";
import { StudioBar } from "./StudioBar";

interface SignInProps {
  /** Why someone who was working is asked again. */
  readonly reason: string | null;
  readonly onSignedIn: (session: StudioSession) => void;
}

export function SignIn({ reason, onSignedIn }: SignInProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(reason);

  const usernameError = checked && !username.trim() ? "Enter your username." : undefined;
  const passwordError = checked && !password ? "Enter your password." : undefined;

  const submit = async () => {
    setChecked(true);
    setProblem(null);
    if (!username.trim() || !password) return;
    setBusy(true);
    const answer = await signIn(username, password);
    setBusy(false);
    if (answer.ok) onSignedIn({ token: answer.data.token, displayName: answer.data.displayName });
    else setProblem(answer.message);
  };

  return (
    <>
      <StudioBar />
      <main className="mx-auto w-[min(420px,100%-40px)] pt-[clamp(40px,9vh,104px)] pb-20">
        <h1 className="font-latin text-[2.1rem]">Sign in to the studio</h1>
        <p className="mt-2 mb-7 text-mist">Write and publish the essays of The Wealth Creaters.</p>
        {problem ? <Notice message={problem} /> : null}
        <form
          noValidate
          className="mt-6 grid gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          <Field id="username" label="Username" error={usernameError}>
            <input
              id="username"
              className={CONTROL}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
              }}
              {...validity("username", usernameError)}
            />
          </Field>
          <Field id="password" label="Password" error={passwordError}>
            <div className="relative">
              <input
                id="password"
                type={visible ? "text" : "password"}
                className={cn(CONTROL, "pr-13")}
                autoComplete="current-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                }}
                {...validity("password", passwordError)}
              />
              <button
                type="button"
                aria-label={visible ? "Hide the password" : "Show the password"}
                onClick={() => {
                  setVisible(!visible);
                }}
                className="absolute inset-y-0 right-0 grid w-12 cursor-pointer place-items-center border-0 bg-transparent text-mist hover:text-ivory"
              >
                {visible ? (
                  <EyeOff aria-hidden="true" className="size-5" />
                ) : (
                  <Eye aria-hidden="true" className="size-5" />
                )}
              </button>
            </div>
          </Field>
          <button type="submit" className={buttonStyles("solid", "submit")} disabled={busy} aria-busy={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </main>
    </>
  );
}
