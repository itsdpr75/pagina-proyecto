using UnityEngine;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Threading.Tasks;
using Newtonsoft.Json;

public class OmniCaptureAPI : MonoBehaviour
{
    private const string API_KEY = "tu_api_key";
    private const string BASE_URL = "https://api.omnicapture.com/v1";
    
    private HttpClient client;
    private string authToken;

    async void Start()
    {
        client = new HttpClient();
        await GetAuthToken();
        await SearchAssets();
    }

    // Obtener token de acceso
    async Task GetAuthToken()
    {
        var content = new StringContent(
            JsonConvert.SerializeObject(new { api_key = API_KEY }),
            System.Text.Encoding.UTF8,
            "application/json"
        );

        var response = await client.PostAsync($"{BASE_URL}/auth/token", content);
        var jsonResponse = await response.Content.ReadAsStringAsync();
        dynamic data = JsonConvert.DeserializeObject(jsonResponse);
        authToken = data.access_token;
        
        client.DefaultRequestHeaders.Authorization = 
            new AuthenticationHeaderValue("Bearer", authToken);
    }

    // Buscar assets PBR de 4K
    async Task SearchAssets()
    {
        var response = await client.GetAsync(
            $"{BASE_URL}/assets?type=pbr&resolution=4K"
        );
        var jsonResponse = await response.Content.ReadAsStringAsync();
        var assets = JsonConvert.DeserializeObject<Asset[]>(jsonResponse);
        
        foreach (var asset in assets)
        {
            Debug.Log($"{asset.name} - {asset.format}");
        }
    }

    // Descargar asset
    async Task DownloadAsset(string assetId, string filename)
    {
        var response = await client.GetAsync($"{BASE_URL}/download/{assetId}");
        var bytes = await response.Content.ReadAsByteArrayAsync();
        System.IO.File.WriteAllBytes(
            $"{Application.dataPath}/{filename}", 
            bytes
        );
    }
}

[System.Serializable]
public class Asset
{
    public string id;
    public string name;
    public string format;
    public string resolution;
}
