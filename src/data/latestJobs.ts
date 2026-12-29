export type LatestJobRole = {
  title: string;
  summary: string;
  responsibilities: string[];
  qualifications: string[];
};

export type LatestJobDetail = {
  id: string;
  company: string;
  logo: string;
  title: string;
  location: string;
  category: string;
  status: "PUBLISHED";
  workplaceOption: "On-site" | "Hybrid" | "Remote";
  workType: "Full-time" | "Part-time" | "Kontrak" | "Magang";
  payType: "Per bulan" | "Per tahun" | "Per jam";
  currency: "IDR";
  payMin: string;
  payMax: string;
  showPay: boolean;
  adTier: "standar" | "unggulan";
  salary: string;
  postedAt: string;
  isNew?: boolean;
  isPriority?: boolean;
  tags: string[];
  idealPrompt: string;
  roles: LatestJobRole[];
};

export const LATEST_JOBS: LatestJobDetail[] = [
  {
    id: "1",
    company: "PT Wowrack Indonesia",
    logo: "/logo_industri/WOWRACK-Logo.jpg",
    title: "Frontend Developer",
    location: "Jakarta Selatan",
    category: "Frontend",
    status: "PUBLISHED",
    workplaceOption: "On-site",
    workType: "Full-time",
    payType: "Per bulan",
    currency: "IDR",
    payMin: "7000000",
    payMax: "11000000",
    showPay: true,
    adTier: "standar",
    salary: "Rp 7 – 11 Juta",
    postedAt: "12 jam yang lalu",
    isNew: true,
    tags: ["Full Time", "1–3 Tahun", "Next.js & TypeScript"],
    idealPrompt:
      "Kami mencari Frontend Developer untuk membangun antarmuka dashboard cloud dan portal pelanggan yang cepat, responsif, dan mudah digunakan bersama tim produk & backend.",
    roles: [
      {
        title: "Frontend Developer (Next.js & TypeScript)",
        summary:
          "Bertanggung jawab atas implementasi UI/UX web, integrasi REST API, dan optimasi performa aplikasi frontend.",
        responsibilities: [
          "Mengembangkan antarmuka web modern menggunakan React, Next.js, dan Tailwind CSS.",
          "Mengintegrasikan endpoint REST API bersama tim Backend secara aman dan efisien.",
          "Menjaga konsistensi komponen UI, aksesibilitas, serta responsivitas di desktop dan mobile.",
          "Melakukan code review, debugging, dan optimasi kecepatan muat halaman.",
        ],
        qualifications: [
          "Pengalaman minimal 1–3 tahun membangun aplikasi web dengan TypeScript dan React/Next.js.",
          "Memahami state management, form validation, dan konsumsi REST API.",
          "Terbiasa menggunakan Git serta memiliki perhatian tinggi terhadap detail desain.",
        ],
      },
    ],
  },
  {
    id: "2",
    company: "PT Wowrack Indonesia",
    logo: "/logo_industri/WOWRACK-Logo.jpg",
    title: "Backend Developer",
    location: "Surabaya",
    category: "Backend",
    status: "PUBLISHED",
    workplaceOption: "Hybrid",
    workType: "Full-time",
    payType: "Per bulan",
    currency: "IDR",
    payMin: "8000000",
    payMax: "13000000",
    showPay: true,
    adTier: "unggulan",
    salary: "Rp 8 – 13 Juta",
    postedAt: "18 jam yang lalu",
    isNew: true,
    isPriority: true,
    tags: ["Full Time", "1–3 Tahun", "Node.js & Go", "REST API"],
    idealPrompt:
      "Bergabung dengan tim engineering inti untuk merancang layanan API berkinerja tinggi, autentikasi aman, serta integrasi sistem billing dan infrastruktur cloud.",
    roles: [
      {
        title: "Backend Developer (Node.js / Go)",
        summary:
          "Merancang logika bisnis, arsitektur API, pengelolaan database relasional, dan keamanan layanan backend.",
        responsibilities: [
          "Membangun dan memelihara RESTful API menggunakan Node.js atau Go yang scalable.",
          "Merancang skema database PostgreSQL, optimasi query, dan manajemen migrasi data.",
          "Mengimplementasikan autentikasi JWT/OAuth, rate limiting, dan logging terstruktur.",
          "Berkolaborasi dengan tim Frontend dan DevOps untuk deployment ke production.",
        ],
        qualifications: [
          "Pengalaman 1–3 tahun di pengembangan backend menggunakan Node.js, TypeScript, atau Go.",
          "Menguasai PostgreSQL/MySQL, Redis caching, dan arsitektur REST API.",
          "Memahami praktik keamanan aplikasi web (OWASP) serta pengujian API.",
        ],
      },
    ],
  },
  {
    id: "3",
    company: "PT Wowrack Indonesia",
    logo: "/logo_industri/WOWRACK-Logo.jpg",
    title: "Database Engineer",
    location: "Bandung",
    category: "Database",
    status: "PUBLISHED",
    workplaceOption: "On-site",
    workType: "Full-time",
    payType: "Per bulan",
    currency: "IDR",
    payMin: "9000000",
    payMax: "14000000",
    showPay: true,
    adTier: "standar",
    salary: "Rp 9 – 14 Juta",
    postedAt: "1 hari yang lalu",
    isNew: true,
    tags: ["Full Time", "2–4 Tahun", "PostgreSQL & Redis"],
    idealPrompt:
      "Dibutuhkan Database Engineer untuk memastikan keandalan, performa query, replikasi, dan strategi backup basis data perusahaan berskala tinggi.",
    roles: [
      {
        title: "Database Reliability & Performance Engineer",
        summary:
          "Mengelola arsitektur basis data PostgreSQL dan Redis, tuning performa, serta otomasi backup & recovery.",
        responsibilities: [
          "Melakukan query profiling, indexing strategy, dan optimasi latensi database production.",
          "Mengelola replikasi, high availability, serta failover cluster PostgreSQL.",
          "Menyusun prosedur backup otomatis, disaster recovery drill, dan audit akses data.",
        ],
        qualifications: [
          "Pengalaman 2–4 tahun mengelola PostgreSQL, MySQL, dan Redis di lingkungan production.",
          "Menguasai normalisasi data, partitioning, dan analisis execution plan.",
          "Memahami Linux server dasar dan monitoring metrik database.",
        ],
      },
    ],
  },
  {
    id: "4",
    company: "PT Wowrack Indonesia",
    logo: "/logo_industri/WOWRACK-Logo.jpg",
    title: "DevOps Engineer",
    location: "Jakarta Pusat",
    category: "DevOps",
    status: "PUBLISHED",
    workplaceOption: "Hybrid",
    workType: "Full-time",
    payType: "Per bulan",
    currency: "IDR",
    payMin: "10000000",
    payMax: "16000000",
    showPay: true,
    adTier: "unggulan",
    salary: "Rp 10 – 16 Juta",
    postedAt: "1 hari yang lalu",
    isNew: true,
    isPriority: true,
    tags: ["Hybrid", "2–5 Tahun", "Docker & Kubernetes", "Cloud"],
    idealPrompt:
      "Mencari DevOps Engineer untuk mempercepat rilis perangkat lunak lewat pipeline CI/CD otomatis, containerization, dan pengelolaan infrastruktur cloud yang andal.",
    roles: [
      {
        title: "Cloud & DevOps Engineer",
        summary:
          "Membangun pipeline CI/CD, orkestrasi Kubernetes, Infrastructure as Code, serta observability sistem.",
        responsibilities: [
          "Membangun dan memelihara pipeline CI/CD (GitHub Actions / GitLab CI).",
          "Mengelola container Docker dan klaster Kubernetes di lingkungan cloud.",
          "Menerapkan Infrastructure as Code (Terraform) serta monitoring uptime & alerting.",
        ],
        qualifications: [
          "Pengalaman 2–5 tahun sebagai DevOps / SRE di sistem berbasis cloud.",
          "Menguasai Docker, Kubernetes, Linux networking, SSL/TLS, dan reverse proxy.",
          "Terbiasa dengan Terraform, Prometheus/Grafana, dan scripting Bash/Python.",
        ],
      },
    ],
  },
  {
    id: "5",
    company: "PT Wowrack Indonesia",
    logo: "/logo_industri/WOWRACK-Logo.jpg",
    title: "UI/UX Product Designer",
    location: "Yogyakarta",
    category: "UI/UX Design",
    status: "PUBLISHED",
    workplaceOption: "Remote",
    workType: "Full-time",
    payType: "Per bulan",
    currency: "IDR",
    payMin: "6000000",
    payMax: "9000000",
    showPay: true,
    adTier: "standar",
    salary: "Rp 6 – 9 Juta",
    postedAt: "2 hari yang lalu",
    tags: ["Remote", "Fresh Graduate – 2 Tahun", "Figma & Design System"],
    idealPrompt:
      "Kesempatan bagi UI/UX Product Designer untuk merancang pengalaman pengguna yang bersih, intuitif, dan konsisten di seluruh produk web dan mobile kami.",
    roles: [
      {
        title: "UI/UX Product Designer",
        summary:
          "Menjalankan riset pengguna, menyusun wireframe & prototype interaktif, serta memelihara design system di Figma.",
        responsibilities: [
          "Membuat user flow, wireframe, prototype interaktif, dan desain UI high-fidelity di Figma.",
          "Mengembangkan dan menjaga komponen Design System agar konsisten bersama tim Frontend.",
          "Melakukan usability testing dan iterasi desain berdasarkan feedback pengguna.",
        ],
        qualifications: [
          "Portofolio kuat yang menampilkan studi kasus UI/UX produk web atau mobile.",
          "Mahir menggunakan Figma (Auto Layout, Variants, Design Tokens).",
          "Memiliki pemahaman dasar HTML/CSS untuk mempermudah kolaborasi dengan developer.",
        ],
      },
    ],
  },
  {
    id: "6",
    company: "PT Wowrack Indonesia",
    logo: "/logo_industri/WOWRACK-Logo.jpg",
    title: "AI & Data Analyst",
    location: "Jakarta Barat",
    category: "Data & AI",
    status: "PUBLISHED",
    workplaceOption: "Full-time" === "Full-time" ? "On-site" : "Hybrid",
    workType: "Full-time",
    payType: "Per bulan",
    currency: "IDR",
    payMin: "8500000",
    payMax: "13000000",
    showPay: true,
    adTier: "standar",
    salary: "Rp 8.5 – 13 Juta",
    postedAt: "2 hari yang lalu",
    isNew: true,
    tags: ["Full Time", "1–3 Tahun", "Python & SQL", "Machine Learning"],
    idealPrompt:
      "Mencari AI & Data Analyst untuk mengolah data operasional, membangun dashboard KPI manajemen, dan mengembangkan model rekomendasi berbasis AI.",
    roles: [
      {
        title: "AI & Data Analyst",
        summary:
          "Menganalisis data bisnis, menyusun visualisasi metrik, dan mendukung pengembangan fitur berbasis machine learning/LLM.",
        responsibilities: [
          "Mengekstrak, membersihkan, dan menganalisis dataset besar menggunakan SQL dan Python.",
          "Membangun dashboard pelaporan interaktif untuk tim produk dan bisnis.",
          "Bereksperimen dengan model klasifikasi, scoring kecocokan, dan evaluasi akurasi AI.",
        ],
        qualifications: [
          "Pengalaman 1–3 tahun di bidang Data Analytics, Data Science, atau AI Engineering.",
          "Menguasai Python (Pandas/NumPy), SQL tingkat lanjut, dan alat BI (Looker/Tableau).",
          "Memiliki kemampuan komunikasi data yang jelas kepada stakeholder non-teknis.",
        ],
      },
    ],
  },
];
