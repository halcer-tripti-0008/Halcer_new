"""Public, read-only site content: clients, job domains, articles and case studies."""

from fastapi import APIRouter, Query

from app.api.deps import ArticlesDep, CaseStudiesDep, ClientsDep, DomainsDep
from app.core.errors import NotFoundError
from app.schemas.article import ArticleOut, ArticleSummary
from app.schemas.case_study import CaseStudyOut, CaseStudySummary
from app.schemas.client import ClientOut
from app.schemas.common import ErrorResponse
from app.schemas.content import SlugPath
from app.schemas.domain import DomainOut, Practice

router = APIRouter()
NOT_FOUND = {404: {"model": ErrorResponse}}

# Card lists leave out the long body fields.
ARTICLE_CARD = {"intro": 0, "sections": 0, "closing": 0}
# The list endpoint leaves out the page body (and the fields of the old layout, in case a database still has them).
CASE_CARD = {f: 0 for f in ("overview", "challenges", "transformation", "solutions", "flow", "partnership", "stack", "facts", "sections", "result")}


@router.get("/clients", response_model=list[ClientOut], tags=["clients"], summary="Client logos, in display order")
def list_clients(clients: ClientsDep) -> list[dict]:
    return clients.list_visible()


@router.get("/domains", response_model=list[DomainOut], tags=["careers"], summary="Job domains")
def list_domains(domains: DomainsDep, practice: Practice | None = Query(default=None)) -> list[dict]:
    return domains.list_visible({"practice": practice} if practice else None)


@router.get("/articles", response_model=list[ArticleSummary], tags=["articles"], summary="Article cards (no body)")
def list_articles(articles: ArticlesDep, topic: str | None = Query(default=None, max_length=60)) -> list[dict]:
    return articles.list_visible({"topic": topic} if topic else None, ARTICLE_CARD)


@router.get("/articles/{slug}", response_model=ArticleOut, tags=["articles"], summary="One article", responses=NOT_FOUND)
def get_article(slug: SlugPath, articles: ArticlesDep) -> dict:
    doc = articles.get_visible(slug)
    if not doc:
        raise NotFoundError("Article not found.")
    return doc


@router.get("/case-studies", response_model=list[CaseStudySummary], tags=["case studies"], summary="Case study tiles (no body)")
def list_case_studies(case_studies: CaseStudiesDep) -> list[dict]:
    return case_studies.list_visible(projection=CASE_CARD)


@router.get(
    "/case-studies/{slug}", response_model=CaseStudyOut, tags=["case studies"], summary="One case study", responses=NOT_FOUND
)
def get_case_study(slug: SlugPath, case_studies: CaseStudiesDep) -> dict:
    doc = case_studies.get_visible(slug)
    if not doc:
        raise NotFoundError("Case study not found.")
    return doc
