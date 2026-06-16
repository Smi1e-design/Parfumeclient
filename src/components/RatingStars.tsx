type Props = {
  value: number;
  onChange?: (value: number) => void;
};

export function RatingStars({ value, onChange }: Props) {
  return (
    <div className="rating-stars">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          type="button"
          key={star}
          className={star <= Math.round(value) ? "active" : ""}
          onClick={() => onChange?.(star)}
        >
          ★
        </button>
      ))}
    </div>
  );
}
