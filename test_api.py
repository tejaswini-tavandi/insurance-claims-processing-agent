from fastapi.testclient import TestClient
from main import app
import json

client = TestClient(app)

def test_fasttrack():
    print("--- FAST-TRACK TEST ---")
    with open("sample_data/sample_fnol_fasttrack.txt", "rb") as f:
        response = client.post("/upload-claim", files={"file": ("sample_fnol_fasttrack.txt", f, "text/plain")})
        print(f"Status Code: {response.status_code}")
        print(json.dumps(response.json(), indent=2))

def test_fraud():
    print("--- FRAUD TEST ---")
    with open("sample_data/sample_fnol_fraud.txt", "rb") as f:
        response = client.post("/upload-claim", files={"file": ("sample_fnol_fraud.txt", f, "text/plain")})
        print(f"Status Code: {response.status_code}")
        print(json.dumps(response.json(), indent=2))

def test_injury_missing():
    print("--- INJURY & MISSING FIELDS TEST ---")
    with open("sample_data/sample_fnol_injury_missing.txt", "rb") as f:
        response = client.post("/upload-claim", files={"file": ("sample_fnol_injury_missing.txt", f, "text/plain")})
        print(f"Status Code: {response.status_code}")
        print(json.dumps(response.json(), indent=2))

if __name__ == "__main__":
    test_fasttrack()
    test_fraud()
    test_injury_missing()
