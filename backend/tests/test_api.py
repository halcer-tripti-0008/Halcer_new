ROLE = "principal-genai-solutions-architect"


# ---------- health ----------


def test_health(client):
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok", "database": "up"}


# ---------- CORS ----------


def test_cors_allows_frontend_origin(client):
    r = client.options(
        "/api/admin/clients/acme",
        headers={"Origin": "http://localhost:3000", "Access-Control-Request-Method": "PUT"},
    )
    assert r.status_code == 200
    assert r.headers["access-control-allow-origin"] == "http://localhost:3000"


def test_cors_blocks_other_origins(client):
    r = client.options(
        "/api/admin/clients/acme",
        headers={"Origin": "https://evil.example", "Access-Control-Request-Method": "PUT"},
    )
    assert "access-control-allow-origin" not in r.headers


# ---------- roles ----------


def test_list_roles(client):
    r = client.get("/api/roles")
    assert r.status_code == 200
    roles = r.json()
    assert [x["slug"] for x in roles][0] == ROLE
    assert len(roles) == 4
    assert {"slug", "title", "domain", "practice", "tag", "posted", "text", "location", "type", "tier"} <= set(roles[0])
    assert roles[0]["responsibilities"] and roles[0]["requirements"]  # job page details


def test_filter_roles_by_practice(client):
    r = client.get("/api/roles", params={"practice": "cloud"})
    assert [x["slug"] for x in r.json()] == ["lead-cloud-security-appsec-architect"]
    assert client.get("/api/roles", params={"practice": "nope"}).status_code == 400


def test_get_role(client):
    assert client.get(f"/api/roles/{ROLE}").json()["title"] == "Principal GenAI Solutions Architect"
    r = client.get("/api/roles/does-not-exist")
    assert r.status_code == 404
    assert r.json() == {"error": "This role is no longer open."}


# ---------- admin ----------


def test_admin_requires_key(client):
    assert client.get("/api/admin/clients").status_code == 401
    assert client.get("/api/admin/clients", headers={"X-API-Key": "wrong"}).status_code == 401


def test_admin_disabled_without_key(client, settings):
    from app.core.config import get_settings

    client.app.dependency_overrides[get_settings] = lambda: settings.model_copy(update={"admin_api_key": ""})
    r = client.get("/api/admin/clients", headers={"X-API-Key": "anything"})
    assert r.status_code == 503


def test_admin_role_lifecycle(client, admin_headers):
    role = {
        "slug": "ignored-uses-path",
        "title": "ML Platform Engineer",
        "domain": "mlops-architecture",
        "practice": "ai",
    }
    r = client.put("/api/admin/roles/ml-platform-engineer", json=role, headers=admin_headers)
    assert r.status_code == 200
    assert client.get("/api/roles/ml-platform-engineer").status_code == 200

    assert client.delete("/api/admin/roles/ml-platform-engineer", headers=admin_headers).status_code == 200
    assert client.get("/api/roles/ml-platform-engineer").status_code == 404
    assert client.delete("/api/admin/roles/missing", headers=admin_headers).status_code == 404


# ---------- site content ----------


def test_list_clients_in_order(client):
    clients = client.get("/api/clients").json()
    assert len(clients) == 16
    assert clients[0] == {"slug": "nec", "order": 0, "name": "NEC", "file": "nec.svg", "ratio": 3.75, "url": "https://group.nec/global/en/"}


def test_domains_return_frontend_id(client):
    domains = client.get("/api/domains").json()
    assert len(domains) == 8
    assert domains[0]["id"] == domains[0]["slug"] == "ai-genai"
    assert {d["practice"] for d in client.get("/api/domains", params={"practice": "cloud"}).json()} == {"cloud"}


