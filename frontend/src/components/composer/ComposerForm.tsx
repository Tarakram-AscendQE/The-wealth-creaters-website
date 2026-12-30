import { useEffect, useRef } from "react";
import { buttonStyles } from "@/components/common/buttonStyles";
import { CONTROL } from "@/components/common/controlStyles";
import { Field } from "@/components/common/Field";
import { SUBJECT_IDS, SUBJECT_NAMES } from "@/constants/subjects";
import { useEssayComposer } from "@/hooks/useEssayComposer";
import type { EssayDraft } from "@/services/composer";
import { cn } from "@/utils/cn";
import { ComposerResult } from "./ComposerResult";
import { TIP } from "./styles";

export function ComposerForm({ initial }: { readonly initial: EssayDraft }) {
  const { draft, change, create, message, setMessage, files } = useEssayComposer(initial);
  const result = useRef<HTMLElement>(null);

  useEffect(() => {
    if (files) result.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [files]);

  const field = (name: keyof EssayDraft) => ({
    id: name,
    value: draft[name],
    onChange: (event: { readonly target: { readonly value: string } }) => {
      change(name, event.target.value);
    },
  });

  return (
    <>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void create();
        }}
      >
        <div className="mt-[18px] grid grid-cols-2 gap-x-[22px] gap-y-4 upto-760:grid-cols-1">
          <Field id="titleTe" label="Title in Telugu · శీర్షిక">
            <input {...field("titleTe")} className={CONTROL} lang="te" required />
          </Field>
          <Field id="titleEn" label="Title in English">
            <input {...field("titleEn")} className={CONTROL} />
          </Field>
          <Field id="authorTe" label="Author in Telugu · రచయిత">
            <input {...field("authorTe")} className={CONTROL} lang="te" />
          </Field>
          <Field id="authorEn" label="Author in English">
            <input {...field("authorEn")} className={CONTROL} />
          </Field>
          <Field id="date" label="Date">
            <input {...field("date")} className={CONTROL} type="date" />
          </Field>
          <Field id="subject" label="Subject" hint="(for the filter on the Essays page)">
            <select {...field("subject")} className={CONTROL} required>
              <option value="">Choose a subject</option>
              {SUBJECT_IDS.map((id) => (
                <option key={id} value={id}>
                  {SUBJECT_NAMES[id].en}
                </option>
              ))}
            </select>
          </Field>
          <Field
            id="slug"
            label="Page name"
            hint="(letters, numbers, hyphens; filled in for you)"
            className="col-span-full"
          >
            <input {...field("slug")} className={CONTROL} placeholder="why-we-give-no-tips" />
          </Field>
          <Field id="bodyTe" label="Essay in Telugu · వ్యాసం">
            <textarea {...field("bodyTe")} className={cn(CONTROL, "min-h-[340px] resize-y")} lang="te" required />
          </Field>
          <Field id="bodyEn" label="English translation" hint="(may be added later)">
            <textarea {...field("bodyEn")} className={cn(CONTROL, "min-h-[340px] resize-y")} />
          </Field>
          <Field id="summaryTe" label="Short summary in Telugu" hint="(optional; else the first lines are used)">
            <input {...field("summaryTe")} className={CONTROL} lang="te" />
          </Field>
          <Field id="summaryEn" label="Short summary in English" hint="(optional)">
            <input {...field("summaryEn")} className={CONTROL} />
          </Field>
        </div>
        <div className="mt-[22px] flex flex-wrap items-center gap-3">
          <button className={buttonStyles("solid")} type="submit">
            Create the files
          </button>
          <span className={TIP}>Publishing the same page name again replaces that essay in the list.</span>
        </div>
        <p role="status" className="mt-3.5 min-h-[1.4em] font-semibold text-sun">
          {message}
        </p>
      </form>
      {files ? <ComposerResult ref={result} files={files} onMessage={setMessage} /> : null}
    </>
  );
}
