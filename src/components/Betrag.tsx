export function cent(text: string) {
  const clean = text.trim();
  if (!/^\d{1,8}([,.]\d{1,2})?$/.test(clean)) return null;
  return Math.round(Number(clean.replace(',', '.')) * 100);
}

interface Props {
  label: string;
  value: string;
  change: (value: string) => void;
}

export default function Betrag({ label, value, change }: Props) {
  return (
    <label class="block font-medium">
      {label} (€)
      <input class="mt-1 block w-full border bg-paper p-2 tabular-nums"
        inputMode="decimal" autoComplete="off" value={value}
        aria-invalid={value !== '' && cent(value) === null}
        onInput={e => change(e.currentTarget.value)} />
    </label>
  );
}
