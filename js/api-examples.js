/**
 * OmniCapture API - Code Examples Loader
 * Carga y muestra ejemplos de código desde archivos externos
 */

document.addEventListener('DOMContentLoaded', () => {
    const codeContainer = document.getElementById('api-code-container');
    const languageTabs = document.querySelectorAll('.code-lang-tab');
    
    if (!codeContainer || !languageTabs.length) return;

    // Mapa de lenguajes disponibles
    const codeExamples = {
        python: {
            name: 'Python',
            icon: 'fab fa-python',
            file: 'api-examples/ejemplo.py',
            loaded: false
        },
        javascript: {
            name: 'JavaScript',
            icon: 'fab fa-js',
            file: 'api-examples/ejemplo.js',
            loaded: false
        },
        csharp: {
            name: 'C# (Unity)',
            icon: 'fas fa-code',
            file: 'api-examples/ejemplo.cs',
            loaded: false
        },
        java: {
            name: 'Java',
            icon: 'fab fa-java',
            file: 'api-examples/ejemplo.java',
            loaded: false
        },
        go: {
            name: 'Go',
            icon: 'fab fa-golang',
            file: 'api-examples/ejemplo.go',
            loaded: false
        },
        c: {
            name: 'C',
            icon: 'fas fa-c',
            file: 'api-examples/ejemplo.c',
            loaded: false
        },
        cpp: {
            name: 'C++',
            icon: 'fas fa-code',
            file: 'api-examples/ejemplo.cpp',
            loaded: false
        },
        rust: {
            name: 'Rust',
            icon: 'fas fa-cog',
            file: 'api-examples/ejemplo.rs',
            loaded: false
        },
        lua: {
            name: 'Lua',
            icon: 'fas fa-code',
            file: 'api-examples/ejemplo.lua',
            loaded: false
        },
        php: {
            name: 'PHP',
            icon: 'fab fa-php',
            file: 'api-examples/ejemplo.php',
            loaded: false
        },
        ruby: {
            name: 'Ruby',
            icon: 'fab fa-ruby',
            file: 'api-examples/ejemplo.rb',
            loaded: false
        }
    };

    let currentLanguage = 'python';

    /**
     * Carga el código desde un archivo externo
     * @param {string} file - Ruta del archivo
     * @returns {Promise<string>} Contenido del archivo
     */
    async function loadCodeFile(file) {
        try {
            const response = await fetch(file);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return await response.text();
        } catch (error) {
            console.error('Error cargando el archivo de código:', error);
            return `// Error cargando el archivo: ${file}\n// Asegúrate de que el archivo existe y el servidor está configurado correctamente`;
        }
    }

    /**
     * Escapa caracteres HTML para mostrar código de forma segura
     * @param {string} code - Código sin escapar
     * @returns {string} Código escapado
     */
    function escapeHtml(code) {
        const div = document.createElement('div');
        div.textContent = code;
        return div.innerHTML;
    }

    /**
     * Añade números de línea al código
     * @param {string} code - Código fuente
     * @returns {string} Código con números de línea
     */
    function addLineNumbers(code) {
        const lines = code.split('\n');
        return lines.map((line, index) => {
            return `<span class="code-line"><span class="line-number">${index + 1}</span><span class="line-content">${line || ' '}</span></span>`;
        }).join('');
    }

    /**
     * Renderiza el código en el contenedor
     * @param {string} code - Código fuente
     */
    function renderCode(code) {
        const escapedCode = escapeHtml(code);
        const codeWithLines = addLineNumbers(escapedCode);
        
        codeContainer.innerHTML = `<pre><code>${codeWithLines}</code></pre>`;
    }

    /**
     * Carga y muestra un ejemplo de código
     * @param {string} language - Clave del lenguaje
     */
    async function loadExample(language) {
        const example = codeExamples[language];
        if (!example) return;

        // Actualizar estado de carga
        if (!example.loaded) {
            codeContainer.classList.add('loading');
            
            const code = await loadCodeFile(example.file);
            example.content = code;
            example.loaded = true;
            
            codeContainer.classList.remove('loading');
        }

        // Renderizar código
        renderCode(example.content);

        // Actualizar tab activa
        languageTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.lang === language);
        });

        currentLanguage = language;
    }

    // Event listeners para tabs
    languageTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const language = tab.dataset.lang;
            loadExample(language);
        });
    });

    // Cargar ejemplo por defecto (Python)
    loadExample('python');

    // Exponer función para añadir nuevos lenguajes dinámicamente
    window.OmniCaptureCodeExamples = {
        addLanguage: (key, config) => {
            codeExamples[key] = config;
            
            // Crear nuevo tab
            const newTab = document.createElement('button');
            newTab.className = 'code-lang-tab';
            newTab.dataset.lang = key;
            newTab.innerHTML = `<i class="${config.icon}"></i> ${config.name}`;
            newTab.addEventListener('click', () => loadExample(key));
            
            // Insertar antes del último elemento (si hay)
            const tabsContainer = document.querySelector('.code-lang-tabs');
            if (tabsContainer) {
                tabsContainer.appendChild(newTab);
            }
        },
        reloadCurrent: () => {
            codeExamples[currentLanguage].loaded = false;
            loadExample(currentLanguage);
        }
    };
});
