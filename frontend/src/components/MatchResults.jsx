function MatchResults({ result, source = "optimizer", fileName, fileIcon }) {
  const isUpload = source === "upload";
  const scoreColor =
    result.matchScore >= 80
      ? "var(--success-color)"
      : result.matchScore >= 60
        ? "var(--warning-color)"
        : "var(--danger-color)";
  const scoreMessage = isUpload
    ? result.matchScore >= 80
      ? "🔥 Exceptional match score! You're a top candidate."
      : result.matchScore >= 60
        ? "📈 Solid alignment. Add key skills to boost your score."
        : "⚠️ Significant gap detected. Tailor your resume keywords."
    : result.matchScore >= 80
      ? "🔥 Exceptional match score!"
      : result.matchScore >= 60
        ? "📈 Solid alignment. Add key skills to boost."
        : "⚠️ Significant gap detected. Tailor resume keywords.";

  const skillGroups = [
    {
      title: "✅ Overlapping Skills",
      emptyMessage: "No key overlapping skills found.",
      items: result.matchingSkills,
      type: "match",
    },
    {
      title: isUpload ? "🚨 Missing Keywords" : "🚨 Missing Target Terms",
      emptyMessage: isUpload
        ? "No major missing keywords!"
        : "No major missing keywords found.",
      items: result.missingKeywords,
      type: "missing",
    },
  ];

  return (
    <>
      <div
        className="optimizer-score-radial glass-panel"
        style={isUpload ? { marginBottom: "20px" } : undefined}
      >
        <div
          className="radial-circle"
          style={{
            borderRadius: "50%",
            background: `conic-gradient(${isUpload ? scoreColor : "var(--accent-color)"} ${result.matchScore}%, var(--border-color) 0)`,
          }}
        >
          <div className="match-results-score-inner">
            <span className="radial-text">{result.matchScore}%</span>
          </div>
        </div>
        <div>
          <h4 style={{ marginBottom: "4px" }}>Compatibility Rating</h4>
          <p
            className={`match-results-score-message ${isUpload ? "upload" : ""}`}
          >
            {scoreMessage}
          </p>
          {isUpload && result.fallback && (
            <span className="match-results-fallback">
              (Keyword-matching mode — add a Gemini API key for AI-powered analysis)
            </span>
          )}
        </div>
      </div>

      {isUpload && fileName && (
        <div className="match-results-file">
          <span className="match-results-file-icon">{fileIcon}</span>
          <span>
            Analyzed: <strong>{fileName}</strong>
          </span>
        </div>
      )}

      <div className="match-results-grid">
        {skillGroups.map(({ title, emptyMessage, items, type }) => (
          <div key={type} className="glass-panel match-results-card">
            <h4 className={`match-results-heading ${type}`}>{title}</h4>
            {items?.length === 0 ? (
              <span className="match-results-empty">{emptyMessage}</span>
            ) : (
              <div className="match-results-chips">
                {items?.map((skill, index) => (
                  <span
                    key={index}
                    className={
                      isUpload
                        ? `imatcher-chip imatcher-chip-${type}`
                        : `match-results-chip ${type}`
                    }
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <h4 className="match-results-recommendations-title">
        Optimization Recommendations
      </h4>
      {result.suggestions?.map((suggestion, index) => (
        <div
          key={index}
          className={`suggestion-card ${suggestion.type || "info"}`}
        >
          <span className="match-results-suggestion-icon">
            {suggestion.type === "warning"
              ? "⚠️"
              : suggestion.type === "success"
                ? "✅"
                : "💡"}
          </span>
          <div>
            <strong className="match-results-suggestion-section">
              Section: {suggestion.field}
            </strong>
            <span>{suggestion.message}</span>
          </div>
        </div>
      ))}
    </>
  );
}

export default MatchResults;
