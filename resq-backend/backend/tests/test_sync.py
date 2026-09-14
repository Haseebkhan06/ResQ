import uuid

from tests.conftest import register_and_login


def _sync_payload(victim_id, request_id=None):
    return {
        "requests": [
            {
                "request_id": request_id or str(uuid.uuid4()),
                "device_id": "ble-device-001",
                "timestamp": "2026-01-01T12:00:00Z",
                "category": "Rescue",
                "priority": "High",
                "description": "Trapped, needs extraction",
                "latitude": 17.3850,
                "longitude": 78.4867,
                "victim_id": victim_id,
            }
        ]
    }


def test_ble_sync_creates_new_request(client):
    victim_headers, victim_email = register_and_login(client, role="victim")
    victim_id = client.get("/api/users/me", headers=victim_headers).json()["user_id"]

    resp = client.post(
        "/api/sync/requests", json=_sync_payload(victim_id), headers=victim_headers
    )
    assert resp.status_code == 200
    results = resp.json()["results"]
    assert len(results) == 1
    assert results[0]["outcome"] == "created"


def test_ble_sync_deduplicates_repeated_request_id(client):
    victim_headers, _ = register_and_login(client, role="victim")
    victim_id = client.get("/api/users/me", headers=victim_headers).json()["user_id"]

    shared_request_id = str(uuid.uuid4())
    payload = _sync_payload(victim_id, request_id=shared_request_id)

    first_resp = client.post("/api/sync/requests", json=payload, headers=victim_headers)
    second_resp = client.post("/api/sync/requests", json=payload, headers=victim_headers)

    assert first_resp.json()["results"][0]["outcome"] == "created"
    assert second_resp.json()["results"][0]["outcome"] == "duplicate_ignored"

    # Confirm only one row actually exists, not two.
    list_resp = client.get("/api/requests", headers=victim_headers)
    matching = [r for r in list_resp.json() if r["request_id"] == shared_request_id]
    assert len(matching) == 1
    assert matching[0]["source"] == "ble"
    assert matching[0]["sync_status"] == "synced"


def test_ble_sync_unknown_victim_reports_error_not_crash(client):
    rescuer_headers, _ = register_and_login(client, role="rescuer")
    resp = client.post(
        "/api/sync/requests",
        json=_sync_payload("nonexistent-victim-id"),
        headers=rescuer_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["results"][0]["outcome"] == "error"
