import React, { useState } from 'react';
import { Star, ShoppingBag, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { shopEaseApi } from '../services/api';
import type { Product } from '../types/models';
import { ProductArtwork, isCutoutImage } from './ProductArtwork';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { navigate, addToCart } = useStore();
  const [justAdded, setJustAdded] = useState(false);

  const discount = shopEaseApi.computeDiscountPercent(product.price, product.original_price);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.stock <= 0) return;
    addToCart(product.id, 1, product.variants[0]);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      onClick={() => navigate({ name: 'product', productId: product.id })}
      className="group flex flex-col h-full bg-white rounded-2xl border border-slate-200/80 overflow-hidden transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/5 cursor-pointer"
    >
      {/* Image area (4:3 uniform neutral frame) */}
      <div
        className={`relative aspect-[4/3] overflow-hidden ${
          isCutoutImage(product.image_url)
            ? 'bg-white border-b border-slate-100'
            : 'bg-[#EEF1F6]'
        }`}
      >
        <ProductArtwork
          name={product.name}
          imageUrl={product.image_url}
          variant={product.artwork_variant}
          accent={product.artwork_accent}
          className="h-full w-full"
          imgClassName="group-hover:scale-[1.03]"
        />
        {product.stock <= 0 ? (
          <span className="absolute top-3 left-3 text-xs font-medium text-slate-700 bg-white/95 px-2 py-0.5 rounded-md">
            Out of stock
          </span>
        ) : product.is_new_arrival ? (
          <span className="absolute top-3 left-3 text-xs font-medium text-indigo-700 bg-white/95 px-2 py-0.5 rounded-md">
            New arrival
          </span>
        ) : null}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4 sm:p-5 gap-2">
        {/* Clean unboxed metadata row */}
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="truncate">
            {product.brand}
            <span aria-hidden="true" className="mx-1.5">
              ·
            </span>
            {product.category_name}
          </span>
          <span className="inline-flex items-center gap-1 text-slate-700 font-medium shrink-0 tabular-nums">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-[15px] sm:text-base font-semibold text-slate-900 leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors">
          {product.name}
        </h3>

        {/* Price + Action aligned at bottom */}
        <div className="mt-auto pt-3 flex items-end justify-between gap-3">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-2">
              <span className="text-base sm:text-lg font-bold text-slate-900 tabular-nums font-mono">
                {shopEaseApi.formatCurrency(product.price)}
              </span>
              {discount > 0 && (
                <span className="text-xs text-slate-400 line-through tabular-nums font-mono">
                  {shopEaseApi.formatCurrency(product.original_price)}
                </span>
              )}
            </div>
            {discount > 0 && (
              <span className="text-xs font-medium text-blue-600 tabular-nums">
                Save {discount}%
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={product.stock <= 0}
            aria-label={`Add ${product.name} to cart`}
            className={`inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              product.stock <= 0
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : justAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 hover:bg-blue-600 text-white'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Added
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                Add
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
