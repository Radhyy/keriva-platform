export type CandidateStatus =
  | "Baru Masuk"
  | "Shortlisted"
  | "Siap Diundang"
  | "Diundang"
  | "Diterima"
  | "Ditolak";

/**
 * URUTAN ALUR STATUS KANDIDAT (Backend Pipeline Reference):
 * 1. "Baru Masuk"    -> Pelamar baru yang mendaftar atau direkomendasikan AI.
 * 2. "Shortlisted"   -> Kandidat lolos peninjauan awal HRD.
 * 3. "Siap Diundang" -> Kandidat terpilih untuk masuk ke halaman `Undangan AI`
 *                       agar AI menyusun draf email undangan wawancara.
 * 4. "Diundang"      -> Draf email undangan sudah disetujui & dikirim ke kandidat.
 * 5. "Diterima" / "Ditolak" -> Keputusan akhir setelah proses wawancara.
 */
export const CANDIDATE_STATUS_FLOW: CandidateStatus[] = [
  "Baru Masuk",
  "Shortlisted",
  "Siap Diundang",
  "Diundang",
  "Diterima",
  "Ditolak",
];

export type CandidateProfile = {
  id: string;
  name: string;
  role: string;
  location: string;
  email: string;
  avatarUrl: string | null;
  matchScore: number;
  projectsCount: number;
  experience: string;
  status: CandidateStatus;
  invitationStatus?: string | null;
  invitationSchedule?: string | null;
  summary: string;
  careers: Array<{
    role: string;
    company: string;
    period: string;
    description: string;
  }>;
  educations: Array<{
    degree: string;
    major: string;
    institution: string;
    year: string;
  }>;
  licenses: Array<{
    title: string;
    issuer: string;
    year: string;
    image: string;
  }>;
  skills: string[];
  languages: Array<{ name: string; level: string }>;
  projects: Array<{ title: string; stack: string; summary: string }>;
  cvFileName: string;
  answers?: Array<{ question: string; answer: string }>;
};