def test_articles_list_has_no_body_and_detail_does(client):
    cards = client.get("/api/articles").json()
    assert len(cards) == 7
    assert "sections" not in cards[0] and cards[0]["slug"] == "delivery-team-rebuild-without-burnout"
    article = client.get(f"/api/articles/{cards[0]['slug']}").json()
    assert article["intro"] and article["sections"][0]["paragraphs"] and article["closing"]
    assert client.get("/api/articles/nope").json() == {"error": "Article not found."}


def test_case_studies(client):
    tiles = client.get("/api/case-studies").json()
    assert [t["n"] for t in tiles] == [1, 2, 3, 4, 5, 6]
    assert not {"overview", "challenges", "solutions", "partnership", "stack", "facts"} & set(tiles[0])
    assert tiles[0]["image"].startswith("/assets/") and tiles[0]["bg"].startswith("#")  # tiles carry their picture
    case = client.get("/api/case-studies/trace-review-failure-analysis").json()
    assert case["overview"] and case["challenges"]["text"] and case["transformation"]["list"]
    assert case["flow"]["steps"] and case["partnership"]
    assert case["stack"] == [] and case["facts"] == []
    assert client.get("/api/case-studies/nope").status_code == 404


def test_admin_content_lifecycle(client, admin_headers):
    article = {"title": "New article", "topic": "AI", "sections": [{"heading": "One", "paragraphs": ["Text"]}]}
    assert client.put("/api/admin/articles/new-article", json=article, headers=admin_headers).status_code == 200
    assert client.get("/api/articles/new-article").json()["sections"][0]["heading"] == "One"
    assert len(client.get("/api/articles", params={"topic": "AI"}).json()) == 1

    # validation: bad slug in the path, missing title
    assert client.put("/api/admin/articles/Bad Slug", json=article, headers=admin_headers).status_code in (400, 422)
    r = client.put("/api/admin/articles/x", json={"topic": "AI"}, headers=admin_headers)
    assert r.status_code == 400 and r.json()["details"][0]["field"] == "title"

    # hide: off the site but still in the admin list; then delete for good
    assert client.delete("/api/admin/articles/new-article", headers=admin_headers).status_code == 200
    assert client.get("/api/articles/new-article").status_code == 404
    listed = client.get("/api/admin/articles", headers=admin_headers).json()
    assert any(a["slug"] == "new-article" and a["is_published"] is False for a in listed)
    assert client.delete("/api/admin/articles/new-article", params={"permanent": True}, headers=admin_headers).status_code == 200
    assert client.delete("/api/admin/articles/new-article", headers=admin_headers).status_code == 404


def test_admin_content_needs_key(client):
    assert client.put("/api/admin/clients/acme", json={"name": "Acme", "file": "a.svg", "ratio": 2}).status_code == 401
    assert client.get("/api/admin/case-studies").status_code == 401


def test_client_url_must_be_http(client, admin_headers):
    bad = {"name": "Acme", "file": "a.svg", "ratio": 2, "url": "javascript:alert(1)"}
    assert client.put("/api/admin/clients/acme", json=bad, headers=admin_headers).status_code == 400


def test_admin_get_visibility_and_reorder(client, admin_headers):
    h = admin_headers
    assert client.get("/api/admin/clients/nec", headers=h).json()["name"] == "NEC"
    assert client.get("/api/admin/clients/nope", headers=h).status_code == 404

    assert client.put("/api/admin/clients/nec/visible", json={"visible": False}, headers=h).status_code == 200
    assert "nec" not in [c["slug"] for c in client.get("/api/clients").json()]
    assert client.get("/api/admin/clients/nec", headers=h).json()["is_published"] is False
    client.put("/api/admin/clients/nec/visible", json={"visible": True}, headers=h)
    assert client.get("/api/clients").json()[0]["slug"] == "nec"

    slugs = [c["slug"] for c in client.get("/api/clients").json()]
    new_order = [slugs[1], slugs[0], *slugs[2:]]
    assert client.post("/api/admin/clients/reorder", json={"slugs": new_order}, headers=h).status_code == 200
    assert [c["slug"] for c in client.get("/api/clients").json()] == new_order
    assert client.post("/api/admin/clients/reorder", json={"slugs": ["Bad Slug"]}, headers=h).status_code == 400


