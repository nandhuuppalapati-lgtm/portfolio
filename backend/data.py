from schemas import (
    ContactLink,
    EducationItem,
    ExperienceItem,
    PortfolioResponse,
    Profile,
    ProjectItem,
    PublicationItem,
    SkillCategory,
    utc_now_iso,
)


def get_portfolio_data() -> PortfolioResponse:
    return PortfolioResponse(
        profile=Profile(
            name="Bala Sri Bhavya Nandini Uppalapati",
            short_name="Bhavya Nandini",
            role="Full Stack Developer",
            tagline="Architecting resilient FastAPI backends, role-based enterprise systems, and fluid React interfaces.",
            phone="+91-7337437042",
            email="nandhuuppalapati@gmail.com",
            location="India",
            availability="Open to Full Stack & Backend Roles",
            summary=(
                "Full Stack Developer with nearly one year of combined internship and professional experience "
                "contributing to the development of web-based applications. Skilled in translating application "
                "requirements into functional solutions, developing backend functionality, integrating frontend "
                "and backend components, and working with databases. Experienced in collaborating with development "
                "teams, resolving technical issues, and improving application functionality throughout the software "
                "development lifecycle."
            ),
            links=[
                ContactLink(label="Email", url="mailto:nandhuuppalapati@gmail.com", icon="mail"),
                ContactLink(label="Phone", url="tel:+917337437042", icon="phone"),
                ContactLink(label="LinkedIn", url="https://linkedin.com", icon="linkedin"),
                ContactLink(label="GitHub", url="https://github.com", icon="github"),
            ],
        ),
        skills=[
            SkillCategory(
                id="languages",
                title="Programming Languages",
                accent="#38bdf8",
                items=["Python", "JavaScript", "C"],
            ),
            SkillCategory(
                id="backend",
                title="Backend Technologies",
                accent="#a855f7",
                items=["FastAPI", "Django", "Node.js", "Express.js"],
            ),
            SkillCategory(
                id="frontend",
                title="Frontend Technologies",
                accent="#22d3ee",
                items=["React.js", "HTML", "CSS", "Bootstrap"],
            ),
            SkillCategory(
                id="databases",
                title="Databases",
                accent="#34d399",
                items=["PostgreSQL", "Neon", "MongoDB Atlas", "MySQL"],
            ),
            SkillCategory(
                id="api",
                title="API Development",
                accent="#f472b6",
                items=["REST APIs", "Swagger", "Postman"],
            ),
            SkillCategory(
                id="concepts",
                title="Core Concepts",
                accent="#fbbf24",
                items=["Authentication", "Authorization", "JWT", "RBAC", "Request Validation"],
            ),
            SkillCategory(
                id="tools",
                title="Tools",
                accent="#818cf8",
                items=["Git", "GitHub"],
            ),
        ],
        experience=[
            ExperienceItem(
                id="sivion-full-stack",
                company="Sivion Global Technologies",
                role="Full Stack Developer",
                period="April 2026 – Present",
                current=True,
                highlights=[
                    "Develop and maintain web application features using Python, FastAPI, and React.js.",
                    "Implement backend business logic, application functionality, and database operations.",
                    "Work with PostgreSQL, Neon, and MongoDB Atlas for application data storage and integration.",
                    "Implement authentication, authorization, role-based access control, and request validation.",
                    "Contribute to frontend and backend integration, debugging, testing, and application improvements.",
                    "Work with Node.js and Express.js for additional backend development and integration tasks.",
                ],
                stack=["Python", "FastAPI", "React.js", "PostgreSQL", "Neon", "MongoDB Atlas", "Node.js", "Express.js", "RBAC"],
            ),
            ExperienceItem(
                id="sivion-intern",
                company="Sivion Global Technologies",
                role="Software Development Intern",
                period="January 2026 – April 2026",
                current=False,
                highlights=[
                    "Assisted in developing and integrating frontend and backend application features.",
                    "Worked on application integration, database operations, debugging, and testing.",
                    "Collaborated with team members to implement application requirements and resolve development issues.",
                ],
                stack=["Python", "FastAPI", "React.js", "Databases", "Testing", "Debugging"],
            ),
        ],
        projects=[
            ProjectItem(
                id="enterprise-erp",
                title="Enterprise ERP Platform",
                subtitle="Multi-Module Business Operations & RBAC System",
                technologies=["React.js", "Python", "FastAPI", "PostgreSQL"],
                highlights=[
                    "Contributed to developing an enterprise ERP platform supporting multiple business functions and role-based access.",
                    "Developed backend functionality using Python, FastAPI, and PostgreSQL.",
                    "Worked on authentication, authorization, request validation, and backend business logic.",
                    "Contributed to workflows involving production, inventory, purchasing, and enterprise operations.",
                ],
                architecture_nodes=[
                    "React.js UI",
                    "JWT & RBAC Middleware",
                    "FastAPI Business Logic",
                    "Pydantic Validation",
                    "PostgreSQL Relational Store",
                ],
                metrics={"modules": "4+ Core Workflows", "security": "JWT + RBAC", "domain": "Enterprise ERP"},
            ),
            ProjectItem(
                id="lexora-legal",
                title="Lexora Legal Associates",
                subtitle="Legal Case, Client & Document Management Platform",
                technologies=["Python", "FastAPI"],
                highlights=[
                    "Contributed to developing a legal management platform with modules for users, clients, legal matters, and documents.",
                    "Developed backend functionality using Python and FastAPI.",
                    "Worked on business logic, database operations, and integration of application modules.",
                ],
                architecture_nodes=[
                    "Client & User Portal",
                    "FastAPI REST Router",
                    "Matter & Document Engine",
                    "Database Operations Layer",
                ],
                metrics={"modules": "Users, Clients, Matters, Docs", "api": "FastAPI REST", "domain": "LegalTech"},
            ),
        ],
        publication=PublicationItem(
            title="Web-Based Video Analysis and Visualization of MRI Reports for Enhanced Patient Understanding",
            role="Co-Author",
            journal="Journal of Neonatal Surgery",
            issn="2226-0439",
            highlights=[
                "Co-authored research involving Natural Language Processing (NLP), Optical Character Recognition (OCR), and video generation techniques.",
                "Worked with BART summarization, gTTS narration, and Google Custom Search API.",
                "Accepted in the Journal of Neonatal Surgery (ISSN: 2226-0439).",
            ],
            keywords=["NLP", "OCR", "BART Summarization", "gTTS Narration", "Google Custom Search API", "Video Generation"],
        ),
        education=[
            EducationItem(
                degree="B.Tech – Computer Science and Engineering",
                institution="Vignan’s Institute of Management and Technology for Women",
                period="2021 – 2025",
                score_label="CGPA",
                score_value="7.3 / 10",
            ),
            EducationItem(
                degree="Intermediate – MPC",
                institution="Sri Chaitanya Junior College",
                period="2019 – 2021",
                score_label="Percentage",
                score_value="93%",
            ),
        ],
        generated_at=utc_now_iso(),
    )
