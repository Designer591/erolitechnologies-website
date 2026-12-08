-- EROLITECHNOLOGIES Initial Seed Data
-- Note: Admin credentials are seeded via server/src/scripts/seed.js from environment variables.

INSERT INTO site_settings (setting_key, setting_value, description) VALUES
('brand_name', 'EROLITECHNOLOGIES', 'Primary brand name'),
('brand_tagline', 'Technology That Moves Your Business Forward.', 'Official brand tagline'),
('brand_status_notice', 'Independent technology services brand · Harare, Zimbabwe', 'Announcement bar and legal status notice'),
('founder_name', 'Erol Taonga Mbire', 'Founder full name'),
('business_location', 'Harare, Zimbabwe', 'Primary operating city and country'),
('contact_email', 'eroltafs@gmail.com', 'Public enquiry and contact email address'),
('whatsapp_number', '263777617303', 'WhatsApp number in digits-only international format'),
('hero_title', 'Ideas into digital solutions that work.', 'Homepage hero headline'),
('hero_subtitle', 'We design and develop practical software, school systems, websites, and IT solutions that move businesses and schools forward.', 'Homepage hero lead text'),
('privacy_summary', 'We collect only the contact and project details you submit so we can respond to your enquiry or prepare a quotation. We never sell or share your information with third parties.', 'Short privacy notice displayed on forms')
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);

