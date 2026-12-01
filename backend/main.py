import base64
import hashlib
import hmac
import json
import os
import time
import uuid
from pathlib import Path
from typing import List

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from data import get_portfolio_data
from schemas import (
    AdminLoginIn,
    AdminLoginOut,
    ContactMessageIn,
    ContactMessageOut,
    PortfolioResponse,
    ProfileUpdateIn,
    ProjectCreateIn,
    ProjectItem,
    SkillCategory,
    StoredContactMessage,
    utc_now_iso,
)

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR if os.access(BASE_DIR, os.W_OK) else Path("/tmp")
MESSAGES_FILE = DATA_DIR / "contact_messages.json"
PORTFOLIO_STORE_FILE = DATA_DIR / "portfolio_store.json"
FRONTEND_DIST = BASE_DIR.parent / "frontend" / "dist"

ADMIN_PASSCODE = os.getenv("PORTFOLIO_ADMIN_PASS", "bhavya2026")
JWT_SECRET = os.getenv("PORTFOLIO_JWT_SECRET", "bhavya-portfolio-super-secret-key-2026")
TOKEN_TTL_SECONDS = 60 * 60 * 12  # 12 hours

app = FastAPI(
    title="Bhavya Nandini — Portfolio API",
    description="FastAPI backend powering Bala Sri Bhavya Nandini Uppalapati's interactive Full Stack Developer portfolio & Admin CMS.",
    version="1.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64url_decode(data: str) -> bytes:
    padding = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + padding)


def create_jwt(subject: str) -> str:
    header = _b64url_encode(json.dumps({"alg": "HS256", "typ": "JWT"}).encode())
    payload = _b64url_encode(
        json.dumps({"sub": subject, "role": "admin", "exp": int(time.time()) + TOKEN_TTL_SECONDS}).encode()
    )
    signing_input = f"{header}.{payload}".encode()
    sig = _b64url_encode(hmac.new(JWT_SECRET.encode(), signing_input, hashlib.sha256).digest())
    return f"{header}.{payload}.{sig}"


def verify_jwt(authorization: str | None = Header(default=None)) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")
    token = authorization.split(" ", 1)[1].strip()
    parts = token.split(".")
    if len(parts) != 3:
        raise HTTPException(status_code=401, detail="Malformed JWT token")
    header, payload, sig = parts
    signing_input = f"{header}.{payload}".encode()
    expected_sig = _b64url_encode(hmac.new(JWT_SECRET.encode(), signing_input, hashlib.sha256).digest())
    if not hmac.compare_digest(sig, expected_sig):
        raise HTTPException(status_code=401, detail="Invalid token signature")
    try:
        claims = json.loads(_b64url_decode(payload).decode("utf-8"))
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token payload")
    if claims.get("exp", 0) < int(time.time()):
        raise HTTPException(status_code=401, detail="Token expired")
    return claims.get("sub", "admin")


def _load_portfolio() -> PortfolioResponse:
    if PORTFOLIO_STORE_FILE.exists():
        try:
            raw = json.loads(PORTFOLIO_STORE_FILE.read_text(encoding="utf-8"))
            raw["generated_at"] = utc_now_iso()
            return PortfolioResponse(**raw)
        except Exception:
            pass
    default_data = get_portfolio_data()
    _save_portfolio(default_data)
    return default_data


def _save_portfolio(data: PortfolioResponse) -> None:
    PORTFOLIO_STORE_FILE.write_text(data.model_dump_json(indent=2), encoding="utf-8")


def _load_messages() -> List[StoredContactMessage]:
    if not MESSAGES_FILE.exists():
        return []
    try:
        raw = json.loads(MESSAGES_FILE.read_text(encoding="utf-8"))
        return [StoredContactMessage(**item) for item in raw]
    except Exception:
        return []


def _save_messages(messages: List[StoredContactMessage]) -> None:
    MESSAGES_FILE.write_text(
        json.dumps([m.model_dump() for m in messages], indent=2),
        encoding="utf-8",
    )


@app.get("/api/health", tags=["System"])
async def health_check() -> dict:
    return {
        "status": "operational",
        "service": "portfolio-fastapi",
        "timestamp": utc_now_iso(),
    }


@app.get("/api/portfolio", response_model=PortfolioResponse, tags=["Portfolio"])
async def read_portfolio() -> PortfolioResponse:
    return _load_portfolio()


@app.get("/api/skills", response_model=List[SkillCategory], tags=["Portfolio"])
async def read_skills(category: str | None = None) -> List[SkillCategory]:
    skills = _load_portfolio().skills
    if category:
        filtered = [s for s in skills if s.id == category.lower()]
        if not filtered:
            raise HTTPException(status_code=404, detail=f"Skill category '{category}' not found")
        return filtered
    return skills


