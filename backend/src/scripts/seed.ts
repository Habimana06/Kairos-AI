import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDb } from "../config/db.js";
import { User } from "../models/User.js";
import { Job } from "../models/Job.js";
import { Applicant } from "../models/Applicant.js";
import { DUMMY_APPLICANTS } from "../data/dummyApplicants.js";

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error("MONGO_URI required");
  process.exit(1);
}
const mongoUri = MONGO_URI;

async function main() {
  await connectDb(mongoUri);
  const email = "demo@umurava.local";
  let user = await User.findOne({ email });
  if (!user) {
    const passwordHash = await bcrypt.hash("DemoPass123!", 10);
    user = await User.create({
      name: "Demo Recruiter",
      email,
      passwordHash,
      organization: "Umurava Demo Org",
      role: "recruiter",
      scoringWeights: {
        skills: 40,
        experience: 30,
        education: 15,
        extras: 10,
        soft_skills: 5,
      },
      preferences: { defaultShortlistSize: 10, notifyEmail: false },
    });
    console.log("Created demo user:", email, "/ DemoPass123!");
  } else {
    console.log("Demo user exists:", email);
  }

  const existingJob = await Job.findOne({
    createdBy: user._id,
    title: "Senior Full-Stack Engineer — Screening Demo",
  });
  let job = existingJob;
  if (!job) {
    job = await Job.create({
      title: "Senior Full-Stack Engineer — Screening Demo",
      description:
        "Build recruiter-facing AI screening dashboards with Next.js and Express. Own features end-to-end.",
      requirements:
        "5+ years TypeScript, React, Node.js, MongoDB, REST APIs, auth, file uploads, LLM integration experience preferred.",
      skillsRequired: [
        "TypeScript",
        "React",
        "Node.js",
        "MongoDB",
        "REST APIs",
        "Next.js",
        "Tailwind CSS",
      ],
      educationLevel: "Bachelor or equivalent experience",
      experienceYears: 5,
      location: "Remote — Africa/Europe overlap",
      jobType: "full-time",
      createdBy: user._id,
    });
    console.log("Created demo job:", job.title);
  }

  const count = await Applicant.countDocuments({ jobId: job._id });
  if (count >= 30) {
    console.log("Applicants already seeded:", count);
    process.exit(0);
  }
  await Applicant.deleteMany({ jobId: job._id });
  for (const d of DUMMY_APPLICANTS) {
    const [firstName, ...rest] = d.fullName.split(" ");
    const lastName = rest.join(" ") || "Unknown";
    const rawSkills = (d.talentProfileData.skills as string[]) || [];
    const rawLanguages = (d.talentProfileData.languages as string[]) || ["English"];
    const rawCerts = (d.talentProfileData.certifications as string[]) || [];
    const yearsExperience = Number(d.talentProfileData.yearsExperience || 0);
    const talentProfileData = {
      firstName,
      lastName,
      email: d.email,
      headline: String(d.talentProfileData.headline || "Professional"),
      bio: d.resumeText,
      location: d.location,
      skills: rawSkills.map((name) => ({
        name,
        level: yearsExperience >= 8 ? "Expert" : yearsExperience >= 5 ? "Advanced" : "Intermediate",
        yearsOfExperience: Math.max(1, Math.min(30, yearsExperience || 1)),
      })),
      languages: rawLanguages.map((name) => ({ name, proficiency: "Fluent" })),
      experience: [
        {
          company: "Unknown",
          role: String(d.talentProfileData.headline || "Engineer"),
          startDate: "2020-01",
          endDate: "Present",
          description: d.resumeText,
          technologies: rawSkills.slice(0, 6),
          isCurrent: true,
        },
      ],
      education: [
        {
          institution: "Unknown",
          degree: "Unknown",
          fieldOfStudy: "Unknown",
          startYear: 2018,
          endYear: 2022,
        },
      ],
      certifications: rawCerts.map((name) => ({ name, issuer: "Unknown", issueDate: "2023-01" })),
      projects: [
        {
          name: "Portfolio Project",
          description: d.resumeText,
          technologies: rawSkills.slice(0, 5),
          role: String(d.talentProfileData.headline || "Contributor"),
          startDate: "2023-01",
          endDate: "2024-01",
        },
      ],
      availability: {
        status: "Open to Opportunities",
        type: "Full-time",
      },
      socialLinks: {
        linkedin: String(d.talentProfileData.linkedInUrl || ""),
        portfolio: String(d.talentProfileData.portfolioUrl || ""),
      },
    };
    await Applicant.create({
      jobId: job._id,
      fullName: d.fullName,
      email: d.email,
      phone: d.phone,
      location: d.location,
      talentProfileData,
      resumeText: d.resumeText,
      parsedResumeData: {
        skills: rawSkills,
        education: [],
        experience: [],
        projects: [],
        certifications: rawCerts,
        summary: d.resumeText.slice(0, 400),
      },
      sourceType: "UMURAVA_PROFILE",
    });
  }
  console.log("Seeded", DUMMY_APPLICANTS.length, "applicants for job", String(job._id));
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
