import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import PageBanner from "../components/PageBanner";
import ProductCard from "../components/ProductCard";
import NewsletterBanner from "../components/NewsletterBanner";
import { SearchIcon } from "../components/Icons";

export default function ShopMedicinesPage() {
  const { products } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const categories = ["All", ...Array.from(new Set(products.map((p) => p.category)))];
  const initialCat = searchParams.get("category") || "All";

  const [selectedCategory, setSelectedCategory] = useState(
    categories.includes(initialCat) ? initialCat : "All"
  );
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("featured");

  useEffect(() => {
    const paramCat = searchParams.get("category") || "All";
    if (categories.includes(paramCat)) {
      setSelectedCategory(paramCat);
    }
  }, [searchParams, products.length]);

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    if (cat === "All") {
      setSearchParams({});
    } else {
      setSearchParams({ category: cat });
    }
  };

  const filtered = products.filter((p) => {
    const matchCat = selectedCategory === "All" || p.category === selectedCategory;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
    return matchCat && matchQuery;
  }).sort((a, b) => {
    if (sortBy === "price-asc") return a.price - b.price;
    if (sortBy === "price-desc") return b.price - a.price;
    return 0;
  });

  return (
    <>
      <PageBanner
        eyebrow="ONLINE PHARMACY CATALOG"
        title="Shop Genuine Medicines"
        subtitle="Browse OTC essentials, supplements, and prescription medicines with fast doorstep delivery across Kolkata."
        breadcrumb="Shop Medicines"
      />

      <section className="section inner-page-section">
        <div className="container">
          <div className="catalog-toolbar">
            <div className="category-pills" role="tablist" aria-label="Medicine Categories">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  className={`category-pill${selectedCategory === cat ? " is-active" : ""}`}
                  onClick={() => handleCategoryChange(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="catalog-controls">
              <div className="input-wrap input-wrap--icon catalog-search">
                <SearchIcon className="input-icon" />
                <input
                  type="search"
                  className="form-control form-control--with-icon"
                  placeholder="Filter medicines..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Filter medicines"
                />
              </div>

              <select
                className="form-control catalog-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort medicines"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="catalog-meta-bar">
            <p>Showing <strong>{filtered.length}</strong> of {products.length} products</p>
            <Link to="/upload-prescription" className="service-card__link">
              Need prescription verification? Upload Rx →
            </Link>
          </div>

          {!filtered.length ? (
            <div className="empty-state-box">
              <h3>No medicines matched your filter</h3>
              <p>Try clearing your search or choosing another category.</p>
              <button type="button" className="btn btn--primary" onClick={() => { setQuery(""); handleCategoryChange("All"); }}>
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="catalog-grid">
              {filtered.map((prod, idx) => (
                <ProductCard key={prod.id} product={prod} showCategory itemDelay={idx * 40} />
              ))}
            </div>
          )}
        </div>
      </section>

      <NewsletterBanner />
    </>
  );
}
