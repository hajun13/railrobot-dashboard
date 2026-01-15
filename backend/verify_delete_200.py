import urllib.request
import json

def test_delete_200():
    try:
        # 1. Get List to find target
        req = urllib.request.Request('http://127.0.0.1:8000/api/alarms/?page=1&page_size=5')
        try:
            with urllib.request.urlopen(req) as response:
                data = json.loads(response.read().decode())
        except urllib.error.HTTPError as e:
            print(f"Failed to get alarms: {e.code}")
            return

        items = data.get('items', [])
        if not items:
            print("No alarms to delete.")
            return

        target_id = items[0]['id']
        print(f"Deleting Alarm {target_id}...")

        # 2. Call POST /delete
        delete_payload = { "ids": [target_id] }
        req = urllib.request.Request(
            'http://127.0.0.1:8000/api/alarms/delete',
            data=json.dumps(delete_payload).encode('utf-8'),
            headers={'Content-Type': 'application/json'},
            method='POST'
        )

        with urllib.request.urlopen(req) as response:
            code = response.getcode()
            content = response.read().decode()
            print(f"Response Code: {code}")
            print(f"Response Body: {content}")
            
            if code == 200 and '"status": "ok"' in content:
                print("✅ Success: Backend now returns 200 OK for delete.")
            else:
                print("❌ Failure: Backend returned unexpected status or body.")

    except Exception as e:
        print(f"Script Error: {e}")

if __name__ == "__main__":
    test_delete_200()