export const INITIAL_COMPANY_CANDIDATES: CandidateProfile[] = [
  {
    id: "cand-1",
    name: "Radhiyya Akbar",
    role: "Frontend Developer",
    location: "Sidoarjo, Jawa Timur",
    email: "raaakb87@gmail.com",
    avatarUrl: "https://randomuser.me/api/portraits/men/32.jpg",
    matchScore: 94,
    projectsCount: 6,
    experience: "2 thn",
    status: "Siap Diundang",
    summary:
      "Lulusan Informatika dengan pengalaman membangun aplikasi web full-stack, integrasi AI, dan infrastruktur cloud. Antusias mengembangkan produk digital yang cepat dan mudah digunakan.",
    careers: [
      {
        role: "Website Developer",
        company: "Elevra",
        period: "Feb 2025 – Des 2026 (1 tahun 11 bulan)",
        description:
          "Mengembangkan aplikasi web modern menggunakan Next.js, TypeScript, dan integrasi REST API.",
      },
    ],
    educations: [
      {
        degree: "Sarjana (S1)",
        major: "Informatika",
        institution: "Institut Teknologi Telkom Surabaya",
        year: "Lulus 2025",
      },
    ],
    licenses: [
      {
        title: "AWS Certified Cloud Practitioner",
        issuer: "Amazon Web Services",
        year: "2025",
        image: "/SertifikatDummy.jpg",
      },
    ],
    skills: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "REST API",
      "DevOps",
      "Cloud",
    ],
    languages: [
      { name: "Bahasa Indonesia", level: "Bahasa Ibu" },
      { name: "Bahasa Inggris", level: "Profesional" },
    ],
    projects: [
      {
        title: "Keriva AI Recruitment Web",
        stack: "Next.js · Tailwind CSS · AI Integration",
        summary:
          "Platform pencocokan talenta dan pemecah kebutuhan proyek otomatis berbasis AI.",
      },
      {
        title: "Cloud Infrastructure Monitor",
        stack: "Docker · Kubernetes · Prometheus",
        summary:
          "Dashboard pemantauan performa server dan container secara real-time.",
      },
    ],
    cvFileName: "Radhiyya_Akbar_CV_ATS.pdf",
  },
  {
    id: "cand-2",
    name: "Nadia Permata",
    role: "Backend Developer",
    location: "Surabaya, Jawa Timur",
    email: "nadia.permata@mail.com",
    avatarUrl: "https://randomuser.me/api/portraits/women/44.jpg",
    matchScore: 91,
    projectsCount: 8,
    experience: "3 thn",
    status: "Baru Masuk",
    summary:
      "Berpengalaman merancang microservices dan optimasi query PostgreSQL untuk sistem berskala tinggi.",
    careers: [
      {
        role: "Backend Engineer",
        company: "Nusantara Cloud",
        period: "Jan 2024 – Sekarang",
        description:
          "Membangun layanan API dengan Go & Node.js serta mengelola Redis cache.",
      },
    ],
    educations: [
      {
        degree: "Sarjana (S1)",
        major: "Teknik Informatika",
        institution: "Institut Teknologi Sepuluh Nopember (ITS)",
        year: "Lulus 2023",
      },
    ],
    licenses: [
      {
        title: "Google Cloud Associate Engineer",
        issuer: "Google Cloud",
        year: "2024",
        image: "/SertifikatDummy.jpg",
      },
    ],
    skills: ["Node.js", "Go", "PostgreSQL", "Redis", "Docker"],
    languages: [
      { name: "Bahasa Indonesia", level: "Bahasa Ibu" },
      { name: "Bahasa Inggris", level: "Profesional" },
    ],
    projects: [
      {
        title: "Payment Gateway Microservice",
        stack: "Go · PostgreSQL · RabbitMQ",
        summary: "Layanan pemrosesan transaksi real-time dengan throughput tinggi.",
      },
    ],
    cvFileName: "Nadia_Permata_Backend_ATS.pdf",
  },
  {
    id: "cand-3",
    name: "Dimas Pratama",
    role: "DevOps Engineer",
    location: "Jakarta Selatan",
    email: "dimas.pratama@mail.com",
    avatarUrl: "https://randomuser.me/api/portraits/men/75.jpg",
    matchScore: 89,
    projectsCount: 5,
    experience: "4 thn",
    status: "Diundang",
    summary:
      "Fokus pada otomasi deployment, manajemen cluster Kubernetes, dan monitoring server cloud.",
    careers: [
      {
        role: "DevOps Specialist",
        company: "Awan Digital Indonesia",
        period: "Mar 2022 – Sekarang",
        description:
          "Mengelola pipeline CI/CD GitHub Actions, Terraform, dan Kubernetes.",
      },
    ],
    educations: [
      {
        degree: "Sarjana (S1)",
        major: "Sistem Informasi",
        institution: "Universitas Indonesia (UI)",
        year: "Lulus 2022",
      },
    ],
    licenses: [
      {
        title: "Certified Kubernetes Administrator",
        issuer: "CNCF",
        year: "2024",
        image: "/SertifikatDummy.jpg",
      },
    ],
    skills: ["Docker", "Kubernetes", "AWS", "Terraform", "CI/CD"],
    languages: [
      { name: "Bahasa Indonesia", level: "Bahasa Ibu" },
      { name: "Bahasa Inggris", level: "Profesional" },
    ],
    projects: [
      {
        title: "Zero-Downtime K8s Cluster",
        stack: "Kubernetes · Helm · ArgoCD",
        summary: "Otomasi deployment multi-environment dengan rollback instan.",
      },
    ],
    cvFileName: "Dimas_Pratama_DevOps_ATS.pdf",
  },
  {
    id: "cand-4",
    name: "Sinta Dewi",
    role: "Database Engineer",
    location: "Bandung, Jawa Barat",
    email: "sinta.dewi@mail.com",
    avatarUrl: null,
    matchScore: 88,
    projectsCount: 4,
    experience: "2 thn",
    status: "Shortlisted",
    summary:
      "Spesialis perancangan skema relasional, indexing, dan keamanan basis data.",
    careers: [
      {
        role: "Database Administrator",
        company: "FinTech Karya",
        period: "Jul 2024 – Sekarang",
        description:
          "Optimasi query PostgreSQL, replikasi database, dan strategi backup.",
      },
    ],
    educations: [
      {
        degree: "Sarjana (S1)",
        major: "Teknik Informatika",
        institution: "Institut Teknologi Bandung (ITB)",
        year: "Lulus 2024",
      },
    ],
    licenses: [],
    skills: ["PostgreSQL", "MySQL", "Data Modeling", "Backup & Recovery"],
    languages: [
      { name: "Bahasa Indonesia", level: "Bahasa Ibu" },
      { name: "Bahasa Inggris", level: "Menengah" },
    ],
    projects: [
      {
        title: "High-Availability DB Cluster",
        stack: "PostgreSQL · Patroni · HAProxy",
        summary: "Arsitektur failover otomatis untuk database transaksi.",
      },
    ],
    cvFileName: "Sinta_Dewi_DB_ATS.pdf",
  },
  {
    id: "cand-5",
    name: "Rizky Hidayat",
    role: "UI/UX Product Designer",
    location: "Yogyakarta",
    email: "rizky.hidayat@mail.com",
    avatarUrl: "https://randomuser.me/api/portraits/women/68.jpg",
    matchScore: 85,
    projectsCount: 9,
    experience: "2 thn",
    status: "Baru Masuk",
    summary:
      "Merancang antarmuka produk SaaS yang bersih, minimalist, dan mudah digunakan.",
    careers: [
      {
        role: "UI/UX Designer",
        company: "Kreasi Digital",
        period: "Agu 2024 – Sekarang",
        description: "Membangun design system dan prototipe interaktif di Figma.",
      },
    ],
    educations: [
      {
        degree: "Sarjana (S1)",
        major: "Desain Komunikasi Visual (DKV)",
        institution: "Universitas Gadjah Mada (UGM)",
        year: "Lulus 2024",
      },
    ],
    licenses: [],
    skills: ["Figma", "Design System", "User Research", "Prototyping"],
    languages: [
      { name: "Bahasa Indonesia", level: "Bahasa Ibu" },
      { name: "Bahasa Inggris", level: "Profesional" },
    ],
    projects: [
      {
        title: "Keriva Design System",
        stack: "Figma · Tokens · Accessibility",
        summary: "Sistem komponen antarmuka untuk platform rekrutmen AI.",
      },
    ],
    cvFileName: "Rizky_Hidayat_UIUX_ATS.pdf",
  },
  {
    id: "cand-6",
    name: "Fajar Nugroho",
    role: "Full Stack Developer",
    location: "Malang, Jawa Timur",
    email: "fajar.nugroho@mail.com",
    avatarUrl: null,
    matchScore: 82,
    projectsCount: 3,
    experience: "1 thn",
    status: "Baru Masuk",
    summary:
      "Fresh graduate dengan beberapa proyek web end-to-end dan antusiasme tinggi di teknologi AI.",
    careers: [],
    educations: [
      {
        degree: "Sarjana (S1)",
        major: "Teknik Informatika",
        institution: "Universitas Brawijaya (UB)",
        year: "Lulus 2025",
      },
    ],
    licenses: [],
    skills: ["React", "Express", "MongoDB", "Docker"],
    languages: [
      { name: "Bahasa Indonesia", level: "Bahasa Ibu" },
      { name: "Bahasa Inggris", level: "Menengah" },
    ],
    projects: [
      {
        title: "E-Learning Portal",
        stack: "React · Express · MongoDB",
        summary: "Aplikasi pembelajaran daring dengan kuis otomatis.",
      },
    ],
    cvFileName: "Fajar_Nugroho_CV_ATS.pdf",
  },
];
