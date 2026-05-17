import type { Application, User, Vacancy } from "../types";

export const demoVacancies: Vacancy[] = [
  {
    id: "vac-1",
    title: "Стажер Frontend-разработчик",
    description:
      "Присоединяйся к уютной продуктовой команде, собирай интерфейсы на React, работай с ментором и выпускай реальные функции для пользователей.",
    salaryFrom: 50000,
    salaryTo: 80000,
    city: "Санкт-Петербург",
    employmentType: "INTERNSHIP",
    experienceLevel: "Junior / Стажер",
    skills: ["React", "TypeScript", "Tailwind", "Figma"],
    isRemote: true,
    company: {
      id: "comp-1",
      name: "North Studio",
      description: "Продуктовая компания, которая создает спокойные и удобные сервисы для карьерного роста.",
      city: "Санкт-Петербург",
      website: "https://northstudio.example.com",
      size: "51-200",
      logoUrl:
        "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=300&q=80"
    },
    internship: {
      isPaid: true,
      durationMonths: 6,
      schedule: "20 часов в неделю",
      mentorSupport: true
    },
    createdAt: "2026-05-10T00:00:00.000Z",
    _count: {
      applications: 32,
      favorites: 88
    }
  },
  {
    id: "vac-2",
    title: "Стажер UI/UX-дизайнер",
    description:
      "Работай над исследованиями, прототипами интерфейсов и дизайн-системой вместе с небольшой командой, которая любит аккуратность и детали.",
    salaryFrom: 45000,
    salaryTo: 70000,
    city: "Москва",
    employmentType: "PART_TIME",
    experienceLevel: "Junior",
    skills: ["Figma", "Исследования", "Прототипирование"],
    isRemote: false,
    company: {
      id: "comp-2",
      name: "Hearth Lab",
      description: "Создаем человеко-ориентированные цифровые продукты для учебы и работы.",
      city: "Москва",
      website: "https://hearthlab.example.com",
      size: "11-50",
      logoUrl:
        "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=300&q=80"
    },
    internship: {
      isPaid: true,
      durationMonths: 4,
      schedule: "Гибрид, 3 дня в неделю",
      mentorSupport: true
    },
    createdAt: "2026-05-12T00:00:00.000Z",
    _count: {
      applications: 19,
      favorites: 44
    }
  },
  {
    id: "vac-3",
    title: "Junior Backend-разработчик",
    description:
      "Разрабатывай API на Node.js, улучшай модели данных и расти в backend-направлении с сильной ревью-культурой и поддержкой команды.",
    salaryFrom: 90000,
    salaryTo: 140000,
    city: "Казань",
    employmentType: "FULL_TIME",
    experienceLevel: "Junior",
    skills: ["Node.js", "Express", "PostgreSQL", "Prisma"],
    isRemote: true,
    company: {
      id: "comp-3",
      name: "Lumen Stack",
      description: "Распределенная SaaS-команда, которая делает насыщенные backend-сервисы.",
      city: "Казань",
      website: "https://lumenstack.example.com",
      size: "201-500",
      logoUrl:
        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=300&q=80"
    },
    internship: null,
    createdAt: "2026-05-14T00:00:00.000Z",
    _count: {
      applications: 12,
      favorites: 39
    }
  }
];

export const demoUser: User = {
  id: "user-1",
  email: "student@careernest.dev",
  fullName: "Максим Соколов",
  role: "USER",
  headline: "Стажер frontend-разработчик",
  bio: "Люблю собирать чистые интерфейсы и быстрее всего учусь на реальных задачах в продукте.",
  city: "Казань",
  phone: "+7 (900) 123-45-67",
  skills: ["React", "TypeScript", "Tailwind", "Git"],
  theme: "light",
  resumes: [
    {
      id: "resume-1",
      title: "Резюме Frontend-разработчика",
      fileUrl: "/uploads/demo-resume.pdf",
      summary: "Пет-проекты, учебные кейсы и мотивация на стажировку.",
      isPrimary: true
    }
  ],
  favorites: [{ vacancy: demoVacancies[0] }],
  applications: []
};

export const demoApplications: Application[] = [
  {
    id: "app-1",
    status: "REVIEWING",
    coverLetter: "Хочу расти в продуктовой команде, быстро учиться и приносить пользу с первых недель.",
    createdAt: "2026-05-15T00:00:00.000Z",
    vacancy: demoVacancies[0],
    resume: demoUser.resumes?.[0]
  }
];
