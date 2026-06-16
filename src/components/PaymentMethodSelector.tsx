import { useRef } from "react";
import { PaymentMethodCard, type PaymentMethodOption } from "./PaymentMethodCard";

type Props = {
  ariaLabel: string;
  options: PaymentMethodOption[];
  value: string;
  onChange: (value: string) => void;
};

export function PaymentMethodSelector({ ariaLabel, options, value, onChange }: Props) {
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedIndex = Math.max(0, options.findIndex((option) => option.title === value || option.id === value));

  const moveFocus = (index: number) => {
    const boundedIndex = (index + options.length) % options.length;
    optionRefs.current[boundedIndex]?.focus();
    onChange(options[boundedIndex].title);
  };

  return (
    <div className="payment-method-selector" role="listbox" aria-label={ariaLabel}>
      {options.map((option, index) => {
        const isSelected = option.title === value || option.id === value;
        const optionId = `${ariaLabel.replace(/\s+/g, "-").toLowerCase()}-${option.id}`;

        return (
          <PaymentMethodCard
            key={option.id}
            id={optionId}
            option={option}
            selected={isSelected}
            tabIndex={isSelected || (!value && index === 0) ? 0 : -1}
            onClick={() => onChange(option.title)}
            onKeyDown={(event) => {
              switch (event.key) {
                case "ArrowRight":
                case "ArrowDown":
                  event.preventDefault();
                  moveFocus(index + 1);
                  break;
                case "ArrowLeft":
                case "ArrowUp":
                  event.preventDefault();
                  moveFocus(index - 1);
                  break;
                case "Home":
                  event.preventDefault();
                  moveFocus(0);
                  break;
                case "End":
                  event.preventDefault();
                  moveFocus(options.length - 1);
                  break;
                case "Enter":
                case " ":
                  event.preventDefault();
                  onChange(option.title);
                  break;
                default:
                  break;
              }
            }}
            registerRef={(element) => {
              optionRefs.current[index] = element;
            }}
          />
        );
      })}
    </div>
  );
}
