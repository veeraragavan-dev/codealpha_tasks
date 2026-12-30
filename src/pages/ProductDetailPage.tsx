import React, { useEffect, useMemo, useState } from 'react';
import {
  Star,
  Minus,
  Plus,
  ShoppingBag,
  ArrowLeft,
  Truck,
  ShieldCheck,
  RotateCcw,
  Check,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { shopEaseApi } from '../services/api';
import { ProductArtwork } from '../components/ProductArtwork';
import { ProductCard } from '../components/ProductCard';

interface ProductDetailPageProps {
  productId: number;
}

const GALLERY_VIEWS = [
  { label: 'Front', scale: 'scale-100' },
  { label: 'Detail', scale: 'scale-125' },
  { label: 'Profile', scale: 'scale-110 object-top' },
];

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ productId }) => {
  const { products, reviews, currentUser, navigate, addToCart, addReview } = useStore();

  const product = products.find((p) => p.id === productId);

  const [selectedVariant, setSelectedVariant] = useState(product?.variants[0] ?? 'Standard');
  const [quantity, setQuantity] = useState(1);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [addedConfirm, setAddedConfirm] = useState(false);

  // Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewAuthor, setReviewAuthor] = useState(currentUser?.full_name ?? '');
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0] ?? 'Standard');
      setQuantity(1);
      setGalleryIndex(0);
    }
  }, [productId, product?.id]);

  const productReviews = useMemo(
    () => reviews.filter((r) => r.product_id === productId),
    [reviews, productId]
  );

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCat = products.filter(
      (p) => p.id !== product.id && p.category_slug === product.category_slug
    );
    const others = products.filter(
      (p) => p.id !== product.id && p.category_slug !== product.category_slug
    );
    return [...sameCat, ...others].slice(0, 4);
  }, [product, products]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Product not found</h1>
        <p className="text-sm text-slate-600">
          This product may have been removed or is no longer available.
        </p>
        <button
          type="button"
          onClick={() => navigate({ name: 'catalog', category: 'all', collection: 'all' })}
          className="h-10 px-5 rounded-xl bg-blue-600 text-white text-sm font-medium cursor-pointer"
        >
          Back to Catalog
        </button>
      </div>
    );
  }

  const discount = shopEaseApi.computeDiscountPercent(product.price, product.original_price);
  const savings = Math.max(0, product.original_price - product.price);

  const handleAddToCart = () => {
    if (product.stock <= 0) return;
    addToCart(product.id, quantity, selectedVariant);
    setAddedConfirm(true);
    window.setTimeout(() => setAddedConfirm(false), 1500);
  };

  const handleBuyNow = () => {
    if (product.stock <= 0) return;
    addToCart(product.id, quantity, selectedVariant);
    navigate({ name: 'checkout' });
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewTitle.trim() || !reviewComment.trim()) {
      setReviewError('Please complete your name, review headline, and comment.');
      return;
    }
    setReviewError('');
    addReview({
      product_id: product.id,
      rating: reviewRating,
      title: reviewTitle,
      comment: reviewComment,
      author_name: reviewAuthor,
    });
    setReviewTitle('');
    setReviewComment('');
    setReviewRating(5);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-14">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <button
          type="button"
          onClick={() => navigate({ name: 'catalog', category: 'all', collection: 'all' })}
          className="inline-flex items-center gap-1 hover:text-blue-600 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Shop
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() =>
            navigate({ name: 'catalog', category: product.category_slug, collection: 'all' })
          }
          className="hover:text-blue-600 transition-colors cursor-pointer"
        >
          {product.category_name}
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-slate-800 truncate">{product.name}</span>
      </nav>

      {/* Main Split: Gallery Left + Contiguous Purchase Module Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Image Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-3xl overflow-hidden bg-[#EEF1F6] border border-slate-200/80 aspect-[4/3]">
            <ProductArtwork
              name={product.name}
              imageUrl={product.image_url}
              variant={product.artwork_variant}
              accent={product.artwork_accent}
              className="w-full h-full"
              imgClassName={`${GALLERY_VIEWS[galleryIndex].scale} transition-transform duration-300`}
            />
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {GALLERY_VIEWS.map((view, idx) => (
              <button
                key={view.label}
                type="button"
                onClick={() => setGalleryIndex(idx)}
                className={`relative rounded-xl overflow-hidden border bg-[#EEF1F6] aspect-[4/3] transition-colors cursor-pointer ${
                  galleryIndex === idx
                    ? 'border-blue-600 ring-2 ring-blue-600/20'
                    : 'border-slate-200 hover:border-slate-400'
                }`}
              >
                <ProductArtwork
                  name={`${product.name} ${view.label}`}
                  imageUrl={product.image_url}
                  variant={product.artwork_variant}
                  accent={product.artwork_accent}
                  className="w-full h-full"
                  imgClassName={view.scale}
                />
                <span className="sr-only">{view.label} view</span>
              </button>
            ))}
          </div>
        </div>

        {/* Contiguous Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs text-slate-500">
              {product.brand} <span aria-hidden="true">·</span> {product.category_name}{' '}
              <span aria-hidden="true">·</span> SKU {product.sku}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-2 pt-1 text-sm">
              <div className="flex items-center gap-0.5 text-amber-400">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`w-4 h-4 ${
                      n <= Math.round(product.rating) ? 'fill-amber-400' : 'text-slate-200'
                    }`}
                  />
                ))}
              </div>
              <span className="font-semibold text-slate-900 tabular-nums">
                {product.rating.toFixed(1)}
              </span>
              <span className="text-slate-500 tabular-nums">
                ({product.review_count} reviews)
              </span>
            </div>
          </div>

          {/* Price Block */}
          <div className="py-4 border-y border-slate-100 space-y-1">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-slate-900 tabular-nums font-mono">
                {shopEaseApi.formatCurrency(product.price)}
              </span>
              {discount > 0 && (
                <span className="text-base text-slate-400 line-through tabular-nums font-mono">
                  {shopEaseApi.formatCurrency(product.original_price)}
                </span>
              )}
            </div>
            {discount > 0 && (
              <p className="text-xs font-medium text-blue-600 tabular-nums">
                You save {shopEaseApi.formatCurrency(savings)} ({discount}% off)
              </p>
            )}
            <p className="text-xs text-slate-600 pt-1">
              {product.stock > 10
                ? 'In stock · Ready to ship within 24 hours'
                : product.stock > 0
                ? `Only ${product.stock} left in stock — order soon`
                : 'Currently out of stock'}
            </p>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>

          {/* Variant Selector */}
          {product.variants.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-900">
                Option: <span className="font-normal text-slate-600">{selectedVariant}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => (
                  <button
                    key={variant}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    className={`h-9 px-3.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      selectedVariant === variant
                        ? 'bg-blue-50 border-blue-600 text-blue-700'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {variant}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & CTAs */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold text-slate-900">Quantity</span>
              <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="w-9 h-9 flex items-center justify-center text-slate-700 hover:text-slate-900 disabled:text-slate-300 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums font-mono text-slate-900">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  disabled={quantity >= product.stock}
                  aria-label="Increase quantity"
                  className="w-9 h-9 flex items-center justify-center text-slate-700 hover:text-slate-900 disabled:text-slate-300 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className={`inline-flex items-center justify-center gap-2 h-12 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  product.stock <= 0
                    ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                    : addedConfirm
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                {addedConfirm ? (
                  <>
                    <Check className="w-4 h-4" />
                    Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    Add to Cart
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={product.stock <= 0}
                className="inline-flex items-center justify-center h-12 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Buy Now
              </button>
            </div>
          </div>

          {/* Trust notes */}
          <div className="pt-4 border-t border-slate-100 grid grid-cols-1 gap-2.5 text-xs text-slate-600">
            <p className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-blue-600 shrink-0" />
              Free express shipping on orders over $99
            </p>
            <p className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-blue-600 shrink-0" />
              30-day complimentary returns and exchanges
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
              12-month official manufacturer warranty included
            </p>
          </div>
        </div>
      </div>

      {/* Specifications & Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Specs */}
        <section className="lg:col-span-5 space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Specifications</h2>
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden divide-y divide-slate-100">
            {product.specs.map((spec) => (
              <div
                key={spec.label}
                className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm"
              >
                <span className="text-slate-500">{spec.label}</span>
                <span className="text-slate-900 font-medium text-right">{spec.value}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Reviews */}
        <section className="lg:col-span-7 space-y-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-bold text-slate-900">Customer Reviews</h2>
            <span className="text-sm text-slate-500 tabular-nums">
              {productReviews.length} {productReviews.length === 1 ? 'review' : 'reviews'} shown
            </span>
          </div>

          <div className="space-y-4">
            {productReviews.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-600">
                No written reviews yet. Share your experience below.
              </div>
            ) : (
              productReviews.map((review) => (
                <article
                  key={review.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`w-3.5 h-3.5 ${
                            n <= review.rating ? 'fill-amber-400' : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-slate-500">
                      {new Date(review.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900">{review.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{review.comment}</p>
                  <p className="text-xs text-slate-500 pt-1">
                    {review.author_name}
                    {review.verified_purchase ? ' · Verified purchase' : ''}
                  </p>
                </article>
              ))
            )}
          </div>

          {/* Add Review Form */}
          <form
            onSubmit={handleReviewSubmit}
            className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4"
          >
            <h3 className="text-sm font-semibold text-slate-900">Write a Review</h3>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600">Rating:</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    aria-label={`Rate ${star} stars`}
                    className="p-0.5 cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= reviewRating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={reviewAuthor}
                onChange={(e) => setReviewAuthor(e.target.value)}
                placeholder="Your name"
                className="h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none"
              />
              <input
                type="text"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Headline summary"
                className="h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none"
              />
            </div>

            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share what stood out about quality, comfort, or performance..."
              className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none"
            />

            {reviewError && <p className="text-xs text-red-600">{reviewError}</p>}

            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              Submit Review
            </button>
          </form>
        </section>
      </div>

      {/* Related Products */}
      <section className="space-y-6 pt-4 border-t border-slate-200">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Related Products</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {relatedProducts.map((rel) => (
            <ProductCard key={rel.id} product={rel} />
          ))}
        </div>
      </section>
    </div>
  );
};
