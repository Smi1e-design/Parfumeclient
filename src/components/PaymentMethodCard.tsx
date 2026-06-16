import type { KeyboardEventHandler, ReactNode } from "react";
import { Banknote, CreditCard } from "lucide-react";

export type PaymentMethodOption = {
  id: string;
  title: string;
  subtitle: string;
  icon: "card" | "cash" | "visa" | "mastercard" | "amex";
};

type Props = {
  id: string;
  option: PaymentMethodOption;
  selected: boolean;
  tabIndex: number;
  onClick: () => void;
  onKeyDown: KeyboardEventHandler<HTMLButtonElement>;
  registerRef: (element: HTMLButtonElement | null) => void;
};

export function PaymentMethodCard({
  id,
  option,
  selected,
  tabIndex,
  onClick,
  onKeyDown,
  registerRef
}: Props) {
  return (
    <button
      ref={registerRef}
      id={id}
      type="button"
      role="option"
      aria-selected={selected}
      className={`payment-method-card ${selected ? "selected" : ""}`}
      tabIndex={tabIndex}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      <div className="payment-method-card-icon" aria-hidden="true">
        {renderPaymentIcon(option.icon)}
      </div>
      <div className="payment-method-card-copy">
        <strong>{option.title}</strong>
        <span>{option.subtitle}</span>
      </div>
    </button>
  );
}

function renderPaymentIcon(icon: PaymentMethodOption["icon"]): ReactNode {
  switch (icon) {
    case "card":
      return <CreditCard size={22} strokeWidth={1.8} />;
    case "cash":
      return <Banknote size={22} strokeWidth={1.8} />;
    case "visa":
      return <span className="payment-brand-logo visa">VISA</span>;
    case "mastercard":
      return (
        <span className="payment-brand-logo mastercard">
          <span className="payment-brand-circle left" />
          <span className="payment-brand-circle right" />
        </span>
      );
    case "amex":
      return <span className="payment-brand-logo amex">AMEX</span>;
    default:
      return null;
  }
}
