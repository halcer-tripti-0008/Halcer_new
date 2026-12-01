from app.db.mongo import ROLES
from app.repositories.content import ContentRepository


class RoleRepository(ContentRepository):
    collection_name = ROLES
    visible_field = "is_open"
