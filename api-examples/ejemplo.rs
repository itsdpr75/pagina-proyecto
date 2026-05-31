use reqwest::header::{HeaderMap, HeaderValue, AUTHORIZATION, CONTENT_TYPE};
use serde::{Deserialize, Serialize};
use std::error::Error;

const API_KEY: &str = "tu_api_key";
const BASE_URL: &str = "https://api.omnicapture.com/v1";

#[derive(Debug, Deserialize)]
struct AuthResponse {
    access_token: String,
}

#[derive(Debug, Deserialize, Serialize)]
struct Asset {
    id: String,
    name: String,
    format: String,
    resolution: String,
}

struct OmniCaptureClient {
    client: reqwest::Client,
    auth_token: Option<String>,
}

impl OmniCaptureClient {
    fn new() -> Self {
        OmniCaptureClient {
            client: reqwest::Client::new(),
            auth_token: None,
        }
    }

    // Obtener token de acceso
    async fn get_auth_token(&mut self) -> Result<(), Box<dyn Error>> {
        let body = serde_json::json!({
            "api_key": API_KEY
        });

        let response = self.client
            .post(format!("{}/auth/token", BASE_URL))
            .header(CONTENT_TYPE, "application/json")
            .json(&body)
            .send()
            .await?
            .json::<AuthResponse>()
            .await?;

        self.auth_token = Some(response.access_token);
        Ok(())
    }

    // Buscar assets PBR de 4K
    async fn search_assets(&self) -> Result<Vec<Asset>, Box<dyn Error>> {
        let mut headers = HeaderMap::new();
        if let Some(token) = &self.auth_token {
            headers.insert(
                AUTHORIZATION,
                HeaderValue::from_str(&format!("Bearer {}", token))?,
            );
        }

        let response = self.client
            .get(format!("{}/assets?type=pbr&resolution=4K", BASE_URL))
            .headers(headers)
            .send()
            .await?
            .json::<Vec<Asset>>()
            .await?;

        Ok(response)
    }

    // Descargar asset
    async fn download_asset(&self, asset_id: &str, filename: &str) -> Result<(), Box<dyn Error>> {
        let mut headers = HeaderMap::new();
        if let Some(token) = &self.auth_token {
            headers.insert(
                AUTHORIZATION,
                HeaderValue::from_str(&format!("Bearer {}", token))?,
            );
        }

        let response = self.client
            .get(format!("{}/download/{}", BASE_URL, asset_id))
            .headers(headers)
            .send()
            .await?;

        let bytes = response.bytes().await?;
        std::fs::write(filename, bytes)?;

        Ok(())
    }
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn Error>> {
    let mut client = OmniCaptureClient::new();

    // Obtener token
    println!("Obteniendo token de acceso...");
    client.get_auth_token().await?;
    println!("Token obtenido exitosamente\n");

    // Buscar assets
    println!("Buscando assets PBR 4K...");
    let assets = client.search_assets().await?;
    for asset in &assets {
        println!("{} - {}", asset.name, asset.format);
    }

    // Descargar primer asset
    if let Some(first_asset) = assets.first() {
        println!("\nDescargando {}...", first_asset.name);
        client
            .download_asset(&first_asset.id, &format!("{}.zip", first_asset.name))
            .await?;
        println!("Descarga completada!");
    }

    Ok(())
}
