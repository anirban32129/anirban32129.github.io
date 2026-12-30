/* =====================================================================
 * Interactive Math & Physics Lab — Live AI Tutor (EN / বাংলা / हिन्दी)
 * Loaded automatically across all 152 pages via lab-theme.js.
 * Features:
 *   - Real live LLM (text.pollinations.ai, zero key, CORS *) with memory
 *   - Accurate EN <-> বাংলা / हिन्दी translation pipeline
 *   - Voice Microphone input (en-IN / bn-IN / hi-IN) + auto-speak replies
 *   - Context-aware quick chips tailored to the active Math/Physics lab
 *   - Native Light & Dark theme support matching [data-theme="dark"]
 *   - Positioned bottom-left so it never overlaps #mip-sim-dock
 * ===================================================================== */
(function () {
  "use strict";
  if (window.__MIP_AI_LOADED__) return;
  window.__MIP_AI_LOADED__ = true;

  var STORE_KEY = "mip.ai.lang";
  var LANGS = {
    en: { code: "en", label: "English", voice: "en-IN", pill: "EN" },
    bn: { code: "bn", label: "বাংলা", voice: "bn-IN", pill: "বাংলা" },
    hi: { code: "hi", label: "हिन्दी", voice: "hi-IN", pill: "हिन्दी" }
  };

  var UI = {
    en: {
      fab: "AI Tutor",
      title: "AI Math & Physics Tutor",
      subtitle: "Ask anything · English, বাংলা & हिन्दी",
      placeholder: "Ask a formula, 'why sec θ?', PV=nRT, or speak…",
      send: "Ask",
      speak: "Listen",
      welcome: "Hi! I am your live Math & Physics Tutor. Ask any question about the simulation on this page — or tap the mic to speak in English, বাংলা, or हिन्दी!",
      thinking: "Thinking…",
      busy: "The live AI server is temporarily busy or unreachable. Please retry in a few seconds — I will never show a wrong canned answer.",
      switched: "Language switched to English.",
      micTitle: "Speak your question",
      micStop: "Stop listening",
      listening: "Listening in English… speak now",
      micUnsupported: "Voice input isn't supported in this browser. Try Chrome or Edge on desktop/Android.",
      micDenied: "Microphone permission was blocked. Allow microphone access in your browser settings and try again.",
      micNoSpeech: "I didn't hear anything — tap the mic and speak clearly.",
      micError: "Could not start the microphone. Please try again.",
      showOrig: "Show English original",
      clearBtn: "Clear",
      installApp: "Install",
      openChrome: "Open in Chrome",
      copyLink: "Copy link",
      copied: "Link copied!",
      retryMic: "Retry mic",
      micInAppAndroid: "You opened this inside an in-app browser (such as WhatsApp, Instagram, Telegram, or Google App), which blocks microphone access. Tap 'Open in Chrome' below or install Math & Physics Lab as an app so the mic works!",
      micInAppIOS: "This in-app browser blocks the microphone. Tap ⋯ or Share → 'Open in Safari', then tap Share → 'Add to Home Screen' to use it as an app.",
      micInsecure: "The microphone requires HTTPS or an installed app. Open https://mathintphys.com/ in Chrome or Safari.",
      micStandaloneDenied: "Microphone is turned off in this app's permissions. Open Phone Settings → Apps → Math Physics Lab → Permissions → Microphone → Allow, then tap Retry mic.",
      iosInstallGuide: "To install Math & Physics Lab as an app on iPhone/iPad: open in Safari, tap Share (↑), then 'Add to Home Screen'.",
      manualInstallGuide: "To install as an app: tap your browser menu (⋮) and choose 'Install app' or 'Add to Home screen'.",
      installedMsg: "Math & Physics Lab is installed! Open it from your home screen anytime."
    },
    bn: {
      fab: "AI শিক্ষক",
      title: "AI গণিত ও পদার্থবিজ্ঞান শিক্ষক",
      subtitle: "যেকোনো প্রশ্ন করুন · বাংলায় সহজ ব্যাখ্যা",
      placeholder: "যেকোনো সূত্র, sec θ, PV=nRT লিখুন বা বলুন…",
      send: "জিজ্ঞাসা",
      speak: "শুনুন",
      welcome: "নমস্কার! আমি আপনার গণিত ও পদার্থবিজ্ঞান AI শিক্ষক। এই পাতার সিমুলেশন নিয়ে যেকোনো প্রশ্ন লিখুন অথবা মাইকে বাংলায় বলুন!",
      thinking: "AI উত্তর তৈরি করছে…",
      busy: "এই মুহূর্তে AI সার্ভার ব্যস্ত আছে। কয়েক সেকেন্ড পরে আবার চেষ্টা করুন।",
      switched: "ভাষা বাংলায় পরিবর্তন করা হয়েছে।",
      micTitle: "কথা বলে প্রশ্ন করুন",
      micStop: "শোনা বন্ধ করুন",
      listening: "বাংলায় শুনছি… এখন বলুন",
      micUnsupported: "এই ব্রাউজারে ভয়েস ইনপুট সমর্থিত নয়। দয়া করে Chrome বা Edge ব্যবহার করুন।",
      micDenied: "মাইক্রোফোনের অনুমতি বন্ধ আছে। ব্রাউজার সেটিংস থেকে অনুমতি দিয়ে আবার চেষ্টা করুন।",
      micNoSpeech: "কিছু শোনা যায়নি — মাইকে ট্যাপ করে পরিষ্কারভাবে বলুন।",
      micError: "মাইক্রোফোন চালু করা যায়নি। আবার চেষ্টা করুন।",
      showOrig: "মূল ইংরেজি উত্তর দেখুন",
      clearBtn: "মুছুন",
      installApp: "ইনস্টল",
      openChrome: "Chrome-এ খুলুন",
      copyLink: "লিংক কপি",
      copied: "লিংক কপি হয়েছে!",
      retryMic: "আবার চেষ্টা",
      micInAppAndroid: "আপনি এটি WhatsApp, Instagram বা Google-এর মিনি-ব্রাউজারে খুলেছেন, যা মাইক্রোফোন বন্ধ করে দেয়। নিচের 'Chrome-এ খুলুন' ট্যাপ করুন অথবা অ্যাপ হিসেবে ইনস্টল করুন!",
      micInAppIOS: "এই ইন-অ্যাপ ব্রাউজার মাইক্রোফোন বন্ধ রাখে। ⋯ বা Share → 'Open in Safari' চাপুন, তারপর 'Add to Home Screen' দিয়ে অ্যাপ বানিয়ে নিন।",
      micInsecure: "মাইক্রোফোন শুধু নিরাপদ HTTPS লিংক বা ইনস্টল করা অ্যাপে কাজ করে।",
      micStandaloneDenied: "অ্যাপ সেটিংসে মাইক্রোফোন বন্ধ আছে। Phone Settings → Apps → Math Physics Lab → Permissions → Microphone → Allow করুন।",
      iosInstallGuide: "iPhone/iPad-এ অ্যাপ ইনস্টল করতে: Safari-তে Share (↑) → 'Add to Home Screen' ট্যাপ করুন।",
      manualInstallGuide: "অ্যাপ হিসেবে ইনস্টল করতে: ব্রাউজার মেনু (⋮) খুলে 'Install app' বা 'Add to Home screen' চাপুন।",
      installedMsg: "Math & Physics Lab ইনস্টল হয়ে গেছে! হোম স্ক্রিন থেকে সরাসরি খুলুন।"
    },
    hi: {
      fab: "AI शिक्षक",
      title: "AI गणित और भौतिकी शिक्षक",
      subtitle: "कुछ भी पूछें · हिन्दी में आसान व्याख्या",
      placeholder: "कोई भी सूत्र, sec θ, PV=nRT लिखें या बोलें…",
      send: "पूछें",
      speak: "सुनें",
      welcome: "नमस्ते! मैं आपका गणित और भौतिकी AI शिक्षक हूँ। इस पेज के सिमुलेशन से जुड़ा कोई भी सवाल लिखें या माइक पर हिन्दी में बोलें!",
      thinking: "AI उत्तर बना रहा है…",
      busy: "इस समय AI सर्वर व्यस्त है। कृपया कुछ सेकंड बाद फिर से प्रयास करें।",
      switched: "भाषा हिन्दी में बदल दी गई है।",
      micTitle: "बोलकर अपना सवाल पूछें",
      micStop: "सुनना बंद करें",
      listening: "हिन्दी में सुन रहा हूँ… अब बोलें",
      micUnsupported: "इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। कृपया Chrome या Edge का उपयोग करें।",
      micDenied: "माइक्रोफ़ोन की अनुमति बंद है। ब्राउज़र सेटिंग्स में अनुमति दें और फिर से प्रयास करें।",
      micNoSpeech: "कुछ सुनाई नहीं दिया — माइक पर टैप करके साफ़ बोलें।",
      micError: "माइक्रोफ़ोन शुरू नहीं हो सका। कृपया फिर से प्रयास करें।",
      showOrig: "मूल अंग्रेज़ी उत्तर देखें",
      clearBtn: "साफ़ करें",
      installApp: "इंस्टॉल",
      openChrome: "Chrome में खोलें",
      copyLink: "लिंक कॉपी",
      copied: "लिंक कॉपी हो गया!",
      retryMic: "फिर कोशिश करें",
      micInAppAndroid: "आपने यह पेज WhatsApp, Instagram या Google के मिनी-ब्राउज़र में खोला है, जो माइक ब्लॉक कर देता है। नीचे 'Chrome में खोलें' टैप करें या ऐप की तरह इंस्टॉल करें!",
      micInAppIOS: "यह इन-ऐप ब्राउज़र माइक ब्लॉक करता है। ⋯ या Share → 'Open in Safari' टैप करें, फिर 'Add to Home Screen' से ऐप बनाएँ।",
      micInsecure: "माइक्रोफ़ोन केवल सुरक्षित HTTPS लिंक या इंस्टॉल किए गए ऐप में काम करता है।",
      micStandaloneDenied: "ऐप सेटिंग्स में माइक बंद है। Phone Settings → Apps → Math Physics Lab → Permissions → Microphone → Allow करें।",
      iosInstallGuide: "iPhone/iPad पर ऐप इंस्टॉल करने के लिए: Safari में Share (↑) → 'Add to Home Screen' टैप करें।",
      manualInstallGuide: "ऐप की तरह इंस्टॉल करने के लिए: ब्राउज़र मेनू (⋮) → 'Install app' या 'Add to Home screen' दबाएँ।",
      installedMsg: "Math & Physics Lab इंस्टॉल हो गया! अब होम स्क्रीन से सीधे खोलें।"
    }
  };

  function getLang() {
    try {
      var v = localStorage.getItem(STORE_KEY);
      if (v && LANGS[v]) return v;
    } catch (e) {}
    return "en";
  }

  var currentLang = getLang();
  var chatHistory = [];
  var activeRec = null;
  var isListening = false;

  function pageChips() {
    var p = (location.pathname || "").toLowerCase();
    var h = (document.title || "").toLowerCase();
    if (p.indexOf("trig") !== -1) {
      return [
        "Explain how sec θ and tan θ are drawn on a unit circle",
        "Why is sin 45° equal to cos 45°?",
        "What is the difference between cot θ and tan θ?"
      ];
    }
    if (p.indexOf("ideal_gas") !== -1 || h.indexOf("thermo") !== -1) {
      return [
        "Explain PV = nRT in simple terms",
        "How is pressure kept constant in an isobaric process?",
        "Difference between isothermal and adiabatic process"
      ];
    }
    if (p.indexOf("ratio") !== -1) {
      return [
        "Explain ratio vs proportion with a real example",
        "How does scaling a 2D shape affect its area?"
      ];
    }
    if (p.indexOf("unitconv") !== -1) {
      return [
        "Why do we multiply or divide by 1000 when converting units?",
        "How do you convert km/h to m/s easily?"
      ];
    }
    if (p.indexOf("area") !== -1 || p.indexOf("net") !== -1 || p.indexOf("volume") !== -1) {
      return [
        "Difference between area, surface area, and volume",
        "Explain why a cube's net has 6 equal squares"
      ];
    }
    return [
      "Explain Pythagoras theorem with a simple example",
      "What is the difference between speed and velocity?",
      "How do fractions, decimals, and ratios connect?"
    ];
  }

  var MIC_ICON = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>';
  var STOP_ICON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2.5"/></svg>';

  function injectStyles() {
    if (document.getElementById("mip-ai-style")) return;
    var css = ""
      + ".mip-ai-fab{position:fixed;left:18px;bottom:18px;z-index:9990;display:inline-flex;align-items:center;gap:8px;"
      + "padding:10px 15px;border-radius:999px;border:1px solid rgba(255,255,255,0.28);cursor:pointer;"
      + "background:linear-gradient(135deg,#1d4ed8,#0284c7);color:#fff;"
      + "font-family:'JetBrains Mono',ui-monospace,monospace;font-size:12px;font-weight:600;"
      + "box-shadow:0 10px 26px rgba(29,78,216,0.34);transition:transform .16s ease,box-shadow .16s ease}"
      + ".mip-ai-fab:hover{transform:translateY(-2px);box-shadow:0 14px 32px rgba(29,78,216,0.44)}"
      + ".mip-ai-fab .dot{width:8px;height:8px;border-radius:50%;background:#38bdf8;box-shadow:0 0 0 3px rgba(56,189,248,0.28)}"
      + ".mip-ai-fab .lp{font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.2)}"
      + ".mip-ai-panel{position:fixed;left:18px;bottom:72px;z-index:9991;width:min(410px,calc(100vw - 24px));"
      + "max-height:min(585px,calc(100vh - 108px));display:none;flex-direction:column;border-radius:20px;overflow:hidden;"
      + "background:var(--bg-elev,#ffffff);border:1px solid var(--border-strong,rgba(16,32,51,0.18));"
      + "box-shadow:0 22px 54px rgba(10,18,32,0.28);color:var(--ink,#102033);"
      + "font-family:'Plus Jakarta Sans',system-ui,sans-serif}"
      + ":root[data-theme='dark'] .mip-ai-panel{background:#121c2e;border-color:rgba(148,179,219,0.25);box-shadow:0 24px 60px rgba(0,0,0,0.6);color:#eef3f9}"
      + ".mip-ai-panel.open{display:flex;animation:mipAiPop .18s ease}"
      + "@keyframes mipAiPop{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}"
      + ".mip-ai-head{padding:13px 16px;background:linear-gradient(125deg,#0f172a,#1d4ed8 68%,#0284c7);color:#fff;"
      + "display:flex;align-items:flex-start;justify-content:space-between;gap:10px}"
      + ".mip-ai-head h3{margin:0;font-size:16.5px;font-weight:700;line-height:1.2}"
      + ".mip-ai-head p{margin:2px 0 0;font-family:'JetBrains Mono',monospace;font-size:10px;opacity:.88}"
      + ".mip-ai-hbtns{display:flex;align-items:center;gap:6px}"
      + ".mip-ai-clear,.mip-ai-close,.mip-install-btn{background:rgba(255,255,255,0.16);border:none;color:#fff;border-radius:999px;cursor:pointer;font-size:11px;font-family:'JetBrains Mono',monospace;padding:4px 9px;line-height:1.2;white-space:nowrap}"
      + ".mip-install-btn{background:#38bdf8;color:#0f172a;font-weight:700}"
      + ".mip-install-btn:hover{background:#7dd3fc}"
      + ".mip-install-btn.hidden{display:none}"
      + ".mip-help-card{align-self:stretch;background:rgba(254,243,199,0.95);border:1px solid rgba(180,83,9,0.34);border-radius:12px;padding:10px 12px;font-size:12.8px;line-height:1.45;color:#78350f}"
      + ":root[data-theme='dark'] .mip-help-card{background:rgba(120,53,15,0.32);border-color:rgba(251,191,36,0.42);color:#fde68a}"
      + ".mip-help-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}"
      + ".mip-help-btn{font-family:'JetBrains Mono',monospace;font-size:10.8px;font-weight:600;padding:6px 10px;border-radius:999px;border:1px solid rgba(29,78,216,0.28);background:#fff;color:#102033;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:4px}"
      + ":root[data-theme='dark'] .mip-help-btn{background:#18253c;border-color:rgba(148,179,219,0.34);color:#eef3f9}"
      + ".mip-help-btn.primary,:root[data-theme='dark'] .mip-help-btn.primary{background:#1d4ed8;border-color:#1d4ed8;color:#fff}"
      + ".mip-ai-close{width:28px;height:28px;padding:0;font-size:16px}"
      + ".mip-ai-langs{display:flex;gap:6px;padding:9px 14px;background:var(--bg-subtle,rgba(29,78,216,0.06));border-bottom:1px solid var(--border,rgba(16,32,51,0.11))}"
      + ".mip-ai-langs button{flex:1;padding:6px 8px;border-radius:999px;border:1px solid var(--border-strong,rgba(16,32,51,0.2));"
      + "background:var(--bg-elev,#fff);color:var(--ink,#102033);font-family:'JetBrains Mono',monospace;font-size:11.5px;font-weight:600;cursor:pointer;transition:all .14s}"
      + ".mip-ai-langs button.active{background:#1d4ed8;border-color:#1d4ed8;color:#fff}"
      + ".mip-ai-chips{display:flex;flex-wrap:wrap;gap:6px;padding:9px 14px 4px}"
      + ".mip-ai-chip{font-family:'Plus Jakarta Sans',sans-serif;font-size:11.5px;font-weight:500;padding:4px 10px;border-radius:999px;text-align:left;"
      + "border:1px solid rgba(29,78,216,0.28);background:var(--accent-soft,rgba(29,78,216,0.08));color:var(--accent,#1d4ed8);cursor:pointer}"
      + ":root[data-theme='dark'] .mip-ai-chip{color:#93c5fd;border-color:rgba(96,165,250,0.34);background:rgba(59,130,246,0.14)}"
      + ".mip-ai-chip:hover{background:#1d4ed8;border-color:#1d4ed8;color:#fff}"
      + ".mip-ai-msgs{flex:1;overflow-y:auto;padding:10px 14px 12px;display:flex;flex-direction:column;gap:10px;font-size:13.8px;line-height:1.52}"
      + ".mip-msg{padding:10px 13px;border-radius:14px;max-width:94%;word-wrap:break-word}"
      + ".mip-msg.bot{align-self:flex-start;background:var(--bg-subtle,#f1f5f9);border:1px solid var(--border,rgba(16,32,51,0.1));border-bottom-left-radius:4px}"
      + ":root[data-theme='dark'] .mip-msg.bot{background:#18253c;border-color:rgba(148,179,219,0.16)}"
      + ".mip-msg.user{align-self:flex-end;background:#1d4ed8;color:#fff;border-bottom-right-radius:4px;font-size:13px}"
      + ".mip-msg.note{align-self:center;font-family:'JetBrains Mono',monospace;font-size:10.5px;color:var(--accent,#1d4ed8);background:var(--accent-soft,rgba(29,78,216,0.1));padding:4px 10px;border-radius:999px}"
      + ":root[data-theme='dark'] .mip-msg.note{color:#93c5fd}"
      + ".mip-msg code{font-family:'JetBrains Mono',monospace;font-size:12px;background:rgba(29,78,216,0.12);padding:1px 5px;border-radius:5px}"
      + ".mip-speak{margin-top:7px;font-family:'JetBrains Mono',monospace;font-size:10.5px;padding:3px 9px;border-radius:999px;"
      + "border:1px solid var(--border-strong,rgba(16,32,51,0.25));background:var(--bg-elev,#fff);color:var(--ink,#102033);cursor:pointer}"
      + ".mip-speak:hover{background:#1d4ed8;border-color:#1d4ed8;color:#fff}"
      + ".mip-mic-bar{display:none;align-items:center;gap:8px;padding:6px 14px;background:rgba(220,38,38,0.12);border-top:1px solid rgba(220,38,38,0.24);font-family:'JetBrains Mono',monospace;font-size:11px;color:#b91c1c;font-weight:600}"
      + ":root[data-theme='dark'] .mip-mic-bar{color:#fca5a5}"
      + ".mip-mic-bar.show{display:flex}"
      + ".mip-mic-dot{width:8px;height:8px;border-radius:50%;background:#dc2626;animation:mipMicBlink 1s infinite}"
      + "@keyframes mipMicBlink{0%,100%{opacity:1}50%{opacity:.25}}"
      + ".mip-ai-form{display:flex;gap:7px;padding:10px 12px;border-top:1px solid var(--border,rgba(16,32,51,0.12));background:var(--bg-subtle,rgba(246,244,238,0.9));align-items:center}"
      + ":root[data-theme='dark'] .mip-ai-form{background:#0f172a}"
      + ".mip-ai-form input{flex:1;min-width:0;padding:9px 12px;border-radius:11px;border:1px solid var(--border-strong,rgba(16,32,51,0.22));background:var(--bg-elev,#fff);color:var(--ink,#102033);font-family:'Plus Jakarta Sans',sans-serif;font-size:13.5px;outline:none}"
      + ".mip-ai-form input:focus{border-color:#1d4ed8}"
      + ".mip-ai-mic{width:38px;height:38px;flex-shrink:0;border-radius:50%;border:1px solid var(--border-strong,rgba(16,32,51,0.25));background:var(--bg-elev,#fff);color:var(--accent,#1d4ed8);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0;transition:all .16s}"
      + ":root[data-theme='dark'] .mip-ai-mic{color:#93c5fd}"
      + ".mip-ai-mic:hover{border-color:#1d4ed8;background:var(--accent-soft,rgba(29,78,216,0.1))}"
      + ".mip-ai-mic.recording{background:#dc2626;border-color:#dc2626;color:#fff;animation:mipMicPulse 1.25s infinite}"
      + "@keyframes mipMicPulse{0%{box-shadow:0 0 0 0 rgba(220,38,38,0.52)}70%{box-shadow:0 0 0 9px rgba(220,38,38,0)}100%{box-shadow:0 0 0 0 rgba(220,38,38,0)}}"
      + ".mip-ai-send{padding:9px 14px;border-radius:11px;border:none;background:#1d4ed8;color:#fff;font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:600;cursor:pointer;flex-shrink:0}"
      + ".mip-ai-send:hover{background:#1e40af}"
      + "@media (max-width:480px){.mip-ai-fab{left:12px;bottom:12px;padding:9px 13px}.mip-ai-panel{left:12px;bottom:64px}}";
    var st = document.createElement("style");
    st.id = "mip-ai-style";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function scrollBottom() {
    var box = document.getElementById("mipAiMsgs");
    if (box) box.scrollTop = box.scrollHeight;
  }
  function appendNotice(txt) {
    var box = document.getElementById("mipAiMsgs");
    if (!box) return;
    var d = document.createElement("div");
    d.className = "mip-msg note";
    d.textContent = txt;
    box.appendChild(d);
    scrollBottom();
  }
  function appendUser(txt) {
    var box = document.getElementById("mipAiMsgs");
    var d = document.createElement("div");
    d.className = "mip-msg user";
    d.textContent = txt;
    box.appendChild(d);
    scrollBottom();
  }
  function hasNativeAndroidVoice() {
    try {
      return !!(window.AndroidBridge && typeof window.AndroidBridge.startSpeech === "function");
    } catch (e) { return false; }
  }

  function speakText(text, langCode) {
    if (window.AndroidBridge && typeof window.AndroidBridge.speak === "function") {
      try {
        window.AndroidBridge.speak(String(text || ""), (LANGS[langCode] || LANGS.en).voice);
        return;
      } catch (e) {}
    }
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = (LANGS[langCode] || LANGS.en).voice;
    u.rate = 0.94;
    window.speechSynthesis.speak(u);
  }

  function renderMd(text) {
    return String(text || "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\n/g, "<br>");
  }

  async function translate(text, tl, sl) {
    var clean = String(text || "").trim().slice(0, 700);
    if (!clean) return "";
    var gUrl = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=" + (sl || "en") + "&tl=" + tl + "&dt=t&q=" + encodeURIComponent(clean);
    try {
      var r = await fetch(gUrl);
      if (r.ok) {
        var j = await r.json();
        var out = (j && Array.isArray(j[0])) ? j[0].map(function (seg) { return seg && seg[0] ? seg[0] : ""; }).join("").trim() : "";
        if (out) return out;
      }
    } catch (e) {}
    return "";
  }

  function setMicUI(listening) {
    isListening = listening;
    var btn = document.getElementById("mipAiMic");
    var bar = document.getElementById("mipMicBar");
    var txt = document.getElementById("mipMicTxt");
    if (btn) {
      btn.classList.toggle("recording", listening);
      btn.innerHTML = listening ? STOP_ICON : MIC_ICON;
      btn.title = listening ? UI[currentLang].micStop : UI[currentLang].micTitle;
      btn.setAttribute("aria-label", btn.title);
      btn.setAttribute("aria-pressed", listening ? "true" : "false");
    }
    if (bar) bar.classList.toggle("show", listening);
    if (txt) txt.textContent = UI[currentLang].listening;
  }

  var nativeMicActive = false;

  function stopMic() {
    if (nativeMicActive && hasNativeAndroidVoice()) {
      nativeMicActive = false;
      try { window.AndroidBridge.stopSpeech(); } catch (e) {}
    }
    if (activeRec) {
      try { activeRec.abort(); } catch (e) {}
      activeRec = null;
    }
    setMicUI(false);
  }

  function isStandaloneApp() {
    try {
      return hasNativeAndroidVoice() ||
        (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
        window.navigator.standalone === true;
    } catch (e) { return false; }
  }

  function detectBrowserEnv() {
    var ua = navigator.userAgent || "";
    var isAndroid = /Android/i.test(ua);
    var isIOS = /iPhone|iPad|iPod/i.test(ua);
    var isKnownInApp = /(FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Telegram|Line\/|GSA\/|MicroMessenger|Twitter|Snapchat|LinkedInApp|TikTok|BytedanceWebview)/i.test(ua);
    var isAndroidWV = isAndroid && /; wv\)/i.test(ua);
    var isIOSWV = isIOS && !/Safari/i.test(ua);
    return {
      isAndroid: isAndroid,
      isIOS: isIOS,
      isInApp: isKnownInApp || isAndroidWV || isIOSWV,
      isStandalone: isStandaloneApp()
    };
  }

  function chromeIntentUrl() {
    var href = location.href.replace(/^https?:\/\//i, "");
    return "intent://" + href + "#Intent;scheme=https;package=com.android.chrome;end";
  }

  function triggerInstallApp() {
    var u = UI[currentLang];
    var dp = window.__MIP_INSTALL_PROMPT__;
    if (dp) {
      dp.prompt();
      dp.userChoice.then(function (res) {
        if (res && res.outcome === "accepted") appendNotice(u.installedMsg);
        window.__MIP_INSTALL_PROMPT__ = null;
        var b = document.getElementById("mipInstallBtn");
        if (b && isStandaloneApp()) b.classList.add("hidden");
      }).catch(function () {});
      return;
    }
    var env = detectBrowserEnv();
    if (env.isIOS) appendNotice(u.iosInstallGuide);
    else if (env.isAndroid && env.isInApp) appendMicHelpCard("inapp-android");
    else appendNotice(u.manualInstallGuide);
  }
  window.mipInstallApp = triggerInstallApp;

  function appendMicHelpCard(kind) {
    var box = document.getElementById("mipAiMsgs");
    if (!box) return;
    var u = UI[currentLang];
    var env = detectBrowserEnv();
    var msg = u.micDenied;
    if (kind === "inapp-android") msg = u.micInAppAndroid;
    else if (kind === "inapp-ios") msg = u.micInAppIOS;
    else if (kind === "insecure") msg = u.micInsecure;
    else if (kind === "standalone") msg = u.micStandaloneDenied;
    else if (kind === "unsupported") msg = u.micUnsupported;

    var card = document.createElement("div");
    card.className = "mip-help-card";
    var textEl = document.createElement("div");
    textEl.textContent = msg;
    card.appendChild(textEl);

    var actions = document.createElement("div");
    actions.className = "mip-help-actions";

    if (env.isAndroid && (kind === "inapp-android" || kind === "unsupported" || kind === "denied")) {
      var openA = document.createElement("a");
      openA.className = "mip-help-btn primary";
      openA.href = chromeIntentUrl();
      openA.textContent = "🌐 " + u.openChrome;
      actions.appendChild(openA);
    }

    if (!env.isStandalone && kind !== "standalone") {
      var inst = document.createElement("button");
      inst.type = "button";
      inst.className = "mip-help-btn" + (env.isAndroid && kind === "inapp-android" ? "" : " primary");
      inst.textContent = "📲 " + u.installApp;
      inst.addEventListener("click", triggerInstallApp);
      actions.appendChild(inst);
    }

    var copyB = document.createElement("button");
    copyB.type = "button";
    copyB.className = "mip-help-btn";
    copyB.textContent = "📋 " + u.copyLink;
    copyB.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(location.href).then(function () {
          copyB.textContent = "✓ " + u.copied;
        }).catch(function () {});
      }
    });
    actions.appendChild(copyB);

    if (kind !== "unsupported" && kind !== "insecure") {
      var retryB = document.createElement("button");
      retryB.type = "button";
      retryB.className = "mip-help-btn";
      retryB.textContent = "🎤 " + u.retryMic;
      retryB.addEventListener("click", startMic);
      actions.appendChild(retryB);
    }

    card.appendChild(actions);
    box.appendChild(card);
    scrollBottom();
  }

  function startMic() {
    if (isListening) { stopMic(); return; }
    var inp = document.getElementById("mipAiInput");
    if (hasNativeAndroidVoice()) {
      if (window.AndroidBridge && window.AndroidBridge.stopSpeak) {
        try { window.AndroidBridge.stopSpeak(); } catch (e) {}
      }
      var nativeFinal = "";
      var nativeErr = false;
      nativeMicActive = true;
      window.__androidVoiceEvent = function (type, text) {
        if (type === "start") {
          setMicUI(true);
        } else if (type === "interim") {
          if (inp) inp.value = String(text || "").trim();
        } else if (type === "final") {
          nativeFinal = String(text || "").trim();
          if (inp) inp.value = nativeFinal;
        } else if (type === "not-allowed") {
          nativeErr = true;
          appendMicHelpCard("standalone");
        } else if (type === "no-speech") {
          nativeErr = true;
          appendNotice(UI[currentLang].micNoSpeech);
        } else if (type === "unsupported") {
          nativeErr = true;
          appendNotice(UI[currentLang].micUnsupported);
        } else if (type === "error") {
          nativeErr = true;
          appendNotice(UI[currentLang].micError);
        } else if (type === "end") {
          nativeMicActive = false;
          setMicUI(false);
          if (!nativeErr && nativeFinal) {
            if (inp) inp.value = "";
            askAI(nativeFinal, true);
          }
        }
      };
      try {
        setMicUI(true);
        window.AndroidBridge.startSpeech(LANGS[currentLang].voice);
      } catch (e) {
        nativeMicActive = false;
        setMicUI(false);
        appendNotice(UI[currentLang].micError);
      }
      return;
    }
    var env = detectBrowserEnv();
    if (!window.isSecureContext && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
      appendMicHelpCard("insecure");
      return;
    }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      appendMicHelpCard(env.isInApp ? (env.isAndroid ? "inapp-android" : "inapp-ios") : "unsupported");
      return;
    }
    if ("speechSynthesis" in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }

    var inp = document.getElementById("mipAiInput");
    var rec = new SR();
    activeRec = rec;
    rec.lang = LANGS[currentLang].voice;
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    var finalText = "", hadError = false;

    rec.onstart = function () { setMicUI(true); };
    rec.onresult = function (e) {
      var interim = "";
      for (var i = e.resultIndex; i < e.results.length; i++) {
        var piece = e.results[i][0] ? e.results[i][0].transcript : "";
        if (e.results[i].isFinal) finalText += piece + " ";
        else interim += piece;
      }
      if (inp) inp.value = (finalText + interim).trim();
    };
    rec.onerror = function (ev) {
      hadError = true;
      var code = ev && ev.error;
      if (code === "not-allowed" || code === "service-not-allowed") {
        if (env.isStandalone) appendMicHelpCard("standalone");
        else if (env.isInApp) appendMicHelpCard(env.isAndroid ? "inapp-android" : "inapp-ios");
        else appendMicHelpCard("denied");
      } else if (code === "no-speech") appendNotice(UI[currentLang].micNoSpeech);
      else if (code !== "aborted") appendNotice(UI[currentLang].micError);
    };
    rec.onend = function () {
      var spoken = (finalText || (inp ? inp.value : "")).trim();
      activeRec = null;
      setMicUI(false);
      if (!hadError && spoken) {
        if (inp) inp.value = "";
        askAI(spoken, true);
      }
    };
    try { rec.start(); } catch (e) { activeRec = null; setMicUI(false); appendNotice(UI[currentLang].micError); }
  }

  async function askAI(question, autoSpeak) {
    var q = String(question || "").trim();
    if (!q) return;
    appendUser(q);
    var box = document.getElementById("mipAiMsgs");
    var loading = document.createElement("div");
    loading.className = "mip-msg bot";
    loading.textContent = UI[currentLang].thinking;
    box.appendChild(loading);
    scrollBottom();

    var enQ = /[^\x00-\x7F]/.test(q) ? ((await translate(q, "en", "auto")) || q) : q;
    var pageCtx = document.title ? ("Current Math & Physics Lab page: " + document.title + ". ") : "";
    var sysPrompt = "You are a clear, patient Math & Physics teacher on mathintphys.com. " + pageCtx +
      "Answer the student's EXACT question accurately in simple English (3-6 short sentences with a crisp formula using plain Unicode like θ, π, ², → and 1 concrete example). Never use raw LaTeX dollars.";

    chatHistory.push({ role: "user", content: enQ });
    var enAnswer = "";
    try {
      var res = await fetch("https://text.pollinations.ai/openai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "openai",
          messages: [{ role: "system", content: sysPrompt }].concat(chatHistory.slice(-8))
        })
      });
      if (res.ok) {
        var data = await res.json();
        enAnswer = data && data.choices && data.choices[0] && data.choices[0].message
          ? String(data.choices[0].message.content || "").trim()
          : "";
      }
    } catch (e) {}

    if (!enAnswer) {
      chatHistory.pop();
      loading.textContent = UI[currentLang].busy;
      return;
    }
    chatHistory.push({ role: "assistant", content: enAnswer });

    var translated = "";
    if (currentLang === "bn" || currentLang === "hi") {
      translated = await translate(enAnswer.replace(/\*\*/g, ""), currentLang, "en");
    }

    var u = UI[currentLang];
    var capturedLang = currentLang;
    var mainHtml = translated
      ? "<div>" + renderMd(translated) + "</div><details style='margin-top:7px;font-size:12px;opacity:.82'><summary style='cursor:pointer;font-family:\"JetBrains Mono\",monospace;font-size:10px'>" + u.showOrig + "</summary><div style='margin-top:4px'>" + renderMd(enAnswer) + "</div></details>"
      : "<div>" + renderMd(enAnswer) + "</div>";

    loading.innerHTML = mainHtml +
      "<div style='display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:7px'>" +
        "<button type='button' class='mip-speak'>&#128266; " + u.speak + "</button>" +
        "<span style='font-family:\"JetBrains Mono\",monospace;font-size:9px;opacity:.62'>Live AI</span>" +
      "</div>";

    var spoken = (translated || enAnswer).replace(/\*\*/g, "").replace(/[`*_#]/g, "");
    loading.querySelector(".mip-speak").addEventListener("click", function () { speakText(spoken, capturedLang); });
    if (autoSpeak) speakText(spoken, capturedLang);
    scrollBottom();
  }

  function refreshChrome() {
    var u = UI[currentLang];
    document.getElementById("mipFabLbl").textContent = u.fab;
    document.getElementById("mipFabLang").textContent = LANGS[currentLang].pill;
    document.getElementById("mipAiTitle").textContent = u.title;
    document.getElementById("mipAiSub").textContent = u.subtitle;
    document.getElementById("mipAiInput").placeholder = u.placeholder;
    document.getElementById("mipAiSend").textContent = u.send;
    document.getElementById("mipAiClear").textContent = u.clearBtn;
    var ib = document.getElementById("mipInstallBtn");
    if (ib) ib.textContent = "📲 " + u.installApp;
    var wel = document.getElementById("mipAiWelcome");
    if (wel) wel.textContent = u.welcome;
    setMicUI(isListening);
    document.querySelectorAll("[data-mip-lang]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-mip-lang") === currentLang);
    });
  }

  function buildUI() {
    var fab = document.createElement("button");
    fab.type = "button";
    fab.className = "mip-ai-fab";
    fab.id = "mipAiFab";
    fab.setAttribute("aria-label", "Open AI Math and Physics Tutor");
    fab.innerHTML = '<span class="dot"></span><span id="mipFabLbl"></span><span class="lp" id="mipFabLang"></span>';

    var panel = document.createElement("aside");
    panel.className = "mip-ai-panel";
    panel.id = "mipAiPanel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "AI Math and Physics Tutor");
    panel.innerHTML =
      '<div class="mip-ai-head">' +
        '<div><h3 id="mipAiTitle"></h3><p id="mipAiSub"></p></div>' +
        '<div class="mip-ai-hbtns">' +
          '<button type="button" class="mip-install-btn' + (isStandaloneApp() ? ' hidden' : '') + '" id="mipInstallBtn"></button>' +
          '<button type="button" class="mip-ai-clear" id="mipAiClear"></button>' +
          '<button type="button" class="mip-ai-close" id="mipAiClose" aria-label="Close">×</button>' +
        '</div>' +
      '</div>' +
      '<div class="mip-ai-langs" role="group" aria-label="Language">' +
        '<button type="button" data-mip-lang="en">English</button>' +
        '<button type="button" data-mip-lang="bn">বাংলা</button>' +
        '<button type="button" data-mip-lang="hi">हिन्दी</button>' +
      '</div>' +
      '<div class="mip-ai-chips" id="mipAiChips"></div>' +
      '<div class="mip-ai-msgs" id="mipAiMsgs"></div>' +
      '<div class="mip-mic-bar" id="mipMicBar" aria-live="polite"><span class="mip-mic-dot"></span><span id="mipMicTxt"></span></div>' +
      '<form class="mip-ai-form" id="mipAiForm">' +
        '<input type="text" id="mipAiInput" autocomplete="off" />' +
        '<button type="button" class="mip-ai-mic" id="mipAiMic" aria-pressed="false">' + MIC_ICON + '</button>' +
        '<button type="submit" class="mip-ai-send" id="mipAiSend"></button>' +
      '</form>';

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    var chipsEl = document.getElementById("mipAiChips");
    pageChips().forEach(function (q) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "mip-ai-chip";
      b.textContent = q;
      b.addEventListener("click", function () { askAI(q, false); });
      chipsEl.appendChild(b);
    });

    var msgs = document.getElementById("mipAiMsgs");
    var welcome = document.createElement("div");
    welcome.className = "mip-msg bot";
    welcome.id = "mipAiWelcome";
    welcome.textContent = UI[currentLang].welcome;
    msgs.appendChild(welcome);

    fab.addEventListener("click", function () {
      panel.classList.toggle("open");
      if (panel.classList.contains("open")) document.getElementById("mipAiInput").focus();
      else stopMic();
    });
    document.getElementById("mipAiClose").addEventListener("click", function () {
      stopMic(); panel.classList.remove("open");
    });
    var instBtn = document.getElementById("mipInstallBtn");
    if (instBtn) instBtn.addEventListener("click", triggerInstallApp);
    window.addEventListener("mip:installready", function () {
      var b = document.getElementById("mipInstallBtn");
      if (b) b.classList.remove("hidden");
    });
    window.addEventListener("mip:installed", function () {
      var b = document.getElementById("mipInstallBtn");
      if (b) b.classList.add("hidden");
      appendNotice(UI[currentLang].installedMsg);
    });
    document.getElementById("mipAiClear").addEventListener("click", function () {
      chatHistory = [];
      msgs.innerHTML = "";
      var w = document.createElement("div");
      w.className = "mip-msg bot";
      w.textContent = UI[currentLang].welcome;
      msgs.appendChild(w);
    });
    document.getElementById("mipAiMic").addEventListener("click", startMic);
    panel.querySelectorAll("[data-mip-lang]").forEach(function (b) {
      b.addEventListener("click", function () {
        stopMic();
        var next = b.getAttribute("data-mip-lang");
        if (!LANGS[next]) return;
        currentLang = next;
        try { localStorage.setItem(STORE_KEY, next); } catch (e) {}
        refreshChrome();
        appendNotice(UI[next].switched);
      });
    });
    document.getElementById("mipAiForm").addEventListener("submit", function (e) {
      e.preventDefault();
      if (isListening) stopMic();
      var inp = document.getElementById("mipAiInput");
      var q = inp.value.trim();
      if (!q) return;
      inp.value = "";
      askAI(q, false);
    });

    refreshChrome();
  }

  window.MIPAskAI = function (q, forceLang) {
    var panel = document.getElementById("mipAiPanel");
    if (!panel) return;
    if (forceLang && LANGS[forceLang]) {
      currentLang = forceLang;
      try { localStorage.setItem(STORE_KEY, forceLang); } catch (e) {}
      refreshChrome();
    }
    panel.classList.add("open");
    if (q) askAI(q, false);
  };

  function init() {
    injectStyles();
    buildUI();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
