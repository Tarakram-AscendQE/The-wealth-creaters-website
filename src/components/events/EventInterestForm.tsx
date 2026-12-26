import type { ReactNode } from "react";
import { Bilingual } from "@/components/common/Bilingual";
import { buttonStyles } from "@/components/common/buttonStyles";
import { EVENTS } from "@/content/events/events";
import { useEventInterestForm } from "@/hooks/useEventInterestForm";
import { useLanguage } from "@/hooks/useLanguage";
import type { Localized } from "@/types/content";
import { cn } from "@/utils/cn";
import { cleanPhoneInput } from "@/utils/phone";

const { form: COPY } = EVENTS;

const CONTROL =
  "w-full rounded-[4px] border-[1.5px] bg-field px-3.5 py-[13px] font-body text-[1.02rem] leading-[1.4] font-normal text-ivory focus:shadow-[0_0_0_3px_rgba(242,185,59,.3)] focus:outline-none";

function controlStyles(invalid = false): string {
  return cn(CONTROL, invalid ? "border-alarm" : "border-field-line focus:border-gold");
}

export function EventInterestForm() {
  const language = useLanguage();
  const { invalid, message, sending, onSubmit } = useEventInterestForm();

  const required = (field: "name" | "phone" | "city") => ({
    id: field,
    name: field,
    "aria-invalid": invalid.has(field),
    "aria-describedby": invalid.has(field) ? `${field}-error` : undefined,
    className: controlStyles(invalid.has(field)),
  });

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="grid gap-4 rounded-[6px] border border-rule bg-indigo p-[clamp(22px,3.2vw,34px)]"
    >
      <h2 className="text-[1.35rem]">
        <Bilingual text={COPY.title} />
      </h2>
      <Field id="name" label={COPY.name.label} error={invalid.has("name") ? COPY.name.error : null}>
        <input {...required("name")} autoComplete="name" />
      </Field>
      <Field id="phone" label={COPY.phone.label} error={invalid.has("phone") ? COPY.phone.error : null}>
        <input
          {...required("phone")}
          inputMode="tel"
          autoComplete="tel-national"
          maxLength={16}
          placeholder={COPY.phone.placeholder}
          onInput={(event) => {
            event.currentTarget.value = cleanPhoneInput(event.currentTarget.value);
          }}
        />
      </Field>
      <Field id="city" label={COPY.city.label} error={invalid.has("city") ? COPY.city.error : null}>
        <select {...required("city")}>
          <option value="">{COPY.city.placeholder[language]}</option>
          <Options options={COPY.city.options} />
        </select>
      </Field>
      <Field id="topic" label={COPY.topic.label}>
        <select id="topic" name="topic" className={controlStyles()}>
          <Options options={COPY.topic.options} />
        </select>
      </Field>
      <label htmlFor="consent" className="grid grid-cols-[22px_1fr] items-start gap-2.5 text-[0.92rem] text-mist">
        <input type="checkbox" id="consent" name="consent" className="mt-1 size-5 accent-gold" />
        <span>
          <Bilingual text={COPY.consent} />
        </span>
      </label>
      <button type="submit" disabled={sending} className={buttonStyles("solid", "submit")}>
        <Bilingual text={COPY.submit} />
      </button>
      <p role="status" className="min-h-[1.2em] text-[0.95rem] text-sun">
        {message ? COPY.messages[message][language] : null}
      </p>
    </form>
  );
}

interface FieldProps {
  readonly id: string;
  readonly label: Localized;
  readonly error?: Localized | null;
  readonly children: ReactNode;
}

function Field({ id, label, error, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[0.96rem] font-semibold">
        <Bilingual text={label} />
      </label>
      {children}
      {error ? (
        <div id={`${id}-error`} className="mt-[5px] text-[0.9rem] text-alarm-soft">
          <Bilingual text={error} />
        </div>
      ) : null}
    </div>
  );
}

/** Shown in the visitor's language, sent in English. */
function Options({ options }: { readonly options: readonly Localized[] }) {
  const language = useLanguage();
  return options.map((option) => (
    <option key={option.en} value={option.en}>
      {option[language]}
    </option>
  ));
}
