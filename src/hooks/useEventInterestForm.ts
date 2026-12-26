import { useEffect, useState, type SubmitEvent } from "react";
import { getSiteConfig } from "@/config/siteConfig";
import { sendEventInterest } from "@/services/eventInterest";
import { getLanguage, subscribeToLanguage } from "@/services/language";
import type { EventFormMessage } from "@/types/content";
import { isIndianMobile, toTenDigits } from "@/utils/phone";

/** Fields that must be filled in correctly. */
export type RequiredField = "name" | "phone" | "city";

/** Checks the event-interest form and sends it when config.js names a form service. */
export function useEventInterestForm() {
  const [invalid, setInvalid] = useState<ReadonlySet<RequiredField>>(new Set());
  const [message, setMessage] = useState<EventFormMessage | null>(null);

  useEffect(
    () =>
      subscribeToLanguage(() => {
        setMessage(null);
      }),
    [],
  );

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const field = (name: string) => {
      const value = data.get(name);
      return typeof value === "string" ? value.trim() : "";
    };
    const entry = {
      name: field("name"),
      phone: toTenDigits(field("phone")),
      city: field("city"),
      interest: field("topic"),
      language: getLanguage(),
    };

    const problems = new Set<RequiredField>();
    if (entry.name.length < 2) problems.add("name");
    if (!isIndianMobile(entry.phone)) problems.add("phone");
    if (!entry.city) problems.add("city");
    setInvalid(problems);

    const { formEndpoint } = getSiteConfig();
    if (problems.size > 0) setMessage("invalid");
    else if (!data.has("consent")) setMessage("consent");
    else if (!formEndpoint) setMessage("notConnected");
    else {
      setMessage("sending");
      sendEventInterest(formEndpoint, entry).then(
        () => {
          form.reset();
          setMessage("sent");
        },
        () => {
          setMessage("failed");
        },
      );
    }
  };

  return { invalid, message, sending: message === "sending", onSubmit };
}
