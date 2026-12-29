export type PublicProfileDetail = {
  id: string;
  name: string;
  headline: string;
  location: string;
  email: string;
  avatarUrl: string;
  skills: string[];
  experience: string;
  availability: string;
  verified?: boolean;
  highlight?: string;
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
  certifications: Array<{
    title: string;
    issuer: string;
    year: string;
    image?: string;
  }>;
  languages: Array<{
    name: string;
    level: string;
  }>;
  projects: Array<{
    title: string;
    stack: string;
    summary: string;
  }>;
};

export const PUBLIC_PROFILES: PublicProfileDetail[] = [
  {
    id: "pub-1",
    name: "Radhiyya Akbar",
    headline: "Fullstack Web Developer",
    location: "Sidoarjo",
    email: "raaakb87@gmail.com",
    avatarUrl: "https://randomuser.me/api/portraits/men/32.jpg",
    skills: ["Next.js", "TypeScript", "PostgreSQL", "Tailwind CSS", "Prisma"],
    experience: "2 thn exp",
    availability: "Available for work",
    verified: true,
    highlight: "Siap Wawancara Minggu Ini",
    summary:
      "Fullstack Web Developer dengan fokus pada Next.js, TypeScript, dan integrasi AI. Berpengalaman membangun aplikasi web modern yang cepat, responsif, dan terstruktur dari frontend hingga database.",
    careers: [
      {
        role: "Website Developer",
        company: "Elevra Digital Era",
        period: "2024 – Sekarang",
        description:
          "Mengembangkan platform rekrutmen berbasis Next.js, Prisma, dan integrasi AI untuk pencari kerja dan perusahaan.",
      },
      {
        role: "Frontend Intern",
        company: "Nusantara Tech",
        period: "2023 – 2024",
        description:
          "Membangun komponen UI dashboard analitik dan mengoptimalkan performa halaman web.",
      },
    ],
    educations: [
      {
        degree: "S1",
        major: "Teknik Informatika",
        institution: "Universitas Pembangunan Nasional Veteran Jawa Timur",
        year: "2024",
      },
    ],
    certifications: [
      {
        title: "AWS Cloud & S3 Fundamentals",
        issuer: "Amazon Web Services",
        year: "2025",
        image: "/sertifikat-dummy.png",
      },
    ],
    languages: [
      { name: "Bahasa Indonesia", level: "Native" },
      { name: "Bahasa Inggris", level: "Menengah - Mahir" },
    ],
    projects: [
      {
        title: "Keriva AI Talent Platform",
        stack: "Next.js, TypeScript, PostgreSQL, Groq AI",
        summary:
          "Platform pencarian kerja dan rekrutmen dengan fitur AI Job Decomposer serta ATS CV Generator.",
      },
    ],
  },
  {
    id: "pub-2",
    name: "Nadia Permata",
    headline: "Backend Engineer",
    location: "Jakarta",
    email: "nadia.permata@mail.com",
    avatarUrl: "https://randomuser.me/api/portraits/women/44.jpg",
    skills: ["Node.js", "Go", "Docker", "Redis", "PostgreSQL"],
    experience: "3 thn exp",
    availability: "Available for work",
    verified: true,
    summary:
      "Backend Engineer yang berpengalaman merancang REST API berkinerja tinggi, arsitektur microservices, dan sistem caching terdistribusi.",
    careers: [
      {
        role: "Backend Engineer",
        company: "FinTech Nusantara",
        period: "2023 – Sekarang",
        description:
          "Mengelola layanan pembayaran dan rekonsiliasi transaksi harian dengan Go dan PostgreSQL.",
      },
    ],
    educations: [
      {
        degree: "S1",
        major: "Ilmu Komputer",
        institution: "Universitas Indonesia",
        year: "2022",
      },
    ],
    certifications: [
      {
        title: "Backend Architecture Specialization",
        issuer: "Dicoding Indonesia",
        year: "2024",
      },
    ],
    languages: [
      { name: "Bahasa Indonesia", level: "Native" },
      { name: "Bahasa Inggris", level: "Mahir" },
    ],
    projects: [
      {
        title: "Realtime Ledger API",
        stack: "Go, PostgreSQL, Redis, Docker",
        summary:
          "Engine pencatatan transaksi real-time dengan idempotency key dan audit log.",
      },
    ],
  },
  {
    id: "pub-3",
    name: "Dimas Pratama",
    headline: "Cloud & DevOps Engineer",
    location: "Surabaya",
    email: "dimas.pratama@mail.com",
    avatarUrl: "https://randomuser.me/api/portraits/men/75.jpg",
    skills: ["AWS", "Kubernetes", "Terraform", "CI/CD", "Linux"],
    experience: "4 thn exp",
    availability: "Open to offers",
    verified: true,
    highlight: "Tersertifikasi AWS & Kubernetes",
    summary:
      "DevOps & Cloud Engineer dengan pengalaman mengelola infrastruktur cloud production, otomasi CI/CD, dan orkestrasi container.",
    careers: [
      {
        role: "Cloud Infrastructure Engineer",
        company: "PT Wowrack Indonesia",
        period: "2022 – Sekarang",
        description:
          "Merancang arsitektur high-availability di AWS dan mengotomatiskan provisioning dengan Terraform.",
      },
    ],
    educations: [
      {
        degree: "S1",
        major: "Sistem Informasi",
        institution: "Institut Teknologi Sepuluh Nopember",
        year: "2021",
      },
    ],
    certifications: [
      {
        title: "AWS Solutions Architect Associate",
        issuer: "Amazon Web Services",
        year: "2024",
        image: "/sertifikat-dummy.png",
      },
    ],
    languages: [
      { name: "Bahasa Indonesia", level: "Native" },
      { name: "Bahasa Inggris", level: "Mahir" },
    ],
    projects: [
      {
        title: "Zero-Downtime K8s Deployment",
        stack: "Kubernetes, GitHub Actions, Terraform",
        summary:
          "Pipeline deployment otomatis dengan blue-green rollout dan monitoring Prometheus.",
      },
    ],
  },
  {
    id: "pub-4",
    name: "Siti Rahmawati",
    headline: "UI/UX Product Designer",
    location: "Bandung",
    email: "siti.rahma@mail.com",
    avatarUrl: "https://randomuser.me/api/portraits/women/68.jpg",
    skills: ["Figma", "Design System", "Prototyping", "UX Research"],
    experience: "3 thn exp",
    availability: "Available for work",
    summary:
      "Product Designer yang fokus pada riset pengguna, perancangan design system yang konsisten, dan antarmuka web/mobile yang intuitif.",
    careers: [
      {
        role: "UI/UX Designer",
        company: "Karya Digital Studio",
        period: "2023 – Sekarang",
        description:
          "Memimpin redesign produk SaaS B2B dan menyusun token design system di Figma.",
      },
    ],
    educations: [
      {
        degree: "S1",
        major: "Desain Komunikasi Visual",
        institution: "Institut Teknologi Bandung",
        year: "2022",
      },
    ],
    certifications: [
      {
        title: "Google UX Design Certificate",
        issuer: "Google",
        year: "2023",
      },
    ],
    languages: [
      { name: "Bahasa Indonesia", level: "Native" },
      { name: "Bahasa Inggris", level: "Menengah" },
    ],
    projects: [
      {
        title: "Keriva Design System",
        stack: "Figma, Auto Layout, Design Tokens",
        summary:
          "Sistem desain terpadu untuk portal pencari kerja dan portal perusahaan.",
      },
    ],
  },
  {
    id: "pub-5",
    name: "Bagus Setiawan",
    headline: "Data Analyst",
    location: "Yogyakarta",
    email: "bagus.data@mail.com",
    avatarUrl: "https://randomuser.me/api/portraits/men/22.jpg",
    skills: ["Python", "SQL", "Looker Studio", "Tableau", "Excel"],
    experience: "2 thn exp",
    availability: "Available for work",
    highlight: "Portofolio Analitik Terverifikasi",
    summary:
      "Data Analyst yang terbiasa mengolah data bisnis berskala besar, menyusun dashboard KPI, dan menghasilkan insight strategis bagi tim produk.",
    careers: [
      {
        role: "Data Analyst",
        company: "Jogja Commerce",
        period: "2024 – Sekarang",
        description:
          "Menganalisis retensi pengguna dan membangun dashboard metrik penjualan mingguan.",
      },
    ],
    educations: [
      {
        degree: "S1",
        major: "Statistika",
        institution: "Universitas Gadjah Mada",
        year: "2023",
      },
    ],
    certifications: [
      {
        title: "Data Analytics Professional",
        issuer: "Google",
        year: "2024",
      },
    ],
    languages: [
      { name: "Bahasa Indonesia", level: "Native" },
      { name: "Bahasa Inggris", level: "Menengah" },
    ],
    projects: [
      {
        title: "Customer Churn Cohort Dashboard",
        stack: "Python, BigQuery, Looker Studio",
        summary:
          "Analisis kohort pelanggan untuk menurunkan angka churn sebesar 14%.",
      },
    ],
  },
  {
    id: "pub-6",
    name: "Aulia Putri",
    headline: "Mobile Developer",
    location: "Jakarta",
    email: "aulia.mobile@mail.com",
    avatarUrl: "https://randomuser.me/api/portraits/women/26.jpg",
    skills: ["Flutter", "Dart", "React Native", "Firebase"],
    experience: "3 thn exp",
    availability: "Open to offers",
    verified: true,
    summary:
      "Mobile Developer berpengalaman membangun aplikasi Android & iOS lintas platform dengan animasi halus dan integrasi API real-time.",
    careers: [
      {
        role: "Mobile App Developer",
        company: "SehatKita App",
        period: "2023 – Sekarang",
        description:
          "Mengembangkan aplikasi konsultasi kesehatan berbasis Flutter dengan 100rb+ unduhan.",
      },
    ],
    educations: [
      {
        degree: "S1",
        major: "Teknik Informatika",
        institution: "Universitas Bina Nusantara",
        year: "2022",
      },
    ],
    certifications: [
      {
        title: "Flutter Mobile Development",
        issuer: "Dicoding Indonesia",
        year: "2023",
      },
    ],
    languages: [
      { name: "Bahasa Indonesia", level: "Native" },
      { name: "Bahasa Inggris", level: "Mahir" },
    ],
    projects: [
      {
        title: "Telemedicine Mobile Client",
        stack: "Flutter, Dart, Firebase, WebRTC",
        summary:
          "Aplikasi mobile konsultasi dokter dengan fitur chat dan notifikasi push.",
      },
    ],
  },
];
