import React from "react";
import { Link } from "react-router-dom";

export default function PageBanner({ eyebrow, title, subtitle, breadcrumb }) {
  return (
    <section className="page-banner">
      <div className="container page-banner__inner">
        <nav className="page-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span>{breadcrumb || title}</span>
        </nav>
        {eyebrow && <p className="hero__eyebrow">{eyebrow}</p>}
        <h1 className="page-banner__title">{title}</h1>
        {subtitle && <p className="page-banner__subtitle">{subtitle}</p>}
      </div>
    </section>
  );
}
