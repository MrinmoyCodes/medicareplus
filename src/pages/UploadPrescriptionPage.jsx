import React, { useEffect, useState } from "react";
import { useStore } from "../context/StoreContext";
import PageBanner from "../components/PageBanner";
import NewsletterBanner from "../components/NewsletterBanner";
import { CheckCircleIcon, ShieldCheckIcon } from "../components/Icons";

function createCompressedThumbnail(file) {
  return new Promise((resolve) => {
    if (!file.type.startsWith("image/")) {
      resolve("");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 420;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.onerror = () => resolve("");
      img.src = reader.result;
    };
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
}

export default function UploadPrescriptionPage() {
  const { addPrescription, prescriptions, currentUser, isUserAuthenticated, openAuthPrompt } = useStore();
  const [patientName, setPatientName] = useState(currentUser?.fullName || "");
  const [phone, setPhone] = useState(currentUser?.phone || "");
  const [address, setAddress] = useState(currentUser?.address || "");
  const [notes, setNotes] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");
  const [savedEntry, setSavedEntry] = useState(null);
  const [pendingRx, setPendingRx] = useState(null);

  useEffect(() => {
    if (currentUser) {
      setPatientName((prev) => prev || currentUser.fullName || currentUser.username || "");
      setPhone((prev) => prev || currentUser.phone || "");
      setAddress((prev) => prev || currentUser.address || "");
    }
  }, [currentUser]);

  useEffect(() => {
    if (isUserAuthenticated && pendingRx) {
      const entry = addPrescription(pendingRx);
      if (entry) {
        setSavedEntry(entry);
        setPatientName(currentUser?.fullName || "");
        setPhone(currentUser?.phone || "");
        setAddress(currentUser?.address || "");
        setNotes("");
        setSelectedFile(null);
        setPreviewUrl("");
        setError("");
      }
      setPendingRx(null);
    }
  }, [isUserAuthenticated, pendingRx]);

  const userRxList = currentUser
    ? prescriptions.filter((rx) => rx.userId === currentUser.id)
    : [];

  const handleFileChange = async (file) => {
    if (!file) return;
    setSelectedFile(file);
    setError("");
    const thumb = await createCompressedThumbnail(file);
    setPreviewUrl(thumb);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (!selectedFile) {
      setError("Please attach a valid prescription image (.jpg, .png) or PDF file.");
      return;
    }
    if (patientName.trim().length < 2) {
      setError("Please enter the patient's full name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(digits)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    const sizeKb = Math.max(1, Math.round(selectedFile.size / 1024));
    const payload = {
      patientName: patientName.trim(),
      phone: digits,
      address: address.trim() || "Store Pickup — College Road",
      notes: notes.trim(),
      fileName: selectedFile.name,
      fileType: selectedFile.type || "application/octet-stream",
      fileSizeLabel: sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`,
      previewUrl,
    };

    if (!isUserAuthenticated) {
      setPendingRx(payload);
      openAuthPrompt("Create an account with a username and password (or log in) to upload and save your prescription.");
      return;
    }

    const entry = addPrescription(payload);
    setSavedEntry(entry);
    setPatientName(currentUser?.fullName || "");
    setPhone(currentUser?.phone || "");
    setAddress(currentUser?.address || "");
    setNotes("");
    setSelectedFile(null);
    setPreviewUrl("");
    setError("");
  };

  return (
    <>
      <PageBanner
        eyebrow="PHARMACIST VERIFICATION"
        title="Upload Your Prescription"
        subtitle="Upload your doctor's prescription photo or PDF for quick verification and home delivery across Kolkata."
        breadcrumb="Upload Prescription"
      />

      <section className="section inner-page-section">
        <div className="container">
          <div className="rx-layout">
            <div className="inner-panel">
              <h2 className="inner-panel__title">Submit Prescription Details</h2>
              {!isUserAuthenticated && (
                <div className="user-auth-notice" style={{ marginBottom: "14px" }}>
                  Account required: when submitting, you will be prompted to create an account or sign in with your username &amp; password.
                </div>
              )}
              <form className="appointment-form" onSubmit={handleSubmit} noValidate>
                <div className="form-group">
                  <label htmlFor="rxFile" className="form-label">Prescription File (JPG, PNG, PDF) *</label>
                  <label htmlFor="rxFile" className="rx-dropzone">
                    <input
                      id="rxFile"
                      type="file"
                      accept=".jpg,.jpeg,.png,.pdf"
                      className="sr-only"
                      onChange={(e) => handleFileChange(e.target.files?.[0])}
                    />
                    {selectedFile ? (
                      <div className="rx-dropzone__selected">
                        {previewUrl ? (
                          <img src={previewUrl} alt="Prescription preview" className="rx-preview-img" />
                        ) : (
                          <span className="product-card__badge">PDF Attached</span>
                        )}
                        <div>
                          <strong>{selectedFile.name}</strong>
                          <p className="modal-lead" style={{ marginBottom: 0 }}>
                            {Math.max(1, Math.round(selectedFile.size / 1024))} KB · Click to replace file
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="rx-dropzone__prompt">
                        <strong>Click to select prescription photo or PDF</strong>
                        <span>Clear doctor signature &amp; medicine names recommended</span>
                      </div>
                    )}
                  </label>
                </div>

                <div className="form-row form-row--2">
                  <div className="form-group">
                    <label htmlFor="rxPatientName" className="form-label">Patient Name *</label>
                    <input
                      id="rxPatientName"
                      type="text"
                      className="form-control"
                      placeholder="Enter patient name"
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="rxPhone" className="form-label">Mobile Number *</label>
                    <input
                      id="rxPhone"
                      type="tel"
                      maxLength={10}
                      className="form-control"
                      placeholder="Enter 10-digit mobile number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="rxAddress" className="form-label">Delivery Address (Optional for Store Pickup)</label>
                  <input
                    id="rxAddress"
                    type="text"
                    className="form-control"
                    placeholder="Flat, street, College Road / Kolkata pin code"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="rxNotes" className="form-label">Special Instructions (Optional)</label>
                  <input
                    id="rxNotes"
                    type="text"
                    className="form-control"
                    placeholder="e.g. Deliver only 1 strip of each medicine"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                {error && <p className="field-error is-visible" role="alert">{error}</p>}

                <button type="submit" className="btn btn--primary btn--full">
                  <CheckCircleIcon />
                  <span>Upload &amp; Save Prescription</span>
                </button>

                {savedEntry && (
                  <div className="form-feedback form-feedback--success" role="status">
                    <strong>Prescription {savedEntry.id} uploaded!</strong> Saved under @{savedEntry.username} for {savedEntry.patientName} ({savedEntry.fileName}).
                  </div>
                )}
              </form>
            </div>

            <aside className="rx-sidebar">
              <div className="inner-panel">
                <h3 className="inner-panel__title">Prescription Guidelines</h3>
                <ul className="service-detail-list">
                  <li><ShieldCheckIcon /><span>Ensure doctor&apos;s name, date, and patient name are clearly visible.</span></li>
                  <li><ShieldCheckIcon /><span>Create an account or sign in with your username and password to submit and track prescriptions.</span></li>
                  <li><ShieldCheckIcon /><span>Pharmacist review confirmation call within 15 minutes during store hours.</span></li>
                </ul>
              </div>

              <div className="inner-panel">
                <div className="inner-panel__header">
                  <h3 className="inner-panel__title">Your Recent Uploads ({userRxList.length})</h3>
                </div>
                {!isUserAuthenticated ? (
                  <p className="modal-lead">Sign in with your account icon above to view your uploaded prescriptions.</p>
                ) : !userRxList.length ? (
                  <p className="modal-lead">No prescriptions uploaded under @{currentUser.username} yet.</p>
                ) : (
                  <div className="schedule-list">
                    {userRxList.slice(0, 3).map((rx) => (
                      <div key={rx.id} className="schedule-row">
                        <div>
                          <h4>{rx.fileName}</h4>
                          <p className="modal-lead" style={{ marginBottom: 0 }}>{rx.patientName} · +91 {rx.phone}</p>
                        </div>
                        <span className="status-pill status-pill--pending">{rx.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>

      <NewsletterBanner />
    </>
  );
}
