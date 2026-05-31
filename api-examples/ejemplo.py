import requests

API_KEY = "tu_api_key"
BASE_URL = "https://api.omnicapture.com/v1"

# Obtener token de acceso
auth_response = requests.post(
    f"{BASE_URL}/auth/token",
    json={"api_key": API_KEY}
)
token = auth_response.json()["access_token"]

headers = {"Authorization": f"Bearer {token}"}

# Buscar assets PBR de 4K
response = requests.get(
    f"{BASE_URL}/assets",
    headers=headers,
    params={"type": "pbr", "resolution": "4K"}
)

assets = response.json()
for asset in assets:
    print(f"{asset['name']} - {asset['format']}")

# Descargar asset
download_url = f"{BASE_URL}/download/{asset['id']}"
download = requests.get(download_url, headers=headers)
with open(f"{asset['name']}.zip", "wb") as f:
    f.write(download.content)
