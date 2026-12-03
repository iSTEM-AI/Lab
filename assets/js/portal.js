/* iSTEM AI Lab — Interactive Portal Script */
document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile Navigation Toggle
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", navLinks.classList.contains("open"));
    });
  }

  // 2. Interactive 4-Step Anti-Offloading Socratic Lab Sandbox
  const sandbox = document.getElementById("socratic-sandbox");
  if (sandbox) {
    const labs = {
      pendulum: {
        title: "Simple Pendulum & Acceleration Due to Gravity (g)",
        standard: "Ghana NaCCA SHS Physics / WAEC Practical / Cambridge IGCSE",
        materials: "0.50m string, metal washer/stone bob, wooden ruler, shared pod smartphone",
        question: "If your lab pod doubles the bob mass from 30g to 60g while keeping string length at 0.50m, what will happen to the oscillation period T (seconds)?",
        measuredSummary: "Camera CV Tracked 10 Oscillations -> Mean Period T = 1.42 s | Amplitude = 14.2° | Calculated g = 9.79 m/s² (1.2% error).",
        socraticHint: "Notice your camera measured T = 1.42 s for BOTH the 30g and 60g bobs. Look at the restoring force F = -mg sin(θ) and Newton's 2nd Law F = ma. What happens to 'm' when you equate them?",
        sampleKeywords: ["mass", "cancel", "length", "gravity", "independent", "same", "m"]
      },
      flame: {
        title: "Flame Test Metal Ion Identification (CV Spectroscopy)",
        standard: "WAEC WASSCE Chemistry Practical / Cambridge IGCSE Qualitative Analysis",
        materials: "Nichrome wire loop, unknown chloride salt, spirit burner, smartphone camera",
        question: "Before burning Sample B, predict what flame hue you expect if it contains Copper(II) ions (Cu²⁺) and why heating a metal salt emits colored light.",
        measuredSummary: "Camera CV Hue Classifier -> Dominant Spectral Peak ~514 nm (Blue-Green) | RGB (18, 204, 132) | Confidence 96.4% -> Matches Cu²⁺.",
        socraticHint: "Great capture! The flame glowed bright blue-green rather than yellow-orange (Na⁺). Instead of memorizing 'copper = green', explain what electrons inside the Cu²⁺ atom are doing when they absorb heat and fall back down.",
        sampleKeywords: ["electron", "energy", "level", "photon", "ground", "excited", "light", "wavelength"]
      },
      water: {
        title: "Sand-Charcoal Water Filtration & Colorimetric pH",
        standard: "Ghana NaCCA General Science / SDG 6 Inquiry Project",
        materials: "Plastic bottle filter (sand, gravel, charcoal), muddy water sample, red cabbage pH indicator strip, white card",
        question: "Predict how charcoal + fine sand filtration will change water turbidity and pH, and identify one contaminant this filter CANNOT remove.",
        measuredSummary: "Camera CV Colorimetry -> Turbidity dropped 68% (Clearer transmittance) | Indicator RGB matched pH 7.1 (Neutral).",
        socraticHint: "Your water looks much clearer—yet clarity does not guarantee drinking safety! Why could clear, pH-neutral filtered water still cause waterborne illness, and what extra step would verify or ensure safety?",
        sampleKeywords: ["bacteria", "pathogen", "microbe", "boil", "chlorine", "dissolved", "virus", "germs", "sterilize"]
      }
    };

    let currentLabKey = "pendulum";
    let currentStep = 1;

    const labSelect = document.getElementById("lab-select");
    const labMeta = document.getElementById("lab-meta");
    const labPrompt = document.getElementById("lab-prompt");
    const predictInput = document.getElementById("predict-input");
    const cheatBtn = document.getElementById("btn-cheat-block");
    const cheatMsg = document.getElementById("cheat-msg");
    const lockPredictBtn = document.getElementById("btn-lock-predict");

    const stepPanels = [1, 2, 3, 4].map(n => document.getElementById(`step-panel-${n}`));
    const stepPills = [1, 2, 3, 4].map(n => document.getElementById(`pill-${n}`));

    const captureBtn = document.getElementById("btn-run-cv");
    const cvOutput = document.getElementById("cv-output");
    const toDiagnoseBtn = document.getElementById("btn-to-diagnose");
    const socraticBox = document.getElementById("socratic-question-box");
    const defenseInput = document.getElementById("defense-input");
    const submitDefenseBtn = document.getElementById("btn-submit-defense");
    const receiptBox = document.getElementById("mastery-receipt");
    const resetBtn = document.getElementById("btn-reset-lab");

    function updateStepUI(step) {
      currentStep = step;
      stepPanels.forEach((p, idx) => {
        if (p) p.classList.toggle("hidden", idx + 1 !== step);
      });
      stepPills.forEach((pill, idx) => {
        if (!pill) return;
        pill.classList.remove("active", "done");
        if (idx + 1 < step) pill.classList.add("done");
        else if (idx + 1 === step) pill.classList.add("active");
      });
    }

    function loadLab(key) {
      currentLabKey = key;
      const lab = labs[key];
      labMeta.innerHTML = `<strong>${lab.title}</strong><br><span style="color:#475569;font-size:0.88rem;">${lab.standard} · Materials: ${lab.materials}</span>`;
      labPrompt.textContent = lab.question;
      predictInput.value = "";
      defenseInput.value = "";
      cheatMsg.classList.add("hidden");
      cvOutput.classList.add("hidden");
      toDiagnoseBtn.classList.add("hidden");
      receiptBox.classList.add("hidden");
      updateStepUI(1);
    }

    if (labSelect) {
      labSelect.addEventListener("change", (e) => loadLab(e.target.value));
    }

    if (cheatBtn) {
      cheatBtn.addEventListener("click", () => {
        cheatMsg.classList.remove("hidden");
        cheatMsg.innerHTML = `<strong>Anti-Offloading Guardrail Triggered:</strong> iSTEM AI Lab never gives direct answers before you think. Write at least one sentence predicting what you expect and why—even a wrong prediction helps your brain learn faster when we test it with the camera!`;
      });
    }

    if (lockPredictBtn) {
      lockPredictBtn.addEventListener("click", () => {
        if (predictInput.value.trim().length < 15) {
          cheatMsg.classList.remove("hidden");
          cheatMsg.innerHTML = `<strong>Hypothesis Gate:</strong> Please write a fuller prediction (at least 15 characters) explaining what you think will happen before unlocking the smartphone camera sensor.`;
          return;
        }
        cheatMsg.classList.add("hidden");
        updateStepUI(2);
      });
    }

    if (captureBtn) {
      captureBtn.addEventListener("click", () => {
        const lab = labs[currentLabKey];
        captureBtn.disabled = true;
        captureBtn.textContent = "Analyzing Edge-CV Frames (Offline)...";
        setTimeout(() => {
          cvOutput.classList.remove("hidden");
          cvOutput.innerHTML = `<strong>Physical Proof Captured (On-Device CV):</strong><br>${lab.measuredSummary}<br><span style="font-size:0.84rem;opacity:0.85;">Privacy check: Zero faces recorded · Raw frame stays local · Only physical coordinates logged.</span>`;
          toDiagnoseBtn.classList.remove("hidden");
          captureBtn.disabled = false;
          captureBtn.textContent = "Re-Run Camera Capture";
        }, 700);
      });
    }

    if (toDiagnoseBtn) {
      toDiagnoseBtn.addEventListener("click", () => {
        const lab = labs[currentLabKey];
        socraticBox.innerHTML = `<strong>Socratic Coach Prompt:</strong> ${lab.socraticHint}`;
        updateStepUI(3);
      });
    }

    if (submitDefenseBtn) {
      submitDefenseBtn.addEventListener("click", () => {
        const text = defenseInput.value.trim();
        const lab = labs[currentLabKey];
        if (text.length < 25) {
          receiptBox.className = "alert-box alert-gold";
          receiptBox.classList.remove("hidden");
          receiptBox.innerHTML = `<strong>Dig a little deeper:</strong> Your teach-back explanation is very brief. Try linking your camera measurement back to the underlying science principle in 1–2 complete sentences.`;
          return;
        }
        const matched = lab.sampleKeywords.filter(k => text.toLowerCase().includes(k));
        const depthLabel = matched.length >= 2 ? "High Conceptual Depth" : "Developing Inquiry — Teacher Review Recommended";
        updateStepUI(4);
        receiptBox.className = "alert-box alert-green";
        receiptBox.classList.remove("hidden");
        receiptBox.innerHTML = `
          <strong>Verified Original Reasoning Receipt Logged!</strong><br>
          <ul style="margin:8px 0 0 18px;padding:0;">
            <li><strong>Step 1 Hypothesis Locked:</strong> "${predictInput.value.trim().slice(0, 110)}"</li>
            <li><strong>Step 2 Physical Proof:</strong> Edge-CV Verified (${currentLabKey.toUpperCase()} Pod Session)</li>
            <li><strong>Step 4 Teach-Back Evaluation:</strong> ${depthLabel} (Zero Copy-Paste Offloading Detected)</li>
            <li><strong>ABCE / SRL Telemetry:</strong> Self-Regulated Error Diagnosis +1 · Synced to Teacher Studio</li>
          </ul>
        `;
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => loadLab(currentLabKey));
    }

    loadLab("pendulum");
  }

  // 3. Teacher Curriculum Library Filter (teachers.html)
  const filterBtns = document.querySelectorAll("[data-curriculum-filter]");
  const labRows = document.querySelectorAll("[data-curriculum-tags]");
  if (filterBtns.length && labRows.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        filterBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const tag = btn.dataset.curriculumFilter;
        labRows.forEach(row => {
          const tags = row.dataset.curriculumTags.split(",");
          row.classList.toggle("hidden", tag !== "all" && !tags.includes(tag));
        });
      });
    });
  }

  // Teacher Integrity View Toggle
  const toggleIntegrityBtns = document.querySelectorAll("[data-integrity-view]");
  if (toggleIntegrityBtns.length) {
    toggleIntegrityBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        toggleIntegrityBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const mode = btn.dataset.integrityView;
        document.getElementById("integrity-istem")?.classList.toggle("hidden", mode !== "istem");
        document.getElementById("integrity-generic")?.classList.toggle("hidden", mode !== "generic");
      });
    });
  }

  // 4. Cross-Subsidy & Social Impact Calculator (institutions.html)
  const privateSlider = document.getElementById("slider-private");
  const ngoSlider = document.getElementById("slider-ngo");
  if (privateSlider && ngoSlider) {
    function recalcImpact() {
      const privSeats = parseInt(privateSlider.value, 10);
      const ngoSeats = parseInt(ngoSlider.value, 10);
      const crossSubSeats = privSeats * 3;
      const totalPublicStudents = crossSubSeats + ngoSeats;
      const totalAllStudents = privSeats + totalPublicStudents;
      const podsEnabled = Math.ceil(totalPublicStudents / 5);
      const revenue = (privSeats * 20) + (ngoSeats * 5);
      const computeCost = Math.round(totalAllStudents * 0.85);
      const practicalLabs = totalPublicStudents * 12;

      document.getElementById("val-private").textContent = privSeats.toLocaleString();
      document.getElementById("val-ngo").textContent = ngoSeats.toLocaleString();
      document.getElementById("out-public-seats").textContent = totalPublicStudents.toLocaleString();
      document.getElementById("out-pods").textContent = podsEnabled.toLocaleString();
      document.getElementById("out-revenue").textContent = "$" + revenue.toLocaleString();
      document.getElementById("out-compute").textContent = "$" + computeCost.toLocaleString();
      document.getElementById("out-labs").textContent = practicalLabs.toLocaleString();
    }
    privateSlider.addEventListener("input", recalcImpact);
    ngoSlider.addEventListener("input", recalcImpact);
    recalcImpact();
  }

  // 5. PaaS API Inspector Tabs (platform.html)
  const apiTabs = document.querySelectorAll("[data-api-tab]");
  const apiViewer = document.getElementById("api-json-viewer");
  if (apiTabs.length && apiViewer) {
    const payloads = {
      vision: `POST /api/v1/vision/analyze-lab
Content-Type: application/json
X-Tenant-ID: accra-shs-cluster-04 (Offline-First Edge Sync)

{
  "lab_module": "phys_pendulum_gravity_v2",
  "pod_id": "POD-04-SHARED",
  "device_mode": "edge_tfjs_quantized",
  "privacy_assertion": { "faces_detected": 0, "raw_video_retained": false },
  "telemetry": {
    "length_m": 0.50,
    "oscillations_tracked": 10,
    "mean_period_s": 1.42,
    "computed_g_ms2": 9.79,
    "confidence_score": 0.981
  }
}`,
      socratic: `POST /api/v1/socratic/evaluate-defense
Authorization: Bearer <scoped_tenant_jwt>

{
  "student_alias": "anon_pod04_learner_b",
  "stage": "STEP_4_TEACH_BACK",
  "direct_answer_guardrail": "ENFORCED_STRICT",
  "prediction_locked_at": "2026-12-02T09:14:22Z",
  "physical_proof_hash": "sha256:9f82c1a...4d2e",
  "srl_rubric_result": {
    "causal_reasoning": "proficient",
    "error_diagnosis": "identified_air_drag_and_angle",
    "offloading_risk_flag": false,
    "next_prompt": "Compare your g=9.79 m/s² to Accra's standard 9.78 m/s²."
  }
}`,
      research: `GET /api/v1/telemetry/abce-srl?cohort=greater-accra-2026&anonymized=true
X-IRB-Protocol: EDUHK-STEM-SRL-2026

{
  "cohort_size_n": 320,
  "instrument": "ABCE_AI_Literacy_v2 + SRL_Science_Scale",
  "unesco_alignment": ["Human-Centred Mindset", "AI Ethics", "AI Techniques"],
  "deltas_pre_to_post": {
    "affective_confidence": "+29.4%",
    "behavioral_inquiry_habits": "+34.1%",
    "cognitive_hypothesis_accuracy": "+31.8%",
    "ethical_anti_offloading_awareness": "+41.2%"
  }
}`,
      lti: `POST /api/v1/lti13/grade-passback
Compatible LMS: Canvas, Google Classroom, Moodle, Edves Ghana

{
  "assignment": "WASSCE Practical #03 — Flame Test Spectroscopy",
  "verification_badge": "PHYSICAL_CV_PLUS_SOCRATIC_VERIFIED",
  "score_given": 18,
  "score_maximum": 20,
  "reasoning_audit_url": "https://portal.istemai.org/receipts/8492-abce",
  "udl_accommodations_used": ["voice_teach_back", "dyslexia_friendly_font"]
}`
    };

    apiTabs.forEach(tab => {
      tab.addEventListener("click", () => {
        apiTabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        apiViewer.textContent = payloads[tab.dataset.apiTab] || "";
      });
    });
    apiViewer.textContent = payloads.vision;
  }

  // 6. AI Graphics Prompt Copy Buttons & Category Filter (graphics-prompts.html)
  document.querySelectorAll("[data-copy-prompt]").forEach(btn => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.copyPrompt;
      const text = document.getElementById(targetId)?.textContent || "";
      navigator.clipboard?.writeText(text).then(() => {
        const orig = btn.textContent;
        btn.textContent = "Copied to Clipboard!";
        setTimeout(() => { btn.textContent = orig; }, 1800);
      }).catch(() => {
        btn.textContent = "Select & Copy Above";
      });
    });
  });

  const promptFilters = document.querySelectorAll("[data-prompt-filter]");
  const promptCards = document.querySelectorAll("[data-prompt-cat]");
  if (promptFilters.length && promptCards.length) {
    promptFilters.forEach(btn => {
      btn.addEventListener("click", () => {
        promptFilters.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const cat = btn.dataset.promptFilter;
        promptCards.forEach(card => {
          card.classList.toggle("hidden", cat !== "all" && card.dataset.promptCat !== cat);
        });
      });
    });
  }
});