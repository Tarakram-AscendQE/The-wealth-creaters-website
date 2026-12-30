import { CircleAlert } from "lucide-react";

/** Says what went wrong, until it is put right. */
export function Notice({ message }: { readonly message: string }) {
  return (
    <p
      role="alert"
      className="flex items-start gap-2.5 rounded-[4px] border border-alarm bg-alarm-deep px-4 py-3 text-[0.98rem] leading-[1.5] text-alarm-soft"
    >
      <CircleAlert aria-hidden="true" className="mt-0.5 size-5 flex-none" />
      {message}
    </p>
  );
}
