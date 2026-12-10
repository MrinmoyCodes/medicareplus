import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { CartIcon, HeartIcon } from "./Icons";

export default function ProductCard({ product, showCategory = false, itemDelay = 0 }) {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const [justAdded, setJustAdded] = useState(false);
  const isSaved = wishlist.includes(product.id);

  const handleAdd = () => {
    addToCart(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <article
      className="product-card reveal-item"
      style={{ "--item-delay": `${itemDelay}ms` }}
    >
      <button
        type="button"
        className={`wishlist-btn${isSaved ? " is-active" : ""}`}
        aria-pressed={isSaved}
        aria-label={`${isSaved ? "Remove" : "Add"} ${product.name} ${isSaved ? "from" : "to"} wishlist`}
        onClick={() => toggleWishlist(product)}
      >
        <HeartIcon filled={isSaved} />
      </button>

      {showCategory && (
        <span className="product-card__badge">
          {product.prescriptionRequired ? "Rx Required" : product.category}
        </span>
      )}

      <Link to={`/product/${product.id}`} className="product-card__media" aria-label={`View details for ${product.name}`}>
        <img
          src={product.image}
          alt={product.name}
          width="300"
          height="220"
          loading="lazy"
        />
      </Link>

      <div className="product-card__body">
        <h3 className="product-card__title">
          <Link to={`/product/${product.id}`} className="product-card__title-link">
            {product.name}
          </Link>
        </h3>
        {showCategory && <p className="product-card__desc">{product.description}</p>}
        <p className="product-card__price">₹ {product.price.toFixed(2)}</p>
        <button
          type="button"
          className={`btn btn--cart add-to-cart-btn${justAdded ? " is-added" : ""}`}
          onClick={handleAdd}
        >
          <CartIcon />
          <span>{justAdded ? "Added ✓" : "Add to Cart"}</span>
        </button>
      </div>
    </article>
  );
}
