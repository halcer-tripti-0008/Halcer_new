"""Repositories for the other content collections."""

from app.db.mongo import ARTICLES, CASE_STUDIES, CLIENTS, DOMAINS
from app.repositories.content import ContentRepository


class ClientRepository(ContentRepository):
    collection_name = CLIENTS


class DomainRepository(ContentRepository):
    collection_name = DOMAINS


class ArticleRepository(ContentRepository):
    collection_name = ARTICLES


class CaseStudyRepository(ContentRepository):
    collection_name = CASE_STUDIES
