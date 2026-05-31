import java.net.http.*;
import java.net.URI;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import com.fasterxml.jackson.databind.*;

public class OmniCaptureExample {
    private static final String API_KEY = "tu_api_key";
    private static final String BASE_URL = "https://api.omnicapture.com/v1";
    
    private final HttpClient client;
    private final ObjectMapper mapper;
    private String authToken;

    public OmniCaptureExample() {
        this.client = HttpClient.newHttpClient();
        this.mapper = new ObjectMapper();
    }

    // Obtener token de acceso
    public void getAuthToken() throws Exception {
        String jsonBody = String.format("{\"api_key\": \"%s\"}", API_KEY);
        
        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create(BASE_URL + "/auth/token"))
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
            .build();

        HttpResponse<String> response = client.send(
            request, 
            HttpResponse.BodyHandlers.ofString()
        );

        JsonNode root = mapper.readTree(response.body());
        authToken = root.get("access_token").asText();
    }

    // Buscar assets PBR de 4K
    public void searchAssets() throws Exception {
        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create(BASE_URL + "/assets?type=pbr&resolution=4K"))
            .header("Authorization", "Bearer " + authToken)
            .GET()
            .build();

        HttpResponse<String> response = client.send(
            request,
            HttpResponse.BodyHandlers.ofString()
        );

        Asset[] assets = mapper.readValue(response.body(), Asset[].class);
        for (Asset asset : assets) {
            System.out.println(asset.name + " - " + asset.format);
        }
    }

    // Clase Asset
    static class Asset {
        public String id;
        public String name;
        public String format;
        public String resolution;
    }

    public static void main(String[] args) throws Exception {
        OmniCaptureExample example = new OmniCaptureExample();
        example.getAuthToken();
        example.searchAssets();
    }
}
