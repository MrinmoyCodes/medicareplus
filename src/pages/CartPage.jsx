import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import PageBanner from "../components/PageBanner";
import ProductCard from "../components/ProductCard";
import UserAuthForm from "../components/UserAuthForm";
import NewsletterBanner from "../components/NewsletterBanner";
import {
  CartIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  TruckIcon,
} from "../components/Icons";

const PAYMENT_METHODS = [
  {
    id: "cod",
    label: "Cash on Delivery",
    hint: "Pay in cash at your doorstep when your medicines arrive.",
  },
  {
    id: "upi",
    label: "UPI (GPay / PhonePe / Paytm)",
    hint: "Pay via any BHIM / GPay / PhonePe UPI ID.",
  },
  {
    id: "card",
    label: "Credit / Debit Card",
    hint: "Visa, Mastercard, or RuPay (Demo Checkout).",
  },
  {
    id: "netbanking",
    label: "Net Banking",
    hint: "SBI, HDFC, ICICI, Axis, Kotak & major Indian banks.",
  },
];

const NETBANKING_BANKS = [
  "State Bank of India (SBI)",
  "HDFC Bank",
  "ICICI Bank",
  "Axis Bank",
  "Kotak Mahindra Bank",
  "Punjab National Bank",
];

export default function CartPage() {
  const {
    products,
    productStock,
    cart,
    cartCount,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    clearCart,
    placeOrder,
    isUserAuthenticated,
    currentUser,
  } = useStore();

  const [checkoutStep, setCheckoutStep] = useState("summary"); // "summary" | "auth" | "checkout" | "done"
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [paymentType, setPaymentType] = useState("cod");
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [netBank, setNetBank] = useState("State Bank of India (SBI)");
  const [checkoutErr, setCheckoutErr] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    if (cart.length > 0 && checkoutStep === "done") {
      setPlacedOrder(null);
      setCheckoutStep("summary");
    }
  }, [cart.length, checkoutStep]);

  useEffect(() => {
    if (currentUser) {
      setCustomerName((prev) => prev || currentUser.fullName || currentUser.username || "");
      setCustomerPhone((prev) => prev || currentUser.phone || "");
      setCustomerAddress((prev) => prev || currentUser.address || "");
    }
  }, [currentUser]);

  const popularEssentials = products.slice(0, 4);
  const hasRxItem = cart.some((item) => {
    const prod = products.find((p) => p.id === item.id);
    return Boolean(prod?.prescriptionRequired);
  });

  const handleProceedToCheckout = () => {
    setCheckoutErr("");
    if (!isUserAuthenticated) {
      setCheckoutStep("auth");
      return;
    }
    setCheckoutStep("checkout");
  };

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    if (!isUserAuthenticated) {
      setCheckoutStep("auth");
      return;
    }
    const cleanName = customerName.trim();
    const digits = customerPhone.replace(/\D/g, "");
    const cleanAddr = customerAddress.trim();

    if (cleanName.length < 2) {
      setCheckoutErr("Please enter your full name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(digits)) {
      setCheckoutErr("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (cleanAddr.length < 6) {
      setCheckoutErr("Please enter your complete Kolkata delivery address.");
      return;
    }

    const selectedMethodObj = PAYMENT_METHODS.find((m) => m.id === paymentType) || PAYMENT_METHODS[0];
    let paymentMethod = selectedMethodObj.label;
    let paymentSummary = "Pay cash on delivery";

    if (paymentType === "upi") {
      const cleanUpi = upiId.trim();
      if (!/^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z0-9]{2,}$/.test(cleanUpi)) {
        setCheckoutErr("Please enter a valid UPI ID (e.g. yourname@okaxis).");
        return;
      }
      paymentMethod = "UPI";
      paymentSummary = `UPI ID: ${cleanUpi}`;
    } else if (paymentType === "card") {
      const cardDigits = cardNumber.replace(/\D/g, "");
      if (cardDigits.length !== 16) {
        setCheckoutErr("Please enter a valid 16-digit card number.");
        return;
      }
      const expMatch = cardExpiry.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
      if (!expMatch) {
        setCheckoutErr("Please enter a valid expiry date in MM/YY format.");
        return;
      }
      if (!/^\d{3}$/.test(cardCvv.trim())) {
        setCheckoutErr("Please enter the 3-digit CVV.");
        return;
      }
      paymentMethod = "Credit / Debit Card";
      paymentSummary = `Card ending •••• ${cardDigits.slice(-4)}`;
    } else if (paymentType === "netbanking") {
      if (!netBank) {
        setCheckoutErr("Please select a bank for Net Banking.");
        return;
      }
      paymentMethod = "Net Banking";
      paymentSummary = netBank;
    }

    const order = placeOrder({
      customerName: cleanName,
      phone: digits,
      address: cleanAddr,
      paymentMethod,
      paymentSummary,
    });
    if (order) {
      setPlacedOrder(order);
      setCheckoutStep("done");
      setCardCvv("");
      setCheckoutErr("");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <>
      <PageBanner
        eyebrow="ONLINE PHARMACY CART"
        title="Your Pharmacy Cart"
        subtitle="Review your selected medicines, adjust quantities, and complete delivery checkout across Kolkata."
        breadcrumb="Shopping Cart"
      />

      <section className="section inner-page-section">
        <div className="container">
          {checkoutStep === "done" && placedOrder ? (
            <div className="inner-panel cart-confirmation-panel">
              <div className="form-feedback form-feedback--success" style={{ marginTop: 0 }}>
                <p>
                  <strong>Order {placedOrder.id} placed successfully!</strong> Thank you,{" "}
                  {placedOrder.customerName} (@{placedOrder.username}).
                </p>
                <p style={{ marginTop: "6px", marginBottom: 0 }}>
                  Delivering to <strong>{placedOrder.address}</strong> (Contact: {placedOrder.phone}).
                </p>
                <p style={{ marginTop: "4px", marginBottom: 0 }}>
                  Payment Method:{" "}
                  <strong>{placedOrder.paymentMethod || "Cash on Delivery"}</strong>
                  {placedOrder.paymentSummary ? ` (${placedOrder.paymentSummary})` : ""} · Total:{" "}
                  <strong>₹ {placedOrder.total.toFixed(2)}</strong>
                </p>
              </div>

              <div className="cart-confirmation-items">
                <h2 className="inner-panel__title" style={{ marginTop: "20px" }}>Order Summary</h2>
                <ul className="order-items-mini">
                  {placedOrder.items.map((item) => (
                    <li key={item.id}>
                      {item.name} &times; {item.qty} — <strong>₹ {(item.price * item.qty).toFixed(2)}</strong>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="cart-confirmation-actions">
                <Link
                  to="/shop-medicines"
                  className="btn btn--primary"
                  onClick={() => {
                    setPlacedOrder(null);
                    setCheckoutStep("summary");
                  }}
                >
                  Continue Shopping
                </Link>
                <Link to="/upload-prescription" className="btn btn--outline-navy">
                  Upload Prescription
                </Link>
              </div>
            </div>
          ) : !cart.length ? (
            <>
              <div className="empty-state-box cart-empty-box">
                <div className="cart-empty-box__icon" aria-hidden="true">
                  <CartIcon />
                </div>
                <h2>Your Pharmacy Cart is Empty</h2>
                <p>
                  Add genuine medicines, vitamins, or healthcare essentials from our pharmacy catalog to get started.
                </p>
                <div className="cart-empty-box__actions">
                  <Link to="/shop-medicines" className="btn btn--primary">
                    Browse All Medicines
                  </Link>
                  <Link to="/upload-prescription" className="btn btn--outline-navy">
                    Upload Prescription
                  </Link>
                </div>
              </div>

              {popularEssentials.length > 0 && (
                <div className="related-products-section">
                  <div className="inner-panel__header">
                    <h2 className="inner-panel__title">Popular Pharmacy Essentials</h2>
                    <Link to="/shop-medicines" className="section-view-all section-view-all--inline">
                      View All Products &rarr;
                    </Link>
                  </div>
                  <div className="catalog-grid">
                    {popularEssentials.map((product) => (
                      <ProductCard key={product.id} product={product} showCategory />
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="cart-page-layout">
              {/* Left: Cart Items List */}
              <div className="inner-panel cart-items-col">
                <div className="inner-panel__header">
                  <h2 className="inner-panel__title">
                    Cart Items ({cartCount} {cartCount === 1 ? "item" : "items"})
                  </h2>
                  <button
                    type="button"
                    className="btn btn--outline-navy btn--sm"
                    onClick={clearCart}
                  >
                    Clear Cart
                  </button>
                </div>

                <div className="cart-page-list">
                  {cart.map((item) => {
                    const catalogProduct = products.find((p) => p.id === item.id);
                    const stockLabel = productStock[item.id] || "In Stock";
                    return (
                      <article key={item.id} className="cart-page-item">
                        <Link
                          to={`/product/${item.id}`}
                          className="cart-page-item__thumb"
                          aria-label={`View ${item.name}`}
                        >
                          <img
                            src={item.image || catalogProduct?.image || "/assets/images/product-multivitamin.svg"}
                            alt={item.name}
                            width="88"
                            height="88"
                          />
                        </Link>

                        <div className="cart-page-item__details">
                          <div className="cart-page-item__badges">
                            {catalogProduct?.category && (
                              <span className="product-card__badge" style={{ marginBottom: 0 }}>
                                {catalogProduct.category}
                              </span>
                            )}
                            {catalogProduct?.prescriptionRequired && (
                              <span className="status-pill">Rx Required</span>
                            )}
                            {stockLabel !== "In Stock" && (
                              <span className="status-pill">{stockLabel}</span>
                            )}
                          </div>

                          <h3 className="cart-page-item__title">
                            <Link to={`/product/${item.id}`}>{item.name}</Link>
                          </h3>

                          <p className="cart-page-item__unit">
                            {catalogProduct?.packSize ? `${catalogProduct.packSize} · ` : ""}
                            Unit Price: ₹ {item.price.toFixed(2)}
                          </p>
                        </div>

                        <div className="cart-page-item__actions">
                          <div className="qty-stepper" aria-label={`Quantity for ${item.name}`}>
                            <button
                              type="button"
                              className="qty-stepper__btn"
                              onClick={() => updateCartQty(item.id, -1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                            >
                              −
                            </button>
                            <span className="qty-stepper__val" aria-live="polite">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              className="qty-stepper__btn"
                              onClick={() => updateCartQty(item.id, 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                            >
                              +
                            </button>
                          </div>

                          <p className="cart-page-item__subtotal">
                            ₹ {(item.price * item.qty).toFixed(2)}
                          </p>

                          <button
                            type="button"
                            className="btn btn--danger-outline btn--sm"
                            onClick={() => removeFromCart(item.id)}
                          >
                            Remove
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {hasRxItem && (
                  <div className="product-detail__rx-alert" style={{ marginTop: "18px" }}>
                    <span>
                      One or more medicines in your cart require a valid prescription before dispatch.
                    </span>{" "}
                    <Link to="/upload-prescription" className="feedback-inline-link">
                      Upload Prescription &rarr;
                    </Link>
                  </div>
                )}

                <div className="cart-page-footer-links">
                  <Link to="/shop-medicines" className="btn btn--outline-teal">
                    &larr; Continue Shopping
                  </Link>
                </div>
              </div>

              {/* Right: Sticky Summary & Checkout */}
              <aside className="inner-panel cart-checkout-col" aria-label="Order Summary and Checkout">
                <h2 className="inner-panel__title">Order Summary</h2>

                <div className="cart-summary-rows">
                  <div className="cart-summary-row">
                    <span>Items Subtotal ({cartCount})</span>
                    <span>₹ {cartSubtotal.toFixed(2)}</span>
                  </div>
                  <div className="cart-summary-row">
                    <span>Kolkata Home Delivery</span>
                    <span className="text-teal" style={{ fontWeight: 700 }}>Free</span>
                  </div>
                  <div className="cart-summary-row cart-summary-row--total">
                    <span>Total Amount</span>
                    <span>₹ {cartSubtotal.toFixed(2)}</span>
                  </div>
                </div>

                {checkoutStep === "summary" && (
                  <>
                    <div className="cart-guarantees">
                      <span><ShieldCheckIcon /> 100% Genuine Medicines</span>
                      <span><TruckIcon /> Fast Kolkata Dispatch</span>
                      <span><CheckCircleIcon /> COD, UPI, Cards &amp; Net Banking Accepted</span>
                    </div>

                    {!isUserAuthenticated && (
                      <p className="user-auth-hint">
                        Account required at checkout — you will be asked to create a username &amp; password or log in.
                      </p>
                    )}

                    <button
                      type="button"
                      id="proceedCheckoutBtn"
                      className="btn btn--primary btn--full"
                      onClick={handleProceedToCheckout}
                    >
                      Proceed to Checkout &rarr;
                    </button>
                  </>
                )}

                {checkoutStep === "auth" && !isUserAuthenticated && (
                  <div className="cart-checkout-subpanel">
                    <UserAuthForm
                      initialMode="register"
                      reasonMessage="Please create an account with a username and password (or log in) to purchase medicines."
                      onAuthenticated={(user) => {
                        setCustomerName(user.fullName || user.username);
                        setCustomerPhone(user.phone || "");
                        setCustomerAddress(user.address || "");
                        setCheckoutStep("checkout");
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn--outline-navy btn--full"
                      style={{ marginTop: "10px" }}
                      onClick={() => setCheckoutStep("summary")}
                    >
                      &larr; Back to Summary
                    </button>
                  </div>
                )}

                {checkoutStep === "checkout" && (
                  <form id="cartCheckoutForm" className="modal-form" onSubmit={handleCheckoutSubmit} noValidate>
                    {currentUser && (
                      <p className="user-auth-notice" style={{ marginBottom: 0 }}>
                        Checking out as <strong>@{currentUser.username}</strong>
                      </p>
                    )}

                    <div className="form-group">
                      <label htmlFor="checkoutName" className="form-label">Full Name *</label>
                      <input
                        id="checkoutName"
                        type="text"
                        className="form-control"
                        placeholder="Enter patient / recipient name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="checkoutPhone" className="form-label">10-Digit Mobile *</label>
                      <input
                        id="checkoutPhone"
                        type="tel"
                        maxLength={10}
                        className="form-control"
                        placeholder="Enter 10-digit mobile number"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="checkoutAddress" className="form-label">Delivery Address *</label>
                      <input
                        id="checkoutAddress"
                        type="text"
                        className="form-control"
                        placeholder="House no, street, Kolkata pin code"
                        value={customerAddress}
                        onChange={(e) => setCustomerAddress(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <span className="form-label" id="paymentMethodLabel">Payment Method *</span>
                      <div
                        className="payment-methods-list"
                        role="radiogroup"
                        aria-labelledby="paymentMethodLabel"
                      >
                        {PAYMENT_METHODS.map((pm) => {
                          const isSelected = paymentType === pm.id;
                          return (
                            <label
                              key={pm.id}
                              htmlFor={`payMethod-${pm.id}`}
                              className={`payment-option${isSelected ? " is-selected" : ""}`}
                            >
                              <input
                                id={`payMethod-${pm.id}`}
                                type="radio"
                                name="paymentMethod"
                                value={pm.id}
                                checked={isSelected}
                                onChange={() => {
                                  setPaymentType(pm.id);
                                  setCheckoutErr("");
                                }}
                              />
                              <div className="payment-option__body">
                                <span className="payment-option__title">{pm.label}</span>
                                <span className="payment-option__hint">{pm.hint}</span>
                              </div>
                            </label>
                          );
                        })}
                      </div>

                      {paymentType === "upi" && (
                        <div className="payment-subfields">
                          <label htmlFor="checkoutUpiId" className="form-label">Enter UPI ID *</label>
                          <input
                            id="checkoutUpiId"
                            type="text"
                            className="form-control"
                            placeholder="yourname@okaxis"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                          />
                        </div>
                      )}

                      {paymentType === "card" && (
                        <div className="payment-subfields">
                          <div className="form-group">
                            <label htmlFor="checkoutCardNumber" className="form-label">Card Number (16 Digits) *</label>
                            <input
                              id="checkoutCardNumber"
                              type="text"
                              inputMode="numeric"
                              maxLength={19}
                              className="form-control"
                              placeholder="4111 2222 3333 4444"
                              value={cardNumber}
                              onChange={(e) => {
                                const digits = e.target.value.replace(/\D/g, "").slice(0, 16);
                                setCardNumber(digits.replace(/(\d{4})(?=\d)/g, "$1 "));
                              }}
                            />
                          </div>
                          <div className="form-row form-row--2">
                            <div className="form-group">
                              <label htmlFor="checkoutCardExpiry" className="form-label">Expiry (MM/YY) *</label>
                              <input
                                id="checkoutCardExpiry"
                                type="text"
                                inputMode="numeric"
                                maxLength={5}
                                className="form-control"
                                placeholder="08/29"
                                value={cardExpiry}
                                onChange={(e) => {
                                  const raw = e.target.value.replace(/\D/g, "").slice(0, 4);
                                  setCardExpiry(raw.length > 2 ? `${raw.slice(0, 2)}/${raw.slice(2)}` : raw);
                                }}
                              />
                            </div>
                            <div className="form-group">
                              <label htmlFor="checkoutCardCvv" className="form-label">CVV *</label>
                              <input
                                id="checkoutCardCvv"
                                type="password"
                                inputMode="numeric"
                                maxLength={3}
                                className="form-control"
                                placeholder="123"
                                value={cardCvv}
                                onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 3))}
                              />
                            </div>
                          </div>
                          <p className="payment-demo-note">
                            Demo checkout only — card digits are masked and CVV is never saved.
                          </p>
                        </div>
                      )}

                      {paymentType === "netbanking" && (
                        <div className="payment-subfields">
                          <label htmlFor="checkoutBank" className="form-label">Select Your Bank *</label>
                          <select
                            id="checkoutBank"
                            className="form-control"
                            value={netBank}
                            onChange={(e) => setNetBank(e.target.value)}
                          >
                            {NETBANKING_BANKS.map((bank) => (
                              <option key={bank} value={bank}>{bank}</option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>

                    {checkoutErr && <p className="field-error is-visible">{checkoutErr}</p>}

                    <div className="form-row form-row--2">
                      <button
                        type="button"
                        className="btn btn--outline-navy"
                        onClick={() => {
                          setCheckoutErr("");
                          setCheckoutStep("summary");
                        }}
                      >
                        Back
                      </button>
                      <button type="submit" className="btn btn--primary">
                        Confirm Order
                      </button>
                    </div>
                  </form>
                )}
              </aside>
            </div>
          )}
        </div>
      </section>

      <NewsletterBanner />
    </>
  );
}
