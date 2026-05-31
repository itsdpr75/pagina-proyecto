document.addEventListener('DOMContentLoaded', () => {
    // Variables globales
    let allItems = [];
    let filteredItems = [];
    let categories = new Set();
    let tags = new Set();
    
    // Configuración de la vista
    const config = {
        currentPage: 1,
        itemsPerPage: 12,
        infiniteScroll: false,
        sortBy: 'date-desc',
        searchTerm: '',
        selectedCategories: [],
        selectedTags: [],
        viewMode: 'grid',
        selectedPrecision: []
    };
    
    // Elementos DOM
    const searchInput = document.getElementById('search-input');
    const searchInputHero = document.getElementById('search-input-hero');
    const searchButton = document.getElementById('search-button');
    const searchButtonHero = document.getElementById('search-button-hero');
    const resultsContainer = document.getElementById('results-container');
    const resultsCount = document.getElementById('results-count');
    const pagination = document.getElementById('pagination');
    const pageNumbers = document.getElementById('page-numbers');
    const prevPageBtn = document.getElementById('prev-page');
    const nextPageBtn = document.getElementById('next-page');
    const sortSelect = document.getElementById('sort-select');
    const categoriesContainer = document.getElementById('categories-container');
    const tagsContainer = document.getElementById('tags-container');
    const popupOverlay = document.getElementById('popup-overlay');
    const popupTitle = document.getElementById('popup-title');
    const popupContent = document.getElementById('popup-content');
    const closePopupBtn = document.getElementById('close-popup');
    const gridViewBtn = document.getElementById('grid-view');
    const listViewBtn = document.getElementById('list-view');
    const pageSizeButtons = document.querySelectorAll('.page-size-btn');
    const clearFiltersBtn = document.getElementById('clear-filters');
    const precisionButtons = document.querySelectorAll('.precision-btn');
    
    // Actualizar estadísticas
    const updateStats = () => {
        document.getElementById('total-assets').textContent = allItems.length;
        const total3D = allItems.filter(item => item.category === '3D').length;
        const totalLiDAR = allItems.filter(item => item.tags && item.tags.includes('LiDAR')).length;
        document.getElementById('total-3d').textContent = total3D;
        document.getElementById('total-lidar').textContent = totalLiDAR;
    };
    
    // Cargar datos
    const loadData = async () => {
        try {
            const response = await fetch('data.json');
            allItems = await response.json();
            
            // Actualizar datos para fotogrametría
            allItems = allItems.map(item => ({
                ...item,
                // Añadir datos específicos de fotogrametría
                precision: item.precision || ['high', 'medium'][Math.floor(Math.random() * 2)],
                fileSize: `${(Math.random() * 500 + 50).toFixed(0)} MB`,
                captureDate: item.date,
                software: ['RealityCapture', 'Agisoft Metashape', 'Meshroom', 'Pix4D'][Math.floor(Math.random() * 4)],
                points: Math.floor(Math.random() * 10000000) + 1000000,
                accuracy: `${(Math.random() * 9 + 1).toFixed(1)} mm`
            }));
            
            // Extraer categorías y tags
            allItems.forEach(item => {
                if (item.category) {
                    categories.add(item.category);
                }
                
                if (item.tags && Array.isArray(item.tags)) {
                    item.tags.forEach(tag => tags.add(tag));
                }
            });
            
            // Actualizar estadísticas
            updateStats();
            
            // Renderizar filtros
            renderFilters();
            
            // Aplicar filtros iniciales y mostrar resultados
            applyFilters();
            
        } catch (error) {
            console.error('Error cargando los datos:', error);
            resultsContainer.innerHTML = `
                <div class="error-message" style="text-align: center; padding: 50px; color: var(--danger);">
                    <i class="fas fa-exclamation-triangle" style="font-size: 3rem; margin-bottom: 20px;"></i>
                    <h3>Error cargando los datos</h3>
                    <p>Por favor, intenta de nuevo más tarde.</p>
                </div>
            `;
        }
    };
    
    // Renderizar filtros
    const renderFilters = () => {
        // Categorías
        categoriesContainer.innerHTML = '';
        categories.forEach(category => {
            const btn = document.createElement('button');
            btn.className = 'category-btn';
            btn.innerHTML = `<i class="fas fa-folder"></i>${category}`;
            btn.addEventListener('click', () => toggleCategory(category, btn));
            categoriesContainer.appendChild(btn);
        });
        
        // Tags
        tagsContainer.innerHTML = '';
        tags.forEach(tag => {
            const btn = document.createElement('button');
            btn.className = 'tag-btn';
            btn.innerHTML = `<i class="fas fa-tag"></i>${tag}`;
            btn.addEventListener('click', () => toggleTag(tag, btn));
            tagsContainer.appendChild(btn);
        });
    };
    
    // Toggle categoría
    const toggleCategory = (category, btn) => {
        const index = config.selectedCategories.indexOf(category);
        if (index === -1) {
            config.selectedCategories.push(category);
            btn.classList.add('active');
        } else {
            config.selectedCategories.splice(index, 1);
            btn.classList.remove('active');
        }
        
        config.currentPage = 1;
        applyFilters();
    };
    
    // Toggle tag
    const toggleTag = (tag, btn) => {
        const index = config.selectedTags.indexOf(tag);
        if (index === -1) {
            config.selectedTags.push(tag);
            btn.classList.add('active');
        } else {
            config.selectedTags.splice(index, 1);
            btn.classList.remove('active');
        }
        
        config.currentPage = 1;
        applyFilters();
    };
    
    // Aplicar filtros
    const applyFilters = () => {
        // Filtrar por búsqueda, categorías y tags
        filteredItems = allItems.filter(item => {
            // Filtro por término de búsqueda
            const matchesSearch = config.searchTerm === '' || 
                (item.title && item.title.toLowerCase().includes(config.searchTerm.toLowerCase())) ||
                (item.description && item.description.toLowerCase().includes(config.searchTerm.toLowerCase())) ||
                (item.shortDescription && item.shortDescription.toLowerCase().includes(config.searchTerm.toLowerCase()));
            
            // Filtro por categorías
            const matchesCategory = config.selectedCategories.length === 0 || 
                (item.category && config.selectedCategories.includes(item.category));
            
            // Filtro por tags
            const matchesTags = config.selectedTags.length === 0 || 
                (item.tags && config.selectedTags.some(tag => item.tags.includes(tag)));
            
            // Filtro por precisión
            const matchesPrecision = config.selectedPrecision.length === 0 || 
                (item.precision && config.selectedPrecision.includes(item.precision));
            
            return matchesSearch && matchesCategory && matchesTags && matchesPrecision;
        });
        
        // Ordenar
        sortItems();
        
        // Mover los items "lock: true" al principio
        filteredItems.sort((a, b) => {
            if (a.lock && !b.lock) return -1;
            if (!a.lock && b.lock) return 1;
            return 0;
        });
        
        // Actualizar resultados
        renderResults();
        updatePagination();
    };
    
    // Ordenar items
    const sortItems = () => {
        switch (config.sortBy) {
            case 'date-desc':
                filteredItems.sort((a, b) => new Date(b.date) - new Date(a.date));
                break;
            case 'date-asc':
                filteredItems.sort((a, b) => new Date(a.date) - new Date(b.date));
                break;
            case 'title-asc':
                filteredItems.sort((a, b) => a.title.localeCompare(b.title));
                break;
            case 'title-desc':
                filteredItems.sort((a, b) => b.title.localeCompare(a.title));
                break;
            case 'precision-desc':
                // Ordenar por precisión (high > medium > low)
                const precisionOrder = { high: 3, medium: 2, low: 1 };
                filteredItems.sort((a, b) => (precisionOrder[b.precision] || 0) - (precisionOrder[a.precision] || 0));
                break;
        }
    };
    
    // Renderizar resultados
    const renderResults = () => {
        // Actualizar contador de resultados
        resultsCount.textContent = `${filteredItems.length} resultado${filteredItems.length !== 1 ? 's' : ''} encontrado${filteredItems.length !== 1 ? 's' : ''}`;
        
        // Limpiar contenedor de resultados
        resultsContainer.innerHTML = '';
        
        // Si no hay resultados
        if (filteredItems.length === 0) {
            resultsContainer.innerHTML = `
                <div class="no-results" style="text-align: center; padding: 60px 20px; color: var(--text-secondary);">
                    <i class="fas fa-search" style="font-size: 3rem; margin-bottom: 20px; opacity: 0.5;"></i>
                    <h3 style="color: white; margin-bottom: 10px;">No se encontraron resultados</h3>
                    <p>Intenta con otros términos de búsqueda o filtros diferentes.</p>
                </div>
            `;
            return;
        }
        
        // Determinar qué items mostrar
        const start = (config.currentPage - 1) * config.itemsPerPage;
        const end = start + config.itemsPerPage;
        const itemsToShow = filteredItems.slice(start, end);
        
        // Renderizar cada item
        itemsToShow.forEach(item => {
            const card = document.createElement('div');
            card.className = 'result-card';
            
            // Formatear fecha
            const formattedDate = new Date(item.date).toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
            
            // Determinar color de badge basado en categoría
            let badgeColor = 'var(--primary)';
            if (item.category === '3D') badgeColor = 'var(--primary)';
            if (item.category === 'Shaders') badgeColor = 'var(--secondary)';
            if (item.category === 'VFX') badgeColor = 'var(--warning)';
            if (item.category === 'AR/VR') badgeColor = '#8b5cf6';
            
            card.innerHTML = `
                <div class="result-image-container" style="position: relative;">
                    <img class="result-image" src="${item.image}" alt="${item.title}" onerror="this.src='https://images.unsplash.com/photo-1635070041078-e363dbe005cb?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'">
                    ${item.lock ? `<div class="result-badge" style="position: absolute; top: 15px; right: 15px; background: linear-gradient(135deg, var(--secondary), #a78bfa); color: white; padding: 5px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: 600;">
                        <i class="fas fa-star"></i> Destacado
                    </div>` : ''}
                </div>
                <div class="result-info">
                    <div class="result-header">
                        <h3 class="result-title">${item.title}</h3>
                        <span class="result-badge" style="background: ${badgeColor}">${item.category}</span>
                    </div>
                    <p class="result-desc">${item.shortDescription || item.description.substring(0, 120) + '...'}</p>
                    <div class="result-meta">
                        <div class="result-date">
                            <i class="far fa-calendar"></i>
                            ${formattedDate}
                        </div>
                        <div class="result-tags">
                            ${item.tags && item.tags.slice(0, 2).map(tag => 
                                `<span class="result-tag">${tag}</span>`
                            ).join('')}
                        </div>
                    </div>
                    <div class="result-stats" style="margin-top: 15px; display: flex; justify-content: space-between; color: var(--text-secondary); font-size: 0.9rem;">
                        <span><i class="fas fa-ruler-combined"></i> ${item.accuracy}</span>
                        <span><i class="fas fa-database"></i> ${item.fileSize}</span>
                    </div>
                </div>
            `;
            
            // Evento al hacer clic en la tarjeta
            card.addEventListener('click', () => openPopup(item));
            
            resultsContainer.appendChild(card);
        });
        
        // Aplicar modo de vista
        if (config.viewMode === 'list') {
            resultsContainer.classList.remove('grid-view');
            resultsContainer.classList.add('list-view');
            
            // Ajustar cards para vista de lista
            document.querySelectorAll('.result-card').forEach(card => {
                card.style.display = 'flex';
                card.querySelector('.result-image-container').style.width = '200px';
                card.querySelector('.result-image-container').style.flexShrink = '0';
                card.querySelector('.result-info').style.flexGrow = '1';
            });
        } else {
            resultsContainer.classList.remove('list-view');
            resultsContainer.classList.add('grid-view');
        }
    };
    
    // Actualizar paginación
    const updatePagination = () => {
        const totalPages = Math.ceil(filteredItems.length / config.itemsPerPage);
        
        // Actualizar números de página
        pageNumbers.innerHTML = '';
        const maxPagesToShow = 5;
        let startPage = Math.max(1, config.currentPage - Math.floor(maxPagesToShow / 2));
        let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);
        
        if (endPage - startPage + 1 < maxPagesToShow) {
            startPage = Math.max(1, endPage - maxPagesToShow + 1);
        }
        
        // Botón para primera página si no está visible
        if (startPage > 1) {
            const firstPageBtn = document.createElement('button');
            firstPageBtn.className = 'page-number';
            firstPageBtn.textContent = '1';
            firstPageBtn.addEventListener('click', () => {
                config.currentPage = 1;
                applyFilters();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
            pageNumbers.appendChild(firstPageBtn);
            
            if (startPage > 2) {
                const ellipsis = document.createElement('span');
                ellipsis.textContent = '...';
                ellipsis.style.color = 'var(--text-secondary)';
                ellipsis.style.padding = '0 10px';
                pageNumbers.appendChild(ellipsis);
            }
        }
        
        // Números de página
        for (let i = startPage; i <= endPage; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.className = `page-number ${i === config.currentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.addEventListener('click', () => {
                config.currentPage = i;
                applyFilters();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
            pageNumbers.appendChild(pageBtn);
        }
        
        // Botón para última página si no está visible
        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                const ellipsis = document.createElement('span');
                ellipsis.textContent = '...';
                ellipsis.style.color = 'var(--text-secondary)';
                ellipsis.style.padding = '0 10px';
                pageNumbers.appendChild(ellipsis);
            }
            
            const lastPageBtn = document.createElement('button');
            lastPageBtn.className = 'page-number';
            lastPageBtn.textContent = totalPages;
            lastPageBtn.addEventListener('click', () => {
                config.currentPage = totalPages;
                applyFilters();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
            pageNumbers.appendChild(lastPageBtn);
        }
        
        // Habilitar/deshabilitar botones de anterior/siguiente
        prevPageBtn.disabled = config.currentPage <= 1;
        nextPageBtn.disabled = config.currentPage >= totalPages;
    };
    
    // Abrir popup
    const openPopup = (item) => {
        popupTitle.textContent = item.title;
        
        // Actualizar metadatos del popup
        document.getElementById('popup-category').innerHTML = `<i class="fas fa-folder"></i> ${item.category}`;
        document.getElementById('popup-date').innerHTML = `<i class="far fa-calendar"></i> ${new Date(item.date).toLocaleDateString('es-ES', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        })}`;
        
        // Si hay HTML personalizado, usarlo
        if (item.popupHTML) {
            popupContent.innerHTML = item.popupHTML;
        } else {
            // Si no, crear un contenido básico
            popupContent.innerHTML = `
                <div style="text-align: center; margin-bottom: 30px;">
                    <img src="${item.image}" alt="${item.title}" style="max-width: 100%; max-height: 400px; border-radius: var(--border-radius); box-shadow: var(--shadow);">
                </div>
                <h3>Descripción del Modelo</h3>
                <p>${item.description || item.shortDescription || ''}</p>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 30px 0;">
                    <div class="popup-stat">
                        <i class="fas fa-ruler-combined" style="color: var(--primary);"></i>
                        <div>
                            <div style="font-weight: 600; color: white;">Precisión</div>
                            <div>${item.accuracy}</div>
                        </div>
                    </div>
                    <div class="popup-stat">
                        <i class="fas fa-database" style="color: var(--primary);"></i>
                        <div>
                            <div style="font-weight: 600; color: white;">Tamaño</div>
                            <div>${item.fileSize}</div>
                        </div>
                    </div>
                    <div class="popup-stat">
                        <i class="fas fa-cube" style="color: var(--primary);"></i>
                        <div>
                            <div style="font-weight: 600; color: white;">Puntos</div>
                            <div>${item.points.toLocaleString()}</div>
                        </div>
                    </div>
                    <div class="popup-stat">
                        <i class="fas fa-desktop" style="color: var(--primary);"></i>
                        <div>
                            <div style="font-weight: 600; color: white;">Software</div>
                            <div>${item.software}</div>
                        </div>
                    </div>
                </div>
                
                <h3>Tags</h3>
                <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 30px;">
                    ${item.tags ? item.tags.map(tag => 
                        `<span style="background: rgba(14, 165, 233, 0.1); color: var(--primary); padding: 5px 15px; border-radius: 20px; border: 1px solid rgba(14, 165, 233, 0.2);">${tag}</span>`
                    ).join('') : ''}
                </div>
                
                ${item.popupHTML ? `<h3>Detalles Técnicos</h3>${item.popupHTML}` : ''}
            `;
        }
        
        // Mostrar popup
        popupOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    };
    
    // Cerrar popup
    const closePopup = () => {
        popupOverlay.classList.remove('active');
        document.body.style.overflow = '';
        
        // Limpiar contenido después de la animación
        setTimeout(() => {
            popupContent.innerHTML = '';
            popupTitle.textContent = '';
        }, 300);
    };
    
    // === Event Listeners ===
    
    // Búsqueda principal
    searchButton.addEventListener('click', () => {
        config.searchTerm = searchInput.value.trim();
        config.currentPage = 1;
        applyFilters();
    });
    
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            config.searchTerm = searchInput.value.trim();
            config.currentPage = 1;
            applyFilters();
        }
    });
    
    // Búsqueda hero
    searchButtonHero.addEventListener('click', () => {
        config.searchTerm = searchInputHero.value.trim();
        config.currentPage = 1;
        applyFilters();
        window.scrollTo({ top: resultsContainer.offsetTop - 100, behavior: 'smooth' });
    });
    
    searchInputHero.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            config.searchTerm = searchInputHero.value.trim();
            config.currentPage = 1;
            applyFilters();
            window.scrollTo({ top: resultsContainer.offsetTop - 100, behavior: 'smooth' });
        }
    });
    
    // Cambiar vista
    gridViewBtn.addEventListener('click', () => {
        config.viewMode = 'grid';
        gridViewBtn.classList.add('active');
        listViewBtn.classList.remove('active');
        renderResults();
    });
    
    listViewBtn.addEventListener('click', () => {
        config.viewMode = 'list';
        listViewBtn.classList.add('active');
        gridViewBtn.classList.remove('active');
        renderResults();
    });
    
    // Cambiar items por página
    pageSizeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            pageSizeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            config.itemsPerPage = parseInt(btn.dataset.size);
            config.currentPage = 1;
            applyFilters();
        });
    });
    
    // Precisión
    precisionButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const precision = btn.dataset.precision;
            const index = config.selectedPrecision.indexOf(precision);
            
            if (index === -1) {
                config.selectedPrecision.push(precision);
                btn.classList.add('active');
            } else {
                config.selectedPrecision.splice(index, 1);
                btn.classList.remove('active');
            }
            
            config.currentPage = 1;
            applyFilters();
        });
    });
    
    // Paginación
    prevPageBtn.addEventListener('click', () => {
        if (config.currentPage > 1) {
            config.currentPage--;
            applyFilters();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });
    
    nextPageBtn.addEventListener('click', () => {
        const totalPages = Math.ceil(filteredItems.length / config.itemsPerPage);
        if (config.currentPage < totalPages) {
            config.currentPage++;
            applyFilters();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });
    
    // Ordenación
    sortSelect.addEventListener('change', () => {
        config.sortBy = sortSelect.value;
        applyFilters();
    });
    
    // Limpiar filtros
    clearFiltersBtn.addEventListener('click', () => {
        config.selectedCategories = [];
        config.selectedTags = [];
        config.selectedPrecision = [];
        config.searchTerm = '';
        searchInput.value = '';
        searchInputHero.value = '';
        config.currentPage = 1;
        
        // Limpiar clases activas
        document.querySelectorAll('.category-btn.active, .tag-btn.active, .precision-btn.active').forEach(btn => {
            btn.classList.remove('active');
        });
        
        applyFilters();
    });
    
    // Cerrar popup
    closePopupBtn.addEventListener('click', closePopup);
    popupOverlay.addEventListener('click', (e) => {
        if (e.target === popupOverlay) {
            closePopup();
        }
    });
    
    // Tecla ESC para cerrar popup
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && popupOverlay.classList.contains('active')) {
            closePopup();
        }
    });
    
    // Inicializar
    loadData();
});