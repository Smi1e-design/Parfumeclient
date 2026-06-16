import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { ProductCard } from "../components/ProductCard";
import { cartApi, catalogApi, engagementApi } from "../api/services";
import { useAppSelector } from "../store";

export function HomePage() {
  const queryClient = useQueryClient();
  const user = useAppSelector((state) => state.auth.user);
  const featured = useQuery({ queryKey: ["featured"], queryFn: catalogApi.getFeatured });
  const brands = useQuery({ queryKey: ["brands"], queryFn: catalogApi.getBrands });

  const favoriteMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!user) {
        throw new Error("Login to save favorites.");
      }
      await engagementApi.toggleFavorite(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["featured"] });
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
    onError: (error: Error) => toast.error(error.message)
  });

  const cartMutation = useMutation({
    mutationFn: (id: string) => cartApi.addItem({ perfumeId: id, quantity: 1 }),
    onSuccess: () => {
      toast.success("Added to cart");
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
    onError: () => toast.error("Could not add to cart")
  });

  return (
    <div>
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">Curated luxury fragrance store</span>
            <h1>Signature scents for the way you want to be remembered.</h1>
            <p>
              Discover couture classics, modern best-sellers, and niche compositions in a boutique experience built
              for confident, refined shopping.
            </p>
            <div className="hero-actions">
              <a className="primary-button" href="/catalog">Explore Catalog</a>
              <a className="secondary-button" href="/favorites">View Wishlist</a>
            </div>
          </div>
          <div className="hero-card">
            <span>Editors&apos; Choice</span>
            <strong>Noir Reserve</strong>
            <p>Amber woods, silk florals, and a polished finish for evening presence.</p>
          </div>
        </div>
      </section>

      <section className="brand-strip">
        <div className="container brand-track">
          {brands.data?.slice(0, 10).map((brand) => (
            <div key={brand.id} className="brand-pill">{brand.name}</div>
          ))}
        </div>
      </section>

      <section className="container section-block">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Featured perfumes</span>
            <h2>Luxury favorites with lasting impact</h2>
          </div>
        </div>
        <div className="product-grid">
          {featured.isLoading && Array.from({ length: 4 }).map((_, index) => <div key={index} className="skeleton-card" />)}
          {featured.data?.map((perfume) => (
            <ProductCard
              key={perfume.id}
              perfume={perfume}
              onFavorite={(id) => favoriteMutation.mutate(id)}
              onAddToCart={(id) => cartMutation.mutate(id)}
            />
          ))}
        </div>
      </section>

      <section className="container mosaic-section">
        <div className="mosaic-card accent">
          <span className="eyebrow">Best sellers</span>
          <h3>Powerful trails, polished compositions</h3>
          <p>Statement fragrances for evenings, gifting, and all-day sophistication.</p>
        </div>
        <div className="mosaic-card">
          <span className="eyebrow">New arrivals</span>
          <h3>Fresh additions from iconic houses</h3>
          <p>Seasonal launches and modern crowd-pleasers with premium packaging.</p>
        </div>
      </section>
    </div>
  );
}
