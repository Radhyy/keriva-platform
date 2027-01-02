export type IndustrySector =
  | "Semua Sektor"
  | "Teknologi & SaaS"
  | "Cloud & Infrastruktur"
  | "Manufaktur & Distribusi"
  | "Kreatif & Digital"
  | "Keuangan & Fintech";

export type CultureValueItem = {
  title: string;
  desc: string;
};

export type CompanyJobPreview = {
  id: string;
  title: string;
  location: string;
  workplaceOption: string;
  workType: string;
  salary: string;
};

/**
 * Data statis direktori perusahaan yang disusun mengikuti seluruh field
 * pada model `CompanyProfile` di `prisma/schema.prisma` (tanpa backend).
 */
export type IndustryCompanyDetail = {
  id: string;
  name: string;
  tagline: string;
  industry: Exclude<IndustrySector, "Semua Sektor">;
  companySize: string;
  foundedYear: string;
  location: string;
  address: string;
  website: string;
  email: string;
  phone: string;
  linkedin: string;
  instagram: string;

  about: string;
  vision: string;
  mission: string;

  picName: string;
  picRole: string;
  picEmail: string;
  picPhone: string;

  legalEntity: string;
  nib: string;
  npwp: string;
  verified: boolean;

  logoUrl: string;
  benefits: string[];
  techStacks: string[];
  cultureValues: CultureValueItem[];

  openJobsCount: number;
  openJobs: CompanyJobPreview[];
};

export const INDUSTRY_SECTORS: IndustrySector[] = [
  "Semua Sektor",
  "Teknologi & SaaS",
  "Cloud & Infrastruktur",
  "Manufaktur & Distribusi",
  "Kreatif & Digital",
  "Keuangan & Fintech",
];

