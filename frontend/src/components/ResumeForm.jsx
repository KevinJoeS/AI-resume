import { useState } from "react";
import { enhanceText, optimizeResume } from "../api/resumeApi";
import MatchResults from "./MatchResults";
import RepeatableSection from "./RepeatableSection";

const FORM_TABS = [
  { id: "basics", label: "📄 Contact" },
  { id: "experience", label: "💼 Work" },
  { id: "projects", label: "🚀 Projects" },
  { id: "skills", label: "🛠️ Skills & Edu" },
  { id: "optimize", label: "⚡ AI Matcher" },
];

function ResumeForm({ resume, onChange, onSave }) {
  const [activeTab, setActiveTab] = useState("basics");
  const activeTabIndex = FORM_TABS.findIndex(({ id }) => id === activeTab);
  
  // AI Polish modal state
  const [aiModal, setAiModal] = useState({
    isOpen: false,
    originalText: "",
    enhancedText: "",
    instruction: "professional",
    customInstruction: "",
    isLoading: false,
    targetPath: null, // path to update, e.g. "summary" or ["experience", index, "description"]
  });

  // AI Optimizer State
  const [jobDescription, setJobDescription] = useState("");
  const [optimizerLoading, setOptimizerLoading] = useState(false);
  const [optimizerResult, setOptimizerResult] = useState(null);

  // Skill Input state
  const [skillInput, setSkillInput] = useState("");

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    onChange({ [name]: value });
  };

  const handleNestedFieldChange = (section, index, field, value) => {
    const updatedSection = [...(resume[section] || [])];
    updatedSection[index] = {
      ...updatedSection[index],
      [field]: value
    };
    onChange({ [section]: updatedSection });
  };

  const handleAddSection = (section, defaultValue) => {
    onChange({
      [section]: [...(resume[section] || []), defaultValue]
    });
  };

  const handleRemoveSection = (section, index) => {
    onChange({
      [section]: (resume[section] || []).filter((_, i) => i !== index)
    });
  };

  // Skill tag helpers
  const handleAddSkill = (e) => {
    if (e.key === "Enter" || e.type === "click") {
      e.preventDefault();
      const val = skillInput.trim();
      if (val && !resume.skills.includes(val)) {
        onChange({ skills: [...resume.skills, val] });
        setSkillInput("");
      }
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    onChange({
      skills: resume.skills.filter(s => s !== skillToRemove)
    });
  };

  // Open AI Polish Modal
  const openAiPolish = (text, targetPath) => {
    setAiModal({
      isOpen: true,
      originalText: text || "",
      enhancedText: "",
      instruction: "professional",
      customInstruction: "",
      isLoading: false,
      targetPath,
    });
  };

  // Call backend AI polish API
  const handleEnhance = async () => {
    const textToPolish = aiModal.originalText;
    const finalInstruction = aiModal.instruction === "custom" 
      ? aiModal.customInstruction 
      : aiModal.instruction;

    if (!textToPolish) return;

    setAiModal(prev => ({ ...prev, isLoading: true, enhancedText: "" }));

    try {
      const data = await enhanceText(textToPolish, finalInstruction);
      setAiModal(prev => ({ 
        ...prev, 
        isLoading: false, 
        enhancedText: data.enhancedText 
      }));
    } catch (error) {
      console.error(error);
      setAiModal(prev => ({ 
        ...prev, 
        isLoading: false, 
        enhancedText: "Error: Failed to optimize text. Please check your connection." 
      }));
    }
  };

  // Apply polished text back to resume fields
  const applyAiEnhancement = () => {
    const { targetPath, enhancedText } = aiModal;
    if (!enhancedText) return;

    if (typeof targetPath === "string") {
      onChange({ [targetPath]: enhancedText });
    } else if (Array.isArray(targetPath)) {
      const [section, index, field] = targetPath;
      handleNestedFieldChange(section, index, field, enhancedText);
    }
    
    setAiModal(prev => ({ ...prev, isOpen: false }));
  };

  // ATS optimizer trigger
  const runAtsOptimizer = async () => {
    if (!jobDescription.trim()) return;
    setOptimizerLoading(true);
    setOptimizerResult(null);

    try {
      const result = await optimizeResume(resume, jobDescription);
      setOptimizerResult(result);
    } catch (error) {
      console.error(error);
      alert("Failed to analyze resume matching");
    } finally {
      setOptimizerLoading(false);
    }
  };

  const activeTones = [
    { id: "professional", name: "💼 Professional" },
    { id: "action verbs", name: "🚀 Action-Packed" },
    { id: "shorten", name: "✂️ Short & Concise" },
    { id: "technical achievements", name: "💻 Tech-heavy" },
    { id: "custom", name: "✏️ Custom Prompt" }
  ];

  return (
    <>
      <div className="form-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2>Resume Editor</h2>
          <button className="btn btn-primary" onClick={onSave}>Save Changes</button>
        </div>
      </div>

      <div className="wizard-tabs">
        {FORM_TABS.map(({ id, label }) => (
          <button
            key={id}
            className={`tab-btn ${activeTab === id ? "active" : ""}`}
            onClick={() => setActiveTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="form-body">
        {/* BASICS TAB */}
        {activeTab === "basics" && (
          <div className="animate-fade-in">
            <h3 style={{ marginBottom: "16px" }}>Personal details</h3>
            <div className="fields-grid">
              <div className="input-group">
                <label className="input-label">Resume Label (for dashboard)</label>
                <input type="text" name="name" value={resume.name || ""} onChange={handleFieldChange} placeholder="e.g. Fullstack Dev Resume" />
              </div>
              <div className="input-group">
                <label className="input-label">Target Role</label>
                <input type="text" name="role" value={resume.role || ""} onChange={handleFieldChange} placeholder="e.g. Software Architect" />
              </div>
              <div className="input-group">
                <label className="input-label">Full Name</label>
                <input type="text" name="fullName" value={resume.fullName || ""} onChange={handleFieldChange} placeholder="John Doe" />
              </div>
              <div className="input-group">
                <label className="input-label">Email</label>
                <input type="email" name="email" value={resume.email || ""} onChange={handleFieldChange} placeholder="john@example.com" />
              </div>
              <div className="input-group">
                <label className="input-label">Phone</label>
                <input type="tel" name="phone" value={resume.phone || ""} onChange={handleFieldChange} placeholder="+1 555 123 4567" />
              </div>
              <div className="input-group">
                <label className="input-label">Location</label>
                <input type="text" name="location" value={resume.location || ""} onChange={handleFieldChange} placeholder="New York, NY" />
              </div>
              <div className="input-group">
                <label className="input-label">Website</label>
                <input type="url" name="website" value={resume.website || ""} onChange={handleFieldChange} placeholder="https://portfolio.com" />
              </div>
              <div className="input-group">
                <label className="input-label">LinkedIn Profile</label>
                <input type="url" name="linkedin" value={resume.linkedin || ""} onChange={handleFieldChange} placeholder="linkedin.com/in/username" />
              </div>
              <div className="input-group field-full">
                <label className="input-label">GitHub Link</label>
                <input type="url" name="github" value={resume.github || ""} onChange={handleFieldChange} placeholder="github.com/username" />
              </div>
              
              <div className="input-group field-full">
                <div className="ai-header-helper">
                  <label className="input-label">Professional Summary</label>
                  <button className="ai-button" onClick={() => openAiPolish(resume.summary, "summary")}>
                    ✨ AI Polish Summary
                  </button>
                </div>
                <textarea name="summary" value={resume.summary || ""} onChange={handleFieldChange} placeholder="Write a summary about your skills, experience, and value..." />
              </div>
            </div>
          </div>
        )}

        {/* EXPERIENCE TAB */}
        {activeTab === "experience" && (
          <div className="animate-fade-in">
            <RepeatableSection
              title="Work Experience"
              itemLabel="Job Record"
              addLabel="Experience"
              emptyMessage="No experience records added. Add some below!"
              items={resume.experience || []}
              onAdd={() => handleAddSection("experience", { company: "", role: "", startDate: "", endDate: "", current: false, description: "" })}
              onRemove={(index) => handleRemoveSection("experience", index)}
              renderItem={(exp, index) => (
                <div className="fields-grid">
                      <div className="input-group">
                        <label className="input-label">Company Name</label>
                        <input type="text" value={exp.company || ""} onChange={(e) => handleNestedFieldChange("experience", index, "company", e.target.value)} placeholder="Google" />
                      </div>
                      <div className="input-group">
                        <label className="input-label">Job Title / Role</label>
                        <input type="text" value={exp.role || ""} onChange={(e) => handleNestedFieldChange("experience", index, "role", e.target.value)} placeholder="Frontend Developer" />
                      </div>
                      <div className="input-group">
                        <label className="input-label">Start Date</label>
                        <input type="text" value={exp.startDate || ""} onChange={(e) => handleNestedFieldChange("experience", index, "startDate", e.target.value)} placeholder="Jan 2023" />
                      </div>
                      <div className="input-group">
                        <label className="input-label">End Date</label>
                        <input type="text" value={exp.endDate || ""} onChange={(e) => handleNestedFieldChange("experience", index, "endDate", e.target.value)} placeholder="Present" disabled={exp.current} />
                      </div>
                      <div className="input-group field-full" style={{ flexDirection: "row", gap: "8px", alignItems: "center" }}>
                        <input type="checkbox" id={`current-${index}`} checked={exp.current || false} onChange={(e) => handleNestedFieldChange("experience", index, "current", e.target.checked)} />
                        <label htmlFor={`current-${index}`} className="input-label" style={{ cursor: "pointer" }}>Currently work here</label>
                      </div>
                      
                      <div className="input-group field-full">
                        <div className="ai-header-helper">
                          <label className="input-label">Responsibilities & Outcomes</label>
                          <button className="ai-button" onClick={() => openAiPolish(exp.description, ["experience", index, "description"])}>
                            ✨ AI Enhance Bullet Points
                          </button>
                        </div>
                        <textarea value={exp.description || ""} onChange={(e) => handleNestedFieldChange("experience", index, "description", e.target.value)} placeholder="Describe key achievements (use action verbs and quantify metrics if possible)..." />
                      </div>
                </div>
              )}
            />
          </div>
        )}

        {/* PROJECTS TAB */}
        {activeTab === "projects" && (
          <div className="animate-fade-in">
            <RepeatableSection
              title="Projects"
              itemLabel="Project"
              addLabel="Project"
              emptyMessage="No projects added. Showcase some of your work!"
              items={resume.projects || []}
              onAdd={() => handleAddSection("projects", { name: "", technologies: "", link: "", description: "" })}
              onRemove={(index) => handleRemoveSection("projects", index)}
              renderItem={(proj, index) => (
                <div className="fields-grid">
                      <div className="input-group">
                        <label className="input-label">Project Title</label>
                        <input type="text" value={proj.name || ""} onChange={(e) => handleNestedFieldChange("projects", index, "name", e.target.value)} placeholder="e.g. AI Resume Optimiser" />
                      </div>
                      <div className="input-group">
                        <label className="input-label">Project URL / Link</label>
                        <input type="url" value={proj.link || ""} onChange={(e) => handleNestedFieldChange("projects", index, "link", e.target.value)} placeholder="github.com/username/project" />
                      </div>
                      <div className="input-group field-full">
                        <label className="input-label">Technologies (comma-separated)</label>
                        <input type="text" value={proj.technologies || ""} onChange={(e) => handleNestedFieldChange("projects", index, "technologies", e.target.value)} placeholder="React, Node.js, Mongoose" />
                      </div>
                      
                      <div className="input-group field-full">
                        <div className="ai-header-helper">
                          <label className="input-label">Project Description</label>
                          <button className="ai-button" onClick={() => openAiPolish(proj.description, ["projects", index, "description"])}>
                            ✨ AI Optimize description
                          </button>
                        </div>
                        <textarea value={proj.description || ""} onChange={(e) => handleNestedFieldChange("projects", index, "description", e.target.value)} placeholder="Describe what you built, the core technical stack, and your key achievements..." />
                      </div>
                </div>
              )}
            />
          </div>
        )}

        {/* SKILLS & EDUCATION TAB */}
        {activeTab === "skills" && (
          <div className="animate-fade-in">
            <h3 style={{ marginBottom: "8px" }}>Technical Skills</h3>
            <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "12px" }}>Type a skill and press Enter, comma, or click Add. Group skills logically.</p>
            
            <div style={{ display: "flex", gap: "10px", marginBottom: "8px" }}>
              <input type="text" value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyDown={handleAddSkill} placeholder="e.g. React, Docker, Project Management" style={{ flex: 1 }} />
              <button className="btn btn-secondary" onClick={handleAddSkill}>Add</button>
            </div>

            <div className="tags-container">
              {(!resume.skills || resume.skills.length === 0) ? (
                <span style={{ color: "var(--text-muted)", fontSize: "0.85rem", fontStyle: "italic" }}>No skills tags created yet.</span>
              ) : (
                resume.skills.map((skill, index) => (
                  <span key={index} className="tag-chip">
                    {skill}
                    <span className="tag-remove" onClick={() => handleRemoveSkill(skill)}>×</span>
                  </span>
                ))
              )}
            </div>

            <hr style={{ margin: "24px 0", borderColor: "var(--border-color)" }} />

            <RepeatableSection
              title="Education"
              itemLabel="Degree / Program"
              addLabel="Education"
              emptyMessage="No education records added."
              items={resume.education || []}
              onAdd={() => handleAddSection("education", { school: "", degree: "", fieldOfStudy: "", startDate: "", endDate: "", description: "" })}
              onRemove={(index) => handleRemoveSection("education", index)}
              renderItem={(edu, index) => (
                <div className="fields-grid">
                      <div className="input-group">
                        <label className="input-label">Institution / School</label>
                        <input type="text" value={edu.school || ""} onChange={(e) => handleNestedFieldChange("education", index, "school", e.target.value)} placeholder="MIT" />
                      </div>
                      <div className="input-group">
                        <label className="input-label">Degree</label>
                        <input type="text" value={edu.degree || ""} onChange={(e) => handleNestedFieldChange("education", index, "degree", e.target.value)} placeholder="B.S." />
                      </div>
                      <div className="input-group">
                        <label className="input-label">Field of Study</label>
                        <input type="text" value={edu.fieldOfStudy || ""} onChange={(e) => handleNestedFieldChange("education", index, "fieldOfStudy", e.target.value)} placeholder="Computer Science" />
                      </div>
                      <div className="input-group">
                        <label className="input-label">Graduation Date</label>
                        <input type="text" value={edu.endDate || ""} onChange={(e) => handleNestedFieldChange("education", index, "endDate", e.target.value)} placeholder="May 2024" />
                      </div>
                      <div className="input-group field-full">
                        <label className="input-label">Honors / Description</label>
                        <textarea value={edu.description || ""} onChange={(e) => handleNestedFieldChange("education", index, "description", e.target.value)} placeholder="Honors, Thesis details, relevant coursework..." />
                      </div>
                </div>
              )}
            />
          </div>
        )}

        {/* AI OPTIMIZER TAB */}
        {activeTab === "optimize" && (
          <div className="animate-fade-in">
            <h3 style={{ marginBottom: "8px" }}>ATS Job Match Analyzer</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "16px" }}>
              Paste your target job description below. The AI will evaluate how well your resume matches, identify missing keywords, and suggest improvements.
            </p>

            <div className="input-group field-full" style={{ marginBottom: "16px" }}>
              <textarea 
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the target Job Description description here..."
                style={{ minHeight: "150px" }}
              />
            </div>

            <button 
              className="btn btn-primary" 
              onClick={runAtsOptimizer}
              disabled={optimizerLoading || !jobDescription.trim()}
              style={{ width: "100%", marginBottom: "24px" }}
            >
              {optimizerLoading ? "🔄 Simulating Matcher..." : "⚡ Analyze Match Score"}
            </button>

            {optimizerResult && (
              <div className="animate-fade-in">
                <MatchResults result={optimizerResult} />
              </div>
            )}
          </div>
        )}
      </div>

      <div className="form-footer">
        <button 
          className="btn btn-secondary" 
          disabled={activeTab === "basics"}
          onClick={() => setActiveTab(FORM_TABS[activeTabIndex - 1].id)}
        >
          Previous Section
        </button>
        
        <button 
          className="btn btn-primary" 
          disabled={activeTab === "optimize"}
          onClick={() => setActiveTab(FORM_TABS[activeTabIndex + 1].id)}
        >
          Next Section
        </button>
      </div>

      {/* AI POLISH GLASSMORPHIC MODAL */}
      {aiModal.isOpen && (
        <div className="modal-overlay animate-fade-in">
          <div className="modal-content glass-panel" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border-color)" }}>
            <div className="modal-header">
              <h3 style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span>✨</span> AI Resume Assistant
              </h3>
              <div className="modal-close" onClick={() => setAiModal(prev => ({ ...prev, isOpen: false }))}>×</div>
            </div>

            <div style={{ marginBottom: "16px" }}>
              <label className="input-label" style={{ marginBottom: "8px", display: "block" }}>Select Optimization Goal</label>
              <div className="tone-selector">
                {activeTones.map((t) => (
                  <div 
                    key={t.id} 
                    className={`tone-card ${aiModal.instruction === t.id ? "active" : ""}`}
                    onClick={() => setAiModal(prev => ({ ...prev, instruction: t.id }))}
                  >
                    {t.name}
                  </div>
                ))}
              </div>

              {aiModal.instruction === "custom" && (
                <div className="input-group animate-fade-in" style={{ marginTop: "12px" }}>
                  <label className="input-label">Custom Command</label>
                  <input 
                    type="text" 
                    value={aiModal.customInstruction}
                    onChange={(e) => setAiModal(prev => ({ ...prev, customInstruction: e.target.value }))}
                    placeholder="e.g. Highlight cloud architecture projects and Docker skills..." 
                  />
                </div>
              )}
            </div>

            <div className="ai-diff-container">
              <div className="input-group">
                <label className="input-label">Original Text</label>
                <div className="ai-diff-box ai-diff-original" style={{ opacity: 0.8, color: "var(--text-secondary)" }}>
                  {aiModal.originalText || "(No text supplied)"}
                </div>
              </div>

              {aiModal.isLoading && (
                <div className="shimmer" style={{ height: "100px", borderRadius: "var(--radius-md)", marginTop: "8px" }}></div>
              )}

              {aiModal.enhancedText && (
                <div className="input-group animate-fade-in">
                  <label className="input-label" style={{ color: "var(--success-color)" }}>✨ AI Enhancement Suggested</label>
                  <div className="ai-diff-box ai-diff-new">
                    {aiModal.enhancedText}
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "24px" }}>
              <button 
                className="btn btn-secondary"
                onClick={() => setAiModal(prev => ({ ...prev, isOpen: false }))}
              >
                Cancel
              </button>

              <button 
                className="btn btn-primary"
                onClick={handleEnhance}
                disabled={aiModal.isLoading || !aiModal.originalText.trim()}
              >
                {aiModal.isLoading ? "🤖 Thinking..." : aiModal.enhancedText ? "Regenerate" : "Optimize Text"}
              </button>

              {aiModal.enhancedText && (
                <button 
                  className="btn btn-primary"
                  onClick={applyAiEnhancement}
                  style={{ background: "var(--success-color)", boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)" }}
                >
                  Apply to Field
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ResumeForm;