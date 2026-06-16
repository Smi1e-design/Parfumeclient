import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import { cartApi, catalogApi, engagementApi } from "../api/services";
import { PerfumeImage } from "../components/PerfumeImage";
import { RatingStars } from "../components/RatingStars";
import { useAppSelector } from "../store";

export function ProductPage() {
  const { slug = "" } = useParams();
  const queryClient = useQueryClient();
  const user = useAppSelector((state) => state.auth.user);
  const [commentText, setCommentText] = useState("");

  const product = useQuery({ queryKey: ["product", slug], queryFn: () => catalogApi.getPerfume(slug) });
  const perfumeId = product.data?.id ?? "";
  const comments = useQuery({
    queryKey: ["comments", perfumeId],
    queryFn: () => engagementApi.getComments(perfumeId),
    enabled: Boolean(perfumeId)
  });
  const rating = useQuery({
    queryKey: ["rating", perfumeId],
    queryFn: () => engagementApi.getRating(perfumeId),
    enabled: Boolean(perfumeId)
  });

  const cartMutation = useMutation({
    mutationFn: () => cartApi.addItem({ perfumeId, quantity: 1 }),
    onSuccess: () => {
      toast.success("Added to cart");
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    }
  });

  const favoriteMutation = useMutation({
    mutationFn: async () => {
      if (!user) {
        throw new Error("Login to save favorites.");
      }
      await engagementApi.toggleFavorite(perfumeId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["product", slug] });
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
    onError: (error: Error) => toast.error(error.message)
  });

  const ratingMutation = useMutation({
    mutationFn: (value: number) => engagementApi.rate({ perfumeId, value }),
    onSuccess: () => {
      toast.success("Rating saved");
      queryClient.invalidateQueries({ queryKey: ["rating", perfumeId] });
      queryClient.invalidateQueries({ queryKey: ["product", slug] });
    }
  });

  const commentMutation = useMutation({
    mutationFn: () => engagementApi.createComment({ perfumeId, text: commentText }),
    onSuccess: () => {
      toast.success("Comment sent for moderation");
      setCommentText("");
      queryClient.invalidateQueries({ queryKey: ["comments", perfumeId] });
    }
  });

  if (product.isLoading) {
    return <section className="container section-block"><div className="skeleton-hero" /></section>;
  }

  if (!product.data) {
    return (
      <section className="container section-block">
        <div className="summary-card">
          <h2>Perfume not found</h2>
          <p className="muted">This fragrance page could not be loaded. The URL may be outdated.</p>
        </div>
      </section>
    );
  }

  const launchedAt = new Date(product.data.createdAt).toLocaleDateString();

  return (
    <section className="container product-details section-block">
      <div className="details-media">
        <PerfumeImage
          imageUrl={product.data.imageUrl}
          thumbnailUrl={product.data.thumbnailUrl}
          verifiedImageUrl={product.data.verifiedImageUrl}
          alt={`${product.data.brand} ${product.data.name}`}
          fallbackLabel={product.data.brand}
        />
      </div>
      <div className="details-content">
        <span className="eyebrow">{product.data.brand}</span>
        <h1>{product.data.name}</h1>
        <p className="details-url">{`/products/${product.data.slug || product.data.id}`}</p>
        <div className="details-rating">
          <RatingStars value={rating.data?.averageRating ?? product.data.averageRating} onChange={(value) => ratingMutation.mutate(value)} />
          <span>{rating.data?.totalRatings ?? 0} ratings</span>
        </div>
        <strong className="price-tag">${product.data.price.toFixed(2)}</strong>
        <p>{product.data.description}</p>
        <div className="details-facts">
          <div className="details-fact-card">
            <span className="eyebrow">Category</span>
            <strong>{product.data.category}</strong>
          </div>
          <div className="details-fact-card">
            <span className="eyebrow">Format</span>
            <strong>{product.data.volumeMl} ml</strong>
          </div>
          <div className="details-fact-card">
            <span className="eyebrow">Availability</span>
            <strong>{product.data.stockQuantity > 0 ? `${product.data.stockQuantity} in stock` : "Out of stock"}</strong>
          </div>
          <div className="details-fact-card">
            <span className="eyebrow">Added</span>
            <strong>{launchedAt}</strong>
          </div>
        </div>
        <div className="details-actions">
          <button className="primary-button" onClick={() => cartMutation.mutate()}>
            <ShoppingBag size={16} />
            Add to Cart
          </button>
          <button className="secondary-button" onClick={() => favoriteMutation.mutate()}>
            <Heart size={16} />
            Save
          </button>
        </div>
        <div className="notes-grid">
          <div>
            <h4>Top Notes</h4>
            <p>{product.data.topNotes.join(", ")}</p>
          </div>
          <div>
            <h4>Middle Notes</h4>
            <p>{product.data.middleNotes.join(", ")}</p>
          </div>
          <div>
            <h4>Base Notes</h4>
            <p>{product.data.baseNotes.join(", ")}</p>
          </div>
        </div>
        <div className="meta-badges">
          {product.data.seasons.map((season) => <span key={season}>{season}</span>)}
          <span>{product.data.longevity}</span>
          <span>{product.data.sillage}</span>
          <span>{product.data.occasion}</span>
          <span>{product.data.gender}</span>
        </div>

        <div className="review-block">
          <h3>Reviews</h3>
          {user && (
            <div className="comment-form">
              <textarea value={commentText} onChange={(event) => setCommentText(event.target.value)} placeholder="Share your impression..." />
              <button className="primary-button" onClick={() => commentMutation.mutate()} disabled={!commentText.trim()}>
                Post Comment
              </button>
            </div>
          )}
          <div className="review-list">
            {comments.data?.map((comment) => (
              <article className="review-card" key={comment.id}>
                <div className="review-head">
                  <strong>{comment.userName}</strong>
                  <span>{new Date(comment.createdAt).toLocaleDateString()}</span>
                </div>
                <p>{comment.text}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
