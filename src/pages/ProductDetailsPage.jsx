import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import ProductCard from "../components/ProductCard";
import NewsletterBanner from "../components/NewsletterBanner";
import {
  CartIcon,
  CheckCircleIcon,
  HeartIcon,
  ShieldCheckIcon,
  StarIcon,
  TruckIcon,
} from "../components/Icons";

function StarRatingRow({ rating }) {
  return (
    <span className="star-row" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon key={n} filled={n <= Math.round(rating)} />
      ))}
    </span>
  );
}

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { products, productStock, wishlist, toggleWishlist, addToCart, productReviews, addProductReview } = useStore();

  const product = products.find((p) => p.id === id);

  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState("description");
  const [justAdded, setJustAdded] = useState(false);

  const [reviewForm, setReviewForm] = useState({
    reviewer: "",
    rating: 5,
    title: "",
    comment: "",
  });
  const [reviewErr, setReviewErr] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");

  useEffect(() => {
    setQty(1);
    setActiveTab("description");
    setJustAdded(false);
    setReviewErr("");
    setReviewSuccess("");
  }, [id]);

  if (!product) {
    return (
      <section className="section inner-page-section">
        <div className="container">
          <div className="empty-state-box">
            <h1>Product Not Found</h1>
            <p>We could not find the requested medicine or health product in our catalog.</p>
            <Link to="/shop-medicines" className="btn btn--primary">Browse All Medicines</Link>
          </div>
        </div>
      </section>
    );
  }

  const isSaved = wishlist.includes(product.id);
  const customReviews = productReviews.filter((r) => r.productId === product.id);
  const allReviews = [...customReviews, ...(product.reviews || [])];

  const totalReviews = allReviews.length;
  const avgRating = totalReviews
    ? (allReviews.reduce((sum, r) => sum + Number(r.rating), 0) / totalReviews).toFixed(1)
    : "5.0";

  const relatedProducts = [
    ...products.filter((p) => p.id !== product.id && p.category === product.category),
    ...products.filter((p) => p.id !== product.id && p.category !== product.category),
  ].slice(0, 4);
  const stockLabel = productStock[product.id] || "In Stock";

  const handleAddToCart = () => {
    addToCart(product, qty);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (reviewForm.reviewer.trim().length < 2) {
      setReviewErr("Please enter your name (minimum 2 characters).");
      return;
    }
    if (reviewForm.title.trim().length < 3) {
      setReviewErr("Please enter a short review headline.");
      return;
    }
    if (reviewForm.comment.trim().length < 8) {
      setReviewErr("Please share a helpful review comment (at least 8 characters).");
      return;
    }

    addProductReview({
      productId: product.id,
      productName: product.name,
      reviewer: reviewForm.reviewer.trim(),
      rating: reviewForm.rating,
      title: reviewForm.title.trim(),
      comment: reviewForm.comment.trim(),
    });

    setReviewForm({ reviewer: "", rating: 5, title: "", comment: "" });
    setReviewErr("");
    setReviewSuccess("Your review has been saved locally and added below.");
  };

  const savings = product.mrp && product.mrp > product.price ? product.mrp - product.price : 0;

  return (
    <>
      {/* Breadcrumb Strip */}
      <div className="page-banner page-banner--compact">
        <div className="container">
          <nav className="page-breadcrumb" aria-label="Breadcrumb" style={{ marginBottom: 0 }}>
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/shop-medicines">Shop Medicines</Link>
            <span aria-hidden="true">/</span>
            <Link to={`/shop-medicines?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
            <span aria-hidden="true">/</span>
            <span>{product.name}</span>
          </nav>
        </div>
      </div>

      <section className="section inner-page-section">
        <div className="container">
          {/* Top 2-Column Product Detail Hero */}
          <div className="product-detail-hero">
            <div className="product-detail__media-card">
              <div className="product-detail__media-top">
                <span className="product-card__badge">
                  {product.prescriptionRequired ? "Rx Prescription Required" : product.category}
                </span>
                <button
                  type="button"
                  className={`wishlist-btn product-detail__wish${isSaved ? " is-active" : ""}`}
                  aria-pressed={isSaved}
                  aria-label={`${isSaved ? "Remove" : "Add"} ${product.name} ${isSaved ? "from" : "to"} wishlist`}
                  onClick={() => toggleWishlist(product)}
                >
                  <HeartIcon filled={isSaved} />
                </button>
              </div>

              <div className="product-detail__img-wrap">
                <img src={product.image} alt={product.name} width="440" height="340" />
              </div>

              <div className="product-detail__guarantees">
                <span><ShieldCheckIcon /> 100% Genuine</span>
                <span><TruckIcon /> Same-Day Kolkata Delivery</span>
              </div>
            </div>

            <div className="product-detail__info">
              <p className="product-detail__meta-line">
                <span>{product.manufacturer}</span>
                <span aria-hidden="true">·</span>
                <span>{product.packSize}</span>
              </p>

              <h1 className="product-detail__title">{product.name}</h1>

              <div className="product-detail__rating-bar">
                <StarRatingRow rating={Number(avgRating)} />
                <strong className="product-detail__avg">{avgRating}</strong>
                <a href="#product-reviews" className="product-detail__rev-link">
                  ({totalReviews} Customer Review{totalReviews === 1 ? "" : "s"})
                </a>
                <span className={`status-pill${stockLabel === "In Stock" ? " status-pill--confirmed" : ""}`}>{stockLabel}</span>
              </div>

              <div className="product-detail__price-box">
                <span className="product-detail__price">₹ {product.price.toFixed(2)}</span>
                {savings > 0 && (
                  <>
                    <span className="product-detail__mrp">MRP ₹ {product.mrp.toFixed(2)}</span>
                    <span className="product-detail__save">Save ₹ {savings.toFixed(0)}</span>
                  </>
                )}
                <span className="product-detail__tax-note">Inclusive of all taxes</span>
              </div>

              <div className="product-detail__composition">
                <strong>Active Composition:</strong> {product.composition}
              </div>

              <p className="product-detail__short-desc">{product.longDescription}</p>

              <ul className="product-detail__benefits">
                {product.keyBenefits.map((b) => (
                  <li key={b}>
                    <CheckCircleIcon />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              <div className="product-detail__purchase-row">
                <div className="qty-stepper" aria-label="Select quantity">
                  <button
                    type="button"
                    className="qty-stepper__btn"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="qty-stepper__val" aria-live="polite">{qty}</span>
                  <button
                    type="button"
                    className="qty-stepper__btn"
                    onClick={() => setQty((q) => Math.min(20, q + 1))}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  className="btn btn--primary product-detail__add-btn"
                  onClick={handleAddToCart}
                >
                  <CartIcon />
                  <span>{justAdded ? "Added to Cart ✓" : `Add to Cart · ₹ ${(product.price * qty).toFixed(2)}`}</span>
                </button>

                <Link
                  to="/cart"
                  className="btn btn--outline-navy"
                >
                  View Cart
                </Link>
              </div>

              {product.prescriptionRequired && (
                <div className="product-detail__rx-alert">
                  <span>This medicine requires a valid prescription before dispatch.</span>{" "}
                  <Link to="/upload-prescription" className="feedback-inline-link">Upload Prescription →</Link>
                </div>
              )}
            </div>
          </div>

          {/* Product Details Tabs (Description / Directions & Safety / Storage) */}
          <div className="inner-panel product-tabs-panel">
            <div className="product-tabs__nav" role="tablist" aria-label="Product Information Tabs">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "description"}
                className={`product-tab-btn${activeTab === "description" ? " is-active" : ""}`}
                onClick={() => setActiveTab("description")}
              >
                Product Description
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "directions"}
                className={`product-tab-btn${activeTab === "directions" ? " is-active" : ""}`}
                onClick={() => setActiveTab("directions")}
              >
                Directions &amp; Safety
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "storage"}
                className={`product-tab-btn${activeTab === "storage" ? " is-active" : ""}`}
                onClick={() => setActiveTab("storage")}
              >
                Storage &amp; Authenticity
              </button>
            </div>

            <div className="product-tabs__body" role="tabpanel">
              {activeTab === "description" && (
                <div className="product-tab-content">
                  <h2>About {product.name}</h2>
                  <p>{product.longDescription}</p>
                  <div className="product-specs-grid">
                    <div>
                      <strong>Active Ingredients</strong>
                      <p>{product.composition}</p>
                    </div>
                    <div>
                      <strong>Pack Size</strong>
                      <p>{product.packSize}</p>
                    </div>
                    <div>
                      <strong>Manufacturer</strong>
                      <p>{product.manufacturer}</p>
                    </div>
                    <div>
                      <strong>Category</strong>
                      <p>{product.category}</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "directions" && (
                <div className="product-tab-content">
                  <h2>Recommended Dosage &amp; Safety Advice</h2>
                  <p><strong>Directions for Use:</strong> {product.usageInstructions}</p>
                  <p><strong>Safety &amp; Precautions:</strong> {product.safetyInfo}</p>
                </div>
              )}

              {activeTab === "storage" && (
                <div className="product-tab-content">
                  <h2>Storage &amp; Batch Verification</h2>
                  <p><strong>Storage Instructions:</strong> {product.storage}</p>
                  <p>
                    <strong>MediCare Plus Quality Pledge:</strong> Dispensed directly from our licensed College Road, Kolkata pharmacy with full expiry and distributor batch traceability.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Product Reviews Section */}
          <div className="reviews-section inner-panel inner-panel--spaced" id="product-reviews">
            <div className="inner-panel__header">
              <div>
                <h2 className="inner-panel__title">Customer Reviews ({totalReviews})</h2>
                <p className="modal-lead" style={{ marginBottom: 0 }}>
                  Verified patient feedback and local browser reviews for {product.name}.
                </p>
              </div>
              <div className="reviews-avg-pill">
                <StarRatingRow rating={Number(avgRating)} />
                <span><strong>{avgRating}</strong> / 5.0</span>
              </div>
            </div>

            <div className="reviews-layout">
              <div className="reviews-left">
                {/* 5-to-1 Rating Breakdown */}
                <div className="rating-breakdown">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = allReviews.filter((r) => Math.round(r.rating) === star).length;
                    const pct = totalReviews ? Math.round((count / totalReviews) * 100) : 0;
                    return (
                      <div key={star} className="rating-bar-row">
                        <span className="rating-bar-label">{star} ★</span>
                        <div className="rating-bar-track">
                          <div className="rating-bar-fill" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="rating-bar-count">{count}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Write a Review Form */}
                <form className="review-form" onSubmit={handleReviewSubmit} noValidate>
                  <h3>Write a Review</h3>
                  <div className="form-group">
                    <span className="form-label">Your Rating *</span>
                    <div className="star-picker" role="radiogroup" aria-label="Select rating from 1 to 5 stars">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          className={`star-picker__btn${star <= reviewForm.rating ? " is-filled" : ""}`}
                          aria-label={`${star} star${star > 1 ? "s" : ""}`}
                          aria-pressed={reviewForm.rating === star}
                          onClick={() => setReviewForm((p) => ({ ...p, rating: star }))}
                        >
                          <StarIcon filled={star <= reviewForm.rating} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="revName" className="form-label">Your Name *</label>
                    <input
                      id="revName"
                      type="text"
                      className="form-control"
                      placeholder="Enter your name"
                      value={reviewForm.reviewer}
                      onChange={(e) => setReviewForm((p) => ({ ...p, reviewer: e.target.value }))}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="revTitle" className="form-label">Review Title *</label>
                    <input
                      id="revTitle"
                      type="text"
                      className="form-control"
                      placeholder="Summarize your experience"
                      value={reviewForm.title}
                      onChange={(e) => setReviewForm((p) => ({ ...p, title: e.target.value }))}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="revComment" className="form-label">Review Comment *</label>
                    <textarea
                      id="revComment"
                      rows={3}
                      className="form-control form-textarea"
                      placeholder="Share how this medicine worked for you or delivery feedback"
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm((p) => ({ ...p, comment: e.target.value }))}
                    />
                  </div>

                  {reviewErr && <p className="field-error is-visible" role="alert">{reviewErr}</p>}

                  <button type="submit" className="btn btn--primary btn--full">Submit Review</button>

                  {reviewSuccess && (
                    <div className="form-feedback form-feedback--success" role="status">
                      {reviewSuccess}
                    </div>
                  )}
                </form>
              </div>

              {/* Reviews List */}
              <div className="reviews-list">
                {allReviews.map((rev) => (
                  <article key={rev.id} className="review-card">
                    <div className="review-card__top">
                      <StarRatingRow rating={rev.rating} />
                      <span className="record-time">{rev.date}</span>
                    </div>
                    <h4 className="review-card__title">{rev.title}</h4>
                    <p className="review-card__comment">{rev.comment}</p>
                    <div className="review-card__meta">
                      <strong>{rev.reviewer}</strong>
                      {rev.verified && <span className="status-pill status-pill--confirmed">Verified Customer</span>}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>

          {/* Related Products Section */}
          <div className="related-products-section">
            <div className="section-header section-header--with-action">
              <h2 className="section-title">
                <span className="title-line" aria-hidden="true"></span>
                <span>Related Products</span>
                <span className="title-line" aria-hidden="true"></span>
              </h2>
              <div className="section-header__subrow">
                <p className="section-subtitle">Complementary medicines and healthcare essentials you may also need.</p>
                <Link to="/shop-medicines" className="section-view-all">
                  <span>View All Products</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            <div className="catalog-grid">
              {relatedProducts.map((rel, idx) => (
                <ProductCard key={rel.id} product={rel} showCategory itemDelay={idx * 50} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <NewsletterBanner />
    </>
  );
}