INSERT INTO services (
  slug, title, category, short_description, full_description,
  problems_solved, deliverables, target_customers, icon_name, display_order, is_featured, is_active
) VALUES
(
  'school-management-systems',
  'School Management Systems',
  'Education',
  'Structured systems for student records, fees, attendance, examinations, report cards, and parent communication.',
  'Purpose-designed digital platforms and school administration setups tailored for private schools and colleges in Zimbabwe. Replace scattered spreadsheets and manual receipt books with organised, searchable records.',
  '["Disorganised paper student registers and missing files","Time-consuming termly fee reconciliation and manual receipt tracking","Slow end-of-term report card compilation and mark-sheet errors","Delayed communication between school administration and parents"]',
  '["Student admissions and enrolment registry","Fee structure, invoicing and payment history tracking","Attendance and class register workflows","Examination marks entry and formatted report card generation","Staff, subject and timetable organisation"]',
  'Private primary and secondary schools, colleges, and educational centres',
  'GraduationCap',
  1, 1, 1
),
(
  'custom-software-development',
  'Custom Software Development',
  'Software & Web',
  'Tailored desktop and web applications engineered around your exact operational workflow.',
  'When generic off-the-shelf software forces your team into awkward workarounds, we design and build custom applications scoped to your exact data, roles, and reporting needs.',
  '["Manual spreadsheet workflows prone to accidental deletion or formula breaks","Disconnected tools requiring double entry across departments","Software subscriptions priced per user that do not match local workflows"]',
  '["Requirements discovery and technical architecture plan","Custom web or desktop application with role-based access","Structured relational database schema and automated backups","User documentation, handover training and support plan"]',
  'SMEs, schools, clinics, logistics teams, and growing organisations',
  'Code2',
  2, 1, 1
),
(
  'website-development',
  'Website Development',
  'Software & Web',
  'Fast, mobile-ready websites and web portals that build trust and turn visitors into genuine enquiries.',
  'Modern, responsive websites designed around clarity, search visibility, and real conversion workflows including WhatsApp integration and structured enquiry forms.',
  '["Outdated or non-responsive websites that lose credibility on mobile","No clear way for prospective parents or clients to request quotes","Slow pages or broken contact links that hurt search visibility"]',
  '["Custom responsive UI matching your brand identity","Clear service/admissions pages and enquiry/quotation forms","Technical SEO setup (metadata, sitemap, semantic HTML)","Hosting deployment, SSL guidance and post-launch handover"]',
  'Private schools, startups, service businesses, and professional practices',
  'Globe2',
  3, 1, 1
),
(
  'business-management-systems',
  'Business Management Systems',
  'Software & Web',
  'Practical sales, inventory, invoicing, and daily reporting tools built for growing enterprises.',
  'Software solutions and tailored operational dashboards helping small and medium businesses keep track of stock movement, daily sales, customer records, and quotations.',
  '["Unknown stock levels leading to unexpected shortages or over-ordering","Manual invoice and quotation preparation slowing down sales","Lack of daily visibility into sales and pending customer orders"]',
  '["Sales and customer order tracking workflows","Inventory and product catalogue management","Structured quotation and invoice generation","Role-based staff access and exportable summaries"]',
  'Retail shops, wholesalers, service firms, and growing SMEs',
  'ShoppingBag',
  4, 1, 1
),
(
  'it-support-and-maintenance',
  'IT Support and Maintenance',
  'IT & Infrastructure',
  'Reliable computer diagnostics, system upkeep, malware cleanup, and technical assistance.',
  'Hands-on troubleshooting and preventive maintenance to keep school computer labs, office workstations, and business machines running smoothly with minimal downtime.',
  '["Slow, crashing, or malware-affected office and lab computers","Lack of consistent backup routines for critical documents","Unexpected hardware or operating system issues interrupting daily work"]',
  '["Hardware and OS diagnostics and performance tuning","Backup setup and data protection recommendations","Printer, peripheral and workstation configuration","Scheduled preventive checks or on-call assistance"]',
  'Schools, small offices, retail stores, and independent professionals',
  'MonitorCog',
  5, 1, 1
),
(
  'network-configuration',
  'Network Configuration',
  'IT & Infrastructure',
  'Dependable office and school local network setup, Wi-Fi coverage planning, and resource sharing.',
  'Structured router, switch, and local area network configuration so staff, classrooms, and administrative offices stay reliably connected and securely segmented.',
  '["Unreliable Wi-Fi dead zones across offices or school buildings","Insecure open networks mixing guest and administrative traffic","Inability to reliably share printers or local resources across desks"]',
  '["Router and access point configuration with proper security","Segmented staff, student, and guest wireless networks","Shared printer and local network resource setup","Basic network documentation and password handover"]',
  'Private schools, offices, co-working spaces, and SMEs',
  'Network',
  6, 0, 1
),
(
  'software-installation',
  'Software Installation',
  'IT & Infrastructure',
  'Clean installation, licensing guidance, and configuration of productivity and educational software.',
  'Structured setup of operating systems, office suites, school lab applications, antivirus tools, and line-of-business software with proper configuration.',
  '["Misconfigured software installations causing errors or missing drivers","Time wasted setting up multiple school lab or office computers manually","Confusion around updates, compatibility, and clean system environments"]',
  '["Clean OS and productivity software deployment","School computer lab standardisation and setup","Driver, browser, security tool, and printer configuration","Verification checklist after installation"]',
  'Schools setting up computer labs, offices onboarding new PCs, and individuals',
  'HardDriveDownload',
  7, 0, 1
),
(
  'graphic-design-and-branding',
  'Graphic Design and Branding',
  'Design & Advisory',
  'Clean visual identities, promotional materials, social graphics, and branded documents.',
  'Cohesive visual design for flyers, school admissions brochures, logos, letterheads, and digital marketing assets that communicate professionalism.',
  '["Inconsistent fonts, colours, and layouts across flyers and documents","Low-resolution graphics that look unprofessional online or in print","Need for clear visual identity before launching a website or campaign"]',
  '["Logo marks, colour palettes, and brand style guides","Admissions flyers, event posters, and digital banners","Social media templates and business card layouts","Print-ready PDF and high-resolution web assets"]',
  'Schools, startups, events, and small businesses building a consistent identity',
  'Palette',
  8, 1, 1
),
(
  'technical-consultancy',
  'Technical Consultancy',
  'Design & Advisory',
  'Clear, practical advice before you invest in software, hardware, or digital infrastructure.',
  'Unbiased technical planning and scoping so your organisation chooses systems that fit its budget, staff capacity, and long-term goals without costly mistakes.',
  '["Uncertainty about whether to buy off-the-shelf software or build custom","Paying for oversized hardware or complex tools staff never adopt","Lack of clear technical specifications when requesting vendor quotes"]',
  '["Current workflow and bottleneck assessment","Written system recommendation and phased roadmap","Hardware, hosting, and security baseline checklist","Clear scope definition ready for implementation"]',
  'School directors, business owners, and managers planning digital upgrades',
  'Compass',
  9, 0, 1
)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  category = VALUES(category),
  short_description = VALUES(short_description),
  full_description = VALUES(full_description),
  problems_solved = VALUES(problems_solved),
  deliverables = VALUES(deliverables),
  target_customers = VALUES(target_customers),
  icon_name = VALUES(icon_name),
  display_order = VALUES(display_order),
  is_featured = VALUES(is_featured);

