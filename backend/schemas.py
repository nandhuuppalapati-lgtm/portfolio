from datetime import datetime, timezone
from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field


class ContactLink(BaseModel):
    label: str
    url: str
    icon: str


class Profile(BaseModel):
    name: str
    short_name: str
    role: str
    tagline: str
    phone: str
    email: str
    location: str
    availability: str
    summary: str
    links: List[ContactLink]


class SkillCategory(BaseModel):
    id: str
    title: str
    accent: str
    items: List[str]


class ExperienceItem(BaseModel):
    id: str
    company: str
    role: str
    period: str
    current: bool
    highlights: List[str]
    stack: List[str]


class ProjectItem(BaseModel):
    id: str
    title: str
    subtitle: str
    technologies: List[str]
    highlights: List[str]
    architecture_nodes: List[str]
    metrics: dict


class PublicationItem(BaseModel):
    title: str
    role: str
    journal: str
    issn: str
    highlights: List[str]
    keywords: List[str]


class EducationItem(BaseModel):
    degree: str
    institution: str
    period: str
    score_label: str
    score_value: str


class PortfolioResponse(BaseModel):
    profile: Profile
    skills: List[SkillCategory]
    experience: List[ExperienceItem]
    projects: List[ProjectItem]
    publication: PublicationItem
    education: List[EducationItem]
    generated_at: str


class ContactMessageIn(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    subject: str = Field(..., min_length=2, max_length=150)
    message: str = Field(..., min_length=10, max_length=2000)


class ContactMessageOut(BaseModel):
    id: str
    status: str
    received_at: str
    echo_name: str


class StoredContactMessage(BaseModel):
    id: str
    name: str
    email: str
    subject: str
    message: str
    received_at: str
    read: bool = False


class AdminLoginIn(BaseModel):
    passcode: str = Field(..., min_length=4, max_length=100)


class AdminLoginOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int


class ProfileUpdateIn(BaseModel):
    role: str = Field(..., min_length=2, max_length=100)
    availability: str = Field(..., min_length=2, max_length=120)
    tagline: str = Field(..., min_length=5, max_length=240)
    summary: str = Field(..., min_length=20, max_length=1500)
    email: EmailStr
    phone: str = Field(..., min_length=5, max_length=40)


class ProjectCreateIn(BaseModel):
    title: str = Field(..., min_length=2, max_length=100)
    subtitle: str = Field(..., min_length=2, max_length=140)
    technologies: List[str] = Field(..., min_length=1)
    highlights: List[str] = Field(..., min_length=1)
    architecture_nodes: List[str] = Field(default_factory=lambda: ["React.js UI", "FastAPI Router", "Database"])


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()
