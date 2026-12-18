// Project data with full details for individual project pages
export interface ProjectGalleryItem {
  src: string;
  caption: string;
}

export interface Project {
  id: number;
  title: string;
  subtitle?: string;
  description: string;
  image?: string; // Optional: cards show the title's first letter when missing
  architectureImage?: string;
  gallery?: ProjectGalleryItem[];
  galleryTitle?: string;
  tags: string[];
  github?: string;
  live?: string;
  liveLabel?: string; // Button text for the live link (defaults to "Live Demo")
  video?: string;
  videoOrientation?: "portrait" | "landscape";
  fullDescription?: string;
  highlight?: string;
  features?: string[];
  techDetails?: string[];
}

export const projects: Project[] = [
  {
    id: 6,
    title: "RiskGuard",
    description: "Return-risk decisioning platform for e-commerce. Scores each order's calibrated return probability in real time, explains it with SHAP, and recommends verification at a cost-optimal threshold.",
    image: "/projects/riskguard.jpg",
    tags: ["Python", "FastAPI", "LightGBM", "SHAP", "Next.js", "SQLite"],
    github: "https://github.com/Hemanthraj09/RiskGuard",
    highlight: "Built for the Razorpay AI Buildathon 2026 (Track 02): a working detector, verifier, or responder for one class of loss, judged on honest precision and recall from a held-out test set.",
    fullDescription: "Every returned e-commerce order costs money twice: once in fulfillment and again in reverse logistics. RiskGuard predicts, at the moment an order is placed, a calibrated probability that it will be returned, using the order's category, payment mode, value, delivery tier, and the customer's own purchase history. It then recommends accepting the order normally or flagging it for verification, using a cost-based threshold instead of an arbitrary 0.5 cutoff.\n\nThe data is split chronologically into train, validation, and test sets (65/15/20). The model trains on train, calibration and threshold selection happen on validation, and the threshold is frozen before the test set is ever touched. On the held-out test set the model reaches 0.812 ROC-AUC (95% CI 0.789–0.833) against a Bayes-optimal ceiling of 0.818, capturing about 98% of the achievable signal, and saves ₹43,521 per 1,000 orders compared with flagging nothing.\n\nRiskGuard only recommends. It never blocks, denies, or refunds an order; every decision is made and logged by a human analyst.",
    features: [
      "Real-time scoring of each order's calibrated return probability and risk band",
      "Top-5 SHAP explanations and a rule-based suggested action for every order",
      "Cost-optimal threshold that recomputes live as friction, return, and review costs change",
      "Model Performance page with ROC and PR curves, calibration (Brier/ECE), lift, confusion matrix, segment breakdown, and bootstrap CIs",
      "Simulation Console that streams fresh synthetic orders to the dashboard, with a risk-shift slider",
      "Human-in-the-loop verifier: analysts confirm or flag orders, recorded as an audit trail",
      "Benchmarked against a COD + fashion heuristic (about 17% costlier) and logistic regression"
    ],
    techDetails: [
      "LightGBM (100 trees, depth 3, L1/L2 regularized) with isotonic calibration",
      "SHAP TreeExplainer for per-order explanations",
      "FastAPI backend with server-sent events; /score p95 latency of about 30 ms",
      "SQLite store for order history and analyst decisions",
      "Next.js (App Router), React, and Tailwind CSS dashboard",
      "Shared feature module and a pytest suite guarding train/serve parity"
    ]
  },
  {
    id: 9,
    title: "Project HALO",
    subtitle: "Hazard and Life Observation",
    description: "Hazard and Life Observation — dual-strap ESP32 & LoRa wearable system that tracks first-responder vitals, falls, toxic gas, and GPS in real time on a live command dashboard.",
    image: "/projects/halo.jpg",
    galleryTitle: "Hardware Prototype",
    gallery: [
      {
        src: "/projects/halo-hardware-all.jpg",
        caption: "Complete HALO hardware prototype — LoRa gateway (left), chest strap (center), and arm strap (right)"
      },
      {
        src: "/projects/halo-chest-strap.jpg",
        caption: "Chest strap — ESP32, NEO-6M GPS, MQ7 CO & MQ135 gas sensors, and 433 MHz LoRa RA-02"
      },
      {
        src: "/projects/halo-arm-strap.jpg",
        caption: "Arm strap — ESP32, MPU6050 IMU, BME280 environmental sensor, and tethered MAX30102 HR/SpO₂ sensor"
      }
    ],
    tags: ["ESP32", "LoRa", "Python", "FastAPI", "React", "Firebase"],
    github: "https://github.com/Hemanthraj09/Project-HALO",
    highlight: "Patent Pending (Application in Process) — Custom dual-strap wearable IoT and LoRa telemetry architecture for real-time first-responder hazard and life observation.",
    fullDescription: "Project HALO (Hazard and Life Observation) is an end-to-end wearable telemetry and command platform built to monitor first-responder teams in real time. Each responder wears two custom ESP32 straps — an arm strap measuring heart rate, SpO₂, ambient temperature, humidity, motion, and falls, and a chest strap measuring carbon monoxide, air quality, and GPS coordinates. The arm strap streams compact 60-byte binary packets to the chest strap over ESP-NOW every second (and immediately on a confirmed fall), and the chest strap merges the payload into a 62-byte 433 MHz LoRa packet transmitted to a USB command-post gateway.\n\nThe firmware is engineered for field fault tolerance: a custom 50 Hz band-pass beat detector with motion gating and quality scoring for MAX30102 HR/SpO₂, multi-stage fall confirmation with man-down stillness tracking, HDOP-weighted GPS filtering that cut stationary wander from ~11 m to ~2 m RMS, 3-minute cold-start gas warm-up suppression, and self-healing LoRa radio watchdogs with exponential backoff (1–30 s) that recover without rebooting. On the command PC, a FastAPI backend auto-detects the gateway serial port, computes heat index, heart-rate-estimated core temperature, physiological strain index (PSI), 15-minute CO time-weighted averages, and LoRa packet loss, and drives a P0 (MAYDAY) / P1 (WARNING) / P2 (NOMINAL) alert state machine.\n\nTelemetry, alert transitions, geo-tagged hazard zones, and per-minute and per-session summaries stream through Firebase Realtime Database to the HALO Command React dashboard. Commanders get live responder cards, an operational Leaflet map with hazard layers and smoothed trails, deep-dive vitals/environment/movement/device tabs, a filterable P0/P1 alert log, light/dark modes, and a dedicated Analytics view tracking HR zones, strain, heat, CO exposure, and HR recovery — alongside a multi-responder shift simulator for hardware-free testing.",
    features: [
      "Dual-strap ESP32 architecture: arm strap (MPU6050, BME280, MAX30102) over ESP-NOW to chest strap (NEO-6M GPS, MQ7, MQ135, LoRa RA-02)",
      "Priority-adaptive 433 MHz LoRa binary telemetry (62-byte packets every 1 s on P0 MAYDAY, 2 s otherwise, with instant priority escalation)",
      "Custom 50 Hz band-pass PPG beat detector with motion gating and multi-criteria fall detection (impact/free-fall + stillness + orientation change)",
      "Self-healing communication layer with 2 s radio health checks, 1–30 s backoff re-init, automatic serial reconnection, and 20 s LINK LOST detection",
      "Physiological and hazard engine computing heat index, estimated core temperature, PSI, 15-min CO TWA, and NIOSH/ACGIH/NWS-aligned P0/P1 alerts",
      "HDOP-weighted stationary GPS averaging (cutting wander from ~11 m to ~2 m RMS) with accuracy rings, smoothed trails, and geo-tagged hazard zones",
      "HALO Command React dashboard with live responder cards, Leaflet operational map, 5-tab responder deep-dive, filterable alert log, and light/dark themes",
      "Dedicated Analytics view (HR zones, training load, strain, heat & CO exposure, HR recovery) and a 30-minute shift simulator for end-to-end testing"
    ],
    techDetails: [
      "Hardware: 3× ESP32 Dev Modules, MPU6050 IMU, MAX30102 PPG, BME280, NEO-6M GPS, MQ7 (CO), MQ135 (AQ), LoRa RA-02 (433 MHz, SF9, 125 kHz), TP4056 + MT3608 Li-ion power",
      "Firmware: C++ / Arduino-ESP32 with packed binary ESP-NOW (60 B) and LoRa (62 B) v2 packet protocols and TX-only radio power save",
      "Backend: Python, FastAPI, Uvicorn, PySerial (auto-detected CP210x/CH340/FTDI gateway), and Firebase Admin SDK",
      "Database: Firebase Realtime Database storing live state, readings, alert lifecycles, map hazards, and per-minute/per-session analytics",
      "Frontend: React 18, Leaflet / React-Leaflet operational maps, Recharts telemetry & analytics charts, and Lucide icons",
      "Testing: Built-in multi-responder HTTP /ingest shift simulator exercising every alert rule, hazard layer, and analytics chart"
    ]
  },
  {
    id: 3,
    title: "Visual Document Q&A",
    description: "RAG-powered document Q&A system with a local LLM and interactive topic graph. Upload PDFs or paste text to ask natural language questions with context-aware streamed responses.",
    image: "/projects/document-qa.png",
    tags: ["Python", "FastAPI", "Ollama", "ChromaDB", "RAG", "D3.js"],
    github: "https://github.com/Hemanthraj09/Document-Q-A.git",
    video: "/projects/videos/document-qa.mp4",
    fullDescription: "A document Q&A system built on a fully local RAG pipeline. PDFs are parsed with PyMuPDF using font-size heading detection, chunked, embedded with all-MiniLM-L6-v2, and stored in ChromaDB. Questions retrieve the top-5 chunks and stream responses from Ollama phi3 via SSE.\n\nA Concept Importance Engine scores each term using TF-IDF frequency, distribution across document sections, heading weight, and PageRank over a co-occurrence graph — driving a D3.js topic graph rendered instantly. A background LLM pass handles entity normalization and deduplication, merging refined concepts into the graph without blocking the user.\n\nRuns fully locally. Not hosted publicly due to hardware requirements (RTX 4050, 6GB VRAM).",
    features: [
      "PDF upload with font-size heading detection (H1/H2/H3)",
      "Streaming RAG chat via SSE with conversation history",
      "Topic-aware retrieval re-ranking",
      "D3.js force-directed topic graph with Core / Supporting / Minor tiers",
      "4-signal composite importance score (TF-IDF, spread, heading, PageRank)",
      "Async LLM entity normalization with fullscreen graph view",
      "On-demand AI document summary"
    ],
    techDetails: [
      "FastAPI + Uvicorn for REST API and SSE streaming",
      "Ollama phi3 — local LLM, ~12 tok/s on RTX 4050 (6GB VRAM)",
      "all-MiniLM-L6-v2 for embeddings, ChromaDB for vector search",
      "scikit-learn TF-IDF + NetworkX PageRank on co-occurrence graph",
      "PyMuPDF for PDF extraction and heading detection",
      "D3.js for force-directed graph and bar chart",
      "Vanilla HTML/CSS/JS frontend"
    ]
  },
  {
    id: 5,
    title: "Tether",
    description: "Social accountability app for friend groups. Log daily work, keep streaks, compete on a live leaderboard, back logs with photo proof, and sync LeetCode solves automatically, all on Android.",
    image: "/projects/tether.png",
    tags: ["Kotlin", "Android", "Firebase", "Firestore", "MVVM", "WorkManager"],
    github: "https://github.com/Hemanthraj09/Tether",
    live: "https://github.com/Hemanthraj09/Tether/releases/latest",
    liveLabel: "Download APK",
    video: "/projects/videos/Tether-demo.mp4",
    videoOrientation: "portrait",
    fullDescription: "Tether is a social accountability app built for people who work better with a little competition.\n\nCreate a group of up to six friends, pick a goal (study, coding, gym, reading, work, or habits), and show up every day. Log what you did, build your streak, and watch the leaderboard tell the truth about who's actually putting in the work.\n\nBack a log with a photo and let your friends approve it or call it out. Compare what you said you'd do this week with what you actually did. In coding groups, LeetCode solves sync on their own and count toward streaks and rankings.\n\nNudge friends who've gone quiet. Run focused sessions with the built-in timer. Watch your heatmap fill up, one logged day at a time.\n\nNo noise. Just you, your crew, and the grind.",
    features: [
      "Real-time leaderboard (Today / This Week) that resets daily at midnight",
      "Per-group streaks with pace indicators",
      "Stopwatch and Pomodoro focus timer that stays accurate through screen-off, process death, and reboots",
      "Photo proof on logs (optional or required per group), with approve/doubt reactions from friends",
      "LeetCode connected account: verified solves sync automatically, credit streaks, and can rank coding groups",
      "Said vs. Did: weekly targets per focus area compared against hours actually logged",
      "Nudges and a live group activity feed",
      "GitHub-style yearly heatmap, switchable to LeetCode solves",
      "Invite-code based group joining, max 6 members"
    ],
    techDetails: [
      "Kotlin + XML + View Binding, single-Activity with Navigation Component",
      "MVVM with repositories and a pure-Kotlin domain layer; Coroutines, Flow, and StateFlow",
      "Firebase Auth (Email/Password + Google Sign-In) and Firestore with cache-first real-time listeners",
      "Atomic batch writes for logging, enforced by security rules with 97 emulator tests",
      "Foreground service running a timestamp-based timer state machine",
      "WorkManager background sync with LeetCode's GraphQL API, with Remote Config hot-fixes and a kill switch",
      "On-device photo compression, stored in Firestore to stay on Firebase's free plan",
      "87 JVM unit tests and GitHub Actions CI that builds signed release APKs"
    ]
  },
  {
    id: 7,
    title: "Redpen",
    description: "Local-first Class 10 maths tutor. Reads handwritten work verbatim, verifies every step symbolically with SymPy, and guides self-repair with counterexample probes without spoiling answers.",
    image: "/projects/redpen.png",
    architectureImage: "/projects/redpen-architecture.png",
    tags: ["Python", "SymPy", "FastAPI", "Ollama", "React", "TypeScript"],
    github: "https://github.com/Hemanthraj09/Redpen",
    highlight: "Built as a buildathon project for Seekho — a local-first Class 10 maths tutor that verifies handwritten steps symbolically and guides self-repair without spoiling answers.",
    fullDescription: "Most AI homework tools ignore what a student actually wrote and print a finished solution to copy. Redpen works like a teacher reviewing a notebook: a Class 10 student uploads a photo of a question and their handwritten attempt, confirms or edits the verbatim transcription side-by-side with live KaTeX previews, and lets SymPy verify every step in order to locate the first line that breaks.\n\nSymPy is the sole correctness authority — the local multimodal model (Ollama qwen3.5:4b) never grades maths. Every step transition, reason code, right-triangle/statistics/probability check, counterexample witness, and final-root substitution runs deterministically inside a 3-second bounded worker process, while unparseable or timed-out lines yield an explicit uncertain state rather than a false flag. When a line breaks, Redpen circles it in red ink and guides the student through a reply-driven 5-rung hint ladder (Locate, Concept, Probe, Reframe, Reveal) built around SymPy-computed counterexamples, with least-knowledge prompting and a deterministic leak checker ensuring answers are never spoiled before the final rung.\n\nEverything runs locally on 127.0.0.1 with zero cloud API keys, keeping handwritten photos on-device and degrading gracefully to templated hints if Ollama is offline. Verified with 219 offline pytest tests (including a symbolic-equivalence mutation guard) and exercised across 21 handwritten notebook test cases covering quadratics, cubics, radicals, trigonometry, right-triangle proofs, statistics, and probability.",
    features: [
      "Verbatim handwriting transcription with side-by-side Confirm/Edit screen, live KaTeX preview, pre-upload photo rotation, and one-click stacked-fraction merging",
      "Deterministic SymPy verification across one-variable equations, algebraic and trig expressions, right-triangle proofs, statistics, and probability",
      "First-class uncertain outcome for timeouts, illegible handwriting, or unsupported setup lines so valid work is never falsely flagged",
      "Animated red-pen circle highlighting the first broken step on a teacher-notebook workspace",
      "Reply-driven 5-rung hint ladder (R1–R5) with SymPy-generated counterexample probes using small integers or standard angles",
      "Two-layer anti-spoiler guard combining least-knowledge prompting with a deterministic post-generation leak checker and offline template fallbacks",
      "Step-by-step repair continuation and final-answer substitution check that catches extraneous roots"
    ],
    techDetails: [
      "Python, FastAPI, Uvicorn, and Pydantic v2 serving the API and static frontend on a single local port",
      "SymPy (solveset, continuous_domain, trigsimp, equals, Rational) running inside a 3-second spawned worker process",
      "Local Ollama (qwen3.5:4b) isolated behind a single LLM client boundary with strict JSON-schema output and SHA-256 image caching",
      "Pillow preprocessing with EXIF orientation normalization and 1600 px RGB JPEG downscaling",
      "React 19, TypeScript, Vite 7, Tailwind CSS, Framer Motion, KaTeX, and bundled local Fontsource fonts",
      "219 offline pytest tests using FastAPI TestClient and FakeLLM, plus a smoke-test eval harness over 21 handwritten photos"
    ]
  },
  {
    id: 8,
    title: "Amazon ML'26",
    description: "Multi-country business entity resolution for Amazon ML Challenge 2026 (Rank 677). Combines IDF blocking, two-stage LightGBM, a multilingual cross-encoder, and exact expected-F0.5 selection.",
    image: "/projects/amazon-ml-2026.png",
    tags: ["Python", "LightGBM", "Cross-Encoder", "RapidFuzz", "Entity Resolution", "NLP"],
    github: "https://github.com/Hemanthraj09/Genovate-Amazon-ML-26",
    highlight: "Ranked #677 (Top 1,000 shortlisted) in the Amazon ML Challenge 2026 (72-hour hackathon on Unstop) with a public leaderboard macro F0.5 of 0.984083 — built by Team Genovate (Hemanth Raj, Kushal K V, Ayush Khanuja).",
    fullDescription: "Built in 72 hours for the Amazon ML Challenge 2026 (25–27 September 2026), this system resolves noisy business records across three identifier-free sources spanning over 10M training and 10M test records. For each deduplicated reference entity in Source 1, the pipeline predicts every matching record from Sources 2 and 3 under macro F0.5 scoring — where precision is weighted twice as much as recall and a single false match on a singleton entity costs a full point. Test also introduces France as an unseen country alongside the US and India, alongside typos, legal-form swaps, DBA aliases, Indic-script transliteration, missing addresses, and look-alike decoys.\n\nOur pipeline runs country-agnostic normalisation (including a 1,347-word Indic transliteration dictionary learned from training pairs), per-country IDF-weighted blocking retrieving the top 12 candidates per record (30M test pairs with 0.9855 validation recall and a 0.9955 oracle ceiling), and a two-stage LightGBM stack: 56 lexical, TF-IDF, core-address, house-number, and ambiguity features in Stage 1 followed by 28 record-margin and sibling-agreement context features in Stage 2. Averaging five model sets trained across test-shaped and anchored-decoy validation worlds, we then fine-tuned intfloat/multilingual-e5-small (118M parameters, MIT) on an RTX 4050 laptop GPU as a cross-encoder over the 1.38M uncertain pairs (tree probabilities in 0.01–0.99), delivering our largest single leaderboard jump (+0.003 F0.5).\n\nDiagnostic analysis showed that test has roughly twice the look-alike decoy density per entity as train and zero orphan records, leading to an anchored-decoy validation world and per-country odds calibration (US/India × 0.35, France × 0.6). Finally, each record is assigned to its highest-probability entity and each entity's match set is selected by maximising exact expected F0.5 via Poisson-binomial dynamic programming — taking our score from a 0.976553 baseline to 0.984083 on the public leaderboard (Rank 677, shortlisted in the Top 1,000 teams).",
    features: [
      "Country-agnostic normalisation with learned per-country address maps and a 1,347-word Indic transliteration dictionary covering 96% of test Indic tokens",
      "IDF-weighted multi-key blocking (name tokens, bigrams, compact names, 4-char prefixes, truncated house numbers, and cross keys) generating 30M test pairs with 0.9955 oracle F0.5",
      "Two-stage LightGBM architecture combining 56 lexical and address pair features with 28 record-competition and sibling-agreement context features",
      "Test-shaped and anchored-decoy validation worlds matching test index size and 2× decoy density, ensembled across 5 distinct model sets",
      "Fine-tuned intfloat/multilingual-e5-small (118M) cross-encoder blended on uncertain pairs (0.01–0.99), lifting leaderboard macro F0.5 by +0.003",
      "Honest cluster-grouped 4-fold out-of-fold validation (fixing a +0.004 OOF leak) plus diagnostic probes isolating unseen France performance",
      "Per-country decoy-density odds correction and exact expected-F0.5 prefix selection using Poisson-binomial dynamic programming"
    ],
    techDetails: [
      "Python end-to-end pipeline over Parquet tables, reproducible via run_final.sh within a 16 GB RAM budget",
      "LightGBM (4-fold cluster-grouped CV) for Stage-1 pair scoring and Stage-2 context stacking across 5 model sets",
      "intfloat/multilingual-e5-small (MIT, 118M params) fine-tuned on a 6 GB RTX 4050 laptop GPU with frozen word embeddings and OOM guards",
      "RapidFuzz (ratio, token-sort, token-set, partial, Jaro–Winkler, Levenshtein) and char-3-gram / word TF-IDF cosine similarity",
      "Logistic-regression probability blending and exact Poisson-binomial dynamic programming for expected-F0.5 set selection",
      "Zero external data, APIs, or geocoding — compliant with MIT/Apache-2.0 and ≤8B parameter rules"
    ]
  },
  {
    id: 2,
    title: "YouTube Data Analytics",
    description: "Big Data pipeline and interactive dashboard analyzing 4.26M+ YouTube trending records (5.5 GB) across 113 countries with Apache Spark, Parquet, and Spark MLlib view forecasting.",
    image: "/projects/youtube-analytics.png",
    tags: ["Python", "PySpark", "Spark MLlib", "Streamlit", "Parquet", "Plotly"],
    github: "https://github.com/Hemanthraj09/Youtube-data-Analytics",
    live: "https://hemanthraj09-youtube-data-analytics.streamlit.app",
    video: "/projects/videos/youtube-analytics.mp4",
    fullDescription: "Trending YouTube datasets at scale are surprisingly tricky to analyze honestly. The raw dataset spans 5.5 GB and 4.26M+ trending entries across 113 countries (Oct 2023 – Nov 2025), which is too large for a normal web app to load directly — and naive shortcuts cause misleading numbers, like double-counting a viral video's views in every country it trends in or letting global hits drown out local trends. The goal was to build a fast, accurate dashboard over the full dataset and add a reliable way to forecast how trending videos will perform over the next 1 to 3 days.\n\nI built an Apache Spark (PySpark) pipeline that cleans the full 5.5 GB dataset into Parquet in a single pass and pre-computes exact country, language, rank, and channel metrics, paired with a balanced 50K-row sample for instant cross-filtering in Streamlit. Views are deduplicated per unique video, regional language tags (like en-US, en-GB, and en-IN) can be grouped cleanly, and users can compare global reach against local-only performance. On top of that, I built a Spark MLlib forecasting pipeline trained strictly on past data to predict both whether a video stays trending and how many views it will gain next.\n\nThe result is a 4-tab interactive dashboard backed by exact 4.26M-record metrics and zero corrupt or duplicate rows. On unseen future test dates, the Spark MLlib models cut 1-day median view-count error from 9.6% (no-change baseline) down to 1.6% and 3-day error from 20.5% down to ~4%, predict whether a video stays trending at 0.81 ROC-AUC, and surface 90% confidence intervals alongside an interactive Forecast Explorer — all verified by 11 automated tests.",
    features: [
      "Processes 5.5 GB (4.26M+ trending records) in PySpark into Parquet, showing exact full-dataset totals by default and switching to a balanced 50K-row sample when filtering",
      "Interactive world map and country rankings with click-to-filter charts, side-by-side region comparison, and metrics that separate global viral hits from local trends",
      "Language and daily rank-tier breakdowns with a toggle to group regional locales (en-US, en-GB, en-IN → English) and compare #1 hits against lower ranks",
      "Deduplicated top videos and channels leaderboards with search, clickable YouTube links, monthly trend charts, shareable filter URLs, and CSV download",
      "1-day and 3-day Spark MLlib view-growth forecasting comparing Random Forest and Gradient Boosted Trees (1.6% median error at 1 day, ~4% at 3 days)",
      "Trending persistence classifier predicting whether a video stays on the chart 1–3 days ahead (0.81 ROC-AUC)",
      "Interactive Forecast Explorer with 90% confidence bands, top feature drivers, and error breakdowns on unseen future dates"
    ],
    techDetails: [
      "Apache Spark (PySpark) and Parquet for 5.5 GB ingestion, cleaning, and full-dataset aggregations",
      "Spark MLlib (Random Forest and Gradient Boosted Trees) for view-growth forecasting and trending persistence",
      "Time-ordered train/calibration/test splits with leakage-free features and 90% confidence intervals",
      "Streamlit and Plotly for the 4-tab interactive dark-theme dashboard with click-to-filter charts",
      "Pandas and NumPy for interactive sample filtering and transformations",
      "PyTest suite (11 tests) checking data cleaning, view deduplication, zero future leakage, and app rendering"
    ]
  },
  {
    id: 1,
    title: "AV Sync Detection",
    description: "Deep learning system for detecting audio-visual synchronization issues using SyncNet architecture. Analyzes lip movements and speech patterns to identify dubbing mismatches.",
    image: "/projects/av-sync-detection.png",
    tags: ["Python", "Deep Learning", "SyncNet", "Computer Vision"],
    github: "https://github.com/R-V-Abhishek/Syncnet_FCN.git",
    video: "/projects/videos/av-sync-detection.mp4",
    highlight: "This project was developed as a solution to a problem statement given by AMAGI, a leading media technology company.",
    fullDescription: "It implements a deep learning-based audio-visual synchronization detection system using the SyncNet architecture. The system analyzes video content to detect lip-sync errors and dubbing mismatches by comparing audio signals with visual lip movements. It uses a Fully Convolutional Network (FCN) approach to process video frames and audio spectrograms, generating synchronization confidence scores that indicate whether the audio and video are properly aligned.",
    features: [
      "Detects lip-sync errors in video content with high accuracy",
      "Uses SyncNet FCN architecture for temporal alignment analysis",
      "Processes both audio waveforms and video frames simultaneously",
      "Generates frame-by-frame synchronization confidence scores",
      "Identifies dubbing mismatches in movies and TV shows",
      "Supports batch processing of multiple video files"
    ],
    techDetails: [
      "Python for core development",
      "PyTorch/TensorFlow for deep learning implementation",
      "SyncNet architecture with FCN modifications",
      "OpenCV for video frame extraction",
      "Librosa for audio processing and spectrogram generation",
      "NumPy for numerical computations"
    ]
  },
  {
    id: 4,
    title: "Twitter Sentiment Analysis",
    description: "End-to-end ML pipeline for sentiment analysis trained on 1.6M tweets. Features Logistic Regression with TF-IDF vectorization for real-time positive/negative classification.",
    image: "/projects/twitter-sentiment.png",
    tags: ["Python", "Scikit-learn", "NLTK", "Streamlit", "ML"],
    github: "https://github.com/Hemanthraj09/Twitter-Sentiment-analysis.git",
    live: "https://twitter-sentiment-analysis-p3ycuj5h9prjaqbtysahpa.streamlit.app/",
    video: "/projects/videos/twitter-sentiment.mp4",
    fullDescription: "An end-to-end machine learning pipeline for Twitter sentiment analysis. The project began with exploratory data analysis on the Sentiment140 dataset (1.6 million tweets) in a Jupyter notebook, where data patterns, text characteristics, and preprocessing techniques were analyzed. Following this analysis, a production-ready sentiment analyzer was built that classifies text into positive or negative sentiments using a Logistic Regression model with TF-IDF vectorization.",
    features: [
      "End-to-end ML pipeline: From raw tweet data exploration to trained model deployment",
      "Real-time sentiment prediction: Interactive web interface for instant text classification",
      "Binary sentiment classification: Positive/Negative detection with confidence scores",
      "Comprehensive text preprocessing: @mention removal, URL cleaning, stopword filtering, and Porter stemming",
      "Model transparency: See how text is processed before prediction",
      "Sample text testing: Pre-loaded examples for quick demonstrations"
    ],
    techDetails: [
      "ML/Data: Pandas, NumPy, Scikit-learn",
      "NLP: NLTK (Tokenization, Stemming, Stopwords)",
      "Vectorization: TF-IDF (5,000 features, unigrams + bigrams)",
      "Model: Logistic Regression with L2 regularization",
      "Web App: Streamlit",
      "Visualization: Matplotlib, Seaborn"
    ]
  },
];
