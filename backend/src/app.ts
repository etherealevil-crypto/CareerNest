import cors from "cors";
import express from "express";
import morgan from "morgan";
import { fileURLToPath } from "node:url";
import { env } from "./config/env.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { userRouter } from "./modules/users/user.routes.js";
import { companyRouter } from "./modules/companies/company.routes.js";
import { vacancyRouter } from "./modules/vacancies/vacancy.routes.js";
import { resumeRouter } from "./modules/resumes/resume.routes.js";
import { favoriteRouter } from "./modules/favorites/favorite.routes.js";
import { applicationRouter } from "./modules/applications/application.routes.js";
import { adminRouter } from "./modules/admin/admin.routes.js";
import { searchRouter } from "./modules/search/search.routes.js";
import { internshipRouter } from "./modules/internships/internship.routes.js";
import { statsRouter } from "./modules/stats/stats.routes.js";
import { chatRouter } from "./modules/chat/chat.routes.js";

export const app = express();
const uploadsDir = fileURLToPath(new URL("../uploads", import.meta.url));

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use("/uploads", express.static(uploadsDir));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "CareerNest API" });
});

app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/companies", companyRouter);
app.use("/api/vacancies", vacancyRouter);
app.use("/api/internships", internshipRouter);
app.use("/api/resumes", resumeRouter);
app.use("/api/favorites", favoriteRouter);
app.use("/api/applications", applicationRouter);
app.use("/api/admin", adminRouter);
app.use("/api/search", searchRouter);
app.use("/api/stats", statsRouter);
app.use("/api/chat", chatRouter);

app.use(errorMiddleware);
