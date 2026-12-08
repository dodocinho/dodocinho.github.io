import { useState } from "react";
import { proverbs } from "../../data/proverbs";
import { useLocale } from "../../i18n/useLocale";
import "./Proverb.css";

export default function Proverb() {
  const [index, setIndex] = useState(0);
  const { messages } = useLocale();

  return (
    <button
      className="proverb"
      type="button"
      title={messages.nextProverb}
      onClick={() => setIndex((current) => (current + 1) % proverbs.length)}
    >
      <span className="proverb__text" lang="zh-Hans" translate="no" aria-live="polite">
        {proverbs[index]}
      </span>
    </button>
  );
}
