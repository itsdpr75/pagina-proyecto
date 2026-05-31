// Funcionalidad para pestañas de recursos
document.addEventListener('DOMContentLoaded', function() {
    // Manejo de pestañas
    const tabs = document.querySelectorAll('.recurso-tab');
    const sections = document.querySelectorAll('.recurso-seccion');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remover clase active de todas las pestañas y secciones
            tabs.forEach(t => t.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            // Agregar clase active a la pestaña clickeada
            this.classList.add('active');
            
            // Mostrar la sección correspondiente
            const targetId = this.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.classList.add('active');
                
                // Scroll suave a la sección
                window.scrollTo({
                    top: targetSection.offsetTop - 100,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Resaltar código
    const codeBlocks = document.querySelectorAll('pre code');
    codeBlocks.forEach(block => {
        // Agregar número de línea
        const lines = block.textContent.split('\n').length;
        const lineNumbers = document.createElement('div');
        lineNumbers.className = 'line-numbers';
        
        for (let i = 1; i <= lines; i++) {
            const lineNumber = document.createElement('span');
            lineNumber.textContent = i;
            lineNumbers.appendChild(lineNumber);
        }
        
        block.parentNode.insertBefore(lineNumbers, block);
        
        // Agregar botón de copiar
        const copyButton = document.createElement('button');
        copyButton.className = 'copy-code-btn';
        copyButton.innerHTML = '<i class="fas fa-copy"></i>';
        copyButton.title = 'Copiar código';
        
        copyButton.addEventListener('click', function() {
            navigator.clipboard.writeText(block.textContent).then(() => {
                this.innerHTML = '<i class="fas fa-check"></i>';
                this.style.background = 'var(--success)';
                
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-copy"></i>';
                    this.style.background = '';
                }, 2000);
            });
        });
        
        block.parentNode.style.position = 'relative';
        block.parentNode.appendChild(copyButton);
    });
    
    // Animación para elementos de la página de recursos
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = 1;
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Aplicar animación a elementos
    document.querySelectorAll('.documento-card, .caso-detalle, .video-item, .webinar-item').forEach(el => {
        el.style.opacity = 0;
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
    
    // Validación de formulario de suscripción a webinar
    const webinarForms = document.querySelectorAll('.webinar-form');
    webinarForms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = this.querySelector('input[type="email"]').value;
            const nombre = this.querySelector('input[type="text"]').value;
            
            if (email && nombre) {
                const submitBtn = this.querySelector('button[type="submit"]');
                const originalText = submitBtn.innerHTML;
                
                submitBtn.innerHTML = '<i class="fas fa-check"></i> ¡Inscrito!';
                submitBtn.style.background = 'linear-gradient(135deg, #10b981, #0ea5e9)';
                submitBtn.disabled = true;
                
                // Simular envío
                setTimeout(() => {
                    submitBtn.innerHTML = originalText;
                    submitBtn.style.background = '';
                    submitBtn.disabled = false;
                    this.reset();
                    
                    // Mostrar mensaje de éxito
                    alert('¡Te has inscrito correctamente al webinar! Recibirás un email de confirmación.');
                }, 2000);
            }
        });
    });
});