@app.get("/api/projects", response_model=List[ProjectItem], tags=["Portfolio"])
async def read_projects() -> List[ProjectItem]:
    return _load_portfolio().projects


@app.post("/api/contact", response_model=ContactMessageOut, status_code=201, tags=["Contact"])
async def submit_contact(payload: ContactMessageIn) -> ContactMessageOut:
    msg = StoredContactMessage(
        id=str(uuid.uuid4())[:8],
        name=payload.name,
        email=str(payload.email),
        subject=payload.subject,
        message=payload.message,
        received_at=utc_now_iso(),
        read=False,
    )
    existing = _load_messages()
    existing.insert(0, msg)
    _save_messages(existing)

    return ContactMessageOut(
        id=msg.id,
        status="received",
        received_at=msg.received_at,
        echo_name=payload.name,
    )


# ---------------- ADMIN PORTAL ENDPOINTS (JWT PROTECTED) ----------------


@app.post("/api/admin/login", response_model=AdminLoginOut, tags=["Admin"])
async def admin_login(payload: AdminLoginIn) -> AdminLoginOut:
    if not hmac.compare_digest(payload.passcode, ADMIN_PASSCODE):
        raise HTTPException(status_code=401, detail="Invalid admin passcode")
    return AdminLoginOut(
        access_token=create_jwt("bhavya-admin"),
        expires_in=TOKEN_TTL_SECONDS,
    )


@app.get("/api/admin/messages", response_model=List[StoredContactMessage], tags=["Admin"])
async def admin_list_messages(_: str = Depends(verify_jwt)) -> List[StoredContactMessage]:
    return _load_messages()


@app.patch("/api/admin/messages/{msg_id}", response_model=StoredContactMessage, tags=["Admin"])
async def admin_toggle_read(msg_id: str, _: str = Depends(verify_jwt)) -> StoredContactMessage:
    messages = _load_messages()
    for m in messages:
        if m.id == msg_id:
            m.read = not m.read
            _save_messages(messages)
            return m
    raise HTTPException(status_code=404, detail="Message not found")


@app.delete("/api/admin/messages/{msg_id}", tags=["Admin"])
async def admin_delete_message(msg_id: str, _: str = Depends(verify_jwt)) -> dict:
    messages = _load_messages()
    remaining = [m for m in messages if m.id != msg_id]
    if len(remaining) == len(messages):
        raise HTTPException(status_code=404, detail="Message not found")
    _save_messages(remaining)
    return {"deleted": msg_id}


@app.put("/api/admin/profile", response_model=PortfolioResponse, tags=["Admin"])
async def admin_update_profile(
    payload: ProfileUpdateIn, _: str = Depends(verify_jwt)
) -> PortfolioResponse:
    portfolio = _load_portfolio()
    portfolio.profile.role = payload.role
    portfolio.profile.availability = payload.availability
    portfolio.profile.tagline = payload.tagline
    portfolio.profile.summary = payload.summary
    portfolio.profile.email = str(payload.email)
    portfolio.profile.phone = payload.phone
    portfolio.generated_at = utc_now_iso()
    _save_portfolio(portfolio)
    return portfolio


@app.post("/api/admin/projects", response_model=PortfolioResponse, status_code=201, tags=["Admin"])
async def admin_add_project(
    payload: ProjectCreateIn, _: str = Depends(verify_jwt)
) -> PortfolioResponse:
    portfolio = _load_portfolio()
    new_project = ProjectItem(
        id=f"proj-{str(uuid.uuid4())[:6]}",
        title=payload.title,
        subtitle=payload.subtitle,
        technologies=payload.technologies,
        highlights=payload.highlights,
        architecture_nodes=payload.architecture_nodes,
        metrics={"stack": ", ".join(payload.technologies[:2]), "added": "Admin CMS"},
    )
    portfolio.projects.append(new_project)
    portfolio.generated_at = utc_now_iso()
    _save_portfolio(portfolio)
    return portfolio


@app.delete("/api/admin/projects/{project_id}", response_model=PortfolioResponse, tags=["Admin"])
async def admin_delete_project(
    project_id: str, _: str = Depends(verify_jwt)
) -> PortfolioResponse:
    portfolio = _load_portfolio()
    remaining = [p for p in portfolio.projects if p.id != project_id]
    if len(remaining) == len(portfolio.projects):
        raise HTTPException(status_code=404, detail="Project not found")
    portfolio.projects = remaining
    portfolio.generated_at = utc_now_iso()
    _save_portfolio(portfolio)
    return portfolio


if FRONTEND_DIST.exists():
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    async def serve_spa(full_path: str):
        candidate = FRONTEND_DIST / full_path
        if full_path and candidate.is_file():
            return FileResponse(str(candidate))
        return FileResponse(str(FRONTEND_DIST / "index.html"))