# ---------- images ----------

PNG = b"\x89PNG\r\n\x1a\n" + b"\x00" * 64
JPG = b"\xff\xd8\xff\xe0" + b"\x00" * 64
WEBP = b"RIFF\x00\x00\x00\x00WEBPVP8 " + b"\x00" * 64


def test_upload_and_serve_image(client, admin_headers):
    for data, ext, ctype in [(PNG, "png", "image/png"), (JPG, "jpg", "image/jpeg"), (WEBP, "webp", "image/webp")]:
        r = client.post("/api/admin/media", files={"file": (f"My Photo.{ext}", data, "application/octet-stream")}, headers=admin_headers)
        assert r.status_code == 200, r.text
        url = r.json()["url"]
        assert url == f"/media/{r.json()['id']}.{ext}"
        got = client.get(f"/api{url}")
        assert got.status_code == 200 and got.content == data
        assert got.headers["content-type"] == ctype
        assert "immutable" in got.headers["cache-control"]


def test_upload_rejects_non_images_and_large_files(client, admin_headers, settings):
    r = client.post("/api/admin/media", files={"file": ("evil.png", b"MZ not an image, just bytes", "image/png")}, headers=admin_headers)
    assert r.status_code == 400 and r.json()["error"] == "Please upload an SVG, PNG, JPG, WebP or GIF image."
    r = client.post("/api/admin/media", files={"file": ("page.svg", b"<html><body>hi</body></html>", "image/svg+xml")}, headers=admin_headers)
    assert r.status_code == 400
    big = PNG + b"0" * settings.max_image_bytes
    r = client.post("/api/admin/media", files={"file": ("big.png", big, "image/png")}, headers=admin_headers)
    assert r.status_code == 400 and "5 MB" in r.json()["error"]


def test_upload_needs_admin_key(client):
    assert client.post("/api/admin/media", files={"file": ("a.png", PNG, "image/png")}).status_code == 401


def test_missing_image(client, admin_headers):
    assert client.get("/api/media/not-an-id.png").status_code == 404
    url = client.post("/api/admin/media", files={"file": ("a.png", PNG, "image/png")}, headers=admin_headers).json()["url"]
    assert client.get(f"/api{url[:-3]}jpg").status_code == 404  # wrong extension


def test_svg_logo_is_served_with_a_script_blocking_policy(client, admin_headers):
    svg = (
        b'<?xml version="1.0"?>\n<!-- logo -->\n'
        b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 10"><script>alert(1)</script><rect width="40" height="10"/></svg>'
    )
    r = client.post("/api/admin/media", files={"file": ("logo.svg", svg, "image/svg+xml")}, headers=admin_headers)
    assert r.status_code == 200 and r.json()["url"].endswith(".svg")
    got = client.get(f"/api{r.json()['url']}")
    assert got.content == svg and got.headers["content-type"].startswith("image/svg+xml")
    policy = got.headers["content-security-policy"]
    assert "sandbox" in policy and "default-src 'none'" in policy
    # other images don't need it
    png = client.post("/api/admin/media", files={"file": ("a.png", PNG, "image/png")}, headers=admin_headers).json()["url"]
    assert "content-security-policy" not in client.get(f"/api{png}").headers


# ---------- contact page details ----------


def test_contact_info_lifecycle(client, admin_headers):
    assert client.get("/api/contact-info").status_code == 404  # nothing saved yet: the site uses its built-in details
    assert client.get("/api/admin/contact").status_code == 401

    details = {"phone": "+91 98765 43210", "email": "hello@halcer.com", "address": "Indore, India", "map_query": ""}
    assert client.put("/api/admin/contact", json=details, headers=admin_headers).status_code == 200
    assert client.get("/api/contact-info").json() == {**details, "socials": None}
    assert client.get("/api/admin/contact", headers=admin_headers).json()["updated_at"]

    bad = client.put("/api/admin/contact", json={**details, "email": "not-an-email"}, headers=admin_headers)
    assert bad.status_code == 400


