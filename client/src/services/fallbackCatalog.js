export const FALLBACK_SETTINGS = {
  brand_name: "EROLITECHNOLOGIES",
  brand_tagline: "Technology That Moves Your Business Forward.",
  brand_status_notice: "Independent technology services brand · Harare, Zimbabwe",
  founder_name: "Erol Taonga Mbire",
  business_location: "Harare, Zimbabwe",
  contact_email: import.meta.env.VITE_CONTACT_EMAIL || "eroltafs@gmail.com",
  whatsapp_number: import.meta.env.VITE_WHATSAPP_NUMBER || "263777617303",
  hero_title: "Ideas into digital solutions that work.",
  hero_subtitle:
    "We design and develop practical software, school systems, websites, and IT solutions that move businesses and schools forward.",
  privacy_summary:
    "We collect only the contact and project details you submit so we can respond to your enquiry or prepare a quotation. We never sell or share your information with third parties."
};

export const FALLBACK_SERVICES = [
  {
    id: 1,
    slug: "school-management-systems",
    title: "School Management Systems",
    category: "Education",
    short_description:
      "Structured systems for student records, fees, attendance, examinations, report cards, and parent communication.",
    full_description:
      "Purpose-designed digital platforms and school administration setups tailored for private schools and colleges in Zimbabwe. Replace scattered spreadsheets and manual receipt books with organised, searchable records.",
    problems_solved: [
      "Disorganised paper student registers and missing files",
      "Time-consuming termly fee reconciliation and manual receipt tracking",
      "Slow end-of-term report card compilation and mark-sheet errors",
      "Delayed communication between school administration and parents"
    ],
    deliverables: [
      "Student admissions and enrolment registry",
      "Fee structure, invoicing and payment history tracking",
      "Attendance and class register workflows",
      "Examination marks entry and formatted report card generation",
      "Staff, subject and timetable organisation"
    ],
    target_customers: "Private primary and secondary schools, colleges, and educational centres",
    icon_name: "GraduationCap",
    is_featured: true
  },
  {
    id: 2,
    slug: "custom-software-development",
    title: "Custom Software Development",
    category: "Software & Web",
    short_description:
      "Tailored desktop and web applications engineered around your exact operational workflow.",
    full_description:
      "When generic off-the-shelf software forces your team into awkward workarounds, we design and build custom applications scoped to your exact data, roles, and reporting needs.",
    problems_solved: [
      "Manual spreadsheet workflows prone to accidental deletion or formula breaks",
      "Disconnected tools requiring double entry across departments",
      "Software subscriptions priced per user that do not match local workflows"
    ],
    deliverables: [
      "Requirements discovery and technical architecture plan",
      "Custom web or desktop application with role-based access",
      "Structured relational database schema and automated backups",
      "User documentation, handover training and support plan"
    ],
    target_customers: "SMEs, schools, clinics, logistics teams, and growing organisations",
    icon_name: "Code2",
    is_featured: true
  },
  {
    id: 3,
    slug: "website-development",
    title: "Website Development",
    category: "Software & Web",
    short_description:
      "Fast, mobile-ready websites and web portals that build trust and turn visitors into genuine enquiries.",
    full_description:
      "Modern, responsive websites designed around clarity, search visibility, and real conversion workflows including WhatsApp integration and structured enquiry forms.",
    problems_solved: [
      "Outdated or non-responsive websites that lose credibility on mobile",
      "No clear way for prospective parents or clients to request quotes",
      "Slow pages or broken contact links that hurt search visibility"
    ],
    deliverables: [
      "Custom responsive UI matching your brand identity",
      "Clear service/admissions pages and enquiry/quotation forms",
      "Technical SEO setup (metadata, sitemap, semantic HTML)",
      "Hosting deployment, SSL guidance and post-launch handover"
    ],
    target_customers: "Private schools, startups, service businesses, and professional practices",
    icon_name: "Globe2",
    is_featured: true
  },
  {
    id: 4,
    slug: "business-management-systems",
    title: "Business Management Systems",
    category: "Software & Web",
    short_description:
      "Practical sales, inventory, invoicing, and daily reporting tools built for growing enterprises.",
    full_description:
      "Software solutions and tailored operational dashboards helping small and medium businesses keep track of stock movement, daily sales, customer records, and quotations.",
    problems_solved: [
      "Unknown stock levels leading to unexpected shortages or over-ordering",
      "Manual invoice and quotation preparation slowing down sales",
      "Lack of daily visibility into sales and pending customer orders"
    ],
    deliverables: [
      "Sales and customer order tracking workflows",
      "Inventory and product catalogue management",
      "Structured quotation and invoice generation",
      "Role-based staff access and exportable summaries"
    ],
    target_customers: "Retail shops, wholesalers, service firms, and growing SMEs",
    icon_name: "ShoppingBag",
    is_featured: true
  },
  {
    id: 5,
    slug: "it-support-and-maintenance",
    title: "IT Support and Maintenance",
    category: "IT & Infrastructure",
    short_description:
      "Reliable computer diagnostics, system upkeep, malware cleanup, and technical assistance.",
    full_description:
      "Hands-on troubleshooting and preventive maintenance to keep school computer labs, office workstations, and business machines running smoothly with minimal downtime.",
    problems_solved: [
      "Slow, crashing, or malware-affected office and lab computers",
      "Lack of consistent backup routines for critical documents",
      "Unexpected hardware or operating system issues interrupting daily work"
    ],
    deliverables: [
      "Hardware and OS diagnostics and performance tuning",
      "Backup setup and data protection recommendations",
      "Printer, peripheral and workstation configuration",
      "Scheduled preventive checks or on-call assistance"
    ],
    target_customers: "Schools, small offices, retail stores, and independent professionals",
    icon_name: "MonitorCog",
    is_featured: true
  },
  {
    id: 6,
    slug: "network-configuration",
    title: "Network Configuration",
    category: "IT & Infrastructure",
    short_description:
      "Dependable office and school local network setup, Wi-Fi coverage planning, and resource sharing.",
    full_description:
      "Structured router, switch, and local area network configuration so staff, classrooms, and administrative offices stay reliably connected and securely segmented.",
    problems_solved: [
      "Unreliable Wi-Fi dead zones across offices or school buildings",
      "Insecure open networks mixing guest and administrative traffic",
      "Inability to reliably share printers or local resources across desks"
    ],
    deliverables: [
      "Router and access point configuration with proper security",
      "Segmented staff, student, and guest wireless networks",
      "Shared printer and local network resource setup",
      "Basic network documentation and password handover"
    ],
    target_customers: "Private schools, offices, co-working spaces, and SMEs",
    icon_name: "Network",
    is_featured: false
  },
  {
    id: 7,
    slug: "software-installation",
    title: "Software Installation",
    category: "IT & Infrastructure",
    short_description:
      "Clean installation, licensing guidance, and configuration of productivity and educational software.",
    full_description:
      "Structured setup of operating systems, office suites, school lab applications, antivirus tools, and line-of-business software with proper configuration.",
    problems_solved: [
      "Misconfigured software installations causing errors or missing drivers",
      "Time wasted setting up multiple school lab or office computers manually",
      "Confusion around updates, compatibility, and clean system environments"
    ],
    deliverables: [
      "Clean OS and productivity software deployment",
      "School computer lab standardisation and setup",
      "Driver, browser, security tool, and printer configuration",
      "Verification checklist after installation"
    ],
    target_customers: "Schools setting up computer labs, offices onboarding new PCs, and individuals",
    icon_name: "HardDriveDownload",
    is_featured: false
  },
  {
    id: 8,
    slug: "graphic-design-and-branding",
    title: "Graphic Design and Branding",
    category: "Design & Advisory",
    short_description:
      "Clean visual identities, promotional materials, social graphics, and branded documents.",
    full_description:
      "Cohesive visual design for flyers, school admissions brochures, logos, letterheads, and digital marketing assets that communicate professionalism.",
    problems_solved: [
      "Inconsistent fonts, colours, and layouts across flyers and documents",
      "Low-resolution graphics that look unprofessional online or in print",
      "Need for clear visual identity before launching a website or campaign"
    ],
    deliverables: [
      "Logo marks, colour palettes, and brand style guides",
      "Admissions flyers, event posters, and digital banners",
      "Social media templates and business card layouts",
      "Print-ready PDF and high-resolution web assets"
    ],
    target_customers: "Schools, startups, events, and small businesses building a consistent identity",
    icon_name: "Palette",
    is_featured: true
  },
  {
    id: 9,
    slug: "technical-consultancy",
    title: "Technical Consultancy",
    category: "Design & Advisory",
    short_description:
      "Clear, practical advice before you invest in software, hardware, or digital infrastructure.",
    full_description:
      "Unbiased technical planning and scoping so your organisation chooses systems that fit its budget, staff capacity, and long-term goals without costly mistakes.",
    problems_solved: [
      "Uncertainty about whether to buy off-the-shelf software or build custom",
      "Paying for oversized hardware or complex tools staff never adopt",
      "Lack of clear technical specifications when requesting vendor quotes"
    ],
    deliverables: [
      "Current workflow and bottleneck assessment",
      "Written system recommendation and phased roadmap",
      "Hardware, hosting, and security baseline checklist",
      "Clear scope definition ready for implementation"
    ],
    target_customers: "School directors, business owners, and managers planning digital upgrades",
    icon_name: "Compass",
    is_featured: false
  }
];

