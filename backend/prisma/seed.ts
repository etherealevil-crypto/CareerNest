import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.application.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.internship.deleteMany();
  await prisma.vacancy.deleteMany();
  await prisma.resume.deleteMany();
  await prisma.company.deleteMany();
  await prisma.adminLog.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("123456", 10);

  const [admin, employer, candidate] = await Promise.all([
    prisma.user.create({
      data: {
        email: "admin@careernest.dev",
        passwordHash,
        fullName: "Anna Volkova",
        role: "ADMIN",
        country: "Russia",
        city: "Moscow",
        headline: "Platform administrator",
        phoneCountryCode: "+7",
        phone: "+79990001122",
        skills: ["moderation", "analytics", "management"]
      }
    }),
    prisma.user.create({
      data: {
        email: "hr@northstudio.dev",
        passwordHash,
        fullName: "Igor Petrov",
        role: "EMPLOYER",
        country: "Russia",
        city: "Saint Petersburg",
        headline: "HR Lead at North Studio",
        phoneCountryCode: "+7",
        phone: "+79995554433",
        skills: ["hiring", "recruiting", "branding"]
      }
    }),
    prisma.user.create({
      data: {
        email: "student@careernest.dev",
        passwordHash,
        fullName: "Maksim Sokolov",
        role: "USER",
        country: "Russia",
        city: "Kazan",
        headline: "Frontend developer intern",
        phoneCountryCode: "+7",
        phone: "+79001234567",
        skills: ["react", "typescript", "figma"]
      }
    })
  ]);

  const company = await prisma.company.create({
    data: {
      ownerId: employer.id,
      name: "North Studio",
      description: "A product company building calm digital tools for career growth.",
      website: "https://northstudio.example.com",
      city: "Saint Petersburg",
      size: "51-200",
      logoUrl: "https://images.unsplash.com/photo-1551434678-e076c223a692"
    }
  });

  const vacancy = await prisma.vacancy.create({
    data: {
      companyId: company.id,
      title: "Frontend Developer Intern",
      description:
        "We are looking for a trainee who wants to work with React, TypeScript, component systems, and product analytics. You will join a supportive team and ship production features.",
      salaryFrom: 50000,
      salaryTo: 80000,
      city: "Saint Petersburg",
      employmentType: "INTERNSHIP",
      experienceLevel: "Junior / Intern",
      skills: ["react", "typescript", "css", "figma"],
      isRemote: true,
      status: "PUBLISHED",
      internship: {
        create: {
          isPaid: true,
          durationMonths: 6,
          schedule: "Flexible 20h/week",
          mentorSupport: true
        }
      }
    }
  });

  const resume = await prisma.resume.create({
    data: {
      userId: candidate.id,
      title: "Frontend Resume",
      fileUrl: "/uploads/demo-resume.pdf",
      summary: "Student portfolio, pet projects, and internship motivation letter.",
      isPrimary: true
    }
  });

  await prisma.application.create({
    data: {
      userId: candidate.id,
      vacancyId: vacancy.id,
      resumeId: resume.id,
      status: "REVIEWING",
      coverLetter: "I want to grow as a frontend engineer and contribute to real products."
    }
  });

  await prisma.favorite.create({
    data: {
      userId: candidate.id,
      vacancyId: vacancy.id
    }
  });

  await prisma.adminLog.create({
    data: {
      adminId: admin.id,
      action: "APPROVE_VACANCY",
      entityType: "VACANCY",
      entityId: vacancy.id,
      metadata: {
        reason: "Seeded publication for diploma demo"
      }
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
