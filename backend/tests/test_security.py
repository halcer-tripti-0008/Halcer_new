"""Security and edge-case tests: authentication, injection, malformed input, uploads and CORS."""

import io

import mongomock
import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings, get_settings
from app.db.mongo import mongo
from app.main import create_app

from .conftest import ADMIN_KEY

K = {"X-API-Key": ADMIN_KEY}
CLIENT = {"name": "Acme", "file": "acme.svg", "ratio": 2}
PNG = b"\x89PNG\r\n\x1a\n" + b"0" * 32


def make_client(**overrides) -> TestClient:
    s = Settings(_env_file=None, mongodb_db="halcer_sec", **overrides)
    mongo.connect(s, client=mongomock.MongoClient(tz_aware=True))
    app = create_app(s)
    app.dependency_overrides[get_settings] = lambda: s
    return TestClient(app)


# ---------- authentication ----------

@pytest.mark.parametrize(
    "headers",
    [{}, {"X-API-Key": ""}, {"X-API-Key": ADMIN_KEY + " "}, {"X-API-Key": ADMIN_KEY.upper()}, {"X-API-Key": ADMIN_KEY[:-1]},
     {"Authorization": f"Bearer {ADMIN_KEY}"}],
)
def test_admin_rejects_wrong_or_missing_keys(client, headers):
    assert client.get("/api/admin/clients", headers=headers).status_code == 401


def test_admin_api_switched_off_without_a_key():
    with make_client(admin_api_key="") as c:
        assert c.get("/api/admin/clients", headers={"X-API-Key": ""}).status_code == 503
    mongo.close()


def test_api_docs_hidden_in_production():
    with make_client(environment="production") as c:
        assert c.get("/docs").status_code == 404
        assert c.get("/openapi.json").status_code == 404
    mongo.close()


# ---------- injection through the URL ----------

@pytest.mark.parametrize("slug", ["UPPER", "a_b", "a--b", "-a", "a-", "$ne", "a.b", "a b", "é", "a" * 121])
def test_admin_routes_refuse_bad_slugs(client, slug):
    assert client.put(f"/api/admin/clients/{slug}", headers=K, json=CLIENT).status_code in (400, 404, 422)
    assert client.get(f"/api/admin/clients/{slug}", headers=K).status_code in (400, 404, 422)
    assert client.delete(f"/api/admin/clients/{slug}", headers=K).status_code in (400, 404, 422)
    assert client.put(f"/api/admin/clients/{slug}/visible", headers=K, json={"visible": False}).status_code in (400, 404, 422)


@pytest.mark.parametrize("path", ["/api/articles/$ne", "/api/articles/a.b", "/api/case-studies/UPPER", "/api/roles/..%2Fx"])
def test_public_item_routes_refuse_bad_slugs(client, path):
    assert client.get(path).status_code in (400, 404, 422)


@pytest.mark.parametrize("topic", ['{"$ne": null}', "[$ne]=1", "'; db.dropDatabase(); '"])
def test_query_operators_in_filters_are_plain_text(client, topic):
    r = client.get("/api/articles", params={"topic": topic})
    assert r.status_code == 200 and r.json() == []


def test_body_cannot_override_slug_or_inject_operators(client):
    body = {**CLIENT, "slug": "other", "_id": "x", "$set": {"name": "pwned"}}
    assert client.put("/api/admin/clients/acme", headers=K, json=body).status_code == 200
    assert client.get("/api/admin/clients/acme", headers=K).json()["name"] == "Acme"
    assert client.get("/api/admin/clients/other", headers=K).status_code == 404


# ---------- malformed bodies ----------

@pytest.mark.parametrize("body", ["[]", "null", "1", '"x"', "{bad json", "", "[" * 100_000, '{"a":' * 50_000])
def test_bad_json_bodies_get_400_not_500(client, body):
    r = client.put("/api/admin/clients/acme", headers={**K, "Content-Type": "application/json"}, content=body)
    assert r.status_code in (400, 422)
    assert "Traceback" not in r.text


def test_reorder_list_is_capped(client):
    assert client.post("/api/admin/clients/reorder", headers=K, json={"slugs": ["a"] * 100_000}).status_code in (400, 422)


# ---------- stored values that reach the page ----------

@pytest.mark.parametrize("url", ["javascript:alert(1)", "data:text/html,x", "ftp://x", "http://", "https://a b"])
def test_client_website_must_be_http(client, url):
    assert client.put("/api/admin/clients/acme", headers=K, json={**CLIENT, "url": url}).status_code in (400, 422)


@pytest.mark.parametrize(
    "file",
    ["../../../etc/passwd", "javascript:alert(1)", "https://evil.example/x.svg", "//evil.example/x.svg",
     "x.svg') ; background:url(//evil", 'x.svg" onerror="alert(1)', "/media/notanid.png", "x.exe"],
)
def test_client_logo_file_refuses_anything_but_a_logo_name(client, file):
    assert client.put("/api/admin/clients/acme", headers=K, json={**CLIENT, "file": file}).status_code in (400, 422)


@pytest.mark.parametrize("file", ["nec.svg", "hhm-hotels.webp", "logo-9.svg", "/media/0123456789abcdef01234567.png"])
def test_client_logo_file_accepts_real_values(client, file):
    assert client.put("/api/admin/clients/acme", headers=K, json={**CLIENT, "file": file}).status_code == 200


# ---------- uploads ----------

def upload(client, data: bytes, name: str = "x.png"):
    return client.post("/api/admin/media", headers=K, files={"file": (name, io.BytesIO(data), "image/png")})


def test_upload_refuses_disguised_files(client):
    assert upload(client, b"MZ\x90\x00 a program").status_code == 400
    assert upload(client, b"").status_code == 400
    assert upload(client, b"<html><script>alert(1)</script>", "x.svg").status_code == 400


def test_svg_with_script_is_served_sandboxed(client):
    r = upload(client, b'<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>', "x.svg")
    assert r.status_code == 200
    assert "sandbox" in client.get("/api" + r.json()["url"]).headers["content-security-policy"]


def test_media_lookups_refuse_bad_names(client):
    file_id = upload(client, PNG).json()["id"]
    for name in [f"{file_id}.jpg", file_id, "nothex.png", "0" * 24 + ".png", "..%2F..%2Fetc.png"]:
        assert client.get(f"/api/media/{name}").status_code == 404, name


# ---------- CORS ----------

def test_cors_allows_only_listed_origins(client):
    def preflight(origin):
        return client.options("/api/articles", headers={"Origin": origin, "Access-Control-Request-Method": "GET"})

    assert preflight("https://halcer.example").headers.get("access-control-allow-origin") == "https://halcer.example"
    assert "access-control-allow-origin" not in preflight("https://evil.example").headers
