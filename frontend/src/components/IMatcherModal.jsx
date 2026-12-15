import { useState, useRef, useCallback } from "react";
import { matchUploadResume } from "../api/resumeApi";
import MatchResults from "./MatchResults";

function IMatcherModal({ onClose }) {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [step, setStep] = useState(1); // 1 = upload+JD, 2 = results
  const fileInputRef = useRef(null);

  const ACCEPTED = [".pdf", ".docx", ".txt"];

  const getFileExt = (name) => name.slice(name.lastIndexOf(".")).toLowerCase();

  const validateFile = (f) => {
    if (!f) return "No file selected.";
    if (f.size > 5 * 1024 * 1024) return "File is too large (max 5 MB).";
    if (!ACCEPTED.includes(getFileExt(f.name)))
      return "Only PDF, DOCX, and TXT files are accepted.";
    return null;
  };

  const handleFileSelect = (f) => {
    const err = validateFile(f);
    if (err) { setError(err); return; }
    setError("");
    setFile(f);
    setResult(null);
    setStep(1);
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFileSelect(f);
  }, []);

  const onDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const onDragLeave = () => setIsDragging(false);

  const handleInputChange = (e) => {
    const f = e.target.files[0];
    if (f) handleFileSelect(f);
  };

  const handleRunMatch = async () => {
    if (!file) { setError("Please upload your resume first."); return; }
    if (!jobDescription.trim()) { setError("Please paste a job description."); return; }
    setError("");
    setIsLoading(true);
    setResult(null);

    try {
      const data = await matchUploadResume(file, jobDescription);
      setResult(data);
      setStep(2);
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to analyze. Please try again.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setJobDescription("");
    setResult(null);
    setError("");
    setStep(1);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const fileIcon = (name) => {
    const ext = getFileExt(name);
    if (ext === ".pdf") return "📄";
    if (ext === ".docx") return "📝";
    return "📃";
  };

  return (
    <div
      className="modal-overlay animate-fade-in imatcher-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="imatcher-modal glass-panel">
        {/* ── Header ── */}
        <div className="imatcher-header">
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div className="imatcher-logo">🎯</div>
            <div>
              <h2 style={{ margin: 0, fontSize: "1.3rem", fontWeight: 800 }}>iMatcher</h2>
              <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                Upload any resume · Match against a job description
              </p>
            </div>
          </div>
          <button
            className="modal-close"
            onClick={onClose}
            style={{ fontSize: "1.4rem", lineHeight: 1 }}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* ── Step Indicator ── */}
        <div className="imatcher-steps">
          <div className={`imatcher-step ${step >= 1 ? "active" : ""}`}>
            <span>1</span> Upload Resume
          </div>
          <div className="imatcher-step-line" />
          <div className={`imatcher-step ${step >= 2 ? "active" : ""}`}>
            <span>2</span> Match Results
          </div>
        </div>

        <div className="imatcher-body">
          {step === 1 && (
            <div className="animate-fade-in">
              {/* ── Drag & Drop Zone ── */}
              <div
                className={`imatcher-dropzone ${isDragging ? "dragging" : ""} ${file ? "has-file" : ""}`}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt"
                  onChange={handleInputChange}
                  style={{ display: "none" }}
                  id="imatcher-file-input"
                />

                {file ? (
                  <div className="imatcher-file-info">
                    <span style={{ fontSize: "2.5rem" }}>{fileIcon(file.name)}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>{file.name}</div>
                      <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)", marginTop: "2px" }}>
                        {(file.size / 1024).toFixed(1)} KB · Click to change
                      </div>
                    </div>
                    <div className="imatcher-file-badge">✓ Ready</div>
                  </div>
                ) : (
                  <>
                    <div style={{ fontSize: "3rem", marginBottom: "12px" }}>📂</div>
                    <div style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "6px" }}>
                      {isDragging ? "Drop your resume here!" : "Drag & drop your resume"}
                    </div>
                    <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)", marginBottom: "16px" }}>
                      or click to browse from your device
                    </div>
                    <div className="imatcher-format-badges">
                      <span>PDF</span><span>DOCX</span><span>TXT</span>
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "10px" }}>
                      Max 5 MB
                    </div>
                  </>
                )}
              </div>

              {/* ── Job Description ── */}
              <div className="input-group field-full" style={{ marginTop: "20px" }}>
                <label className="input-label" style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                  📋 Target Job Description
                </label>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the full job description here — the more detail, the better the match analysis..."
                  style={{ minHeight: "160px", resize: "vertical" }}
                />
                {jobDescription && (
                  <span style={{ fontSize: "0.74rem", color: "var(--text-muted)", marginTop: "4px", display: "block" }}>
                    {jobDescription.split(/\s+/).filter(Boolean).length} words
                  </span>
                )}
              </div>

              {error && (
                <div className="imatcher-error animate-fade-in">
                  ⚠️ {error}
                </div>
              )}

              {/* ── Actions ── */}
              <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
                <button className="btn btn-secondary" onClick={onClose}>
                  Cancel
                </button>
                <button
                  className="btn btn-primary imatcher-run-btn"
                  onClick={handleRunMatch}
                  disabled={isLoading || !file || !jobDescription.trim()}
                  style={{ flex: 1 }}
                >
                  {isLoading ? (
                    <span className="imatcher-loading-text">
                      <span className="imatcher-spinner" />
                      Analyzing your resume...
                    </span>
                  ) : (
                    "⚡ Run AI Match Analysis"
                  )}
                </button>
              </div>
            </div>
          )}

          {step === 2 && result && (
            <div className="animate-fade-in">
              <MatchResults
                result={result}
                source="upload"
                fileName={file?.name}
                fileIcon={file ? fileIcon(file.name) : null}
              />

              {/* ── Re-run / Close ── */}
              <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
                <button className="btn btn-secondary" onClick={handleReset} style={{ flex: 1 }}>
                  🔄 Match Another Resume
                </button>
                <button className="btn btn-primary" onClick={onClose} style={{ flex: 1 }}>
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default IMatcherModal;