export const FALLBACK_PRODUCTS = [
  {
    id: 1,
    slug: "eroli-school-manager",
    name: "EROLI School Manager",
    category: "Education Management Platform",
    tagline: "Unified student records, fees, attendance, and academic reporting built for private schools.",
    description:
      "EROLI School Manager is currently under active development. It is designed to help private schools manage admissions, termly fee ledgers, daily attendance, examination marks, report cards, staff records, and parent updates in one structured system.",
    features: [
      "Student profiles, class allocation, and guardian records",
      "Termly fee invoicing, payment receipts, and arrears tracking",
      "Daily class attendance and term summaries",
      "Examination marks capture and formatted report card previews",
      "Teacher, subject, and timetable coordination"
    ],
    status: "in_development",
    screenshot_url: null
  },
  {
    id: 2,
    slug: "eroli-business",
    name: "EROLI Business",
    category: "Business Management & POS Concept",
    tagline: "Practical sales, inventory, quotation, and daily financial tracking for SMEs.",
    description:
      "EROLI Business is a planned operations toolkit for small and medium-sized enterprises needing fast counter sales, stock control, customer records, and clear daily summaries without bloated enterprise complexity.",
    features: [
      "Point-of-sale checkout and receipt workflow (planned)",
      "Product catalogue and low-stock alerts (planned)",
      "Customer accounts and quotation tracking (planned)",
      "Daily and monthly sales overview exports (planned)"
    ],
    status: "planned",
    screenshot_url: null
  },
  {
    id: 3,
    slug: "custom-software",
    name: "Custom Software",
    category: "Bespoke Software Engineering",
    tagline: "Purpose-built web and desktop software designed around your exact workflow.",
    description:
      "Need an internal portal, database system, or workflow application tailored specifically to your organisation? We work with you from requirements discovery through to deployment and ongoing support.",
    features: [
      "Requirements analysis and clear project scoping",
      "Modern web or desktop interface tailored to your staff",
      "Secure relational database design and role permissions",
      "Training, handover documentation, and agreed maintenance"
    ],
    status: "available_by_consultation",
    screenshot_url: null
  }
];

