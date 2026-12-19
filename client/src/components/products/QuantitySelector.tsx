import { Minus, Plus } from 'lucide-react';

interface QuantitySelectorProps {
  quantity: number;
  max?: number;
  disabled?: boolean;
  size?: 'sm' | 'md';
  onChange: (nextQuantity: number) => void;
  productName?: string;
}

/**
 * Accessible quantity stepper that enforces a minimum quantity of 1 and optional stock cap.
 */
export function QuantitySelector({
  quantity,
  max,
  disabled = false,
  size = 'md',
  onChange,
  productName = 'item',
}: QuantitySelectorProps) {
  const canDecrease = !disabled && quantity > 1;
  const canIncrease = !disabled && (typeof max !== 'number' || quantity < max);

  const buttonDimension = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  const countWidth = size === 'sm' ? 'w-8 text-xs' : 'w-10 text-sm';

  return (
    <div
      className="inline-flex items-center rounded-lg border border-zinc-200 bg-white"
      role="group"
      aria-label={`Quantity selector for ${productName}`}
    >
      <button
        type="button"
        onClick={() => canDecrease && onChange(quantity - 1)}
        disabled={!canDecrease}
        aria-label={`Decrease quantity of ${productName}`}
        className={`inline-flex ${buttonDimension} items-center justify-center rounded-l-lg text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:text-zinc-300`}
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span
        aria-live="polite"
        className={`tabular-nums inline-flex ${countWidth} items-center justify-center font-semibold text-zinc-900 select-none`}
      >
        {quantity}
      </span>
      <button
        type="button"
        onClick={() => canIncrease && onChange(quantity + 1)}
        disabled={!canIncrease}
        aria-label={`Increase quantity of ${productName}`}
        className={`inline-flex ${buttonDimension} items-center justify-center rounded-r-lg text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:text-zinc-300`}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