export const INDUSTRY_COMPANIES: IndustryCompanyDetail[] = [
  {
    id: "wowrack",
    name: "PT Wowrack Indonesia",
    tagline:
      "Mitra layanan cloud, data center, dan managed infrastructure terpercaya.",
    industry: "Cloud & Infrastruktur",
    companySize: "200 – 500 Karyawan",
    foundedYear: "2001",
    location: "Jakarta Selatan",
    address: "Cyber Building Lt. 7, Jl. Kuningan Barat No. 8, Jakarta Selatan",
    website: "https://wowrack.co.id",
    email: "career@wowrack.co.id",
    phone: "+62 21-5292-0123",
    linkedin: "linkedin.com/company/wowrack-indonesia",
    instagram: "@wowrack.id",
    about:
      "PT Wowrack Indonesia menghadirkan solusi cloud computing, colocation data center, dan keamanan siber bagi perusahaan enterprise maupun startup di Asia Tenggara. Kami menggabungkan keandalan infrastruktur 24/7 dengan tim engineering yang gesit dan kolaboratif.",
    vision:
      "Menjadi penyedia infrastruktur cloud dan layanan managed service paling andal bagi transformasi digital bisnis di Asia Tenggara.",
    mission:
      "Menghadirkan konektivitas aman, layanan engineering responsif, serta inovasi cloud yang mendorong pertumbuhan bisnis mitra.",
    picName: "Bima Pratama",
    picRole: "Head of Talent Acquisition",
    picEmail: "bima.pratama@wowrack.co.id",
    picPhone: "+62 812-9001-3344",
    legalEntity: "Perseroan Terbatas (PT)",
    nib: "9120301847291",
    npwp: "01.842.910.4-011.000",
    verified: true,
    logoUrl: "/logo_industri/WOWRACK-Logo.jpg",
    benefits: [
      "Kerja Hybrid Fleksibel",
      "BPJS & Asuransi Kesehatan Swasta",
      "Tunjangan Sertifikasi Cloud",
      "Bonus Kinerja Tahunan",
    ],
    techStacks: ["Cloud", "DevOps", "Kubernetes", "Next.js", "Terraform", "Linux"],
    cultureValues: [
      {
        title: "Reliability First",
        desc: "Mengutamakan ketelitian, keamanan sistem, dan keandalan layanan.",
      },
      {
        title: "Continuous Learning",
        desc: "Mendukung penuh sertifikasi AWS, GCP, Kubernetes, dan pelatihan teknis.",
      },
      {
        title: "Ownership",
        desc: "Setiap engineer didorong mengambil peran aktif atas solusi yang dibangun.",
      },
    ],
    openJobsCount: 8,
    openJobs: [
      {
        id: "w-1",
        title: "Cloud & DevOps Engineer",
        location: "Jakarta Selatan",
        workplaceOption: "Hybrid",
        workType: "Full-time",
        salary: "Rp 10.000.000 – Rp 15.000.000",
      },
      {
        id: "w-2",
        title: "Frontend Developer (Next.js)",
        location: "Jakarta Selatan",
        workplaceOption: "On-site",
        workType: "Full-time",
        salary: "Rp 7.000.000 – Rp 11.000.000",
      },
    ],
  },
  {
    id: "nusantara-tech",
    name: "Nusantara Tech Solutions",
    tagline:
      "Membangun ekosistem SaaS dan platform analitik berbasis AI untuk bisnis Indonesia.",
    industry: "Teknologi & SaaS",
    companySize: "50 – 200 Karyawan",
    foundedYear: "2019",
    location: "Surabaya",
    address: "Spazio Tower Lt. 10, Jl. Mayjen Yono Suwoyo, Surabaya",
    website: "https://nusantaratech.id",
    email: "talent@nusantaratech.id",
    phone: "+62 31-9902-4410",
    linkedin: "linkedin.com/company/nusantara-tech-solutions",
    instagram: "@nusantaratech.id",
    about:
      "Nusantara Tech Solutions berfokus pada pengembangan aplikasi web modern, integrasi ERP cloud, dan automasi alur kerja perusahaan dengan teknologi Next.js serta AI.",
    vision:
      "Memberdayakan perusahaan Indonesia dengan perangkat lunak SaaS yang cepat, cerdas, dan mudah diadopsi.",
    mission:
      "Merancang produk digital berstandar global dengan tim produk dan engineering lokal terbaik.",
    picName: "Nadia Kusuma",
    picRole: "People & Culture Lead",
    picEmail: "nadia@nusantaratech.id",
    picPhone: "+62 813-5520-8812",
    legalEntity: "Perseroan Terbatas (PT)",
    nib: "8120904412380",
    npwp: "84.210.552.1-609.000",
    verified: true,
    logoUrl: "/logo_industri/nusantara-tech.svg",
    benefits: [
      "Remote-friendly",
      "Laptop Kerja M-Series",
      "Bonus Kinerja Kuartalan",
      "Budget Kursus & Konferensi",
    ],
    techStacks: ["Next.js", "TypeScript", "PostgreSQL", "AI Automation", "Prisma", "Tailwind CSS"],
    cultureValues: [
      {
        title: "Impact Over Hours",
        desc: "Fokus pada hasil nyata dan kualitas kode dibanding sekadar jam duduk.",
      },
      {
        title: "Open Feedback",
        desc: "Diskusi terbuka dan code review yang membangun di setiap sprint.",
      },
    ],
    openJobsCount: 6,
    openJobs: [
      {
        id: "n-1",
        title: "Frontend Developer (Next.js)",
        location: "Surabaya",
        workplaceOption: "Remote",
        workType: "Full-time",
        salary: "Rp 8.000.000 – Rp 12.500.000",
      },
      {
        id: "n-2",
        title: "Fullstack Web Engineer",
        location: "Surabaya",
        workplaceOption: "Hybrid",
        workType: "Full-time",
        salary: "Rp 9.000.000 – Rp 14.000.000",
      },
    ],
  },
  {
    id: "kreasi-digital",
    name: "Kreasi Digital Studio",
    tagline:
      "Studio produk digital yang memadukan desain human-centric dan engineering rapi.",
    industry: "Kreatif & Digital",
    companySize: "25 – 50 Karyawan",
    foundedYear: "2020",
    location: "Yogyakarta",
    address: "Jl. Palagan Tentara Pelajar Km. 7, Sleman, Yogyakarta",
    website: "https://kreasidigital.studio",
    email: "hello@kreasidigital.studio",
    phone: "+62 274-882-910",
    linkedin: "linkedin.com/company/kreasi-digital-studio",
    instagram: "@kreasidigital.studio",
    about:
      "Kreasi Digital Studio membantu brand dan perusahaan teknologi merancang design system, antarmuka web/mobile, serta kampanye digital berdampak tinggi.",
    vision:
      "Menjadikan desain dan teknologi sebagai jembatan pengalaman digital yang hangat dan intuitif.",
    mission:
      "Berkolaborasi erat dengan klien untuk menciptakan produk digital berkarakter kuat.",
    picName: "Raka Mahendra",
    picRole: "Design & Talent Director",
    picEmail: "raka@kreasidigital.studio",
    picPhone: "+62 856-2290-1140",
    legalEntity: "Persekutuan Komanditer (CV)",
    nib: "0220103345198",
    npwp: "92.341.002.8-542.000",
    verified: true,
    logoUrl: "/logo_industri/kreasi-digital.svg",
    benefits: [
      "Jam Kerja Fleksibel",
      "Budget Pelatihan Desain",
      "Retreat Tahunan",
      "Akses Figma & AI Tools",
    ],
    techStacks: ["UI/UX Design", "Design System", "Figma", "React", "Next.js", "Motion"],
    cultureValues: [
      {
        title: "Craftsmanship",
        desc: "Memperhatikan detail tipografi, ruang kosong, dan konsistensi interaksi.",
      },
      {
        title: "Playful Curiosity",
        desc: "Selalu bereksperimen dengan tren visual dan teknologi antarmuka terbaru.",
      },
    ],
    openJobsCount: 5,
    openJobs: [
      {
        id: "k-1",
        title: "UI/UX Product Designer",
        location: "Yogyakarta",
        workplaceOption: "Remote",
        workType: "Full-time",
        salary: "Rp 6.500.000 – Rp 9.500.000",
      },
    ],
  },
  {
    id: "tirtakencana",
    name: "PT Tirtakencana Tatawarna",
    tagline:
      "Jaringan distribusi nasional dengan transformasi sistem ERP dan data real-time.",
    industry: "Manufaktur & Distribusi",
    companySize: "1.000+ Karyawan",
    foundedYear: "1977",
    location: "Surabaya",
    address: "Jl. Raya Kertajaya Indah No. 45, Surabaya, Jawa Timur",
    website: "https://tirtakencana.com",
    email: "recruitment@tirtakencana.com",
    phone: "+62 31-594-8000",
    linkedin: "linkedin.com/company/tirtakencana-tatawarna",
    instagram: "@tirtakencanakarier",
    about:
      "Sebagai salah satu distributor bahan bangunan dan cat terbesar di Indonesia, PT Tirtakencana Tatawarna terus memperluas tim IT internal untuk digitalisasi rantai pasok di lebih dari 100 cabang.",
    vision:
      "Menjadi perusahaan distribusi nasional paling terintegrasi secara digital di Indonesia.",
    mission:
      "Menghadirkan ketersediaan produk merata dengan dukungan sistem logistik dan analitik modern.",
    picName: "Dina Anggraeni",
    picRole: "HR Recruitment Manager",
    picEmail: "dina.hr@tirtakencana.com",
    picPhone: "+62 812-3011-9090",
    legalEntity: "Perseroan Terbatas (PT)",
    nib: "8120001928374",
    npwp: "01.102.445.9-611.000",
    verified: true,
    logoUrl: "/logo_industri/tirtakencana.svg",
    benefits: [
      "Jenjang Karier Jelas",
      "Asuransi Kesehatan Lengkap",
      "Program Beasiswa & Pelatihan",
      "THR & Bonus Tahunan",
    ],
    techStacks: ["Web ERP", "Data Warehouse", "SAP Integration", "PostgreSQL", "IT Support"],
    cultureValues: [
      {
        title: "Integrity & Trust",
        desc: "Menjaga transparansi dan akuntabilitas dalam setiap proses operasional.",
      },
      {
        title: "Operational Excellence",
        desc: "Terus menyempurnakan kecepatan dan ketepatan layanan ke seluruh cabang.",
      },
    ],
    openJobsCount: 9,
    openJobs: [
      {
        id: "t-1",
        title: "IT Staff (Web Developer)",
        location: "Surabaya",
        workplaceOption: "On-site",
        workType: "Full-time",
        salary: "Rp 6.000.000 – Rp 8.500.000",
      },
    ],
  },
  {
    id: "bukit-inti",
    name: "PT Bukit Inti Makmur Abadi",
    tagline:
      "Inovasi operasional berbasis data dan efisiensi produksi modern.",
    industry: "Manufaktur & Distribusi",
    companySize: "200 – 500 Karyawan",
    foundedYear: "2012",
    location: "Sidoarjo",
    address: "Kawasan Industri Berbek Blok C-12, Sidoarjo, Jawa Timur",
    website: "https://bukitinti.co.id",
    email: "hrd@bukitinti.co.id",
    phone: "+62 31-866-7210",
    linkedin: "linkedin.com/company/bukit-inti-makmur",
    instagram: "@bukitinti.official",
    about:
      "PT Bukit Inti Makmur Abadi mengandalkan analitik data, pelaporan otomatis, dan sistem inventori terintegrasi untuk menjaga ketepatan distribusi ke seluruh Jawa Timur.",
    vision:
      "Mewujudkan industri manufaktur yang adaptif, ramah lingkungan, dan digerakkan oleh data.",
    mission:
      "Mengembangkan talenta lokal unggul untuk mengoptimalkan rantai pasok dan mutu produk.",
    picName: "Hendra Wijaya",
    picRole: "HRD & GA Coordinator",
    picEmail: "hendra@bukitinti.co.id",
    picPhone: "+62 815-5023-7781",
    legalEntity: "Perseroan Terbatas (PT)",
    nib: "9120105528190",
    npwp: "31.445.882.0-617.000",
    verified: true,
    logoUrl: "/logo_industri/bukit-inti.svg",
    benefits: [
      "Tunjangan Transport & Makan",
      "BPJS Kesehatan & Ketenagakerjaan",
      "Cuti Tahunan Ekstra",
    ],
    techStacks: ["Data Analytics", "Backend Node.js", "SQL", "Business Intelligence", "Python"],
    cultureValues: [
      {
        title: "Data-Driven Decision",
        desc: "Setiap langkah perbaikan operasional selalu berlandaskan data terukur.",
      },
      {
        title: "Team Synergy",
        desc: "Kolaborasi erat antara tim lapangan, manajemen, dan tim teknologi.",
      },
    ],
    openJobsCount: 4,
    openJobs: [
      {
        id: "b-1",
        title: "Data Analyst Staff Sidoarjo",
        location: "Sidoarjo",
        workplaceOption: "On-site",
        workType: "Full-time",
        salary: "Rp 5.000.000 – Rp 7.000.000",
      },
    ],
  },
  {
    id: "karya-anugerah",
    name: "PT Karya Anugerah Jaya",
    tagline:
      "Solusi pembayaran digital dan manajemen kas cerdas untuk pelaku UMKM.",
    industry: "Keuangan & Fintech",
    companySize: "100 – 200 Karyawan",
    foundedYear: "2018",
    location: "Jakarta Pusat",
    address: "Menara Thamrin Lt. 14, Jl. MH Thamrin, Jakarta Pusat",
    website: "https://karyaanugerah.id",
    email: "karir@karyaanugerah.id",
    phone: "+62 21-3983-4500",
    linkedin: "linkedin.com/company/karya-anugerah-jaya",
    instagram: "@karyaanugerah.tech",
    about:
      "PT Karya Anugerah Jaya mengembangkan aplikasi kasir pintar, rekonsiliasi transaksi otomatis, dan layanan integrasi perbankan bagi ribuan merchant UMKM di Indonesia.",
    vision:
      "Membuka akses layanan keuangan digital yang mudah dan aman bagi seluruh pelaku UMKM.",
    mission:
      "Menyederhanakan pencatatan transaksi dan permodalan lewat teknologi finansial tepercaya.",
    picName: "Tari Rahmawati",
    picRole: "Tech Recruiter",
    picEmail: "tari@karyaanugerah.id",
    picPhone: "+62 811-8890-2211",
    legalEntity: "Perseroan Terbatas (PT)",
    nib: "8120209911452",
    npwp: "85.901.233.4-021.000",
    verified: false,
    logoUrl: "/logo_industri/karya-anugerah.svg",
    benefits: [
      "Asuransi Keluarga",
      "Hybrid Working",
      "Kopi & Makan Siang Kantor",
    ],
    techStacks: ["Fintech API", "React Native", "Security", "Microservices", "Go"],
    cultureValues: [
      {
        title: "Customer Obsession",
        desc: "Selalu mendengar kebutuhan nyata pelaku UMKM sebelum merilis fitur.",
      },
    ],
    openJobsCount: 4,
    openJobs: [
      {
        id: "ka-1",
        title: "IT Software",
        location: "Jakarta Pusat",
        workplaceOption: "Hybrid",
        workType: "Kontrak/Temporer",
        salary: "Rp 3.500.000 – Rp 4.000.000",
      },
    ],
  },
];
