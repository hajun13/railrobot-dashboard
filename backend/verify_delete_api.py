import urllib.request
import json
import ssl

def test_delete():
    # 1. Get List of Alarms to find an ID to delete
    try:
        req = urllib.request.Request('http://127.0.0.1:8000/api/alarms/?page=1&page_size=5')
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode())
            items = data.get('items', [])
            
        if not items:
            print("No alarms found to delete. Generating demo data needed?")
            return

        target_id = items[0]['id']
        print(f"Targeting Alarm ID: {target_id} for deletion")

        # 2. Delete the Alarm via POST /delete
        delete_payload = {
            "ids": [target_id],
            "delete_all": False
        }
        
        req = urllib.request.Request(
            'http://127.0.0.1:8000/api/alarms/delete',
            data=json.dumps(delete_payload).encode('utf-8'),
            headers={'Content-Type': 'application/json'},
            method='POST'
        )
        
        try:
            with urllib.request.urlopen(req) as response:
                print(f"Delete Response Code: {response.getcode()}")
                if response.getcode() == 204:
                    print("✅ Deletion Successful (204 No Content)")
                else:
                    print(f"❌ Deletion Unexpected Status: {response.getcode()}")
        except urllib.error.HTTPError as e:
            print(f"❌ Delete Failed with HTTP Error: {e.code} {e.reason}")
            print(e.read().decode())
            return

        # 3. Verify it's gone
        req = urllib.request.Request(f'http://127.0.0.1:8000/api/alarms/?page=1&page_size=5')
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode())
            items = data.get('items', [])
            ids = [i['id'] for i in items]
            if target_id in ids:
                print(f"❌ Verification Failed: Alarm {target_id} still exists in list: {ids}")
            else:
                print(f"✅ Verification Successful: Alarm {target_id} is gone.")

    except Exception as e:
        print(f"❌ Script Error: {e}")

if __name__ == "__main__":
    test_delete()
