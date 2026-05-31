package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
)

const (
	APIKey   = "tu_api_key"
	BaseURL  = "https://api.omnicapture.com/v1"
)

type AuthResponse struct {
	AccessToken string `json:"access_token"`
}

type Asset struct {
	ID         string `json:"id"`
	Name       string `json:"name"`
	Format     string `json:"format"`
	Resolution string `json:"resolution"`
}

// Obtener token de acceso
func getAuthToken() (string, error) {
	body := map[string]string{"api_key": APIKey}
	jsonBody, _ := json.Marshal(body)

	resp, err := http.Post(BaseURL+"/auth/token", "application/json", bytes.NewBuffer(jsonBody))
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()

	data, _ := io.ReadAll(resp.Body)
	var auth AuthResponse
	json.Unmarshal(data, &auth)

	return auth.AccessToken, nil
}

// Buscar assets PBR de 4K
func searchAssets(token string) ([]Asset, error) {
	client := &http.Client{}
	req, _ := http.NewRequest("GET", BaseURL+"/assets?type=pbr&resolution=4K", nil)
	req.Header.Set("Authorization", "Bearer "+token)

	resp, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	data, _ := io.ReadAll(resp.Body)
	var assets []Asset
	json.Unmarshal(data, &assets)

	return assets, nil
}

// Descargar asset
func downloadAsset(token, assetID, filename string) error {
	client := &http.Client{}
	req, _ := http.NewRequest("GET", BaseURL+"/download/"+assetID, nil)
	req.Header.Set("Authorization", "Bearer "+token)

	resp, err := client.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	out, err := os.Create(filename)
	if err != nil {
		return err
	}
	defer out.Close()

	_, err = io.Copy(out, resp.Body)
	return err
}

func main() {
	// Obtener token
	token, err := getAuthToken()
	if err != nil {
		fmt.Println("Error:", err)
		return
	}

	// Buscar assets
	assets, err := searchAssets(token)
	if err != nil {
		fmt.Println("Error:", err)
		return
	}

	// Mostrar resultados
	for _, asset := range assets {
		fmt.Printf("%s - %s\n", asset.Name, asset.Format)
	}

	// Descargar primer asset
	if len(assets) > 0 {
		err = downloadAsset(token, assets[0].ID, assets[0].Name+".zip")
		if err != nil {
			fmt.Println("Error descargando:", err)
		} else {
			fmt.Println("Descarga completada!")
		}
	}
}
