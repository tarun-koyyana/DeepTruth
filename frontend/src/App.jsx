import { useState, useRef, useEffect } from "react";
import "./App.css";

function App() {

  /* ================= AUTH STATES ================= */
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [loading,setLoading] = useState(false);

  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
const [userEmail, setUserEmail] = useState("");
const [userPassword, setUserPassword] = useState("");

  /* ================= DETECTOR STATES ================= */
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);

  const detectorRef = useRef(null);

  /* ================= SMOOTH SCROLL ================= */
  const scrollToDetector = () => {
    const start = window.scrollY;
    const end =
      detectorRef.current.getBoundingClientRect().top +
      window.scrollY -
      70;

    const duration = 900;
    let startTime = null;

    const ease = (t) =>
      t < 0.5
        ? 2 * t * t
        : 1 - Math.pow(-2 * t + 2, 2) / 2;

    const animate = (time) => {
      if (!startTime) startTime = time;
      const progress = Math.min((time - startTime) / duration, 1);

      window.scrollTo(
        0,
        start + (end - start) * ease(progress)
      );

      if (progress < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  };

  /* ================= FILE HANDLING ================= */
  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
  };

  /* ================= PREDICT ================= */
  const handlePredict = async () => {

  if(!loggedIn){
    setShowLogin(true);
    return;
  }

  if(!file) return alert("Upload image first");

  setLoading(true);

  const form=new FormData();
  form.append("file",file);

  const res=await fetch("http://127.0.0.1:5000/predict",{
    method:"POST",
    body:form
  });

  const data=await res.json();

  setResult(data);
  setLoading(false);

  saveHistory(data); // store result
};


  /* ================= LOGIN FUNCTION ================= */
  const handleLogin = async () => {
  const res = await fetch("http://127.0.0.1:5000/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();

  if (data.message) {
    setLoggedIn(true);
    setUserEmail(email);
    setShowLogin(false);
  } else {
    alert(data.error);
  }
};


  /* ================= SIGNUP FUNCTION ================= */
  const handleSignup = async () => {
    const res = await fetch("http://127.0.0.1:5000/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    alert(data.message || data.error);
  };

  /* ================= UI ================= */
  return (
    <>
      <div className="particles"></div>
      <div className="particles-2"></div>
      {/* NAVBAR */}
      <nav className="navbar">
        <div className="logo">DeepTruth AI</div>
        <div className="nav-links">
          <span onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            Home
          </span>
          <span onClick={scrollToDetector}>Detector</span>
          <span onClick={() => setShowLogin(true)}>Login</span>
          <span className="menu">⋮</span>
        </div>
      </nav>
      {loggedIn && (
  <section className="dashboard">
    <h2>Welcome, {userEmail}</h2>
    <button
      className="logout-btn"
      onClick={() => {
        setLoggedIn(false);
        setUserEmail("");
      }}
    >
      Logout
    </button>
  </section>
)}


      {/* HERO */}
      {/* HERO */}
<section className="hero-section" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", width: "100%", minHeight: "100vh" }}>
  <h1 className="hero-title">
    Detect Deepfake Images <span>Instantly</span>
  </h1>

  <p className="hero-sub">
    Hybrid Deep Learning system designed to detect
    manipulated facial images with high accuracy and speed.
  </p>

  <button className="hero-btn" onClick={scrollToDetector}>
    Try Now
  </button>
</section>

{/* ABOUT */}
<section className="section hero-about-text">
  <h2>About DeepTruth</h2>

  <p>
    DeepTruth is a specialized AI platform designed to verify image authenticity. By analyzing digital footprints and pixel-level inconsistencies, our system distinguishes between real and manipulated media with high precision.
  </p>

  <p>
    In a world of evolving synthetic content, we empower users to identify deepfakes instantly. DeepTruth is committed to preventing misinformation and ensuring trust in the digital space.
  </p>
</section>



{/* FEATURES */}
<section className="features">

  <div className="feature-card">
    <h3>⚡ Fast</h3>
    <p>Get predictions instantly with optimized inference.</p>
  </div>

  <div className="feature-card">
    <h3>🎯 High Accuracy</h3>
    <p>Hybrid architecture improves detection precision.</p>
  </div>

  <div className="feature-card">
    <h3>🔒 Secure</h3>
    <p>Your images are never stored or shared.</p>
  </div>

</section>


      {/* DETECTOR */}
      <section className="detector" ref={detectorRef}>
  <div className={`detector-card ${result ? "glow" : ""}`}>


    <h2 className="detector-title">Upload Image</h2>

    <label className="upload-area">
      <input type="file" onChange={handleFile}/>
      <span>Drag or Click to Upload</span>
    </label>

    {preview && (
      <img src={preview} alt="preview" className="preview"/>
    )}

    <button className="analyze-btn" onClick={handlePredict}>
      Analyze Image
    </button>
    {loading && (
  <div className="scanner">
    <div className="scan-line"></div>
    <p>Analyzing Image...</p>
  </div>
)}


    {result && (
      <div className="result-box">
        <h3>{result.prediction}</h3>
        <div className="confidence-bar">
          <div
            className="confidence-fill"
            style={{width:`${result.confidence}%`}}
          ></div>
        </div>
        <p>{result.confidence}% Confidence</p>
      </div>
    )}

  </div>
</section>


      {/* LOGIN MODAL */}
      {showLogin && (
        <div className="modal-overlay" onClick={() => setShowLogin(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Login</h2>

            <input
              type="email"
              placeholder="Email"
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="password"
              placeholder="Password"
              onChange={(e) => setPassword(e.target.value)}
            />

            <button className="login-btn" onClick={handleLogin}>
              Sign In
            </button>

            <p className="switch">
              Don't have an account?{" "}
              <span
                onClick={() => {
                  setShowLogin(false);
                  setShowSignup(true);
                }}
              >
                Sign up
              </span>
            </p>

            <p className="close" onClick={() => setShowLogin(false)}>✕</p>
          </div>
        </div>
      )}

      {/* SIGNUP MODAL */}
      {showSignup && (
        <div className="modal-overlay" onClick={() => setShowSignup(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Create Account</h2>

            <input
              type="text"
              placeholder="Username"
              onChange={(e) => setUsername(e.target.value)}
            />

            <input
              type="email"
              placeholder="Email"
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="password"
              placeholder="Password"
              onChange={(e) => setPassword(e.target.value)}
            />

            <button className="login-btn" onClick={handleSignup}>
              Sign Up
            </button>

            <p className="switch">
              Already have an account?{" "}
              <span
                onClick={() => {
                  setShowSignup(false);
                  setShowLogin(true);
                }}
              >
                Login
              </span>
            </p>

            <p className="close" onClick={() => setShowSignup(false)}>✕</p>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="footer">
        © 2026 DeepTruth AI — Hybrid Deep Learning Detector
      </footer>
    </>
  );
}

export default App;
