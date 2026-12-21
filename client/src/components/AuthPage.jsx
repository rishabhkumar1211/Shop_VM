import { useId, useRef, useState } from "react";
import Garment from "./Garment.jsx";
import Tip from "./Tip.jsx";
import { PR, RAILS, STORES } from "../data.js";

const ROLES = [
  { id: "Visual Merchandiser", short: "Visual Merch." },
  { id: "Store Manager", short: "Store Manager" },
  { id: "Regional Lead", short: "Regional Lead" },
];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Mirrors Loom\ShopVM\Model\Resolver\RegisterUser (MOBILE_PATTERN + normalizeMobile)
const MOBILE_RE = /^\+?[0-9]{10,15}$/;
const normalizeMobile = (v) => v.replace(/[\s\-().]/g, "");
const TOTAL_SLOTS = RAILS.reduce((sum, r) => sum + r.cap, 0);

function getPasswordStrength(pw) {
  if (!pw) return { score: 0, label: "" };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score += 1;
  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  return { score, label: labels[score] };
}

export default function AuthPage({ session, onAuth, onContinue, onSignOut }) {
  const uid = useId();
  const [tab, setTab] = useState("login"); // login | register
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState(ROLES[0].id);
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const mobileRef = useRef(null);
  const passRef = useRef(null);
  const confirmRef = useRef(null);

  const strength = tab === "register" ? getPasswordStrength(password) : { score: 0, label: "" };

  const validateField = (field, values = { name, email, mobile, password, confirm }, mode = tab) => {
    const vName = values.name.trim();
    const vEmail = values.email.trim();
    const vPass = values.password;
    const vConf = values.confirm;

    if (field === "name" && mode === "register") {
      if (!vName) return "Enter your full name.";
      if (vName.length < 2) return "Name must be at least 2 characters.";
    }
    if (field === "email") {
      if (!vEmail) return "Enter your work email address.";
      if (!EMAIL_RE.test(vEmail)) return "Enter a valid email address (e.g. name@store.com).";
    }
    if (field === "mobile" && mode === "register") {
      // Optional, but must be valid when filled in
      const vMobile = normalizeMobile(values.mobile.trim());
      if (vMobile && !MOBILE_RE.test(vMobile)) {
        return "Enter a valid mobile number (10 to 15 digits).";
      }
    }
    if (field === "password") {
      if (!vPass) return "Enter a password.";
      if (vPass.length < 6) return "Password must be at least 6 characters.";
    }
    if (field === "confirm" && mode === "register") {
      if (!vConf) return "Confirm your password.";
      if (vConf !== vPass) return "Passwords do not match.";
    }
    return "";
  };

  const switchTab = (nextTab) => {
    if (nextTab === tab) return;
    setTab(nextTab);
    setErrors({});
    setTouched({});
    setFormError("");
    setShowPass(false);
    setShowConfirm(false);
  };

  const onBlurField = (field) => {
    setTouched((t) => ({ ...t, [field]: true }));
    const msg = validateField(field);
    setErrors((e) => ({ ...e, [field]: msg }));
  };

  const clearFieldError = (field) => {
    setFormError("");
    if (errors[field]) {
      setErrors((e) => ({ ...e, [field]: "" }));
    }
  };

  const fillDemo = () => {
    setTab("login");
    setEmail("manager@storevm.in");
    setPassword("storevm123");
    setErrors({});
    setTouched({});
    setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const fields =
      tab === "register" ? ["name", "email", "mobile", "password", "confirm"] : ["email", "password"];
    const nextErrors = {};
    fields.forEach((f) => {
      const msg = validateField(f);
      if (msg) nextErrors[f] = msg;
    });

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setTouched(Object.fromEntries(fields.map((f) => [f, true])));
      setFormError("Please fix the highlighted fields to continue.");
      const refMap = { name: nameRef, email: emailRef, mobile: mobileRef, password: passRef, confirm: confirmRef };
      const firstInvalid = fields.find((f) => nextErrors[f]);
      refMap[firstInvalid]?.current?.focus();
      return;
    }

    setSubmitting(true);
    setFormError("");

    try {
      const result = await onAuth({
        mode: tab,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role,
        password,
        mobileNumber: normalizeMobile(mobile.trim()),
        remember,
      });

      if (!result.ok) {
        setSubmitting(false);
        setFormError(result.error);
        const refMap = { name: nameRef, email: emailRef, mobile: mobileRef, password: passRef };
        refMap[result.field]?.current?.focus();
      }
      // On success the app navigates away, so `submitting` stays on
    } catch (err) {
      setSubmitting(false);
      setFormError(err?.message || "Something went wrong. Please try again.");
    }
  };

  return (
    <div className="cov authPage">
      <div className="authShell">
        <section className="authHero" aria-label="Store_VM overview">
          <div className="authTopRow">
            <div className="authBrand">
              <div className="logo" aria-hidden="true">
                <svg viewBox="0 0 32 32" width="22" height="22" fill="none">
                  <path d="M14.2 9C14.2 6.8 18.2 6.8 18.2 9.2C18.2 10.8 16 11.4 16 13.2" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
                  <path d="M16 13.4L6.8 20.8C5.9 21.5 6.4 23 7.6 23H24.4C25.6 23 26.1 21.5 25.2 20.8Z" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
                </svg>
              </div>
              <div>
                <b>Store_VM</b>
                <small>Visual Merchandising Studio</small>
              </div>
            </div>

            <span className="authEyebrow">
              <i aria-hidden="true" />
              Retail Suite
            </span>
          </div>

          <h1 className="authTitle">Design every store floor with precision.</h1>
          <p className="authLead">
            Sign in or create your team account to inspect multi-floor retail layouts, rail capacities, and store-by-store garment placement.
          </p>

          <div className="authStage" aria-hidden="true">
            <div className="authStageHead">
              <span>Showroom Floor Preview</span>
              <small>Oak &amp; Chrome Layout</small>
            </div>

            <div className="demo authDemo">
              {[0, 1].map((r) => (
                <div className="rr" key={r}>
                  <i className="p1" />
                  <i className="p2" />
                  <div className="gs">
                    {Array.from({ length: 8 }, (_, i) => (
                      <div className="g" key={i} style={{ "--i": r * 8 + i }}>
                        <Garment product={PR[(r * 7 + i * 3) % 20]} />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="authStats">
              <div className="authStat">
                <b>{STORES.length}</b>
                <small>Stores</small>
              </div>
              <div className="authStat">
                <b>{RAILS.length}</b>
                <small>Display Rails</small>
              </div>
              <div className="authStat">
                <b>{TOTAL_SLOTS}</b>
                <small>Floor Slots</small>
              </div>
            </div>
          </div>

          <ul className="authPerks">
            <li>Store &amp; multi-floor switching</li>
            <li>Live rail occupancy &amp; capacity KPIs</li>
            <li>Role-based team access</li>
          </ul>
        </section>

        <section className="card authCard" aria-labelledby={uid + "-heading"}>
          {session && (
            <div className="authBanner">
              <div>
                <small>Active session</small>
                <b>{session.name}</b>
                <span>{session.role} · {session.email}</span>
              </div>
              <div className="authBannerAct">
                <button type="button" className="btn md" onClick={onContinue}>
                  Continue
                </button>
                <button type="button" className="topBtn" onClick={onSignOut}>
                  Sign out
                </button>
              </div>
            </div>
          )}

          <div className="authTabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "login"}
              className={"authTab" + (tab === "login" ? " on" : "")}
              onClick={() => switchTab("login")}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "register"}
              className={"authTab" + (tab === "register" ? " on" : "")}
              onClick={() => switchTab("register")}
            >
              Create Account
            </button>
          </div>

          <div key={tab} className="authPanel">
            <h2 id={uid + "-heading"} className="authHead">
              {tab === "login" ? "Sign in to Store_VM" : "Create your team account"}
            </h2>
            <p className="authSub">
              {tab === "login"
                ? "Access your store floor plans and merchandising layouts."
                : "Register in seconds to unlock store & floor views."}
            </p>

            {formError && (
              <div className="authErr" role="alert">
                {formError}
              </div>
            )}

            <form className="authForm" method="post" noValidate onSubmit={handleSubmit}>
              {tab === "register" && (
                <>
                  <div className="fg">
                    <label htmlFor={uid + "-name"}>
                      Full name <span className="req" aria-hidden="true">*</span>
                    </label>
                    <input
                      ref={nameRef}
                      id={uid + "-name"}
                      name="name"
                      type="text"
                      className="inp authInp"
                      autoComplete="name"
                      enterKeyHint="next"
                      placeholder="Rishabh Kumar"
                      value={name}
                      aria-invalid={Boolean(touched.name && errors.name)}
                      aria-describedby={touched.name && errors.name ? uid + "-name-err" : undefined}
                      required
                      onChange={(e) => { setName(e.target.value); clearFieldError("name"); }}
                      onBlur={() => onBlurField("name")}
                    />
                    {touched.name && errors.name && (
                      <span id={uid + "-name-err"} className="ferr">{errors.name}</span>
                    )}
                  </div>

                  <fieldset className="roleSet">
                    <legend>Team role</legend>
                    <div className="roleGrid">
                      {ROLES.map((item) => (
                        <label
                          key={item.id}
                          className={"rolePill" + (role === item.id ? " on" : "")}
                        >
                          <input
                            type="radio"
                            name="role"
                            value={item.id}
                            checked={role === item.id}
                            onChange={(e) => setRole(e.target.value)}
                          />
                          <span>{item.short}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </>
              )}

              <div className="fg">
                <label htmlFor={uid + "-email"}>
                  Work email <span className="req" aria-hidden="true">*</span>
                </label>
                <input
                  ref={emailRef}
                  id={uid + "-email"}
                  name="email"
                  type="email"
                  className="inp authInp"
                  autoComplete="username"
                  inputMode="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                  placeholder="name@storevm.in"
                  value={email}
                  aria-invalid={Boolean(touched.email && errors.email)}
                  aria-describedby={touched.email && errors.email ? uid + "-email-err" : undefined}
                  required
                  onChange={(e) => { setEmail(e.target.value); clearFieldError("email"); }}
                  onBlur={() => onBlurField("email")}
                />
                {touched.email && errors.email && (
                  <span id={uid + "-email-err"} className="ferr">{errors.email}</span>
                )}
              </div>

              {tab === "register" && (
                <div className="fg">
                  <label htmlFor={uid + "-mobile"}>
                    Mobile number <span className="opt">(optional)</span>
                  </label>
                  <input
                    ref={mobileRef}
                    id={uid + "-mobile"}
                    name="mobile_number"
                    type="tel"
                    className="inp authInp"
                    autoComplete="tel"
                    inputMode="tel"
                    enterKeyHint="next"
                    placeholder="9876543210"
                    value={mobile}
                    aria-invalid={Boolean(touched.mobile && errors.mobile)}
                    aria-describedby={touched.mobile && errors.mobile ? uid + "-mobile-err" : undefined}
                    onChange={(e) => { setMobile(e.target.value); clearFieldError("mobile"); }}
                    onBlur={() => onBlurField("mobile")}
                  />
                  {touched.mobile && errors.mobile && (
                    <span id={uid + "-mobile-err"} className="ferr">{errors.mobile}</span>
                  )}
                </div>
              )}

              <div className="fg">
                <label htmlFor={uid + "-pass"}>
                  Password <span className="req" aria-hidden="true">*</span>
                </label>
                <div className="pwWrap">
                  <input
                    ref={passRef}
                    id={uid + "-pass"}
                    name="password"
                    type={showPass ? "text" : "password"}
                    className="inp authInp"
                    autoComplete={tab === "register" ? "new-password" : "current-password"}
                    enterKeyHint={tab === "register" ? "next" : "done"}
                    minLength={6}
                    placeholder="Enter password"
                    value={password}
                    aria-invalid={Boolean(touched.password && errors.password)}
                    aria-describedby={
                      [
                        touched.password && errors.password ? uid + "-pass-err" : "",
                        tab === "register" ? uid + "-pass-hint" : "",
                      ]
                        .filter(Boolean)
                        .join(" ") || undefined
                    }
                    required
                    onChange={(e) => { setPassword(e.target.value); clearFieldError("password"); }}
                    onBlur={() => onBlurField("password")}
                  />
                  <button
                    type="button"
                    className="pwToggle"
                    aria-pressed={showPass}
                    aria-label={showPass ? "Hide password" : "Show password"}
                    onClick={() => setShowPass((v) => !v)}
                  >
                    {showPass ? "Hide" : "Show"}
                  </button>
                </div>

                {tab === "register" && (
                  <div className="pwMeter" id={uid + "-pass-hint"}>
                    <div className="pwBars" aria-hidden="true">
                      {[1, 2, 3, 4].map((lvl) => (
                        <i key={lvl} className={strength.score >= lvl ? `s${strength.score}` : ""} />
                      ))}
                    </div>
                    <span>{strength.label ? `Strength: ${strength.label}` : "Minimum 6 characters"}</span>
                  </div>
                )}

                {touched.password && errors.password && (
                  <span id={uid + "-pass-err"} className="ferr">{errors.password}</span>
                )}
              </div>

              {tab === "register" && (
                <div className="fg">
                  <label htmlFor={uid + "-confirm"}>
                    Confirm password <span className="req" aria-hidden="true">*</span>
                  </label>
                  <div className="pwWrap">
                    <input
                      ref={confirmRef}
                      id={uid + "-confirm"}
                      name="confirmPassword"
                      type={showConfirm ? "text" : "password"}
                      className="inp authInp"
                      autoComplete="new-password"
                      enterKeyHint="done"
                      placeholder="Re-enter password"
                      value={confirm}
                      aria-invalid={Boolean(touched.confirm && errors.confirm)}
                      aria-describedby={touched.confirm && errors.confirm ? uid + "-confirm-err" : undefined}
                      required
                      onChange={(e) => { setConfirm(e.target.value); clearFieldError("confirm"); }}
                      onBlur={() => onBlurField("confirm")}
                    />
                    <button
                      type="button"
                      className="pwToggle"
                      aria-pressed={showConfirm}
                      aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                      onClick={() => setShowConfirm((v) => !v)}
                    >
                      {showConfirm ? "Hide" : "Show"}
                    </button>
                  </div>
                  {touched.confirm && errors.confirm && (
                    <span id={uid + "-confirm-err"} className="ferr">{errors.confirm}</span>
                  )}
                </div>
              )}

              <div className="authRow">
                <label className="chkLabel" htmlFor={uid + "-remember"}>
                  <input
                    id={uid + "-remember"}
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  />
                  <span>Keep me signed in</span>
                </label>
              </div>

              <button type="submit" className="btn authSubmit" disabled={submitting}>
                {submitting
                  ? (tab === "login" ? "Signing in…" : "Creating account…")
                  : (tab === "login" ? "Sign In →" : "Create Account →")}
              </button>
            </form>

            {tab === "login" && (
              <div className="demoBox">
                <div>
                  <small>Quick demo credentials</small>
                  <code>manager@storevm.in · storevm123</code>
                </div>
                <Tip text="Auto-fill demo Store Manager email and password">
                  <button type="button" className="topBtn" onClick={fillDemo}>
                    Fill demo
                  </button>
                </Tip>
              </div>
            )}

            <p className="authFoot">
              {tab === "login" ? (
                <>
                  New to Store_VM?{" "}
                  <button type="button" className="linkBtn" onClick={() => switchTab("register")}>
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button type="button" className="linkBtn" onClick={() => switchTab("login")}>
                    Sign in instead
                  </button>
                </>
              )}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
