import { useLocale } from "../../i18n/useLocale";
import type { QuantidadeComida } from "./modeloAguaviva";

type ControlesAguavivaProps = {
  quantidade: QuantidadeComida;
  playing: boolean;
  onQuantidadeChange: (quantidade: QuantidadeComida) => void;
  onTogglePlaying: () => void;
};

export default function ControlesAguaviva({ quantidade, playing, onQuantidadeChange, onTogglePlaying }: ControlesAguavivaProps) {
  const { messages } = useLocale();
  return (
    <div className="particle-controls">
      <div className="particle-controls__quantidades" role="group" aria-label={messages.jellyfish.foodQuantityLabel}>
        {([1, 5, 20] as const).map((value) => (
          <button type="button" key={value} aria-pressed={quantidade === value} onClick={() => onQuantidadeChange(value)}>
            {value}x
          </button>
        ))}
      </div>
      <button type="button" onClick={onTogglePlaying} aria-pressed={!playing}>
        <span aria-hidden="true">{playing ? "Ⅱ" : "▷"}</span>{" "}
        {playing ? messages.jellyfish.pause : messages.jellyfish.play}
      </button>
    </div>
  );
}
