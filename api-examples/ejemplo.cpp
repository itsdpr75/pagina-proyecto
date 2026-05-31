#include <iostream>
#include <string>
#include <vector>
#include <curlpp/cURLpp.hpp>
#include <curlpp/Easy.hpp>
#include <curlpp/Options.hpp>
#include <nlohmann/json.hpp>

using json = nlohmann::json;

const std::string API_KEY = "tu_api_key";
const std::string BASE_URL = "https://api.omnicapture.com/v1";

struct Asset {
    std::string id;
    std::string name;
    std::string format;
    std::string resolution;
};

class OmniCaptureAPI {
private:
    std::string authToken;

public:
    // Obtener token de acceso
    void getAuthToken() {
        curlpp::Cleanup cleaner;
        curlpp::Easy request;

        json body = {{"api_key", API_KEY}};
        std::string bodyStr = body.dump();

        std::vector<std::string> header;
        header.push_back("Content-Type: application/json");

        request.setOpt(new curlpp::Options::Url(BASE_URL + "/auth/token"));
        request.setOpt(new curlpp::Options::HttpPostBody(bodyStr));
        request.setOpt(new curlpp::Options::HttpHeader(header));

        std::ostringstream responseStream;
        request.setOpt(new curlpp::Options::WriteStream(&responseStream));

        request.perform();

        json response = json::parse(responseStream.str());
        authToken = response["access_token"];
    }

    // Buscar assets PBR de 4K
    std::vector<Asset> searchAssets() {
        curlpp::Cleanup cleaner;
        curlpp::Easy request;

        std::vector<std::string> header;
        header.push_back("Authorization: Bearer " + authToken);

        request.setOpt(new curlpp::Options::Url(
            BASE_URL + "/assets?type=pbr&resolution=4K"
        ));
        request.setOpt(new curlpp::Options::HttpHeader(header));

        std::ostringstream responseStream;
        request.setOpt(new curlpp::Options::WriteStream(&responseStream));

        request.perform();

        json response = json::parse(responseStream.str());
        std::vector<Asset> assets;

        for (const auto& item : response) {
            assets.push_back({
                item["id"],
                item["name"],
                item["format"],
                item["resolution"]
            });
        }

        return assets;
    }

    // Descargar asset
    void downloadAsset(const std::string& assetId, const std::string& filename) {
        curlpp::Cleanup cleaner;
        curlpp::Easy request;

        std::vector<std::string> header;
        header.push_back("Authorization: Bearer " + authToken);

        request.setOpt(new curlpp::Options::Url(
            BASE_URL + "/download/" + assetId
        ));
        request.setOpt(new curlpp::Options::HttpHeader(header));
        request.setOpt(new curlpp::Options::WriteFile(filename));

        request.perform();
    }
};

int main() {
    try {
        OmniCaptureAPI api;
        
        // Obtener token
        api.getAuthToken();
        std::cout << "Token obtenido exitosamente\n\n";

        // Buscar assets
        auto assets = api.searchAssets();
        for (const auto& asset : assets) {
            std::cout << asset.name << " - " << asset.format << std::endl;
        }

        // Descargar primer asset
        if (!assets.empty()) {
            std::cout << "\nDescargando " << assets[0].name << "...\n";
            api.downloadAsset(assets[0].id, assets[0].name + ".zip");
            std::cout << "Descarga completada!\n";
        }

    } catch (const std::exception& e) {
        std::cerr << "Error: " << e.what() << std::endl;
        return 1;
    }

    return 0;
}
