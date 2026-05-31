<?php
/**
 * OmniCapture API Example - PHP
 * Requiere: PHP 7.4+ con cURL y JSON habilitados
 */

const API_KEY = 'tu_api_key';
const BASE_URL = 'https://api.omnicapture.com/v1';

class OmniCaptureAPI {
    private string $authToken = '';
    
    /**
     * Obtener token de acceso
     */
    public function getAuthToken(): ?string {
        $ch = curl_init(BASE_URL . '/auth/token');
        
        $body = json_encode(['api_key' => API_KEY]);
        
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST => true,
            CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
            CURLOPT_POSTFIELDS => $body,
        ]);
        
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        
        if ($httpCode === 200 && $response) {
            $data = json_decode($response, true);
            $this->authToken = $data['access_token'];
            return $this->authToken;
        }
        
        return null;
    }
    
    /**
     * Buscar assets PBR de 4K
     */
    public function searchAssets(): ?array {
        if (!$this->authToken) {
            return null;
        }
        
        $ch = curl_init(BASE_URL . '/assets?type=pbr&resolution=4K');
        
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $this->authToken
            ],
        ]);
        
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        
        if ($httpCode === 200 && $response) {
            return json_decode($response, true);
        }
        
        return null;
    }
    
    /**
     * Descargar asset
     */
    public function downloadAsset(string $assetId, string $filename): bool {
        if (!$this->authToken) {
            return false;
        }
        
        $ch = curl_init(BASE_URL . '/download/' . $assetId);
        
        $fp = fopen($filename, 'wb');
        
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $this->authToken
            ],
            CURLOPT_FILE => $fp,
        ]);
        
        $success = curl_exec($ch);
        curl_close($ch);
        fclose($fp);
        
        return $success !== false;
    }
}

// Ejemplo de uso
$api = new OmniCaptureAPI();

echo "Obteniendo token de acceso...\n";
$token = $api->getAuthToken();

if ($token) {
    echo "Token obtenido exitosamente\n\n";
    
    echo "Buscando assets PBR 4K...\n";
    $assets = $api->searchAssets();
    
    if ($assets) {
        foreach ($assets as $asset) {
            echo "{$asset['name']} - {$asset['format']}\n";
        }
        
        // Descargar primer asset
        if (!empty($assets)) {
            $first = $assets[0];
            echo "\nDescargando {$first['name']}...\n";
            if ($api->downloadAsset($first['id'], $first['name'] . '.zip')) {
                echo "Descarga completada!\n";
            } else {
                echo "Error en la descarga\n";
            }
        }
    }
} else {
    echo "Error obteniendo el token\n";
}
