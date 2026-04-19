import React, { useState } from "react";
import upload from "../../utils/upload";
import newRequest from "../../utils/newRequest";
import { useNavigate } from "react-router-dom";
import "./RegisterForm.scss";

function RegisterForm({ role, onBack }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [user, setUser] = useState({
    // Common fields
    username: "",
    email: "",
    password: "",
    img: "",
    country: "",

    // Freelancer fields
    primarySkill: "",
    experienceLevel: "",
    skills: "",
    portfolioLink: "",
    budgetRange: "",
    desc: "",

    // Client fields
    accountType: "",
    companyName: "",
    industry: "",
    hiringFrequency: "",
    projectDescription: "",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setUser((prev) => {
      return { ...prev, [e.target.name]: e.target.value };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      let url = null;
      if (file) {
        url = await upload(file);
      }

      const submitData = {
        username: user.username,
        email: user.email,
        password: user.password,
        img: url,
        country: user.country,
        isSeller: role === "freelancer",
      };

      if (role === "freelancer") {
        submitData.desc = user.desc;
        submitData.primarySkill = user.primarySkill;
        submitData.experienceLevel = user.experienceLevel;
        submitData.skills = user.skills;
        submitData.portfolioLink = user.portfolioLink;
        submitData.budgetRange = user.budgetRange;
      } else {
        submitData.accountType = user.accountType;
        submitData.companyName = user.companyName;
        submitData.industry = user.industry;
        submitData.hiringFrequency = user.hiringFrequency;
        submitData.projectDescription = user.projectDescription;
        submitData.budgetRange = user.budgetRange;
      }

      try {
        await newRequest.post("/auth/register", submitData);
      } catch (apiErr) {
        if (apiErr.message === "Network Error") {
          console.warn("Backend unavailable. Simulating registration locally for demo purposes.");
        } else {
          throw apiErr;
        }
      }

      const storedUser = {
        username: user.username,
        email: user.email,
        isSeller: role === "freelancer",
        isNewUser: true,
      };
      sessionStorage.setItem("currentUser", JSON.stringify(storedUser));
      if (role === "client") {
        navigate("/client-dashboard");
      } else {
        navigate("/freelancer-dashboard");
      }
    } catch (err) {
      console.error("Register error:", err);
      setError(err.response?.data || err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const roleTitle = role === "freelancer" ? "Freelancer" : "Client";

      const shouldShowProfilePrompt = () => {
        const emptyCommon = [user.username, user.email, user.password, user.country].every((value) => !value?.trim());
        if (!emptyCommon) return false;

        if (role === "freelancer") {
          return [user.primarySkill, user.experienceLevel, user.budgetRange].every((value) => !value?.trim());
        }

        const emptyClient = [user.accountType, user.industry, user.budgetRange, user.hiringFrequency].every((value) => !value?.trim());
        const emptyCompanyName = user.accountType === "startup" || user.accountType === "company" ? !user.companyName?.trim() : true;
        return emptyClient && emptyCompanyName;
      };

  return (
    <div className="register-form-container">
      <button className="back-button" onClick={onBack}>
        ← Back
      </button>

      <form onSubmit={handleSubmit} className="register-form">
        <div className="form-header">
          <span className="role-badge">
            {role === "freelancer" ? "Register as Freelancer" : "Register Client"}
          </span>
          <h1>Create Your {roleTitle} Account</h1>
          <p className="field-note">All fields marked * are mandatory.</p>
          {shouldShowProfilePrompt() && <p>Set up your profile to get started</p>}
        </div>
        {/* BASIC INFO SECTION */}
        <div className="form-section">
          <h2>Basic Information</h2>

          <div className="form-group">
            <label>Username *</label>
            <input
              name="username"
              type="text"
              placeholder="johndoe"
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Email *</label>
            <input
              name="email"
              type="email"
              placeholder="your@email.com"
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Password *</label>
            <input
              name="password"
              type="password"
              placeholder="Enter your password"
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Profile Picture</label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
              accept="image/*"
            />
            {file && <span className="file-name">{file.name}</span>}
          </div>

          <div className="form-group">
            <label>Country *</label>
            <input
              name="country"
              type="text"
              placeholder="India"
              onChange={handleChange}
              required
            />
          </div>
        </div>

        {/* FREELANCER SPECIFIC FIELDS */}
        {role === "freelancer" && (
          <div className="form-section">
            <h2>Professional Information</h2>

            <div className="form-group">
              <label>Primary Skill *</label>
              <select name="primarySkill" onChange={handleChange} required>
                <option value="">Select your primary skill</option>
                <option value="web-development">Web Development</option>
                <option value="design">Design & UI/UX</option>
                <option value="content-writing">Content Writing</option>
                <option value="ai-ml">AI & Machine Learning</option>
                <option value="mobile-development">Mobile Development</option>
                <option value="data-science">Data Science</option>
                <option value="digital-marketing">Digital Marketing</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Experience Level *</label>
              <select name="experienceLevel" onChange={handleChange} required>
                <option value="">Select your experience level</option>
                <option value="beginner">Beginner (0–1 years)</option>
                <option value="intermediate">Intermediate (1–3 years)</option>
                <option value="expert">Expert (3+ years)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Skills (comma-separated)</label>
              <input
                name="skills"
                type="text"
                placeholder="e.g., React, Python, UI Design"
                onChange={handleChange}
                maxLength="200"
              />
              <small>{user.skills.length}/200 characters</small>
            </div>

            <div className="form-group">
              <label>Portfolio Link</label>
              <input
                name="portfolioLink"
                type="url"
                placeholder="https://yourportfolio.com"
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Preferred Project Budget Range *</label>
              <select name="budgetRange" onChange={handleChange} required>
                <option value="">Select your preferred budget range</option>
                <option value="1000-5000">₹1,000 – ₹5,000</option>
                <option value="5000-20000">₹5,000 – ₹20,000</option>
                <option value="20000+">₹20,000+</option>
              </select>
            </div>

            <div className="form-group">
              <label>Bio / Description</label>
              <textarea
                name="desc"
                placeholder="Tell clients about your skills, experience, and what makes you unique..."
                rows="5"
                onChange={handleChange}
                maxLength="500"
              />
              <small>{user.desc.length}/500 characters</small>
            </div>
          </div>
        )}

        {/* CLIENT SPECIFIC FIELDS */}
        {role === "client" && (
          <div className="form-section">
            <h2>Business Information</h2>

            <div className="form-group">
              <label>Account Type *</label>
              <select name="accountType" onChange={handleChange} required>
                <option value="">Select account type</option>
                <option value="individual">Individual</option>
                <option value="startup">Startup</option>
                <option value="company">Company</option>
              </select>
            </div>

            {(user.accountType === "startup" || user.accountType === "company") && (
              <div className="form-group">
                <label>Company Name *</label>
                <input
                  name="companyName"
                  type="text"
                  placeholder="Your company name"
                  onChange={handleChange}
                  required={user.accountType !== "individual"}
                />
              </div>
            )}

            <div className="form-group">
              <label>Industry *</label>
              <select name="industry" onChange={handleChange} required>
                <option value="">Select your industry</option>
                <option value="tech">Technology</option>
                <option value="marketing">Marketing & Advertising</option>
                <option value="finance">Finance & Banking</option>
                <option value="education">Education</option>
                <option value="healthcare">Healthcare</option>
                <option value="ecommerce">E-Commerce</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Typical Project Budget Range *</label>
              <select name="budgetRange" onChange={handleChange} required>
                <option value="">Select your typical budget range</option>
                <option value="1000-5000">₹1,000 – ₹5,000</option>
                <option value="5000-20000">₹5,000 – ₹20,000</option>
                <option value="20000+">₹20,000+</option>
              </select>
            </div>

            <div className="form-group">
              <label>Hiring Frequency *</label>
              <select name="hiringFrequency" onChange={handleChange} required>
                <option value="">How often do you hire?</option>
                <option value="one-time">One-time</option>
                <option value="occasional">Occasional</option>
                <option value="regular">Regular / Ongoing</option>
              </select>
            </div>

            <div className="form-group">
              <label>What kind of work do you hire for?</label>
              <textarea
                name="projectDescription"
                placeholder="Briefly describe the type of work you usually hire for..."
                rows="5"
                onChange={handleChange}
                maxLength="500"
              />
              <small>{user.projectDescription.length}/500 characters</small>
            </div>
          </div>
        )}

        {error && <div className="form-error">{error}</div>}
        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? "Registering..." : "Create Account"}
        </button>
      </form>
    </div>
  );
}

export default RegisterForm;
