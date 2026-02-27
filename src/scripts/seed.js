import bcrypt from "bcryptjs";
import { dbHelpers } from "../db/database.js";

const DUMMY_PASSWORD = "password123"; // Same password for all dummy users

async function seed() {
  try {
    console.log("[seed] Initializing SQLite database...");
    // Database is already initialized when importing dbHelpers

    // Clear existing data
    console.log("[seed] Clearing existing data...");
    dbHelpers.deleteAll();
    console.log("[seed] Cleared existing data");

    const passwordHash = await bcrypt.hash(DUMMY_PASSWORD, 10);

    // Create recruiters
    console.log("[seed] Creating recruiters...");
    const recruiter1 = dbHelpers.createUser({
      name: "Sarah Johnson",
      email: "sarah@techrecruit.com",
      passwordHash,
      role: "recruiter"
    });

    const recruiter2 = dbHelpers.createUser({
      name: "Michael Chen",
      email: "michael@startupjobs.io",
      passwordHash,
      role: "recruiter"
    });

    const recruiter3 = dbHelpers.createUser({
      name: "Emily Rodriguez",
      email: "emily@bigcorp.com",
      passwordHash,
      role: "recruiter"
    });

    console.log(`[seed] Created ${3} recruiters`);

    // Create students
    console.log("[seed] Creating students...");
    const student1 = dbHelpers.createUser({
      name: "Alex Kumar",
      email: "alex@student.edu",
      passwordHash,
      role: "student"
    });

    const student2 = dbHelpers.createUser({
      name: "Jordan Smith",
      email: "jordan@student.edu",
      passwordHash,
      role: "student"
    });

    const student3 = dbHelpers.createUser({
      name: "Taylor Lee",
      email: "taylor@student.edu",
      passwordHash,
      role: "student"
    });

    const student4 = dbHelpers.createUser({
      name: "Morgan Brown",
      email: "morgan@student.edu",
      passwordHash,
      role: "student"
    });

    console.log(`[seed] Created ${4} students`);

    // Create jobs
    console.log("[seed] Creating jobs...");
    const job1 = dbHelpers.createJob({
      recruiterId: recruiter1.id,
      title: "Senior Full Stack Developer",
      descriptionText: `We are looking for an experienced Full Stack Developer to join our dynamic team. 
The ideal candidate will have strong expertise in React, Node.js, and MongoDB. 
You will be responsible for designing and implementing scalable web applications, 
collaborating with cross-functional teams, and mentoring junior developers. 
Experience with cloud platforms (AWS/Azure) and CI/CD pipelines is a plus.`,
      requiredSkills: ["React", "Node.js", "MongoDB", "JavaScript", "Express.js", "REST APIs"],
      softSkills: ["Communication", "Teamwork", "Problem-solving", "Leadership"],
      minYears: 5,
      educationMin: "Bachelor's",
      status: "open"
    });

    const job2 = dbHelpers.createJob({
      recruiterId: recruiter1.id,
      title: "Junior Frontend Developer",
      descriptionText: `Join our team as a Junior Frontend Developer! 
We're seeking a motivated individual with a passion for creating beautiful, 
responsive user interfaces. You'll work with React, TypeScript, and modern CSS frameworks. 
This is a great opportunity for recent graduates or those with 1-2 years of experience. 
We offer mentorship and growth opportunities.`,
      requiredSkills: ["React", "JavaScript", "HTML", "CSS", "TypeScript"],
      softSkills: ["Eagerness to learn", "Attention to detail", "Collaboration"],
      minYears: 1,
      educationMin: "Bachelor's",
      status: "open"
    });

    const job3 = dbHelpers.createJob({
      recruiterId: recruiter2.id,
      title: "Machine Learning Engineer",
      descriptionText: `We're building cutting-edge AI products and need a talented ML Engineer. 
You'll work with Python, TensorFlow/PyTorch, and large datasets. 
Experience with NLP, computer vision, or recommendation systems is highly valued. 
You'll collaborate with data scientists and product teams to deploy models to production.`,
      requiredSkills: ["Python", "Machine Learning", "TensorFlow", "PyTorch", "NLP", "Data Science"],
      softSkills: ["Analytical thinking", "Research skills", "Communication"],
      minYears: 3,
      educationMin: "Master's",
      status: "open"
    });

    const job4 = dbHelpers.createJob({
      recruiterId: recruiter2.id,
      title: "DevOps Engineer",
      descriptionText: `Looking for a DevOps Engineer to streamline our infrastructure and deployment processes. 
You'll work with Docker, Kubernetes, AWS, and CI/CD tools like Jenkins or GitHub Actions. 
Experience with monitoring tools (Prometheus, Grafana) and infrastructure as code (Terraform) is preferred.`,
      requiredSkills: ["Docker", "Kubernetes", "AWS", "CI/CD", "Linux", "Jenkins"],
      softSkills: ["Systematic approach", "Documentation", "Troubleshooting"],
      minYears: 4,
      educationMin: "Bachelor's",
      status: "open"
    });

    const job5 = dbHelpers.createJob({
      recruiterId: recruiter3.id,
      title: "Product Manager",
      descriptionText: `We're seeking an experienced Product Manager to drive product strategy and execution. 
You'll work closely with engineering, design, and business teams to define roadmaps, 
prioritize features, and ensure successful product launches. 
Experience with agile methodologies and data-driven decision making is essential.`,
      requiredSkills: ["Product Management", "Agile", "Analytics", "User Research", "Roadmapping"],
      softSkills: ["Strategic thinking", "Stakeholder management", "Leadership", "Communication"],
      minYears: 5,
      educationMin: "Bachelor's",
      status: "open"
    });

    const job6 = dbHelpers.createJob({
      recruiterId: recruiter3.id,
      title: "UI/UX Designer",
      descriptionText: `Join our design team as a UI/UX Designer! 
You'll create intuitive and visually appealing interfaces for web and mobile applications. 
Proficiency in Figma, Adobe XD, or Sketch is required. 
You'll conduct user research, create wireframes and prototypes, and collaborate with developers.`,
      requiredSkills: ["Figma", "UI Design", "UX Design", "Prototyping", "User Research"],
      softSkills: ["Creativity", "Empathy", "Attention to detail", "Collaboration"],
      minYears: 2,
      educationMin: "Bachelor's",
      status: "closed"
    });

    console.log(`[seed] Created ${6} jobs`);

    // Create sample applications with dummy scores
    console.log("[seed] Creating applications...");

    // Alex applies to multiple jobs
    dbHelpers.createApplication({
      jobId: job1.id,
      studentId: student1.id,
      resumeText: `Alex Kumar
Software Engineer
Email: alex@student.edu

EXPERIENCE:
Senior Developer at TechCorp (2020-2024)
- Built React applications with Node.js backend
- Worked with MongoDB databases
- Led a team of 3 junior developers

Developer at StartupXYZ (2018-2020)
- Developed REST APIs using Express.js
- Implemented CI/CD pipelines

EDUCATION:
Bachelor's in Computer Science, State University (2018)

SKILLS:
React, Node.js, MongoDB, JavaScript, Express.js, AWS, Git`,
      status: "submitted",
      scoreSnapshot: {
        finalScore: 87,
        components: {
          skills: 0.85,
          experience: 0.9,
          education: 1.0,
          semantic: 0.8
        },
        skillsDetail: {
          matched: ["React", "Node.js", "MongoDB", "JavaScript", "Express.js"],
          missing: ["REST APIs"],
          bonus: ["AWS", "Git"],
          technicalScore: 0.85,
          softScore: 0.7
        },
        timeline: {
          entries: [
            { role: "Senior Developer", company: "TechCorp", startDate: "2020-01", endDate: "2024-12" },
            { role: "Developer", company: "StartupXYZ", startDate: "2018-06", endDate: "2020-01" }
          ],
          gaps: [],
          overlaps: []
        },
        aiStatus: "ok",
        explanation: "Strong match with 5+ years of relevant experience. Excellent technical skills alignment including React, Node.js, and MongoDB. Leadership experience is a bonus."
      }
    });

    dbHelpers.createApplication({
      jobId: job3.id,
      studentId: student1.id,
      resumeText: `Alex Kumar
Software Engineer
Email: alex@student.edu

EXPERIENCE:
Senior Developer at TechCorp (2020-2024)
- Built React applications with Node.js backend
- Worked with MongoDB databases

EDUCATION:
Bachelor's in Computer Science, State University (2018)

SKILLS:
React, Node.js, MongoDB, JavaScript, Express.js`,
      status: "submitted",
      scoreSnapshot: {
        finalScore: 42,
        components: {
          skills: 0.2,
          experience: 0.6,
          education: 0.6,
          semantic: 0.3
        },
        skillsDetail: {
          matched: [],
          missing: ["Python", "Machine Learning", "TensorFlow", "PyTorch", "NLP", "Data Science"],
          bonus: ["React", "Node.js"],
          technicalScore: 0.2,
          softScore: 0.5
        },
        timeline: {
          entries: [
            { role: "Senior Developer", company: "TechCorp", startDate: "2020-01", endDate: "2024-12" }
          ],
          gaps: [],
          overlaps: []
        },
        aiStatus: "ok",
        explanation: "Limited match. Candidate has strong web development skills but lacks ML/AI experience and required Python/ML frameworks. Education level may be below requirement."
      }
    });

    // Jordan applies to jobs
    dbHelpers.createApplication({
      jobId: job2.id,
      studentId: student2.id,
      resumeText: `Jordan Smith
Frontend Developer
Email: jordan@student.edu

EXPERIENCE:
Junior Developer at WebAgency (2023-2024)
- Developed React components
- Worked with TypeScript
- Created responsive layouts with CSS

EDUCATION:
Bachelor's in Computer Science, Tech University (2023)

SKILLS:
React, JavaScript, HTML, CSS, TypeScript, Git`,
      status: "accepted",
      scoreSnapshot: {
        finalScore: 92,
        components: {
          skills: 1.0,
          experience: 1.0,
          education: 1.0,
          semantic: 0.75
        },
        skillsDetail: {
          matched: ["React", "JavaScript", "HTML", "CSS", "TypeScript"],
          missing: [],
          bonus: ["Git"],
          technicalScore: 1.0,
          softScore: 0.8
        },
        timeline: {
          entries: [
            { role: "Junior Developer", company: "WebAgency", startDate: "2023-06", endDate: "2024-12" }
          ],
          gaps: [],
          overlaps: []
        },
        aiStatus: "ok",
        explanation: "Perfect match! All required skills present, appropriate experience level, and strong education background. Excellent candidate for junior role."
      }
    });

    dbHelpers.createApplication({
      jobId: job1.id,
      studentId: student2.id,
      resumeText: `Jordan Smith
Frontend Developer
Email: jordan@student.edu

EXPERIENCE:
Junior Developer at WebAgency (2023-2024)
- Developed React components

EDUCATION:
Bachelor's in Computer Science, Tech University (2023)

SKILLS:
React, JavaScript, HTML, CSS, TypeScript`,
      status: "submitted",
      scoreSnapshot: {
        finalScore: 58,
        components: {
          skills: 0.5,
          experience: 0.2,
          education: 1.0,
          semantic: 0.5
        },
        skillsDetail: {
          matched: ["React", "JavaScript"],
          missing: ["Node.js", "MongoDB", "Express.js", "REST APIs"],
          bonus: ["HTML", "CSS", "TypeScript"],
          technicalScore: 0.5,
          softScore: 0.6
        },
        timeline: {
          entries: [
            { role: "Junior Developer", company: "WebAgency", startDate: "2023-06", endDate: "2024-12" }
          ],
          gaps: [],
          overlaps: []
        },
        aiStatus: "ok",
        explanation: "Partial match. Strong frontend skills but lacks backend experience (Node.js, MongoDB) required for senior full stack role. Experience level below requirement."
      }
    });

    // Taylor applies
    dbHelpers.createApplication({
      jobId: job3.id,
      studentId: student3.id,
      resumeText: `Taylor Lee
Machine Learning Engineer
Email: taylor@student.edu

EXPERIENCE:
ML Engineer at AI Labs (2021-2024)
- Developed NLP models using PyTorch
- Worked with TensorFlow for computer vision
- Deployed models to production

Research Assistant at University (2019-2021)
- Published papers on recommendation systems

EDUCATION:
Master's in Computer Science, AI University (2021)
Bachelor's in Mathematics, State College (2019)

SKILLS:
Python, Machine Learning, TensorFlow, PyTorch, NLP, Data Science, Deep Learning`,
      status: "submitted",
      scoreSnapshot: {
        finalScore: 95,
        components: {
          skills: 1.0,
          experience: 1.0,
          education: 1.0,
          semantic: 0.9
        },
        skillsDetail: {
          matched: ["Python", "Machine Learning", "TensorFlow", "PyTorch", "NLP", "Data Science"],
          missing: [],
          bonus: ["Deep Learning"],
          technicalScore: 1.0,
          softScore: 0.85
        },
        timeline: {
          entries: [
            { role: "ML Engineer", company: "AI Labs", startDate: "2021-06", endDate: "2024-12" },
            { role: "Research Assistant", company: "University", startDate: "2019-09", endDate: "2021-06" }
          ],
          gaps: [],
          overlaps: []
        },
        aiStatus: "ok",
        explanation: "Exceptional match! All required skills present, strong ML experience, Master's degree, and relevant research background. Ideal candidate."
      }
    });

    // Morgan applies
    dbHelpers.createApplication({
      jobId: job4.id,
      studentId: student4.id,
      resumeText: `Morgan Brown
DevOps Engineer
Email: morgan@student.edu

EXPERIENCE:
DevOps Engineer at CloudCorp (2020-2024)
- Managed Kubernetes clusters
- Set up CI/CD pipelines with Jenkins
- Infrastructure automation with Terraform

Junior DevOps at Startup (2019-2020)
- Docker containerization
- AWS cloud services

EDUCATION:
Bachelor's in Computer Engineering, Tech Institute (2019)

SKILLS:
Docker, Kubernetes, AWS, CI/CD, Linux, Jenkins, Terraform, Prometheus`,
      status: "submitted",
      scoreSnapshot: {
        finalScore: 91,
        components: {
          skills: 1.0,
          experience: 1.0,
          education: 1.0,
          semantic: 0.85
        },
        skillsDetail: {
          matched: ["Docker", "Kubernetes", "AWS", "CI/CD", "Linux", "Jenkins"],
          missing: [],
          bonus: ["Terraform", "Prometheus"],
          technicalScore: 1.0,
          softScore: 0.8
        },
        timeline: {
          entries: [
            { role: "DevOps Engineer", company: "CloudCorp", startDate: "2020-03", endDate: "2024-12" },
            { role: "Junior DevOps", company: "Startup", startDate: "2019-07", endDate: "2020-03" }
          ],
          gaps: [],
          overlaps: []
        },
        aiStatus: "ok",
        explanation: "Excellent match! Strong DevOps background with all required skills, appropriate experience level, and bonus skills in infrastructure as code and monitoring."
      }
    });

    dbHelpers.createApplication({
      jobId: job5.id,
      studentId: student4.id,
      resumeText: `Morgan Brown
DevOps Engineer
Email: morgan@student.edu

EXPERIENCE:
DevOps Engineer at CloudCorp (2020-2024)
- Managed Kubernetes clusters

EDUCATION:
Bachelor's in Computer Engineering, Tech Institute (2019)

SKILLS:
Docker, Kubernetes, AWS`,
      status: "submitted",
      scoreSnapshot: {
        finalScore: 45,
        components: {
          skills: 0.2,
          experience: 0.8,
          education: 1.0,
          semantic: 0.4
        },
        skillsDetail: {
          matched: [],
          missing: ["Product Management", "Agile", "Analytics", "User Research", "Roadmapping"],
          bonus: ["Docker", "Kubernetes", "AWS"],
          technicalScore: 0.2,
          softScore: 0.6
        },
        timeline: {
          entries: [
            { role: "DevOps Engineer", company: "CloudCorp", startDate: "2020-03", endDate: "2024-12" }
          ],
          gaps: [],
          overlaps: []
        },
        aiStatus: "ok",
        explanation: "Low match. Candidate has strong technical DevOps skills but lacks product management experience, agile methodologies, and user research capabilities required for PM role."
      }
    });

    console.log(`[seed] Created ${6} applications`);

    console.log("\n[seed] ✅ Database seeded successfully!");
    console.log("\n[seed] Login credentials (all users use password: 'password123'):");
    console.log("\nRecruiters:");
    console.log(`  - ${recruiter1.email} (${recruiter1.name})`);
    console.log(`  - ${recruiter2.email} (${recruiter2.name})`);
    console.log(`  - ${recruiter3.email} (${recruiter3.name})`);
    console.log("\nStudents:");
    console.log(`  - ${student1.email} (${student1.name})`);
    console.log(`  - ${student2.email} (${student2.name})`);
    console.log(`  - ${student3.email} (${student3.name})`);
    console.log(`  - ${student4.email} (${student4.name})`);

    process.exit(0);
  } catch (error) {
    console.error("[seed] Error:", error);
    process.exit(1);
  }
}

seed();
