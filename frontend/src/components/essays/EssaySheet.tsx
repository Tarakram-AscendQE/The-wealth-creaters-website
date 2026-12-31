import type { ReactNode } from "react";

/** The paper that an essay is read on. */
export function EssaySheet({ children }: { readonly children: ReactNode }) {
  return (
    <div className="bg-paper pt-[clamp(30px,5vw,64px)] pb-[clamp(48px,7vw,88px)] text-ink [--tone-focus:var(--color-ink)]">
      <div className="mx-auto w-[min(1180px,100%-40px)] max-w-[720px]">{children}</div>
    </div>
  );
}

/** The cover picture. It is decoration: the title beside it says what the essay is about. */
export function EssayCover({ address }: { readonly address: string | undefined }) {
  if (!address) return null;
  return (
    <img src={address} alt="" className="mb-[26px] aspect-[16/9] w-full rounded-[4px] bg-parchment object-cover" />
  );
}
