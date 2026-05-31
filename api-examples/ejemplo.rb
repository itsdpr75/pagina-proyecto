# OmniCapture API Example - Ruby
# Requiere: gem 'httparty' o 'rest-client'

require 'httparty'
require 'json'

class OmniCaptureAPI
  BASE_URL = 'https://api.omnicapture.com/v1'.freeze
  API_KEY = 'tu_api_key'.freeze
  
  attr_accessor :auth_token

  include HTTParty
  base_url BASE_URL

  # Obtener token de acceso
  def get_auth_token
    response = self.class.post('/auth/token', {
      body: { api_key: API_KEY }.to_json,
      headers: { 'Content-Type' => 'application/json' }
    })

    if response.success?
      @auth_token = response['access_token']
      return @auth_token
    end

    nil
  end

  # Buscar assets PBR de 4K
  def search_assets
    return nil unless @auth_token

    response = self.class.get('/assets', {
      query: { type: 'pbr', resolution: '4K' },
      headers: { 'Authorization' => "Bearer #{@auth_token}" }
    })

    response.success? ? response.parsed_response : nil
  end

  # Descargar asset
  def download_asset(asset_id, filename)
    return false unless @auth_token

    response = self.class.get("/download/#{asset_id}", {
      headers: { 'Authorization' => "Bearer #{@auth_token}" }
    })

    if response.success?
      File.open(filename, 'wb') { |file| file.write(response.body) }
      return true
    end

    false
  end
end

# Ejemplo de uso
api = OmniCaptureAPI.new

puts 'Obteniendo token de acceso...'
token = api.get_auth_token

if token
  puts "Token obtenido exitosamente\n\n"
  
  puts 'Buscando assets PBR 4K...'
  assets = api.search_assets
  
  if assets
    assets.each do |asset|
      puts "#{asset['name']} - #{asset['format']}"
    end
    
    # Descargar primer asset
    if assets.any?
      first = assets.first
      puts "\nDescargando #{first['name']}..."
      if api.download_asset(first['id'], "#{first['name']}.zip")
        puts 'Descarga completada!'
      else
        puts 'Error en la descarga'
      end
    end
  end
else
  puts 'Error obteniendo el token'
end
