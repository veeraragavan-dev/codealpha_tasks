import React, { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { CategorySlug } from '../types/models';
import { ProductCard } from '../components/ProductCard';

interface CatalogPageProps {
  initialCategory?: CategorySlug | 'all';
  initialQuery?: string;
  initialCollection?: 'featured' | 'bestsellers' | 'new' | 'all';
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export const CatalogPage: React.FC<CatalogPageProps> = ({
  initialCategory = 'all',
  initialQuery = '',
  initialCollection = 'all',
}) => {
  const { categories, products, setSearchQuery } = useStore();

  const [selectedCategory, setSelectedCategory] = useState<CategorySlug | 'all'>(initialCategory);
  const [collection, setCollection] = useState<'featured' | 'bestsellers' | 'new' | 'all'>(
    initialCollection
  );
  const [localQuery, setLocalQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [maxPrice, setMaxPrice] = useState<number>(3000);

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    setLocalQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setCollection(initialCollection);
  }, [initialCollection]);

  const filtered = useMemo(() => {
    const q = localQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'all' && p.category_slug !== selectedCategory) return false;
      if (collection === 'featured' && !p.is_featured) return false;
      if (collection === 'bestsellers' && !p.is_bestseller) return false;
      if (collection === 'new' && !p.is_new_arrival) return false;
      if (p.price > maxPrice) return false;
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.category_name} ${p.description} ${p.sku}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'rating':
          return b.rating - a.rating || b.review_count - a.review_count;
        case 'featured':
        default:
          return Number(b.is_featured) - Number(a.is_featured) || b.rating - a.rating;
      }
    });
  }, [collection, localQuery, maxPrice, products, selectedCategory, sortBy]);

  const resetFilters = () => {
    setSelectedCategory('all');
    setCollection('all');
    setLocalQuery('');
    setSearchQuery('');
    setSortBy('featured');
    setMaxPrice(3000);
  };

  const activeCategoryName =
    selectedCategory === 'all'
      ? collection === 'featured'
        ? 'Featured Products'
        : collection === 'bestsellers'
        ? 'Best Sellers'
        : collection === 'new'
        ? 'New Arrivals'
        : 'All Products'
      : categories.find((c) => c.slug === selectedCategory)?.name ?? 'Catalog';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-6">
      {/* Header row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs text-slate-500 mb-1">
            ShopEase Store <span aria-hidden="true">/</span> Catalog
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {activeCategoryName}
          </h1>
          <p className="text-sm text-slate-600 mt-1 tabular-nums">
            Showing {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
            {localQuery.trim() ? ` matching “${localQuery.trim()}”` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search input */}
          <div className="relative flex items-center flex-1 sm:flex-initial">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={localQuery}
              onChange={(e) => {
                setLocalQuery(e.target.value);
                setSearchQuery(e.target.value);
              }}
              placeholder="Filter catalog..."
              aria-label="Filter catalog products"
              className="w-full sm:w-56 h-10 pl-9 pr-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          {/* Sort dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort products"
            className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-700 focus:border-blue-600 focus:outline-none cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Category Filter Strip + Price filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setCollection('all');
            }}
            className={`h-9 px-3.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCategory === 'all' && collection === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-600'
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.slug);
                setCollection('all');
              }}
              className={`h-9 px-3.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedCategory === cat.slug
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-600'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-600 shrink-0">
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
          <label htmlFor="price-range" className="whitespace-nowrap">
            Max price: <span className="font-mono font-semibold text-slate-900 tabular-nums">${maxPrice}</span>
          </label>
          <input
            id="price-range"
            type="range"
            min={100}
            max={3000}
            step={50}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-28 accent-blue-600 cursor-pointer"
          />
          {(selectedCategory !== 'all' || collection !== 'all' || localQuery || maxPrice < 3000) && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 py-16 px-6 text-center space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">No matching products found</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Try clearing your search term, increasing the maximum price range, or exploring another
            category.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-2 inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
