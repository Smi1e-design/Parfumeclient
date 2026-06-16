import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "react-hot-toast";
import { cartApi, catalogApi, engagementApi } from "../api/services";
import { ProductCard } from "../components/ProductCard";
import { useAppSelector } from "../store";

export function CatalogPage() {
  const queryClient = useQueryClient();
  const user = useAppSelector((state) => state.auth.user);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [filters, setFilters] = useState({
    page: 1,
    pageSize: 12,
    search: "",
    brand: "",
    category: "",
    gender: "",
    season: "",
    minPrice: "",
    maxPrice: "",
    sortBy: "newest"
  });

  const products = useQuery({
    queryKey: ["perfumes", filters],
    queryFn: () => catalogApi.getPerfumes(filters)
  });

  const brands = useQuery({ queryKey: ["brands"], queryFn: catalogApi.getBrands });
  const categories = useQuery({ queryKey: ["categories"], queryFn: catalogApi.getCategories });

  const favoriteMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!user) {
        throw new Error("Login to manage favorites.");
      }
      await engagementApi.toggleFavorite(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["perfumes"] });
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

  const activeFilterCount = [
    filters.search,
    filters.brand,
    filters.category,
    filters.gender,
    filters.season,
    filters.minPrice,
    filters.maxPrice,
    filters.sortBy !== "newest" ? filters.sortBy : ""
  ].filter(Boolean).length;

  const resetFilters = () =>
    setFilters({
      page: 1,
      pageSize: 12,
      search: "",
      brand: "",
      category: "",
      gender: "",
      season: "",
      minPrice: "",
      maxPrice: "",
      sortBy: "newest"
    });

  return (
    <section className="container catalog-layout catalog-layout-buttoned section-block">
      {isFiltersOpen && <button className="catalog-filter-backdrop" aria-label="Close filters" onClick={() => setIsFiltersOpen(false)} />}

      <div className="catalog-main">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Catalog</span>
            <h2>Luxury fragrances, thoughtfully filtered</h2>
          </div>
          <div className="catalog-heading-meta">
            <button
              className={`secondary-button catalog-filter-toggle ${isFiltersOpen ? "active" : ""}`}
              type="button"
              onClick={() => setIsFiltersOpen((current) => !current)}
            >
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
            </button>
            <span className="muted">{products.data?.totalCount ?? 0} products</span>
          </div>
        </div>

        <aside className={`filter-card catalog-filter-panel ${isFiltersOpen ? "open" : ""}`}>
          <div className="catalog-filter-panel-head">
            <h3>Refine Selection</h3>
            <button className="ghost-button" type="button" onClick={() => setIsFiltersOpen(false)}>
              Close
            </button>
          </div>
          <input
            placeholder="Search fragrance"
            value={filters.search}
            onChange={(event) => setFilters((current) => ({ ...current, page: 1, search: event.target.value }))}
          />
          <select value={filters.brand} onChange={(event) => setFilters((current) => ({ ...current, page: 1, brand: event.target.value }))}>
            <option value="">All brands</option>
            {brands.data?.map((brand) => <option key={brand.id} value={brand.name}>{brand.name}</option>)}
          </select>
          <select value={filters.category} onChange={(event) => setFilters((current) => ({ ...current, page: 1, category: event.target.value }))}>
            <option value="">All categories</option>
            {categories.data?.map((category) => <option key={category.id} value={category.name}>{category.name}</option>)}
          </select>
          <select value={filters.gender} onChange={(event) => setFilters((current) => ({ ...current, page: 1, gender: event.target.value }))}>
            <option value="">All genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Unisex">Unisex</option>
          </select>
          <select value={filters.season} onChange={(event) => setFilters((current) => ({ ...current, page: 1, season: event.target.value }))}>
            <option value="">Any season</option>
            <option value="Spring">Spring</option>
            <option value="Summer">Summer</option>
            <option value="Autumn">Autumn</option>
            <option value="Winter">Winter</option>
          </select>
          <div className="price-row">
            <input placeholder="Min $" value={filters.minPrice} onChange={(event) => setFilters((current) => ({ ...current, page: 1, minPrice: event.target.value }))} />
            <input placeholder="Max $" value={filters.maxPrice} onChange={(event) => setFilters((current) => ({ ...current, page: 1, maxPrice: event.target.value }))} />
          </div>
          <select value={filters.sortBy} onChange={(event) => setFilters((current) => ({ ...current, page: 1, sortBy: event.target.value }))}>
            <option value="newest">Newest</option>
            <option value="price_asc">Price low to high</option>
            <option value="price_desc">Price high to low</option>
            <option value="name_asc">Name A-Z</option>
          </select>
          <div className="catalog-filter-actions">
            <button className="ghost-button" type="button" onClick={resetFilters}>
              Reset
            </button>
            <button className="primary-button" type="button" onClick={() => setIsFiltersOpen(false)}>
              Show Products
            </button>
          </div>
        </aside>

        <div className="product-grid">
          {products.isLoading && Array.from({ length: 8 }).map((_, index) => <div key={index} className="skeleton-card" />)}
          {products.data?.items.map((perfume) => (
            <ProductCard
              key={perfume.id}
              perfume={perfume}
              onFavorite={(id) => favoriteMutation.mutate(id)}
              onAddToCart={(id) => cartMutation.mutate(id)}
            />
          ))}
        </div>

        <div className="pagination-row">
          <button disabled={filters.page === 1} onClick={() => setFilters((current) => ({ ...current, page: current.page - 1 }))}>
            Previous
          </button>
          <span>Page {products.data?.page ?? 1} of {products.data?.totalPages ?? 1}</span>
          <button
            disabled={(products.data?.page ?? 1) >= (products.data?.totalPages ?? 1)}
            onClick={() => setFilters((current) => ({ ...current, page: current.page + 1 }))}
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