// Estilos CSS adicionales para recursos (añadir al final de paginas.css)
const recursosStyles = `
/* Pestañas de recursos */
.recursos-tabs {
    display: flex;
    justify-content: center;
    gap: 10px;
    margin-bottom: 50px;
    flex-wrap: wrap;
}

.recurso-tab {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 20px;
    background: rgba(30, 41, 59, 0.5);
    border-radius: var(--border-radius);
    text-decoration: none;
    color: var(--text-secondary);
    transition: var(--transition);
    min-width: 120px;
    border: 1px solid rgba(51, 65, 85, 0.4);
}

.recurso-tab i {
    font-size: 2rem;
    margin-bottom: 10px;
}

.recurso-tab span {
    font-weight: 500;
    font-size: 0.95rem;
}

.recurso-tab:hover, .recurso-tab.active {
    background: linear-gradient(135deg, rgba(14, 165, 233, 0.1), rgba(139, 92, 246, 0.1));
    color: white;
    border-color: var(--primary);
    transform: translateY(-5px);
}

.recurso-tab.active i {
    color: var(--primary);
}

/* Secciones de recursos */
.recurso-seccion {
    display: none;
    padding: 50px 0;
}

.recurso-seccion.active {
    display: block;
    animation: fadeIn 0.5s ease;
}

@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}

/* Documentación */
.documentacion-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 30px;
    margin-bottom: 50px;
}

.documento-card {
    background: var(--surface);
    padding: 30px;
    border-radius: var(--border-radius-lg);
    border: 1px solid rgba(51, 65, 85, 0.4);
    transition: var(--transition);
    position: relative;
    overflow: hidden;
}

.documento-card:hover {
    transform: translateY(-10px);
    box-shadow: var(--shadow-hover);
}

.documento-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 4px;
    background: linear-gradient(to right, var(--primary), var(--secondary));
}

.documento-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
}

.documento-icon {
    width: 60px;
    height: 60px;
    background: linear-gradient(135deg, rgba(14, 165, 233, 0.1), rgba(139, 92, 246, 0.1));
    border-radius: var(--border-radius);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--primary);
    font-size: 1.5rem;
}

.documento-meta {
    text-align: right;
}

.documento-categoria {
    display: block;
    background: rgba(14, 165, 233, 0.1);
    color: var(--primary);
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 0.8rem;
    font-weight: 500;
    margin-bottom: 5px;
}

.documento-version {
    color: var(--text-secondary);
    font-size: 0.8rem;
}

.documento-card h3 {
    color: white;
    margin-bottom: 15px;
    font-size: 1.4rem;
}

.documento-card p {
    color: var(--text-secondary);
    margin-bottom: 20px;
    line-height: 1.6;
    font-size: 0.95rem;
}

.documento-detalles {
    display: grid;
    gap: 10px;
    margin-bottom: 20px;
}

.detalle-item {
    display: flex;
    align-items: center;
    gap: 10px;
    color: var(--text-secondary);
    font-size: 0.9rem;
}

.detalle-item i {
    color: var(--primary);
    width: 20px;
}

.documento-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 25px;
}

.tag {
    background: rgba(30, 41, 59, 0.7);
    color: var(--text-secondary);
    padding: 4px 12px;
    border-radius: 15px;
    font-size: 0.8rem;
    border: 1px solid rgba(51, 65, 85, 0.4);
}

.btn-small {
    padding: 10px 25px;
    font-size: 0.95rem;
}

/* Bibliografía */
.bibliografia {
    margin-top: 50px;
    padding: 30px;
    background: rgba(30, 41, 59, 0.3);
    border-radius: var(--border-radius-lg);
}

.bibliografia h3 {
    color: white;
    margin-bottom: 25px;
    display: flex;
    align-items: center;
    gap: 10px;
}

.bibliografia-lista {
    display: grid;
    gap: 15px;
}

.libro {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px;
    background: rgba(30, 41, 59, 0.5);
    border-radius: var(--border-radius);
    border: 1px solid rgba(51, 65, 85, 0.4);
    transition: var(--transition);
}

.libro:hover {
    border-color: var(--primary);
    transform: translateX(5px);
}

.libro-info h4 {
    color: white;
    margin-bottom: 5px;
    font-size: 1.1rem;
}

.libro-autor, .libro-editorial {
    color: var(--text-secondary);
    font-size: 0.9rem;
    margin-bottom: 2px;
}

.btn-tiny {
    padding: 8px 15px;
    font-size: 0.85rem;
}

/* Casos de éxito */
.casos-grid {
    display: grid;
    gap: 50px;
}

.caso-detalle {
    display: grid;
    grid-template-columns: 1fr 2fr;
    gap: 40px;
    background: var(--surface);
    border-radius: var(--border-radius-lg);
    overflow: hidden;
    border: 1px solid rgba(51, 65, 85, 0.4);
}

.caso-imagen {
    position: relative;
    overflow: hidden;
}

.caso-imagen img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: var(--transition);
}

.caso-imagen:hover img {
    transform: scale(1.05);
}

.caso-badge {
    position: absolute;
    top: 20px;
    left: 20px;
    background: linear-gradient(135deg, var(--secondary), #a78bfa);
    color: white;
    padding: 8px 20px;
    border-radius: 20px;
    font-weight: 600;
    font-size: 0.9rem;
    box-shadow: 0 4px 15px rgba(139, 92, 246, 0.3);
}

.caso-contenido {
    padding: 40px;
}

.caso-detalle h3 {
    color: white;
    margin-bottom: 20px;
    font-size: 1.8rem;
}

.caso-meta {
    display: flex;
    gap: 25px;
    margin-bottom: 25px;
    flex-wrap: wrap;
}

.caso-meta span {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--text-secondary);
    font-size: 0.95rem;
}

.caso-meta i {
    color: var(--primary);
}

.caso-detalle p {
    color: var(--text-secondary);
    line-height: 1.7;
    margin-bottom: 25px;
}

.caso-resultados {
    margin: 25px 0;
    padding: 20px;
    background: rgba(30, 41, 59, 0.5);
    border-radius: var(--border-radius);
}

.caso-resultados h4 {
    color: white;
    margin-bottom: 15px;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 1.1rem;
}

.caso-resultados ul {
    list-style: none;
    padding-left: 0;
}

.caso-resultados li {
    color: var(--text-secondary);
    margin-bottom: 8px;
    padding-left: 25px;
    position: relative;
}

.caso-resultados li:before {
    content: '✓';
    position: absolute;
    left: 0;
    color: var(--primary);
    font-weight: bold;
}

/* Tutoriales */
.tutoriales-grid {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 40px;
}

.tutorial-categoria h3 {
    color: white;
    margin-bottom: 25px;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 1.5rem;
}

.videos-lista {
    display: grid;
    gap: 25px;
}

.video-item {
    display: grid;
    grid-template-columns: 200px 1fr;
    gap: 25px;
    background: var(--surface);
    padding: 25px;
    border-radius: var(--border-radius);
    border: 1px solid rgba(51, 65, 85, 0.4);
}

.video-miniatura {
    position: relative;
    border-radius: var(--border-radius);
    overflow: hidden;
}

.video-miniatura img {
    width: 100%;
    height: 120px;
    object-fit: cover;
}

.video-duracion {
    position: absolute;
    bottom: 10px;
    right: 10px;
    background: rgba(0, 0, 0, 0.8);
    color: white;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 0.8rem;
}

.video-info h4 {
    color: white;
    margin-bottom: 10px;
    font-size: 1.2rem;
}

.video-info p {
    color: var(--text-secondary);
    margin-bottom: 15px;
    font-size: 0.95rem;
}

.video-meta {
    display: flex;
    gap: 20px;
    margin-bottom: 15px;
    color: var(--text-secondary);
    font-size: 0.9rem;
}

.video-meta i {
    color: var(--primary);
    margin-right: 5px;
}

/* Webinars */
.webinars-lista {
    display: grid;
    gap: 20px;
}

.webinar-item {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 20px;
    background: var(--surface);
    padding: 25px;
    border-radius: var(--border-radius);
    border: 1px solid rgba(51, 65, 85, 0.4);
    transition: var(--transition);
}

.webinar-item:hover {
    border-color: var(--primary);
    transform: translateX(5px);
}

.webinar-fecha {
    text-align: center;
    padding: 15px;
    background: linear-gradient(135deg, var(--primary), var(--secondary));
    border-radius: var(--border-radius);
    color: white;
    min-width: 70px;
}

.dia {
    font-size: 1.8rem;
    font-weight: 800;
    line-height: 1;
}

.mes {
    font-size: 1rem;
    font-weight: 600;
    text-transform: uppercase;
}

.webinar-info h4 {
    color: white;
    margin-bottom: 10px;
    font-size: 1.2rem;
}

.webinar-horario, .webinar-ponente {
    color: var(--text-secondary);
    margin-bottom: 8px;
    font-size: 0.95rem;
    display: flex;
    align-items: center;
    gap: 8px;
}

.webinar-horario i, .webinar-ponente i {
    color: var(--primary);
}

/* API */
.api-info {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 40px;
    margin-bottom: 50px;
}

.api-descripcion p {
    color: var(--text-secondary);
    line-height: 1.7;
    margin-bottom: 25px;
    font-size: 1.1rem;
}

.api-caracteristicas {
    margin-top: 30px;
}

.api-caracteristicas h4 {
    color: white;
    margin-bottom: 15px;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 1.2rem;
}

.api-caracteristicas ul {
    list-style: none;
    padding-left: 0;
}

.api-caracteristicas li {
    color: var(--text-secondary);
    margin-bottom: 10px;
    padding-left: 30px;
    position: relative;
    line-height: 1.6;
}

.api-caracteristicas li:before {
    content: '→';
    position: absolute;
    left: 0;
    color: var(--primary);
    font-weight: bold;
}

.api-sidebar {
    position: sticky;
    top: 100px;
    align-self: start;
}

.api-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 15px;
    margin-bottom: 30px;
}

.stat-item {
    text-align: center;
    padding: 20px;
    background: rgba(30, 41, 59, 0.5);
    border-radius: var(--border-radius);
    border: 1px solid rgba(51, 65, 85, 0.4);
}

.stat-num {
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--primary);
    margin-bottom: 5px;
}

.stat-label {
    color: var(--text-secondary);
    font-size: 0.9rem;
}

.api-docs {
    padding: 25px;
    background: rgba(30, 41, 59, 0.7);
    border-radius: var(--border-radius);
    border: 1px solid rgba(51, 65, 85, 0.5);
}

.api-docs h4 {
    color: white;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 1.2rem;
}

.docs-links {
    display: grid;
    gap: 12px;
}

.doc-link {
    display: flex;
    align-items: center;
    gap: 12px;
    color: var(--text-secondary);
    text-decoration: none;
    padding: 12px;
    border-radius: var(--border-radius);
    background: rgba(30, 41, 59, 0.5);
    border: 1px solid rgba(51, 65, 85, 0.4);
    transition: var(--transition);
}

.doc-link:hover {
    color: white;
    background: rgba(14, 165, 233, 0.1);
    border-color: var(--primary);
    transform: translateX(5px);
}

.doc-link i {
    font-size: 1.2rem;
    color: var(--primary);
}

/* Ejemplo de código */
.api-ejemplo {
    margin: 40px 0;
    background: #0a0f1d;
    border-radius: var(--border-radius);
    overflow: hidden;
    border: 1px solid rgba(51, 65, 85, 0.6);
}

.api-ejemplo h4 {
    color: white;
    padding: 20px;
    margin: 0;
    background: rgba(30, 41, 59, 0.7);
    border-bottom: 1px solid rgba(51, 65, 85, 0.6);
    display: flex;
    align-items: center;
    gap: 10px;
}

.api-ejemplo pre {
    margin: 0;
    padding: 25px;
    overflow-x: auto;
    background: #0a0f1d;
    position: relative;
}

.api-ejemplo code {
    color: #e0e0e0;
    font-family: 'Courier New', monospace;
    font-size: 0.95rem;
    line-height: 1.5;
}

.api-ejemplo .python {
    color: #e0e0e0;
}

.api-ejemplo .python .keyword {
    color: #ff79c6;
}

.api-ejemplo .python .string {
    color: #f1fa8c;
}

.api-ejemplo .python .function {
    color: #50fa7b;
}

.api-ejemplo .python .comment {
    color: #6272a4;
}

.line-numbers {
    position: absolute;
    left: 0;
    top: 0;
    padding: 25px 15px;
    background: rgba(0, 0, 0, 0.3);
    border-right: 1px solid rgba(51, 65, 85, 0.6);
    text-align: right;
    user-select: none;
}

.line-numbers span {
    display: block;
    color: #6272a4;
    font-family: 'Courier New', monospace;
    font-size: 0.9rem;
    line-height: 1.5;
}

.copy-code-btn {
    position: absolute;
    top: 10px;
    right: 10px;
    background: rgba(30, 41, 59, 0.8);
    color: var(--primary);
    border: 1px solid rgba(51, 65, 85, 0.6);
    border-radius: var(--border-radius);
    padding: 8px 12px;
    cursor: pointer;
    transition: var(--transition);
    z-index: 10;
}

.copy-code-btn:hover {
    background: var(--primary);
    color: white;
}

/* CTA API */
.api-cta {
    text-align: center;
    padding: 50px;
    background: linear-gradient(135deg, rgba(14, 165, 233, 0.1), rgba(139, 92, 246, 0.1));
    border-radius: var(--border-radius-lg);
    margin-top: 50px;
    border: 1px solid rgba(14, 165, 233, 0.3);
}

.api-cta h3 {
    color: white;
    margin-bottom: 15px;
    font-size: 2rem;
}

.api-cta p {
    color: var(--text-secondary);
    max-width: 600px;
    margin: 0 auto 30px;
    font-size: 1.1rem;
}

.api-botones {
    display: flex;
    gap: 20px;
    justify-content: center;
    flex-wrap: wrap;
}

/* Descargas */
.descargas-categorias {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 40px;
}

.categoria-descargas h3 {
    color: white;
    margin-bottom: 25px;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 1.5rem;
}

.descargas-lista {
    display: grid;
    gap: 20px;
}

.descarga-item {
    display: grid;
    grid-template-columns: auto 1fr auto;
    gap: 20px;
    align-items: center;
    padding: 25px;
    background: var(--surface);
    border-radius: var(--border-radius);
    border: 1px solid rgba(51, 65, 85, 0.4);
    transition: var(--transition);
}

.descarga-item:hover {
    border-color: var(--primary);
    transform: translateY(-5px);
}

.descarga-icon {
    width: 60px;
    height: 60px;
    background: linear-gradient(135deg, rgba(14, 165, 233, 0.1), rgba(139, 92, 246, 0.1));
    border-radius: var(--border-radius);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--primary);
    font-size: 1.5rem;
}

.descarga-info h4 {
    color: white;
    margin-bottom: 8px;
    font-size: 1.2rem;
}

.descarga-info p {
    color: var(--text-secondary);
    margin-bottom: 12px;
    font-size: 0.95rem;
    line-height: 1.5;
}

.descarga-meta {
    display: flex;
    gap: 20px;
    color: var(--text-secondary);
    font-size: 0.85rem;
}

.descarga-meta span {
    display: flex;
    align-items: center;
    gap: 5px;
}

/* Responsive */
@media (max-width: 992px) {
    .caso-detalle {
        grid-template-columns: 1fr;
    }
    
    .tutoriales-grid {
        grid-template-columns: 1fr;
    }
    
    .api-info {
        grid-template-columns: 1fr;
    }
    
    .api-sidebar {
        position: static;
        margin-top: 40px;
    }
    
    .video-item {
        grid-template-columns: 1fr;
    }
    
    .video-miniatura img {
        height: 200px;
    }
}

@media (max-width: 768px) {
    .recursos-tabs {
        flex-direction: column;
        align-items: stretch;
    }
    
    .recurso-tab {
        flex-direction: row;
        gap: 15px;
        min-width: auto;
        text-align: left;
        padding: 15px;
    }
    
    .recurso-tab i {
        margin-bottom: 0;
        font-size: 1.5rem;
    }
    
    .descarga-item {
        grid-template-columns: 1fr;
        text-align: center;
    }
    
    .descarga-meta {
        justify-content: center;
    }
    
    .caso-contenido {
        padding: 25px;
    }
    
    .api-botones {
        flex-direction: column;
        align-items: center;
    }
}

@media (max-width: 480px) {
    .caso-meta {
        flex-direction: column;
        gap: 10px;
    }
    
    .webinar-item {
        grid-template-columns: 1fr;
        text-align: center;
    }
    
    .api-stats {
        grid-template-columns: 1fr;
    }
}
`;

// Agregar estilos al documento
document.addEventListener('DOMContentLoaded', function() {
    const styleSheet = document.createElement('style');
    styleSheet.textContent = recursosStyles;
    document.head.appendChild(styleSheet);
});