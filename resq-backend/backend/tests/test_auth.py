from tests.conftest import register_and_login


def test_register_victim(client):
    resp = client.post(
        "/api/auth/register",
        json={
            "full_name": "Alex Victim",
            "phone": "1112223333",
            "email": "alex@example.com",
            "password": "password123",
            "role": "victim",
        },
    )
    assert resp.status_code == 201
    body = resp.json()
    assert body["email"] == "alex@example.com"
    assert body["role"] == "victim"
    assert "password" not in body
    assert "password_hash" not in body


def test_register_duplicate_email_rejected(client):
    payload = {
        "full_name": "Dup User",
        "email": "dup@example.com",
        "password": "password123",
        "role": "victim",
    }
    first = client.post("/api/auth/register", json=payload)
    second = client.post("/api/auth/register", json=payload)
    assert first.status_code == 201
    assert second.status_code == 400


def test_login_success(client):
    client.post(
        "/api/auth/register",
        json={
            "full_name": "Login User",
            "email": "login@example.com",
            "password": "password123",
            "role": "victim",
        },
    )
    resp = client.post(
        "/api/auth/login", data={"username": "login@example.com", "password": "password123"}
    )
    assert resp.status_code == 200
    assert "access_token" in resp.json()


def test_login_wrong_password_rejected(client):
    client.post(
        "/api/auth/register",
        json={
            "full_name": "Login User",
            "email": "login2@example.com",
            "password": "password123",
            "role": "victim",
        },
    )
    resp = client.post(
        "/api/auth/login", data={"username": "login2@example.com", "password": "wrongpass"}
    )
    assert resp.status_code == 401


def test_logout_revokes_token(client):
    headers, _ = register_and_login(client, role="victim")

    me_before = client.get("/api/users/me", headers=headers)
    assert me_before.status_code == 200

    logout_resp = client.post("/api/auth/logout", headers=headers)
    assert logout_resp.status_code == 204

    me_after = client.get("/api/users/me", headers=headers)
    assert me_after.status_code == 401