def test_contact_social_links(client, admin_headers):
    base = {"phone": "+91 98765 43210", "email": "hello@halcer.com", "address": "Indore, India"}
    socials = {"discord": "", "instagram": "https://instagram.com/halcer", "facebook": "", "x": "https://x.com/halcer", "linkedin": "https://www.linkedin.com/company/halcer/"}
    assert client.put("/api/admin/contact", json={**base, "socials": socials}, headers=admin_headers).status_code == 200
    assert client.get("/api/contact-info").json()["socials"] == socials
    bad = client.put("/api/admin/contact", json={**base, "socials": {"x": "javascript:alert(1)"}}, headers=admin_headers)
    assert bad.status_code == 400


def test_case_study_picture_and_frame_colour(client, admin_headers):
    base = {"n": 7, "title": "New project", "image": "/media/abc.jpg", "bg": "#FFFFFF"}
    r = client.put("/api/admin/case-studies/new-project", json=base, headers=admin_headers)
    assert r.status_code == 200
    got = client.get("/api/case-studies/new-project").json()
    assert got["image"] == "/media/abc.jpg" and got["bg"] == "#ffffff"
    assert "new-project" in [c["slug"] for c in client.get("/api/case-studies").json()]  # listed on the site

    for bad in ({"bg": "red"}, {"image": "javascript:alert(1)"}, {"image": "//evil.example/x.jpg"}):
        r = client.put("/api/admin/case-studies/new-project", json={**base, **bad}, headers=admin_headers)
        assert r.status_code == 400, bad


# ---------- contact form enquiries ----------


def test_enquiry_lifecycle(client, admin_headers):
    h = admin_headers
    body = {"name": " Asha Verma ", "email": "asha@example.com", "interest": "AI & GenAI", "phone": "+91 90000 00000",
            "message": "We'd like to talk about an LLM project.", "emailed": True}
    r = client.post("/api/admin/enquiries", json=body, headers=h)
    assert r.status_code == 200, r.text
    eid = r.json()["id"]

    listed = client.get("/api/admin/enquiries", headers=h).json()
    assert listed[0]["id"] == eid and listed[0]["name"] == "Asha Verma" and listed[0]["status"] == "new"
    assert listed[0]["created_at"] and listed[0]["emailed"] is True

    assert client.put(f"/api/admin/enquiries/{eid}/status", json={"status": "handled"}, headers=h).status_code == 200
    assert client.get(f"/api/admin/enquiries/{eid}", headers=h).json()["status"] == "handled"
    assert client.get("/api/admin/enquiries", params={"status": "new"}, headers=h).json() == []

    assert client.delete(f"/api/admin/enquiries/{eid}", headers=h).status_code == 200
    assert client.get(f"/api/admin/enquiries/{eid}", headers=h).status_code == 404
    assert client.delete("/api/admin/enquiries/not-an-id", headers=h).status_code == 404


def test_enquiries_need_admin_key_and_valid_input(client, admin_headers):
    ok = {"name": "A", "email": "a@example.com"}
    assert client.post("/api/admin/enquiries", json=ok).status_code == 401  # no public posting
    assert client.get("/api/admin/enquiries").status_code == 401
    assert client.post("/api/admin/enquiries", json={"name": "A", "email": "not-an-email"}, headers=admin_headers).status_code == 400
    assert client.post("/api/admin/enquiries", json={"email": "a@example.com"}, headers=admin_headers).status_code == 400
    assert client.post("/api/admin/enquiries", json={**ok, "message": "x" * 5001}, headers=admin_headers).status_code == 400
    assert client.put("/api/admin/enquiries/abc/status", json={"status": "archived"}, headers=admin_headers).status_code == 400
