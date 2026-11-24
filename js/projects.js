// ===== VisionXD Digital — Portfolio Projects Data =====
// Add a new project by appending an object here — no new page needed.
const PROJECTS = [
  {
    slug: "fleet-management-platform",
    title: "Fleet Management Platform",
    client: "Global Shipping Line",
    category: "Maritime",
    description: "Crew management, planned maintenance and compliance tracking for a global shipping line.",
    thumbnail: "https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=800&q=60",
    cover: "https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=1600&q=70",
    gallery: [
      "https://images.unsplash.com/photo-1524522173746-f628baad748b?auto=format&fit=crop&w=800&q=60",
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=60",
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=60"
    ],
    technologies: ["React", "Node.js", "PostgreSQL", "Azure", "Power BI"],
    liveUrl: "",
    overview: "A unified fleet management platform for a global shipping line, replacing fragmented spreadsheets and paper-based processes with a single source of truth for crew, vessels and compliance.",
    requirements: "The client needed centralized crew competency records, planned maintenance scheduling across a distributed fleet, regulatory compliance tracking for multiple flag states, and real-time operational visibility for shore-based teams.",
    solution: "We engineered a modular web platform with role-based dashboards for crew managers, technical superintendents and compliance officers. The system integrates vessel telemetry, maintenance workflows and certification tracking into one auditable workflow.",
    results: ["40% reduction in compliance audit preparation time", "Single source of truth for 500+ crew records", "Planned maintenance downtime reduced by 25%"]
  },
  {
    slug: "ai-patient-portal",
    title: "AI Patient Portal",
    client: "Healthcare Network",
    category: "Healthcare",
    description: "Intelligent patient engagement platform with appointment scheduling and health records.",
    thumbnail: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=60",
    cover: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1600&q=70",
    gallery: [
      "https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=800&q=60",
      "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=60",
      "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=800&q=60"
    ],
    technologies: ["React", ".NET Core", "Azure AI", "SQL Server", "FHIR APIs"],
    liveUrl: "",
    overview: "An intelligent patient engagement portal that gives patients secure access to appointments, health records and personalized health guidance — while giving care teams a unified view of every patient.",
    requirements: "The healthcare network needed HIPAA-aligned patient access, intelligent appointment scheduling, secure health record exchange and AI-assisted triage to reduce administrative workload.",
    solution: "We built a secure portal with FHIR-based health record integration, an AI scheduling assistant trained on clinic workflows, and role-based dashboards for clinical and administrative staff.",
    results: ["30% fewer missed appointments", "50% reduction in front-desk scheduling calls", "Patient satisfaction score up 22%"]
  },
  {
    slug: "learning-management-system",
    title: "Learning Management System",
    client: "Education Technology Firm",
    category: "Education",
    description: "Competency-based LMS with certifications, assessments and gamified learning paths.",
    thumbnail: "https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&w=800&q=60",
    cover: "https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&w=1600&q=70",
    gallery: [
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=60",
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=60",
      "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=60"
    ],
    technologies: ["Angular", "Node.js", "MongoDB", "AWS", "Video SDK"],
    liveUrl: "",
    overview: "A competency-based learning management system with certifications, adaptive assessments and gamified learning paths — designed for organizations that measure skill, not just seat time.",
    requirements: "The client needed competency frameworks mapped to certifications, automated assessment scoring, gamification to drive completion rates, and enterprise reporting for HR and L&D teams.",
    solution: "We delivered a modular LMS with competency mapping engines, AI-assisted question generation, badge/leaderboard gamification and a real-time analytics dashboard for administrators.",
    results: ["Course completion rates up 45%", "Certification issuance automated end-to-end", "HR reporting time cut by 60%"]
  },
  {
    slug: "digital-workplace-suite",
    title: "Digital Workplace Suite",
    client: "Enterprise Conglomerate",
    category: "Enterprise",
    description: "Unified employee portal with digital signage, collaboration tools and analytics.",
    thumbnail: "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=800&q=60",
    cover: "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1600&q=70",
    gallery: [
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=60",
      "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=800&q=60",
      "https://images.unsplash.com/photo-1606857521015-7f9fcf423740?auto=format&fit=crop&w=800&q=60"
    ],
    technologies: ["React", "Microsoft 365", "Azure AD", "Power BI", "IoT Displays"],
    liveUrl: "",
    overview: "A unified digital workplace suite combining an employee portal, digital signage network and collaboration tools — giving a large enterprise one consistent digital front door.",
    requirements: "The conglomerate needed a single employee portal integrating Microsoft 365, digital signage across 40+ locations, and analytics on workplace engagement and space utilization.",
    solution: "We built a React-based portal with Azure AD SSO, a signage management console with scheduled content playlists, and Power BI dashboards tracking adoption and space analytics.",
    results: ["85% employee adoption in first quarter", "Signage content updates from days to minutes", "Space utilization insights across 40+ sites"]
  },
  {
    slug: "ai-compliance-platform",
    title: "AI Compliance Platform",
    client: "Financial Services Firm",
    category: "Finance",
    description: "AI-driven compliance monitoring, audit readiness and regulatory reporting for regulated industries.",
    thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=60",
    cover: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1600&q=70",
    gallery: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=60",
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=60",
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=800&q=60"
    ],
    technologies: ["React", "Python", "Azure OpenAI", "PostgreSQL", "Elasticsearch"],
    liveUrl: "",
    overview: "An AI-driven compliance platform that transforms periodic audit panic into continuous monitoring — mapping regulations to controls, scanning documents and flagging risks in real time.",
    requirements: "The firm needed continuous compliance monitoring across multiple jurisdictions, automated evidence collection, AI-assisted regulatory mapping and audit-ready reporting.",
    solution: "We engineered a platform with NLP-based document analysis, a regulatory knowledge graph, automated control testing and one-click audit report generation — all with full evidence trails.",
    results: ["Audit preparation time reduced by 60%", "100% of controls monitored continuously", "Zero findings in last two regulatory exams"]
  },
  {
    slug: "retail-analytics-dashboard",
    title: "Retail Analytics Dashboard",
    client: "Retail Chain",
    category: "Retail",
    description: "Real-time business intelligence platform for a retail chain — sales, inventory and customer insights.",
    thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=60",
    cover: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=70",
    gallery: [
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=60",
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=60",
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=60"
    ],
    technologies: ["React", "Node.js", "MongoDB", "Power BI", "AWS"],
    liveUrl: "",
    overview: "A real-time business intelligence dashboard giving a retail chain unified visibility into sales, inventory and customer behavior across 120+ stores.",
    requirements: "The chain needed real-time sales visibility, inventory optimization alerts, customer segmentation analytics and store-level performance benchmarking.",
    solution: "We built a streaming data pipeline feeding interactive dashboards with drill-down store analytics, inventory forecasting alerts and customer cohort insights.",
    results: ["Stockouts reduced by 30%", "Daily reporting automated across 120 stores", "Merchandising decisions now data-driven"]
  }
];
