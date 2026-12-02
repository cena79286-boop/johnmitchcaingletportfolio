"""Initial content. Only facts the owner has stated; NO invented employers, awards, links or results.
Everything here is editable in the admin panel. Review before publishing real data."""

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import ProfileItem, Project, SiteSetting, Skill
from app.models.enums import ItemKind
from app.schemas.settings import GROUPS

DEFAULT_SETTINGS: dict[str, dict] = {
    "hero": {
        "eyebrow": "// Portfolio",
        "name": "John Mitch B. Cainglet",
        "roles": ["Information Technology Student", "Front-End Designer", "Back-End Coder"],
        "headline": "I design practical interfaces and build dependable web systems.",
        "intro": "Reliable and responsible IT student seeking an OJT opportunity to apply technical knowledge, enhance IT skills, solve technical problems and gain hands-on industry experience.",
        "primary_cta_label": "View selected work",
        "facts": [
            {"label": "location", "value": "Lagonglong, Mis. Or."},
            {"label": "focus", "value": "Web development"},
            {"label": "stack", "value": "HTML / CSS / JS"},
            {"label": "status", "value": "Available for OJT"},
        ],
    },
    "about": {
        "paragraphs": [
            "I'm an Information Technology student based in Lagonglong, Misamis Oriental. I enjoy turning ideas into clear, usable interfaces and practical database-backed applications.",
            "My experience includes front-end design, back-end coding, basic troubleshooting and database management. I am dependable, responsible and eager to contribute while learning in a real work environment.",
        ],
        "highlights": [
            {"title": "Web development", "text": "Responsive interfaces using HTML, CSS, JavaScript, PHP and Bootstrap."},
            {"title": "Database work", "text": "Basic database management and data handling using MySQL."},
            {"title": "Technical support", "text": "Basic computer troubleshooting and Microsoft Office productivity."},
        ],
    },
    "availability": {"state": "open", "text": "Available for OJT"},
    "services": {
        "intro": "I can contribute across the core areas of a small software or IT team.",
        "items": [
            {"title": "UI implementation", "description": "Clear, responsive interface design and front-end implementation."},
            {"title": "Web back ends", "description": "Practical PHP and database-backed application logic."},
            {"title": "Database support", "description": "Basic MySQL structure, queries and data management."},
            {"title": "IT support", "description": "Computer troubleshooting and Microsoft Office support."},
        ],
    },
    "contact": {
        "email": "caingletmitchjohn@gmail.com",
        "location": "Lagonglong, Misamis Oriental",
        "intro": "Have an OJT opportunity or a project in mind? Send me a message.",
        "categories": ["Job opportunity", "Freelance project", "Collaboration", "General inquiry"],
    },
    "social": {"links": [{"label": "GitHub", "url": "https://github.com/cena79286-boop"}]},
    "footer": {"tagline": "Information Technology Student · Web Development · IT Support"},
    "seo": {
        "title": "John Mitch B. Cainglet — IT Portfolio",
        "description": "Portfolio of John Mitch B. Cainglet, an Information Technology student specializing in practical web development and IT support.",  # noqa: E501
        "keywords": "Information Technology, Web Development, HTML, CSS, JavaScript, PHP, MySQL, OJT",
    },
    "design": {},
    "sections": {},
    "resume": {"cv_url": "/assets/Cainglet-resume.pdf"},
    "chatbot": {
        "suggested": [
            "Who is John Mitch?",
            "What are his technical skills?",
            "Which projects has he built?",
            "What is his educational background?",
            "How can I contact him?",
        ]
    },
    "email": {"notify_to": "caingletmitchjohn@gmail.com"},
}

SKILLS = {
    "Web Development": ["HTML", "CSS", "JavaScript", "PHP", "Bootstrap"],
    "Database": ["MySQL", "Basic Database Management"],
    "Tools": ["Microsoft Word", "Microsoft Excel", "Microsoft PowerPoint"],
    "Technical": ["Basic Computer Troubleshooting", "UI Design"],
}

# (slug, title, summary, tech, category, status) - descriptions are factual summaries of what each project is, no results claimed.
PROJECTS = [
    (
        "social-application",
        "Social Application",
        "A social application interface with a back-end implementation.",
        ["UI Design", "Web Development", "Back-End"],
        "web",
    ),
    (
        "inventory-management-system",
        "Web-Based Inventory Management System",
        "A web-based inventory management project covering interface design and back-end coding.",
        ["HTML", "CSS", "JavaScript", "PHP", "MySQL"],
        "web",
    ),
    (
        "online-shopping-application",
        "Online Shopping Application",
        "An online shopping interface designed to present products and shopping actions clearly.",
        ["UI Design", "Web Development"],
        "web",
    ),
]

ITEMS = [
    (ItemKind.EDUCATION, "Bachelor of Science in Information Technology", "Misamis Oriental Institute of Science and Technology", "2026", "2027", "", None),
    (ItemKind.EDUCATION, "Senior High School – TVL Maritime", "Misamis Oriental Institute of Science and Technology", "2022", "2023", "", None),
    (ItemKind.EDUCATION, "Dampil Elementary School", "Dampil, Lagonglong, Misamis Oriental", "", "", "", None),
    (ItemKind.CERTIFICATION, "Dean’s Lister", "Misamis Oriental Institute of Science and Technology", "2023", "2026", "Recognized in 1st, 2nd and 3rd year.", None),
    (ItemKind.CERTIFICATION, "TOPCIT Certificate of Participation", "Test of Practical Competency in IT", "2025", "2026", "Taken three times.", None),
]


META_KEY = "_meta"


def seed_defaults(session: Session) -> bool:
    """Create starter content ONCE. A marker row records that initialisation happened, so content the owner later deletes
    in the admin is never silently recreated on a serverless cold start. Returns True when anything was created."""
    if session.get(SiteSetting, META_KEY):
        return False
    existing = set(session.scalars(select(SiteSetting.key)))
    already_populated = bool(existing) or any(session.scalar(select(func.count()).select_from(m)) for m in (Skill, Project, ProfileItem))
    created = False
    if not already_populated:
        for key, model in GROUPS.items():
            session.add(SiteSetting(key=key, value=model.model_validate(DEFAULT_SETTINGS.get(key, {})).model_dump(mode="json")))
        order = 0
        for cat, names in SKILLS.items():
            for n in names:
                session.add(Skill(category=cat, name=n, sort_order=order))
                order += 1
        for i, (slug, title, summary, tech, cat) in enumerate(PROJECTS):
            session.add(
                Project(
                    slug=slug,
                    title=title,
                    summary=summary,
                    tech=tech,
                    category=cat,
                    status="local-build",
                    featured=i < 3,
                    sort_order=i,
                    published=True,
                    features=[],
                    problem="",
                    solution="",
                    architecture="",
                    challenges="",
                    results="",
                )
            )
        for i, (kind, title, org, start, end, desc, url) in enumerate(ITEMS):
            session.add(ProfileItem(kind=kind, title=title, organization=org, start_date=start, end_date=end, description=desc, url=url, sort_order=i))
        created = True
    else:  # imported/edited data exists: only make sure every settings group has a valid document
        for key, model in GROUPS.items():
            if key not in existing:
                session.add(SiteSetting(key=key, value=model.model_validate(DEFAULT_SETTINGS.get(key, {})).model_dump(mode="json")))
    session.add(SiteSetting(key=META_KEY, value={"seeded": True}))
    session.commit()
    return created
