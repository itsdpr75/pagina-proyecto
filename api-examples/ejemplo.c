#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <curl/curl.h>
#include <json-c/json.h>

#define API_KEY "tu_api_key"
#define BASE_URL "https://api.omnicapture.com/v1"

// Estructura para almacenar la respuesta
struct MemoryStruct {
    char *memory;
    size_t size;
};

// Callback para libcurl
static size_t WriteMemoryCallback(void *contents, size_t size, size_t nmemb, void *userp) {
    size_t realsize = size * nmemb;
    struct MemoryStruct *mem = (struct MemoryStruct *)userp;

    char *ptr = realloc(mem->memory, mem->size + realsize + 1);
    if (!ptr) {
        printf("Error: no hay memoria\n");
        return 0;
    }

    mem->memory = ptr;
    memcpy(&(mem->memory[mem->size]), contents, realsize);
    mem->size += realsize;
    mem->memory[mem->size] = 0;

    return realsize;
}

// Obtener token de acceso
char* getAuthToken() {
    CURL *curl;
    CURLcode res;
    char *auth_token = NULL;

    struct MemoryStruct chunk;
    chunk.memory = malloc(1);
    chunk.size = 0;

    curl = curl_easy_init();
    if (curl) {
        char post_fields[256];
        snprintf(post_fields, sizeof(post_fields), "{\"api_key\": \"%s\"}", API_KEY);

        curl_easy_setopt(curl, CURLOPT_URL, BASE_URL "/auth/token");
        curl_easy_setopt(curl, CURLOPT_POSTFIELDS, post_fields);
        curl_easy_setopt(curl, CURLOPT_WRITEFUNCTION, WriteMemoryCallback);
        curl_easy_setopt(curl, CURLOPT_WRITEDATA, (void *)&chunk);

        res = curl_easy_perform(curl);
        if (res == CURLE_OK) {
            struct json_object *parsed_json = json_tokener_parse(chunk.memory);
            struct json_object *token_obj;
            json_object_object_get_ex(parsed_json, "access_token", &token_obj);
            auth_token = strdup(json_object_get_string(token_obj));
            json_object_put(parsed_json);
        }

        curl_easy_cleanup(curl);
    }

    free(chunk.memory);
    return auth_token;
}

// Buscar assets
void searchAssets(const char *token) {
    CURL *curl;
    CURLcode res;

    struct MemoryStruct chunk;
    chunk.memory = malloc(1);
    chunk.size = 0;

    curl = curl_easy_init();
    if (curl) {
        struct curl_slist *headers = NULL;
        char auth_header[512];
        snprintf(auth_header, sizeof(auth_header), "Authorization: Bearer %s", token);
        headers = curl_slist_append(headers, auth_header);

        curl_easy_setopt(curl, CURLOPT_URL, BASE_URL "/assets?type=pbr&resolution=4K");
        curl_easy_setopt(curl, CURLOPT_HTTPHEADER, headers);
        curl_easy_setopt(curl, CURLOPT_WRITEFUNCTION, WriteMemoryCallback);
        curl_easy_setopt(curl, CURLOPT_WRITEDATA, (void *)&chunk);

        res = curl_easy_perform(curl);
        if (res == CURLE_OK) {
            struct json_object *parsed_json = json_tokener_parse(chunk.memory);
            int array_len = json_object_array_length(parsed_json);
            
            for (int i = 0; i < array_len; i++) {
                struct json_object *asset = json_object_array_get_idx(parsed_json, i);
                struct json_object *name, *format;
                json_object_object_get_ex(asset, "name", &name);
                json_object_object_get_ex(asset, "format", &format);
                printf("%s - %s\n", json_object_get_string(name), json_object_get_string(format));
            }
            
            json_object_put(parsed_json);
        }

        curl_slist_free_all(headers);
        curl_easy_cleanup(curl);
    }

    free(chunk.memory);
}

int main() {
    curl_global_init(CURL_GLOBAL_ALL);

    char *token = getAuthToken();
    if (token) {
        printf("Token obtenido: %s\n\n", token);
        searchAssets(token);
        free(token);
    } else {
        printf("Error obteniendo el token\n");
    }

    curl_global_cleanup();
    return 0;
}
