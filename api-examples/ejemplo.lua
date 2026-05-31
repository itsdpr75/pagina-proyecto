-- OmniCapture API Example - Lua
-- Requiere: lua-curl y lua-cjson

local curl = require("lcurl")
local cjson = require("cjson")

local API_KEY = "tu_api_key"
local BASE_URL = "https://api.omnicapture.com/v1"

local auth_token = nil

-- Función para hacer peticiones HTTP
local function httpRequest(method, endpoint, headers, body)
    local easy = curl.easy()
    local response_body = {}
    
    easy:setopt({
        url = BASE_URL .. endpoint,
        customrequest = method,
        httpheader = headers,
        writefunction = function(chunk)
            table.insert(response_body, chunk)
            return #chunk
        end,
    })
    
    if body then
        easy:setopt({
            postfields = body,
            postfieldsize = #body,
        })
    end
    
    easy:perform()
    local code = easy:getinfo(curl.INFO_RESPONSE_CODE)
    easy:close()
    
    return table.concat(response_body), code
end

-- Obtener token de acceso
local function getAuthToken()
    local headers = {"Content-Type: application/json"}
    local body = cjson.encode({api_key = API_KEY})
    
    local response, code = httpRequest("POST", "/auth/token", headers, body)
    
    if code == 200 then
        local data = cjson.decode(response)
        auth_token = data.access_token
        return auth_token
    end
    
    return nil
end

-- Buscar assets PBR de 4K
local function searchAssets()
    if not auth_token then
        return nil
    end
    
    local headers = {"Authorization: Bearer " .. auth_token}
    local response, code = httpRequest("GET", "/assets?type=pbr&resolution=4K", headers)
    
    if code == 200 then
        return cjson.decode(response)
    end
    
    return nil
end

-- Descargar asset
local function downloadAsset(assetId, filename)
    if not auth_token then
        return false
    end
    
    local headers = {"Authorization: Bearer " .. auth_token}
    local response, code = httpRequest("GET", "/download/" .. assetId, headers)
    
    if code == 200 then
        local file = io.open(filename, "wb")
        if file then
            file:write(response)
            file:close()
            return true
        end
    end
    
    return false
end

-- Ejemplo de uso
print("Obteniendo token de acceso...")
local token = getAuthToken()

if token then
    print("Token obtenido exitosamente\n")
    
    print("Buscando assets PBR 4K...")
    local assets = searchAssets()
    
    if assets then
        for _, asset in ipairs(assets) do
            print(asset.name .. " - " .. asset.format)
        end
        
        -- Descargar primer asset
        if #assets > 0 then
            local first = assets[1]
            print("\nDescargando " .. first.name .. "...")
            if downloadAsset(first.id, first.name .. ".zip") then
                print("Descarga completada!")
            else
                print("Error en la descarga")
            end
        end
    end
else
    print("Error obteniendo el token")
end
