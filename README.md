# THIRAN Placement Preparation

An AI-ready student learning and placement preparation portal built with Spring Boot, Spring Security (JWT), Spring Data JPA, MySQL, and a plain HTML/CSS/JavaScript frontend.

## Implemented modules (MVP)

- **1. Authentication and user management**: registration (students), login, JWT authentication, and role-based access control for STUDENT, ADMIN, and MENTOR.
- **2. Student dashboard**: readiness score, eligibility summary, progress chart, score breakdown chart, and profile editing.
- **3. Placement readiness score**: weighted score from aptitude (25%), coding (25%), communication (15%), resume (15%), and projects (20%). A snapshot is stored on each profile update to build the history chart.
- **4. Eligibility checker**: compares CGPA, backlogs, branch, and skills against each company. Reports ELIGIBLE, ALMOST_ELIGIBLE (one gap), or NOT_ELIGIBLE, with the specific gaps listed.
- **5. Company preparation kits**: admins manage company exam patterns, interview rounds, question types, eligibility requirements, and salary information; students can browse the kits.
- **6. Resume tools**: PDF/DOCX text extraction, local section/keyword checks, and a template-based resume draft. The score is a local structure check, not an AI ATS score.
- **7. Aptitude and coding practice**: timed quant, logical, and verbal tests with saved scoring and review, plus private code drafts. Code execution is disabled because Judge0 is not configured.
- **8. Mock interview practice**: HR and technical prompts, optional browser speech-to-text, and a local rubric score. This is not AI feedback.
- **9. Personalized roadmap**: save a target role, timeline, and weak areas to create an editable weekly plan; practice results can refresh weak areas.
- **11. Placement drive calendar**: admins manage drive dates and registration deadlines; students can view upcoming drives and in-app reminders. Email notifications are not configured.
- **12. Placement officer panel**: batch readiness analytics and admin-only management of companies, drives, question-bank entries, and resources.
- **13. Placement resource library**: admins publish categorized, tagged resources for students.

**14. Semester exam preparation** is interactive: students can track subject and unit progress, record exam dates, save previous-paper links and topics, see repeated topics, and generate persisted timetable-based revision plans. The planner is not AI-powered yet.
- **15. CIE management and tracking**: students save CIE-1, CIE-2, assignment, lab, and attendance data by subject. It calculates internal percentages, estimates exam marks needed using an editable internal weight, and flags low marks or attendance.
- **16. Study assistant**: students paste notes or upload a text-based PDF to create local extractive summaries, short notes, flashcards, MCQs, and 2-/10-mark prompts. Q&A searches the saved source text; no external AI service is used.
- **17. Academic analytics**: students record SGPA/CGPA, view semester trends and subject attendance, and estimate CGPA using editable current marks. The predictor uses equal internal/exam weights and simple grade-point bands as a configurable estimate, not an institution-specific official result.
- **18. Faculty CIE panel**: MENTOR and ADMIN accounts can publish CIE schedules, assignments, notes, and student-targeted marks, and review student CIE and attendance records. Student accounts cannot access faculty endpoints.

External AI, Judge0 code execution, and email integrations are intentionally inactive until configured. Student-facing pages label local alternatives accurately; resume files, interview answers, study materials, and code are not sent to third-party services. Faculty accounts must be assigned the `MENTOR` role by an administrator.

## Requirements

- JDK 17 or later
- Maven 3.9 or later
- MySQL 8.x

## Setup

1. Start MySQL. The database `thiran_db` is created automatically. The default credentials are `root` / `NewPassword123`, and they can be overridden with the `DB_USERNAME` and `DB_PASSWORD` environment variables.
2. To create the schema manually, run `sql/mysql_schema.sql` in MySQL. Run `sql/practice_questions_seed.sql` to load the expanded practice question bank. Otherwise, Hibernate creates and updates tables when the application starts and loads the starter questions.
3. Set a strong secret for production with `JWT_SECRET`.
4. Run the application:

   ```
   mvn spring-boot:run
   ```

4. Open http://localhost:8080 in a browser.

On first start, an admin account is seeded. Its default credentials are `admin@placement.local` / `Admin@12345`. Change them with `ADMIN_EMAIL` and `ADMIN_PASSWORD` before deploying. Five sample companies are also added.

## API overview

| Method | Path | Role | Purpose |
|---|---|---|---|
| POST | /api/auth/register | Public | Create a student account |
| POST | /api/auth/login | Public | Obtain a JWT |
| GET | /api/profile | Any authenticated | Read own profile |
| PUT | /api/profile | Any authenticated | Update profile and record a readiness snapshot |
| GET | /api/readiness | Any authenticated | Readiness score, breakdown, and history |
| GET | /api/eligibility | Any authenticated | Company eligibility report |
| GET | /api/companies | Any authenticated | Company catalogue |
| GET | /api/academic/semester-prep | STUDENT | Read own subjects, exam schedules, papers, and repeated topics |
| POST/PUT/DELETE | /api/academic/semester-prep/... | STUDENT | Manage subjects, units, exams, papers, and revision plans |
| GET/POST/PUT/DELETE | /api/academic/records[/{id}] | STUDENT | Manage own CIE, study materials, and GPA entries |
| POST | /api/academic/study-assistant/{generate,extract} | STUDENT | Generate local study aids or extract text from a PDF |
| GET/POST/DELETE | /api/faculty/academic/** | MENTOR, ADMIN | Review student CIE data and publish academic updates |
| GET | /api/admin/analytics | ADMIN | Batch analytics |
| POST/PUT/DELETE | /api/admin/companies[/{id}] | ADMIN | Manage companies |
| GET/POST/PUT/DELETE | /api/placement/** | STUDENT | Read and manage own resumes, practice attempts, code drafts, interview answers, roadmaps, drives, reminders, and resources |
| GET/POST/PUT/DELETE | /api/admin/drives[/{id}], /api/admin/questions[/{id}], /api/admin/resources[/{id}] | ADMIN | Manage drives, practice questions, and resources |

Protected endpoints expect the header `Authorization: Bearer <token>`.

## Project layout

```
src/main/java/com/thiran/placement/
  config/        Security configuration and data seeding
  controller/    REST controllers
  dto/           Request and response records with validation
  exception/     Global error handling
  model/         JPA entities and enums
  repository/    Spring Data repositories
  security/      JWT service and authentication filter
  service/       Business logic (readiness, eligibility, analytics)
  util/          Shared converters
src/main/resources/
  application.properties
  static/        HTML, CSS, and JavaScript frontend
```

## Notes

- Schema is managed by Hibernate (`ddl-auto=update`). For production, switch to Flyway or Liquibase migrations.
- Passwords are hashed with BCrypt. Tokens are HS256-signed with a 24-hour expiry.
- Chart.js is loaded from a CDN, so the dashboard charts need internet access.
