import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { Link } from "react-router-dom";
import { cartApi, engagementApi } from "../api/services";
import { PerfumeImage } from "../components/PerfumeImage";

export function FavoritesPage() {
  const queryClient = useQueryClient();
  const favorites = useQuery({ queryKey: ["favorites"], queryFn: engagementApi.getFavorites });

  const removeMutation = useMutation({
    mutationFn: (perfumeId: string) => engagementApi.removeFavorite(perfumeId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["favorites"] })
  });

  const cartMutation = useMutation({
    mutationFn: (perfumeId: string) => cartApi.addItem({ perfumeId, quantity: 1 }),
    onSuccess: () => {
      toast.success("Added to cart");
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    }
  });

  return (
    <section className="container section-block">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Wishlist</span>
          <h2>Favorites worth revisiting</h2>
        </div>
      </div>
      <div className="stack-list">
        {favorites.data?.map((item) => (
          <article className="stack-card" key={item.id}>
            <PerfumeImage
              imageUrl={item.imageUrl}
              thumbnailUrl={item.thumbnailUrl}
              verifiedImageUrl={item.verifiedImageUrl}
              alt={`${item.brandName} ${item.perfumeName}`}
              fallbackLabel={item.brandName}
            />
            <div>
              <p className="product-brand">{item.brandName}</p>
              <Link to={`/products/${item.slug}`} className="product-name">{item.perfumeName}</Link>
            </div>
            <strong>${item.price.toFixed(2)}</strong>
            <button className="secondary-button" onClick={() => cartMutation.mutate(item.perfumeId)}>Add to Cart</button>
            <button className="ghost-button" onClick={() => removeMutation.mutate(item.perfumeId)}>Remove</button>
          </article>
        ))}
      </div>
    </section>
  );
}