INSERT INTO products (
  slug, name, category, tagline, description, features, status, screenshot_url, is_featured, display_order, is_active
) VALUES
(
  'eroli-school-manager',
  'EROLI School Manager',
  'Education Management Platform',
  'Unified student records, fees, attendance, and academic reporting built for private schools.',
  'EROLI School Manager is currently under active development. It is designed to help private schools manage admissions, termly fee ledgers, daily attendance, examination marks, report cards, staff records, and parent updates in one structured system.',
  '["Student profiles, class allocation, and guardian records","Termly fee invoicing, payment receipts, and arrears tracking","Daily class attendance and term summaries","Examination marks capture and formatted report card previews","Teacher, subject, and timetable coordination"]',
  'in_development',
  NULL,
  1, 1, 1
),
(
  'eroli-business',
  'EROLI Business',
  'Business Management & POS Concept',
  'Practical sales, inventory, quotation, and daily financial tracking for SMEs.',
  'EROLI Business is a planned operations toolkit for small and medium-sized enterprises needing fast counter sales, stock control, customer records, and clear daily summaries without bloated enterprise complexity.',
  '["Point-of-sale checkout and receipt workflow (planned)","Product catalogue and low-stock alerts (planned)","Customer accounts and quotation tracking (planned)","Daily and monthly sales overview exports (planned)"]',
  'planned',
  NULL,
  1, 2, 1
),
(
  'custom-software',
  'Custom Software',
  'Bespoke Software Engineering',
  'Purpose-built web and desktop software designed around your exact workflow.',
  'Need an internal portal, database system, or workflow application tailored specifically to your organisation? We work with you from requirements discovery through to deployment and ongoing support.',
  '["Requirements analysis and clear project scoping","Modern web or desktop interface tailored to your staff","Secure relational database design and role permissions","Training, handover documentation, and agreed maintenance"]',
  'available_by_consultation',
  NULL,
  1, 3, 1
)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  category = VALUES(category),
  tagline = VALUES(tagline),
  description = VALUES(description),
  features = VALUES(features),
  status = VALUES(status),
  display_order = VALUES(display_order);

INSERT INTO portfolio_projects (
  slug, title, category, description, tech_stack, completion_status, is_demo, cover_image_url, demo_url, is_featured, display_order, is_active
) VALUES
(
  'demo-school-admin-portal',
  'Private School Administration & Fee Portal (Demonstration)',
  'School Systems',
  'Demonstration prototype illustrating how a Harare private school can unify student enrolment, termly fee statements, attendance registers, and examination report card previews in a clean web portal.',
  '["React","Node.js","Express","MySQL","PDF Export"]',
  'demonstration',
  1,
  NULL,
  '/school-solutions',
  1, 1, 1
),
(
  'demo-sme-inventory-pos',
  'SME Stock & Quotation Desk (Demonstration)',
  'Business Applications',
  'Demonstration concept showcasing inventory tracking, stock threshold alerts, customer contact records, and formal PDF quotation preparation for a growing retail or service business.',
  '["React","REST API","MySQL","Role-Based Auth"]',
  'demonstration',
  1,
  NULL,
  '/products',
  1, 2, 1
),
(
  'demo-school-web-presence',
  'Modern Private School Website & Admissions Funnel (Demonstration)',
  'Web Development',
  'Demonstration layout showing a responsive school website with academic programme highlights, downloadable term calendar structure, and online admissions/tour enquiry submission.',
  '["React","Vite","Responsive CSS","SEO Metadata"]',
  'demonstration',
  1,
  NULL,
  '/school-solutions',
  1, 3, 1
),
(
  'demo-desktop-office-toolkit',
  'Local Reception & Records Desktop Utility (Demonstration)',
  'Desktop Applications',
  'Demonstration concept for an offline-capable front-desk record manager designed for clinics, small offices, or reception desks requiring fast local lookup and printable daily logs.',
  '["JavaScript","Desktop Web Wrapper","Relational SQL","Print Templates"]',
  'demonstration',
  1,
  NULL,
  '/contact',
  1, 4, 1
),
(
  'demo-brand-identity-kit',
  'Institutional Brand Identity & Admissions Pack (Demonstration)',
  'Graphic Design',
  'Demonstration visual identity showcase presenting coordinated colour palettes, clean typographic hierarchy, social media announcements, and admissions flyer layouts.',
  '["Brand System","Vector SVG","Print PDF","Social Templates"]',
  'demonstration',
  1,
  NULL,
  '/services',
  0, 5, 1
)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  category = VALUES(category),
  description = VALUES(description),
  tech_stack = VALUES(tech_stack),
  completion_status = VALUES(completion_status),
  is_demo = VALUES(is_demo),
  display_order = VALUES(display_order);
