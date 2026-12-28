// login-modal.js
// Handles the OAuth-first login/signup modal across the site.
// Keeps email/password sign-in, sign-up, and password reset available behind
// a clean toggle so existing accounts continue to work seamlessly.
// Requires supabase-client.js to be loaded first.

(function () {
  let mode = "login"; // or "signup"

  const toggleBtn = document.getElementById("login-toggle-btn");
  const overlay = document.getElementById("login-overlay");
  const closeBtn = document.getElementById("login-close-btn");
  const authView = document.getElementById("modal-auth-view");
  const appView = document.getElementById("modal-app-view");
  const form = document.getElementById("modal-auth-form");
  const formTitle = document.getElementById("modal-form-title");
  const submitBtn = document.getElementById("modal-submit-btn");
  const googleBtn = document.getElementById("modal-google-btn");
  const githubBtn = document.getElementById("modal-github-btn");
  const emailToggle = document.getElementById("modal-email-toggle");
  const emailSection = document.getElementById("modal-email-section");
  const toggleText = document.getElementById("modal-toggle-text");
  const toggleLink = document.getElementById("modal-toggle-link");
  const messageEl = document.getElementById("modal-message");
  const userEmailEl = document.getElementById("modal-user-email");
  const userNameEl = document.getElementById("modal-user-name");
  const userAvatarEl = document.getElementById("modal-user-avatar");
  const providerPillEl = document.getElementById("modal-provider-pill");
  const logoutBtn = document.getElementById("modal-logout-btn");
  const forgotLink = document.getElementById("modal-forgot-link");
  const forgotView = document.getElementById("modal-forgot-view");
  const forgotForm = document.getElementById("modal-forgot-form");
  const forgotMessageEl = document.getElementById("modal-forgot-message");
  const forgotBackLink = document.getElementById("modal-forgot-back");

  const deleteAccountBtn = document.getElementById("modal-delete-account-btn");
  const deleteView = document.getElementById("modal-delete-view");
  const deleteConfirmInput = document.getElementById("modal-delete-confirm-input");
  const deleteConfirmBtn = document.getElementById("modal-delete-confirm-btn");
  const deleteCancelBtn = document.getElementById("modal-delete-cancel-btn");
  const deleteMessageEl = document.getElementById("modal-delete-message");

  let isLoggedIn = false;

  function openModal() {
    if (overlay) overlay.style.display = "flex";
  }

  function closeModal() {
    if (!overlay) return;
    overlay.style.display = "none";
    if (deleteView && deleteView.style.display === "block") {
      deleteView.style.display = "none";
      if (appView) appView.style.display = "block";
      resetDeleteView();
    }
  }

  if (toggleBtn) toggleBtn.addEventListener("click", openModal);
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (overlay) {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });
  }

  function showMessage(text, type) {
    if (!messageEl) return;
    messageEl.textContent = text;
    messageEl.style.color =
      type === "error" ? "var(--danger, #be123c)" : type === "success" ? "var(--teal, #0f766e)" : "var(--dim)";
  }

  function setEmailSectionOpen(open) {
    if (!emailSection || !emailToggle) return;
    emailSection.hidden = !open;
    emailSection.classList.toggle("open", open);
    emailToggle.setAttribute("aria-expanded", open ? "true" : "false");
    emailToggle.textContent = open ? "Hide email & password" : "Use email & password instead";
  }

  if (emailToggle && emailSection) {
    setEmailSectionOpen(false);
    emailToggle.addEventListener("click", () => {
      setEmailSectionOpen(emailSection.hidden);
    });
  }

  function setMode(newMode) {
    mode = newMode;
    showMessage("", "");
    if (mode === "login") {
      if (formTitle) formTitle.textContent = "Sign In";
      if (submitBtn) submitBtn.textContent = "Log In";
      if (toggleText) toggleText.textContent = "Don't have an account?";
      if (toggleLink) toggleLink.textContent = "Sign up";
    } else {
      if (formTitle) formTitle.textContent = "Create Account";
      if (submitBtn) submitBtn.textContent = "Sign Up";
      if (toggleText) toggleText.textContent = "Already have an account?";
      if (toggleLink) toggleLink.textContent = "Log in";
    }
  }

  if (toggleLink) {
    toggleLink.addEventListener("click", () => {
      setMode(mode === "login" ? "signup" : "login");
      setEmailSectionOpen(true);
    });
  }

  function showForgotMessage(text, type) {
    if (!forgotMessageEl) return;
    forgotMessageEl.textContent = text;
    forgotMessageEl.style.color =
      type === "error" ? "var(--danger, #be123c)" : type === "success" ? "var(--teal, #0f766e)" : "var(--dim)";
  }

  if (forgotLink) {
    forgotLink.addEventListener("click", () => {
      if (authView) authView.style.display = "none";
      if (forgotView) forgotView.style.display = "block";
      showForgotMessage("", "");
    });
  }

  if (forgotBackLink) {
    forgotBackLink.addEventListener("click", () => {
      if (forgotView) forgotView.style.display = "none";
      if (authView) authView.style.display = "block";
      if (forgotForm) forgotForm.reset();
    });
  }

  if (forgotForm) {
    forgotForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("modal-forgot-email").value.trim();
      const btn = document.getElementById("modal-forgot-submit-btn");
      btn.disabled = true;
      showForgotMessage("", "");
      try {
        const { error } = await resetPassword(email);
        if (error) {
          showForgotMessage(error.message, "error");
        } else {
          showForgotMessage("Check your email for a reset link.", "success");
        }
      } catch (err) {
        showForgotMessage("Something went wrong. Try again.", "error");
      } finally {
        btn.disabled = false;
      }
    });
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("modal-email").value.trim();
      const password = document.getElementById("modal-password").value;

      submitBtn.disabled = true;
      showMessage("", "");

      try {
        if (mode === "login") {
          const { data, error } = await signIn(email, password);
          if (error) {
            showMessage(error.message, "error");
          } else {
            showLoggedIn(data.user);
          }
        } else {
          const { error } = await signUp(email, password);
          if (error) {
            showMessage(error.message, "error");
          } else {
            showMessage("Check your email to confirm your account.", "success");
          }
        }
      } catch (err) {
        showMessage("Something went wrong. Try again.", "error");
      } finally {
        submitBtn.disabled = false;
      }
    });
  }

  async function startOAuth(btn, fn, label) {
    if (!btn) return;
    btn.disabled = true;
    showMessage(`Redirecting to ${label}…`, "info");
    try {
      const { error } = await fn();
      if (error) {
        showMessage(error.message || `Could not sign in with ${label}.`, "error");
        btn.disabled = false;
      }
    } catch (err) {
      showMessage("Something went wrong. Try again.", "error");
      btn.disabled = false;
    }
  }

  if (googleBtn) {
    googleBtn.addEventListener("click", () => startOAuth(googleBtn, signInWithGoogle, "Google"));
  }
  if (githubBtn && typeof signInWithGitHub === "function") {
    githubBtn.addEventListener("click", () => startOAuth(githubBtn, signInWithGitHub, "GitHub"));
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      await signOut();
      setLoggedOut();
      closeModal();
    });
  }

  function showDeleteMessage(text, type) {
    if (!deleteMessageEl) return;
    deleteMessageEl.textContent = text;
    deleteMessageEl.style.color =
      type === "error" ? "var(--danger, #be123c)" : type === "success" ? "var(--teal, #0f766e)" : "var(--dim)";
  }

  function resetDeleteView() {
    if (!deleteConfirmInput || !deleteConfirmBtn || !deleteCancelBtn) return;
    deleteConfirmInput.value = "";
    deleteConfirmBtn.disabled = true;
    deleteConfirmBtn.textContent = "Permanently Delete My Account";
    deleteCancelBtn.disabled = false;
    deleteConfirmInput.disabled = false;
    showDeleteMessage("", "");
  }

  if (deleteAccountBtn && deleteView) {
    deleteAccountBtn.addEventListener("click", () => {
      if (appView) appView.style.display = "none";
      resetDeleteView();
      deleteView.style.display = "block";
    });
  }

  if (deleteCancelBtn && deleteView) {
    deleteCancelBtn.addEventListener("click", () => {
      deleteView.style.display = "none";
      if (appView) appView.style.display = "block";
    });
  }

  if (deleteConfirmInput && deleteConfirmBtn) {
    deleteConfirmInput.addEventListener("input", () => {
      deleteConfirmBtn.disabled = deleteConfirmInput.value.trim() !== "DELETE";
    });

    deleteConfirmBtn.addEventListener("click", async () => {
      if (deleteConfirmInput.value.trim() !== "DELETE") return;

      deleteConfirmBtn.disabled = true;
      deleteCancelBtn.disabled = true;
      deleteConfirmInput.disabled = true;
      deleteConfirmBtn.textContent = "Deleting…";
      showDeleteMessage("Deleting your account. Please wait…", "info");

      try {
        const { error } = await deleteAccount();

        if (error) {
          showDeleteMessage(error.message || "Could not delete your account. Try again.", "error");
          deleteConfirmBtn.disabled = false;
          deleteCancelBtn.disabled = false;
          deleteConfirmInput.disabled = false;
          deleteConfirmBtn.textContent = "Permanently Delete My Account";
          return;
        }

        showDeleteMessage("Your account has been deleted. Signing you out…", "success");
        try {
          await signOut();
        } catch (e) {}
        clearSupabaseAuthStorage();

        setTimeout(() => {
          window.location.href = "index.html";
        }, 1200);
      } catch (err) {
        showDeleteMessage("Something went wrong. Try again.", "error");
        deleteConfirmBtn.disabled = false;
        deleteCancelBtn.disabled = false;
        deleteConfirmInput.disabled = false;
        deleteConfirmBtn.textContent = "Permanently Delete My Account";
      }
    });
  }

  function showLoggedIn(user) {
    if (!user) return;
    isLoggedIn = true;
    if (authView) authView.style.display = "none";
    if (forgotView) forgotView.style.display = "none";
    if (appView) appView.style.display = "block";

    const meta = user.user_metadata || {};
    const displayName = meta.full_name || meta.name || "";
    const avatarUrl = meta.avatar_url || meta.picture || "";
    const provider = (user.app_metadata && user.app_metadata.provider) || "email";
    const providerLabel =
      provider === "google" ? "Signed in with Google" :
      provider === "github" ? "Signed in with GitHub" :
      "Signed in with Email";

    if (userEmailEl) userEmailEl.textContent = user.email || "";
    if (userNameEl) {
      userNameEl.textContent = displayName;
      userNameEl.style.display = displayName ? "block" : "none";
    }
    if (userAvatarEl) {
      if (avatarUrl) {
        userAvatarEl.src = avatarUrl;
        userAvatarEl.style.display = "block";
      } else {
        userAvatarEl.removeAttribute("src");
        userAvatarEl.style.display = "none";
      }
    }
    if (providerPillEl) providerPillEl.textContent = providerLabel;

    if (toggleBtn) {
      toggleBtn.classList.add("logged-in");
      toggleBtn.textContent = displayName ? displayName.split(" ")[0] : "Account";
      toggleBtn.title = user.email || "Account";
    }
  }

  function setLoggedOut() {
    isLoggedIn = false;
    if (appView) appView.style.display = "none";
    if (forgotView) forgotView.style.display = "none";
    if (deleteView) deleteView.style.display = "none";
    if (authView) authView.style.display = "block";
    if (form) form.reset();
    setMode("login");
    if (emailSection && emailToggle) setEmailSectionOpen(false);
    if (toggleBtn) {
      toggleBtn.classList.remove("logged-in");
      toggleBtn.textContent = "Sign In";
      toggleBtn.removeAttribute("title");
    }
  }

  // Surface any OAuth redirect error cleanly and scrub params from the URL
  function handleOAuthRedirectError() {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const errDesc =
        searchParams.get("error_description") ||
        hashParams.get("error_description") ||
        searchParams.get("error") ||
        hashParams.get("error");
      if (!errDesc) return;

      openModal();
      showMessage(decodeURIComponent(errDesc.replace(/\+/g, " ")), "error");

      // Clean URL without reloading
      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    } catch (e) {}
  }

  // Initial session check + live updates after OAuth redirects
  (async () => {
    handleOAuthRedirectError();
    const user = await getCurrentUser();
    if (user) showLoggedIn(user);
    else if (toggleBtn && !isLoggedIn) toggleBtn.textContent = "Sign In";

    if (typeof onAuthStateChange === "function") {
      try {
        await onAuthStateChange((event, session) => {
          if (session && session.user) {
            showLoggedIn(session.user);
          } else if (event === "SIGNED_OUT") {
            setLoggedOut();
          }
        });
      } catch (e) {}
    }
  })();
})();