export const FALLBACK_PORTFOLIO = [
  {
    id: 1,
    slug: "demo-school-admin-portal",
    title: "Private School Administration & Fee Portal (Demonstration)",
    category: "School Systems",
    description:
      "Demonstration prototype illustrating how a Harare private school can unify student enrolment, termly fee statements, attendance registers, and examination report card previews in a clean web portal.",
    tech_stack: ["React", "Node.js", "Express", "MySQL", "PDF Export"],
    completion_status: "demonstration",
    is_demo: true,
    cover_image_url: null,
    demo_url: "/school-solutions",
    images: []
  },
  {
    id: 2,
    slug: "demo-sme-inventory-pos",
    title: "SME Stock & Quotation Desk (Demonstration)",
    category: "Business Applications",
    description:
      "Demonstration concept showcasing inventory tracking, stock threshold alerts, customer contact records, and formal PDF quotation preparation for a growing retail or service business.",
    tech_stack: ["React", "REST API", "MySQL", "Role-Based Auth"],
    completion_status: "demonstration",
    is_demo: true,
    cover_image_url: null,
    demo_url: "/products",
    images: []
  },
  {
    id: 3,
    slug: "demo-school-web-presence",
    title: "Modern Private School Website & Admissions Funnel (Demonstration)",
    category: "Web Development",
    description:
      "Demonstration layout showing a responsive school website with academic programme highlights, downloadable term calendar structure, and online admissions/tour enquiry submission.",
    tech_stack: ["React", "Vite", "Responsive CSS", "SEO Metadata"],
    completion_status: "demonstration",
    is_demo: true,
    cover_image_url: null,
    demo_url: "/school-solutions",
    images: []
  },
  {
    id: 4,
    slug: "demo-desktop-office-toolkit",
    title: "Local Reception & Records Desktop Utility (Demonstration)",
    category: "Desktop Applications",
    description:
      "Demonstration concept for an offline-capable front-desk record manager designed for clinics, small offices, or reception desks requiring fast local lookup and printable daily logs.",
    tech_stack: ["JavaScript", "Desktop Web Wrapper", "Relational SQL", "Print Templates"],
    completion_status: "demonstration",
    is_demo: true,
    cover_image_url: null,
    demo_url: "/contact",
    images: []
  },
  {
    id: 5,
    slug: "demo-brand-identity-kit",
    title: "Institutional Brand Identity & Admissions Pack (Demonstration)",
    category: "Graphic Design",
    description:
      "Demonstration visual identity showcase presenting coordinated colour palettes, clean typographic hierarchy, social media announcements, and admissions flyer layouts.",
    tech_stack: ["Brand System", "Vector SVG", "Print PDF", "Social Templates"],
    completion_status: "demonstration",
    is_demo: true,
    cover_image_url: null,
    demo_url: "/services",
    images: []
  }
];
