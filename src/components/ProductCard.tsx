import { Heart, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { PerfumeImage } from "./PerfumeImage";
import type { PerfumeCard } from "../types";
import { RatingStars } from "./RatingStars";

type Props = {
  perfume: PerfumeCard;
  onFavorite?: (id: string) => void;
  onAddToCart?: (id: string) => void;
};

export function ProductCard({ perfume, onFavorite, onAddToCart }: Props) {
  const productPath = `/products/${perfume.slug || perfume.id}`;

  return (
    <article className="product-card">
      <button className={`favorite-button ${perfume.isFavorite ? "active" : ""}`} onClick={() => onFavorite?.(perfume.id)}>
        <Heart size={18} />
      </button>
      <Link to={productPath} className="product-image-wrap">
        <PerfumeImage
          imageUrl={perfume.imageUrl}
          thumbnailUrl={perfume.thumbnailUrl}
          verifiedImageUrl={perfume.verifiedImageUrl}
          alt={`${perfume.brand} ${perfume.name}`}
          className="product-image"
          fallbackLabel={perfume.brand}
        />
      </Link>
      <div className="product-meta">
        <span className="product-brand">{perfume.brand}</span>
        <Link to={productPath} className="product-name">
          {perfume.name}
        </Link>
        <span className="product-url">{productPath}</span>
        <div className="product-inline">
          <span>{perfume.volumeMl} ml</span>
          <span>{perfume.gender}</span>
        </div>
        <RatingStars value={perfume.averageRating} />
        <div className="product-footer">
          <strong>${perfume.price.toFixed(2)}</strong>
          <button className="ghost-button" onClick={() => onAddToCart?.(perfume.id)}>
            <ShoppingBag size={16} />
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
