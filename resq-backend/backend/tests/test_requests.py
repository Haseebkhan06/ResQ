from tests.conftest import register_and_login


def _create_request(client, victim_headers, **overrides):
    payload = {
        "category": "Medical",
        "priority": "Critical",
        "description": "Need medical assistance",
        "latitude": 17.3850,
        "longitude": 78.4867,
    }
    payload.update(overrides)
    return client.post("/api/requests", json=payload, headers=victim_headers)


def test_create_emergency_request(client):
    headers, _ = register_and_login(client, role="victim")
    resp = _create_request(client, headers)
    assert resp.status_code == 201
    body = resp.json()
    assert body["status"] == "Created"
    assert body["priority"] == "Critical"
    assert body["sync_status"] == "local_only"
    assert body["source"] == "app"


def test_rescuer_cannot_create_request(client):
    headers, _ = register_and_login(client, role="rescuer")
    resp = _create_request(client, headers)
    assert resp.status_code == 403


def test_retrieve_requests_list_and_detail(client):
    headers, _ = register_and_login(client, role="victim")
    created = _create_request(client, headers).json()

    list_resp = client.get("/api/requests", headers=headers)
    assert list_resp.status_code == 200
    assert any(r["request_id"] == created["request_id"] for r in list_resp.json())

    detail_resp = client.get(f"/api/requests/{created['request_id']}", headers=headers)
    assert detail_resp.status_code == 200
    assert detail_resp.json()["request_id"] == created["request_id"]
    assert len(detail_resp.json()["status_history"]) == 1


def test_victim_cannot_see_others_requests(client):
    victim1_headers, _ = register_and_login(client, role="victim")
    victim2_headers, _ = register_and_login(client, role="victim")

    created = _create_request(client, victim1_headers).json()

    resp = client.get(f"/api/requests/{created['request_id']}", headers=victim2_headers)
    assert resp.status_code == 403

    list_resp = client.get("/api/requests", headers=victim2_headers)
    assert all(r["request_id"] != created["request_id"] for r in list_resp.json())


def test_accept_request(client):
    victim_headers, _ = register_and_login(client, role="victim")
    rescuer_headers, _ = register_and_login(client, role="rescuer")

    created = _create_request(client, victim_headers).json()
    resp = client.post(
        f"/api/requests/{created['request_id']}/accept", headers=rescuer_headers
    )
    assert resp.status_code == 200
    assert resp.json()["status"] == "Accepted"
    assert resp.json()["assigned_rescuer_id"] is not None


def test_double_accept_rejected(client):
    victim_headers, _ = register_and_login(client, role="victim")
    rescuer1_headers, _ = register_and_login(client, role="rescuer")
    rescuer2_headers, _ = register_and_login(client, role="rescuer")

    created = _create_request(client, victim_headers).json()
    client.post(f"/api/requests/{created['request_id']}/accept", headers=rescuer1_headers)

    resp = client.post(
        f"/api/requests/{created['request_id']}/accept", headers=rescuer2_headers
    )
    assert resp.status_code == 409


def test_change_status_requires_assigned_rescuer(client):
    victim_headers, _ = register_and_login(client, role="victim")
    rescuer1_headers, _ = register_and_login(client, role="rescuer")
    rescuer2_headers, _ = register_and_login(client, role="rescuer")

    created = _create_request(client, victim_headers).json()
    client.post(f"/api/requests/{created['request_id']}/accept", headers=rescuer1_headers)

    wrong_rescuer_resp = client.post(
        f"/api/requests/{created['request_id']}/status",
        json={"status": "In Progress"},
        headers=rescuer2_headers,
    )
    assert wrong_rescuer_resp.status_code == 403

    right_rescuer_resp = client.post(
        f"/api/requests/{created['request_id']}/status",
        json={"status": "In Progress"},
        headers=rescuer1_headers,
    )
    assert right_rescuer_resp.status_code == 200
    assert right_rescuer_resp.json()["status"] == "In Progress"


def test_resolve_request(client):
    victim_headers, _ = register_and_login(client, role="victim")
    rescuer_headers, _ = register_and_login(client, role="rescuer")

    created = _create_request(client, victim_headers).json()
    client.post(f"/api/requests/{created['request_id']}/accept", headers=rescuer_headers)

    resp = client.post(
        f"/api/requests/{created['request_id']}/resolve", headers=rescuer_headers
    )
    assert resp.status_code == 200
    assert resp.json()["status"] == "Resolved"

    detail_resp = client.get(
        f"/api/requests/{created['request_id']}", headers=rescuer_headers
    )
    statuses = [h["status"] for h in detail_resp.json()["status_history"]]
    assert statuses == ["Created", "Accepted", "Resolved"]


def test_filter_requests_by_priority_and_category(client):
    headers, _ = register_and_login(client, role="rescuer")
    victim_headers, _ = register_and_login(client, role="victim")

    _create_request(client, victim_headers, category="Medical", priority="Critical")
    _create_request(client, victim_headers, category="Food", priority="Medium")

    resp = client.get(
        "/api/requests", params={"priority": "Critical", "category": "Medical"}, headers=headers
    )
    assert resp.status_code == 200
    assert all(r["priority"] == "Critical" and r["category"] == "Medical" for r in resp.json())


def test_filter_requests_by_nearby_location(client):
    headers, _ = register_and_login(client, role="rescuer")
    victim_headers, _ = register_and_login(client, role="victim")

    near = _create_request(
        client, victim_headers, latitude=17.3850, longitude=78.4867
    ).json()
    far = _create_request(
        client, victim_headers, latitude=-33.8688, longitude=151.2093
    ).json()

    resp = client.get(
        "/api/requests",
        params={"near_lat": 17.3850, "near_lon": 78.4867, "radius_km": 50},
        headers=headers,
    )
    ids = [r["request_id"] for r in resp.json()]
    assert near["request_id"] in ids
    assert far["request_id"] not in ids


def test_delete_request_before_acceptance(client):
    headers, _ = register_and_login(client, role="victim")
    created = _create_request(client, headers).json()

    resp = client.delete(f"/api/requests/{created['request_id']}", headers=headers)
    assert resp.status_code == 204

    get_resp = client.get(f"/api/requests/{created['request_id']}", headers=headers)
    assert get_resp.status_code == 404


def test_cannot_delete_after_acceptance(client):
    victim_headers, _ = register_and_login(client, role="victim")
    rescuer_headers, _ = register_and_login(client, role="rescuer")

    created = _create_request(client, victim_headers).json()
    client.post(f"/api/requests/{created['request_id']}/accept", headers=rescuer_headers)

    resp = client.delete(f"/api/requests/{created['request_id']}", headers=victim_headers)
    assert resp.status_code == 409
