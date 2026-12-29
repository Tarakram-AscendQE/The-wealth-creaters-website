/** The gold of the mark. Each drawing on a page needs its own id. */
export function GoldGradient({ id }: { readonly id: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#ffe08a" />
      <stop offset=".55" stopColor="#f2b93b" />
      <stop offset="1" stopColor="#c88f24" />
    </linearGradient>
  );
}
