import { Bilingual } from "@/components/common/Bilingual";
import { SearchBox } from "@/components/common/SearchBox";
import { ESSAY_SEARCH } from "@/content/essayPages";
import { useLanguage } from "@/hooks/useLanguage";

interface EssaySearchProps {
  readonly value: string;
  readonly onChange: (typed: string) => void;
}

export function EssaySearch({ value, onChange }: EssaySearchProps) {
  const language = useLanguage();
  return (
    <SearchBox
      value={value}
      onChange={onChange}
      label={<Bilingual text={ESSAY_SEARCH.label} />}
      clearLabel={<Bilingual text={ESSAY_SEARCH.clear} />}
      placeholder={ESSAY_SEARCH.label[language]}
      className="w-[300px]"
    />
  );
}
