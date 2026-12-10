import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { SearchIcon } from "./Icons";
import UserAuthForm from "./UserAuthForm";

export default function Modals() {
  const {
    doctors,
    products,
    activeModal,
    setActiveModal,
    authPromptReason,
    setAuthPromptReason,
    addToCart,
    wishlist,
    appointments,
    prescriptions,
    orders,
    currentUser,
    isUserAuthenticated,
    logoutUser,
  } = useStore();

  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const closeModal = () => {
    setActiveModal(null);
    setAuthPromptReason("");
    setSearchQuery("");
  };

  useEffect(() => {
    if (!activeModal) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeModal();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [activeModal]);

  if (!activeModal) return null;

  const q = searchQuery.trim().toLowerCase();
  const matchedProducts = q
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.composition || "").toLowerCase().includes(q)
      )
    : [];
  const matchedDoctors = q
    ? doctors.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.specialty.toLowerCase().includes(q)
      )
    : [];
  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  const userAppointmentsCount = currentUser
    ? appointments.filter((a) => a.userId === currentUser.id).length
    : 0;
  const userRxCount = currentUser
    ? prescriptions.filter((r) => r.userId === currentUser.id).length
    : 0;
  const userOrdersCount = currentUser
    ? orders.filter((o) => o.userId === currentUser.id).length
    : 0;

  return (
    <>
      <div className="modal-backdrop" onClick={closeModal} />

      {activeModal === "search" && (
        <div className="ui-modal" role="dialog" aria-modal="true" aria-labelledby="searchModalTitle">
          <div className="ui-modal__header">
            <h2 className="ui-modal__title" id="searchModalTitle">Search Medicines &amp; Doctors</h2>
            <button type="button" className="modal-close-btn" onClick={closeModal} aria-label="Close search dialog">&times;</button>
          </div>
          <div className="ui-modal__body">
            <div className="input-wrap input-wrap--icon">
              <SearchIcon className="input-icon" />
              <input
                id="searchModalInput"
                type="search"
                autoFocus
                className="form-control form-control--with-icon"
                placeholder="Search medicines (e.g. Paracetamol, ORS) or doctors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            {q && (
              <div className="search-results">
                {!matchedProducts.length && !matchedDoctors.length ? (
                  <p className="modal-lead">No medicines or doctors matched &ldquo;{searchQuery.trim()}&rdquo;.</p>
                ) : (
                  <>
                    {matchedProducts.map((p) => (
                      <div key={p.id} className="search-result-item">
                        <div>
                          <h4>
                            <button
                              type="button"
                              className="search-result-title-btn"
                              onClick={() => {
                                closeModal();
                                navigate(`/product/${p.id}`);
                              }}
                            >
                              {p.name}
                            </button>
                          </h4>
                          <p>{p.category} · ₹ {p.price.toFixed(2)}</p>
                        </div>
                        <button type="button" className="btn btn--outline-teal" onClick={() => addToCart(p)}>
                          Add to Cart
                        </button>
                      </div>
                    ))}
                    {matchedDoctors.map((d) => (
                      <div key={d.id} className="search-result-item">
                        <div>
                          <h4>{d.name}</h4>
                          <p>{d.specialty} · {d.days} ({d.time})</p>
                        </div>
                        <button
                          type="button"
                          className="btn btn--primary"
                          onClick={() => {
                            closeModal();
                            navigate(`/appointments?doctor=${encodeURIComponent(d.name)}`);
                          }}
                        >
                          Book
                        </button>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {activeModal === "account" && (
        <div className="ui-modal" role="dialog" aria-modal="true" aria-labelledby="accountModalTitle">
          <div className="ui-modal__header">
            <h2 className="ui-modal__title" id="accountModalTitle">
              {isUserAuthenticated ? `Account · @${currentUser.username}` : "Patient Account"}
            </h2>
            <button type="button" className="modal-close-btn" onClick={closeModal} aria-label="Close account dialog">&times;</button>
          </div>
          <div className="ui-modal__body">
            {!isUserAuthenticated ? (
              <UserAuthForm
                initialMode={authPromptReason ? "register" : "login"}
                reasonMessage={authPromptReason || "Create an account or sign in with your username and password."}
                onAuthenticated={() => {
                  closeModal();
                }}
              />
            ) : (
              <>
                <ul className="service-detail-list">
                  <li>
                    <strong>Signed in as:</strong> @{currentUser.username}{currentUser.fullName ? ` (${currentUser.fullName})` : ""}
                  </li>
                  <li>
                    <strong>Your Records:</strong> {userAppointmentsCount} Appointment(s), {userRxCount} Prescription(s), {userOrdersCount} Order(s)
                  </li>
                </ul>

                <div className="portal-cards-stack">
                  <button
                    type="button"
                    className="btn btn--primary btn--full"
                    onClick={() => {
                      closeModal();
                      navigate("/user-dashboard");
                    }}
                  >
                    View My Dashboard
                  </button>
                  <button
                    type="button"
                    className="btn btn--danger-outline btn--full"
                    onClick={() => {
                      logoutUser();
                      closeModal();
                    }}
                  >
                    Sign Out
                  </button>
                </div>

                <h3 className="account-section-title">Saved Wishlist ({savedProducts.length})</h3>
                <div className="search-results">
                  {!savedProducts.length ? (
                    <p className="modal-lead">No medicines saved in your wishlist yet. Click the heart icon on any medicine card.</p>
                  ) : (
                    savedProducts.map((p) => (
                      <div key={p.id} className="search-result-item">
                        <div>
                          <h4>
                            <button
                              type="button"
                              className="search-result-title-btn"
                              onClick={() => {
                                closeModal();
                                navigate(`/product/${p.id}`);
                              }}
                            >
                              {p.name}
                            </button>
                          </h4>
                          <p>₹ {p.price.toFixed(2)}</p>
                        </div>
                        <button type="button" className="btn btn--outline-teal" onClick={() => addToCart(p)}>
                          Add to Cart
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
