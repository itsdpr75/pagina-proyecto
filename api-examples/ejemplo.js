const API_KEY = "tu_api_key";
const BASE_URL = "https://api.omnicapture.com/v1";

// Obtener token de acceso
async function getAuthToken() {
    const response = await fetch(`${BASE_URL}/auth/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ api_key: API_KEY })
    });
    const data = await response.json();
    return data.access_token;
}

// Buscar assets PBR de 4K
async function searchAssets(token) {
    const response = await fetch(
        `${BASE_URL}/assets?type=pbr&resolution=4K`,
        {
            headers: { 'Authorization': `Bearer ${token}` }
        }
    );
    return await response.json();
}

// Descargar asset
async function downloadAsset(token, assetId, filename) {
    const response = await fetch(
        `${BASE_URL}/download/${assetId}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
    );
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
}

// Uso
(async () => {
    const token = await getAuthToken();
    const assets = await searchAssets(token);
    assets.forEach(asset => {
        console.log(`${asset.name} - ${asset.format}`);
    });
})();
