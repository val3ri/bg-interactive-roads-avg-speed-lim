// map-script.js - Final version using cached coordinates (NO API CALLS)
// WITH COLLAPSIBLE CONTROLS AND LEGEND - DEFAULT COLLAPSED

// Bulgaria geographical bounds
const BULGARIA_BOUNDS = [
    [41.2, 22.3],  // Southwest corner
    [44.2, 28.6]   // Northeast corner
];

// Detect if device is mobile
const isMobile = window.innerWidth <= 768;

// Set zoom level and center based on device type
const initialZoom = 8;  // Same zoom for both mobile and desktop
const minZoomLevel = 7;  // Same minimum zoom for both mobile and desktop
const centerPoint = [42.7, 25.5];  // Central Bulgaria for both mobile and desktop

// Initialize the map
const map = L.map('map', {
    center: centerPoint,
    zoom: initialZoom,
    minZoom: minZoomLevel,
    maxZoom: 18,
    maxBounds: BULGARIA_BOUNDS,
    maxBoundsViscosity: 1.0
}).setView(centerPoint, initialZoom);

// Add this after map initialization
map.on('popupopen', function(e) {
    const popup = e.popup;
    const popupElement = popup.getElement();
    
    // For mobile devices, ensure popup doesn't go off-screen
    if (window.innerWidth <= 768) {
        setTimeout(() => {
            const rect = popupElement.getBoundingClientRect();
            const mapRect = map.getContainer().getBoundingClientRect();
            
            // Check if popup goes beyond screen boundaries
            if (rect.right > window.innerWidth - 20) {
                popup.setLatLng([
                    popup.getLatLng().lat,
                    popup.getLatLng().lng - 0.01
                ]);
            }
        }, 100);
    }
});

// ===== BASEMAP CONFIGURATION =====
// Change the 'current' property to switch basemaps easily
const BASEMAP_CONFIG = {
    current: 'openStreetMap', // Change this to switch basemaps

    options: {
        cartoLight: {
            url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
            attribution: '© OpenStreetMap contributors, © CARTO',
            maxZoom: 18,
            subdomains: 'abcd'
        },
        cartoDark: {
            url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
            attribution: '© OpenStreetMap contributors, © CARTO',
            maxZoom: 18,
            subdomains: 'abcd'
        },
        cartoPositron: {
            url: 'https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png',
            attribution: '© OpenStreetMap contributors, © CARTO',
            maxZoom: 18,
            subdomains: 'abcd'
        },
        openStreetMap: {
            url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19,
            subdomains: ['a', 'b', 'c']
        },
        esriSatellite: {
            url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            attribution: '© Esri, Maxar, Earthstar Geographics',
            maxZoom: 18
        }
    }
};

// Get current basemap configuration
const currentBasemap = BASEMAP_CONFIG.options[BASEMAP_CONFIG.current];
// ===== END BASEMAP CONFIGURATION =====

const tileLayer = L.tileLayer(currentBasemap.url, {
    attribution: currentBasemap.attribution,
    maxZoom: currentBasemap.maxZoom,
    subdomains: currentBasemap.subdomains || 'abcd'
}).addTo(map);

// Store layers and markers
const roadLayers = new Map();
const roadMarkers = new Map();
const t = window.AppI18n ? window.AppI18n.t : (key) => key;
const currentLanguage = window.AppI18n ? window.AppI18n.currentLanguage : 'bg';

// Sections that are not enforced until they pass a metrological check
const PENDING_COLOR = '#7f8c8d';

function isPending(road) {
    return road.status === 'pending';
}

const CYRILLIC_TO_LATIN = {
    'А': 'A', 'а': 'a',
    'Б': 'B', 'б': 'b',
    'В': 'V', 'в': 'v',
    'Г': 'G', 'г': 'g',
    'Д': 'D', 'д': 'd',
    'Е': 'E', 'е': 'e',
    'Ж': 'Zh', 'ж': 'zh',
    'З': 'Z', 'з': 'z',
    'И': 'I', 'и': 'i',
    'Й': 'Y', 'й': 'y',
    'К': 'K', 'к': 'k',
    'Л': 'L', 'л': 'l',
    'М': 'M', 'м': 'm',
    'Н': 'N', 'н': 'n',
    'О': 'O', 'о': 'o',
    'П': 'P', 'п': 'p',
    'Р': 'R', 'р': 'r',
    'С': 'S', 'с': 's',
    'Т': 'T', 'т': 't',
    'У': 'U', 'у': 'u',
    'Ф': 'F', 'ф': 'f',
    'Х': 'H', 'х': 'h',
    'Ц': 'Ts', 'ц': 'ts',
    'Ч': 'Ch', 'ч': 'ch',
    'Ш': 'Sh', 'ш': 'sh',
    'Щ': 'Sht', 'щ': 'sht',
    'Ъ': 'a', 'ъ': 'a',
    'Ь': 'y', 'ь': 'y',
    'Ю': 'Yu', 'ю': 'yu',
    'Я': 'Ya', 'я': 'ya'
};

const DESCRIPTION_TRANSLATIONS = {
    'Камерите са на метална конструкция над пътя': 'The cameras are mounted on a metal gantry above the road',
    'Камерите са на мост, към който няма отбивка': 'The cameras are mounted on a bridge with no pull-off nearby',
    'Камерите са на метална конструкция над пътя след/преди тунела': 'The cameras are mounted on a metal gantry before/after the tunnel',
    'Камерите са на мост, намиращ се до бензиностанция ЕКО': 'The cameras are mounted on a bridge near an EKO petrol station',
    'Камерите са на метална конструкция над пътя, до Маркет \'Мустафа\'': 'The cameras are mounted on a metal gantry near Mustafa Market',
    'Камерите са на метална конструкция над пътя на входа на Кочериново': 'The cameras are mounted on a metal gantry at the entrance to Kocherinovo',
    'Камерите са на метална конструкция над пътя на входа на Струйно': 'The cameras are mounted on a metal gantry at the entrance to Struyno',
    'Камерите са на метална конструкция над пътя преди кръгово движение': 'The cameras are mounted on a metal gantry before the roundabout',
    'Камерите са на метална конструкция над пътя - на входа/изхода на Български извор. След бензиностанцията.': 'The cameras are mounted on a metal gantry at the entrance/exit of Balgarski Izvor, after the petrol station',
    'Камерите са на метална конструкция над пътя - на разклона за Славщица': 'The cameras are mounted on a metal gantry at the turn-off for Slavshtitsa',
    'Камерите са на метална конструкция над пътя преди/след бензиностанцията': 'The cameras are mounted on a metal gantry before/after the petrol station',
    'Камерите са на метална конструкция над пътя близо до заведение на пътя': 'The cameras are mounted on a metal gantry near a roadside restaurant'
};

function shouldUseEnglishDisplayNames() {
    return currentLanguage === 'en';
}

function transliterateBulgarian(text) {
    return text.split('').map((char) => CYRILLIC_TO_LATIN[char] || char).join('')
        .replace(/yaz\. (\S+)/, '$1 Reservoir');
}

function getPointDisplayName(point) {
    return shouldUseEnglishDisplayNames() ? transliterateBulgarian(point.name) : point.name;
}

function getPointDisplayDescription(point) {
    if (!point.description || !shouldUseEnglishDisplayNames()) {
        return point.description;
    }

    return DESCRIPTION_TRANSLATIONS[point.description] || transliterateBulgarian(point.description);
}

function getRoadDisplayName(road) {
    if (!shouldUseEnglishDisplayNames()) {
        return road.name;
    }

    return transliterateBulgarian(road.name)
        .replace(/^AM Trakiya/, 'A1 Trakia Motorway')
        .replace(/^AM Hemus/, 'A2 Hemus Motorway')
        .replace(/^AM Struma/, 'A3 Struma Motorway')
        .replace(/^AM Maritsa/, 'A4 Maritsa Motorway')
        .replace(/^AM Evropa, Severna skorostna tangenta/, 'A6 Europe Motorway, Sofia Northern Bypass')
        .replace(/\btunel\b/g, 'tunnel');
}

function getLocalAssetPath(path) {
    return window.location.pathname.startsWith('/en/') ? `../${path}` : path;
}

// Create collapsible road controls
function createRoadControls(allRoads) {
    const controlsContainer = document.getElementById('road-controls');
    controlsContainer.innerHTML = '';

    // Create the collapsible structure - starts collapsed
    const controlsHTML = `
        <div class="controls-header" onclick="toggleControls()">
            <h3>${t('controls.title')} (${allRoads.length})</h3>
            <button class="controls-toggle" id="controls-toggle">▲</button>
        </div>
        <div class="controls-content" id="controls-content">
            ${allRoads.map(road => `
                <div class="control-item">
                    <input type="checkbox" id="road-${road.id}" checked>
                    <label for="road-${road.id}">${getRoadDisplayName(road)} (${road.distance} ${t('controls.distanceUnit')})${isPending(road) ? ` - ${t('controls.pending')}` : ''}</label>
                </div>
            `).join('')}
        </div>
    `;

    controlsContainer.innerHTML = controlsHTML;

    // Add event listeners for each checkbox
    allRoads.forEach((road) => {
        const checkbox = document.getElementById(`road-${road.id}`);
        checkbox.addEventListener('change', function () {
            const roadLayer = roadLayers.get(road.id);
            const roadMarkersList = roadMarkers.get(road.id);

            if (this.checked) {
                if (roadLayer) {
                    map.addLayer(roadLayer);
                }
                if (roadMarkersList) {
                    roadMarkersList.forEach(marker => {
                        marker.addTo(map);
                    });
                }
            } else {
                if (roadLayer) {
                    map.removeLayer(roadLayer);
                }
                if (roadMarkersList) {
                    roadMarkersList.forEach(marker => {
                        map.removeLayer(marker);
                    });
                }
            }
        });
    });
}

// Create collapsible legend
function createLegend() {
    const legendContainer = document.querySelector('.legend');

    // Create the collapsible structure - starts collapsed
    const legendHTML = `
        <div class="legend-header" onclick="toggleLegend()">
            <h3>${t('legend.title')}</h3>
            <button class="legend-toggle" id="legend-toggle">▲</button>
        </div>
        <div class="legend-content" id="legend-content">
            <div class="legend-stats">
                <div class="legend-stat">
                    <span class="legend-stat-label">${t('legend.mainRoadsCount')}</span>
                    <span class="legend-stat-value" id="main-roads-count">-</span>
                </div>
                <div class="legend-stat">
                    <span class="legend-stat-label">${t('legend.mainRoadsDistance')}</span>
                    <span class="legend-stat-value" id="main-roads-distance">-</span>
                </div>
                <div class="legend-stat">
                    <span class="legend-stat-label">${t('legend.highwaysCount')}</span>
                    <span class="legend-stat-value" id="highways-count">-</span>
                </div>
                <div class="legend-stat">
                    <span class="legend-stat-label">${t('legend.highwaysDistance')}</span>
                    <span class="legend-stat-value" id="highways-distance">-</span>
                </div>
                <div class="legend-stat">
                    <span class="legend-stat-label">${t('legend.pendingCount')}</span>
                    <span class="legend-stat-value" id="pending-count">-</span>
                </div>
            </div>
            <hr style="margin: 0.8rem 0; border: none; border-top: 1px solid #e0e0e0;">
            <div class="legend-colors">
                <div class="legend-color-item">
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <div style="width: 30px; height: 4px; background: #FF0000; border-radius: 2px;"></div>
                        <span style="font-size: 0.85rem; color: #2c3e50;">${t('legend.newestRoads')}</span>
                    </div>
                </div>
                <div class="legend-color-item">
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <div style="width: 30px; height: 4px; background: #13d90cff; border-radius: 2px;"></div>
                        <span style="font-size: 0.85rem; color: #2c3e50;">${t('legend.highways')}</span>
                    </div>
                </div>
                <div class="legend-color-item">
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <div style="width: 30px; height: 4px; background: #2980b9; border-radius: 2px;"></div>
                        <span style="font-size: 0.85rem; color: #2c3e50;">${t('legend.roads')}</span>
                    </div>
                </div>
                <div class="legend-color-item">
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <div style="width: 30px; border-top: 4px dashed ${PENDING_COLOR};"></div>
                        <span style="font-size: 0.85rem; color: #2c3e50;">${t('legend.pending')}</span>
                    </div>
                </div>
            </div>
        </div>
    `;

    legendContainer.innerHTML = legendHTML;
}

// Toggle controls visibility
function toggleControls() {
    const controlsElement = document.querySelector('.controls');
    const toggleButton = document.getElementById('controls-toggle');

    controlsElement.classList.toggle('expanded');

    if (controlsElement.classList.contains('expanded')) {
        // Expanded state: show ▼ and add expanded class to button
        toggleButton.textContent = '▼';
        toggleButton.classList.add('expanded');
    } else {
        // Collapsed state: show ▲ and remove expanded class from button
        toggleButton.textContent = '▲';
        toggleButton.classList.remove('expanded');
    }
}

// Toggle legend visibility
function toggleLegend() {
    const legendElement = document.querySelector('.legend');
    const toggleButton = document.getElementById('legend-toggle');

    legendElement.classList.toggle('expanded');

    if (legendElement.classList.contains('expanded')) {
        // Expanded state: show ▼ and add expanded class to button
        toggleButton.textContent = '▼';
        toggleButton.classList.add('expanded');
    } else {
        // Collapsed state: show ▲ and remove expanded class from button
        toggleButton.textContent = '▲';
        toggleButton.classList.remove('expanded');
    }
}

// Auto-collapse panels on mobile devices (they're already collapsed by default)
function autoCollapseOnMobile() {
    if (window.innerWidth <= 768) {
        // Ensure panels stay collapsed on mobile
        const controlsElement = document.querySelector('.controls');
        const controlsToggleButton = document.getElementById('controls-toggle');

        if (controlsElement && controlsElement.classList.contains('expanded')) {
            controlsElement.classList.remove('expanded');
            if (controlsToggleButton) {
                controlsToggleButton.textContent = '▲';
                controlsToggleButton.classList.remove('expanded');
            }
        }

        // Ensure legend stays collapsed on mobile
        const legendElement = document.querySelector('.legend');
        const legendToggleButton = document.getElementById('legend-toggle');

        if (legendElement && legendElement.classList.contains('expanded')) {
            legendElement.classList.remove('expanded');
            if (legendToggleButton) {
                legendToggleButton.textContent = '▲';
                legendToggleButton.classList.remove('expanded');
            }
        }
    }
}

// Create individual road layer
function createIndividualRoadLayer(road, color, isNewest = false) {
    const roadLayer = L.layerGroup().addTo(map);

    // Use the coordinates from cached data (already included in road object)
    const coordinates = road.coordinates || [road.startPoint.coordinates, road.endPoint.coordinates];

    const polyline = createRoadPolyline(road, color, roadLayer, coordinates);

    const markerType = isPending(road) ? 'pending' : (isHighway(road) ? 'highway' : 'mainRoad');
    const markers = [];
    const startMarker = createPointMarker(road.startPoint, markerType, isNewest);
    const endMarker = createPointMarker(road.endPoint, markerType, isNewest);

    startMarker.addTo(map);
    endMarker.addTo(map);

    markers.push(startMarker, endMarker);

    roadLayers.set(road.id, roadLayer);
    roadMarkers.set(road.id, markers);

    return roadLayer;
}

// Create point markers
function createPointMarker(point, type, isNewest = false) {
    const pointDisplayName = getPointDisplayName(point);
    const pointDescription = getPointDisplayDescription(point);
    let backgroundColor;

    // Use red color for newest roads, otherwise use default colors
    if (type === 'pending') {
        backgroundColor = PENDING_COLOR;
    } else if (isNewest) {
        backgroundColor = '#FF0000'; // Red for newest roads
    } else {
        backgroundColor = type === 'highway' ? '#13d90cff' : '#2980b9';
    }

    const marker = L.marker(point.coordinates, {
        icon: L.divIcon({
            className: 'point-marker',
            html: `<div style="background: ${backgroundColor}; color: white; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; white-space: nowrap;">${pointDisplayName}</div>`,
            iconSize: null,
            iconAnchor: [0, 0]
        })
    });

    // Newly added points may not have a camera photo or description yet
    const imageHTML = point.image ? `
                <div class="road-image">
                    <img src="${getLocalAssetPath(`camera-images/${point.image}`)}" alt="${pointDisplayName}" />
                </div>` : '';
    const descriptionHTML = pointDescription ? `
                <div class="coordinates">
                    <strong>${pointDescription}</strong>
                </div>` : '';

    const popupContent = `
        <div class="point-popup">
            <div class="popup-header">
                <h3>${pointDisplayName}</h3>
            </div>
            
            <div class="popup-body">${descriptionHTML}
                <div class="coordinates">
                    <strong>${t('popup.coordinates')}</strong> ${point.coordinates[0].toFixed(4)}, ${point.coordinates[1].toFixed(4)}
                </div>${imageHTML}
            </div>
        </div>
    `;

    marker.bindPopup(popupContent);

    return marker;
}

// Updated createRoadPolyline function with consistent popup styling
function createRoadPolyline(road, color, layer, coordinates) {
    const polyline = L.polyline(coordinates, {
        color: color,
        weight: 5,
        opacity: 0.9,
        dashArray: isPending(road) ? '10 8' : null
    }).addTo(layer);

    const coordinateInfo = coordinates.length > 2 ? t('popup.exactGeometry') : t('popup.approximateGeometry');
    const roadDisplayName = getRoadDisplayName(road);
    const startPointName = getPointDisplayName(road.startPoint);
    const endPointName = getPointDisplayName(road.endPoint);

    let statusText = '';
    if (isPending(road)) {
        statusText = t('popup.pending') + (road.statusReason ? ` (${t(`popup.statusReasons.${road.statusReason}`)})` : '');
    } else if (road.pendingDirection) {
        const from = getPointDisplayName({ name: road.pendingDirection.from });
        const to = getPointDisplayName({ name: road.pendingDirection.to });
        statusText = `${t('popup.pendingDirection')} ${from} → ${to}`;
    }

    // Create popup content with consistent styling to match point popups
    const popupContent = `
        <div class="point-popup">
            <div class="popup-header">
                <h3>${roadDisplayName}</h3>
            </div>
            
            <div class="popup-body">
                <div class="road-info-section">
                    ${statusText ? `<p><strong>${t('popup.status')}</strong> ${statusText}</p>` : ''}
                    <p><strong>${t('popup.route')}</strong> ${startPointName} → ${endPointName}</p>
                    <p><strong>${t('popup.speedLimit')}</strong> <span class="speed-limit">${road.speedLimit} ${t('popup.speedUnit')}</span></p>
                    <p><strong>${t('popup.roadType')}</strong> ${getRoadType(road)}</p>
                    ${road.segment ? `<p><strong>${t('popup.segment')}</strong> ${road.segment}/2</p>` : ''}
                    <p><strong>${t('popup.distance')}</strong> ${road.distance} ${t('popup.distanceUnit')}</p>
                </div>
                
                <div class="coordinates">
                    <strong>${t('popup.geometry')}</strong> ${coordinateInfo} (${coordinates.length} ${t('popup.points')})
                </div>
            </div>
        </div>
    `;

    polyline.bindPopup(popupContent);

    return polyline;
}

function isHighway(road) {
    return window.RoadData.ROAD_TRACKS.highways.includes(road);
}

// Get road type based on the category the road is listed in
function getRoadType(road) {
    if (isHighway(road)) return t('popup.roadTypes.highway');
    if (window.RoadData.ROAD_TRACKS.mainRoads.includes(road)) return t('popup.roadTypes.mainRoad');
    return t('popup.roadTypes.secondaryRoad');
}

// Show/hide loading message
function showLoading(show) {
    const loadingElement = document.getElementById('loading');
    if (loadingElement) {
        loadingElement.style.display = show ? 'block' : 'none';
    }
}

// Find the most recent active_since date across all roads
function findNewestActiveDate(roads) {
    let newestDate = null;
    let newestDateObj = null;

    roads.forEach(road => {
        if (road.active_since) {
            // Convert to Date object for proper comparison
            const currentDateObj = new Date(road.active_since);

            if (!newestDateObj || currentDateObj > newestDateObj) {
                newestDateObj = currentDateObj;
                newestDate = road.active_since; // Keep the original string format
            }
        }
    });

    return newestDate;
}

// Main initialization function (NO API CALLS - uses cached data only)
async function initializeBulgariaMap() {
    // Check if cached data is loaded
    if (typeof window.RoadData === 'undefined') {
        console.error('❌ roads-data-cached.js file not loaded!');
        alert(t('errors.missingRoadData'));
        return;
    }

    const { ROAD_TRACKS, RoadDataUtils } = window.RoadData;

    // Show loading for UX (brief)
    showLoading(true);

    // Brief delay for smooth UX
    await new Promise(resolve => setTimeout(resolve, 300));

    // Create the collapsible legend first
    createLegend();

    updateLegendStats();

    // Get road data (coordinates already included from cache)
    const highways = ROAD_TRACKS.highways || [];
    const mainRoads = ROAD_TRACKS.mainRoads || [];
    const secondaryRoads = ROAD_TRACKS.secondaryRoads || [];

    showLoading(false);

    // Combine all roads
    const allRoads = [...highways, ...mainRoads, ...secondaryRoads];

    // Find the most recent active_since date
    const newestDate = findNewestActiveDate(allRoads.filter(road => !isPending(road)));
    console.log(t('console.newestActiveDate'), newestDate);

    // Create controls
    createRoadControls(allRoads);

    // Auto-collapse both panels on mobile after a brief delay
    setTimeout(autoCollapseOnMobile, 1000);

    // Create layers for each road
    allRoads.forEach((road) => {
        let color;
        let isNewest = false;

        // Check if this road has the newest active_since date
        if (isPending(road)) {
            color = PENDING_COLOR;
        } else if (road.active_since && road.active_since === newestDate) {
            color = '#FF0000'; // Red color for newest roads
            isNewest = true;
        } else {
            // Use default color logic
            if (highways.includes(road)) {
                const highwayIndex = highways.indexOf(road);
                color = RoadDataUtils.getRoadColor('highways', highwayIndex);
            } else if (mainRoads.includes(road)) {
                const mainRoadIndex = mainRoads.indexOf(road);
                color = RoadDataUtils.getRoadColor('mainRoads', mainRoadIndex);
            } else {
                const secondaryRoadIndex = secondaryRoads.indexOf(road);
                color = RoadDataUtils.getRoadColor('secondaryRoads', secondaryRoadIndex);
            }
        }

        createIndividualRoadLayer(road, color, isNewest);
    });

    // Fit map to show all roads
    const allPoints = [];
    allRoads.forEach(road => {
        if (road.coordinates && road.coordinates.length > 0) {
            allPoints.push(...road.coordinates);
        } else {
            allPoints.push(road.startPoint.coordinates, road.endPoint.coordinates);
        }
    });

    // Only fit bounds on desktop, keep mobile zoomed in
    if (allPoints.length > 0 && !isMobile) {
        const bounds = L.latLngBounds(allPoints);
        map.fitBounds(bounds, { padding: [50, 50] });
    }

    // Count roads with exact vs approximate geometry
    const exactGeometry = allRoads.filter(road => road.coordinates && road.coordinates.length > 2).length;
    const approximateGeometry = allRoads.length - exactGeometry;
}

// Function to update legend statistics
function updateLegendStats() {
    const { ROAD_TRACKS } = window.RoadData;
    const highways = ROAD_TRACKS.highways.filter(road => !isPending(road));
    const mainRoads = ROAD_TRACKS.mainRoads.filter(road => !isPending(road));

    // Calculate highway statistics
    const highwaysCount = highways.length;
    const highwaysDistance = highways.reduce((sum, road) => sum + road.distance, 0);

    // Calculate main roads statistics  
    const mainRoadsCount = mainRoads.length;
    const mainRoadsDistance = mainRoads.reduce((sum, road) => sum + road.distance, 0);

    // Update DOM elements
    document.getElementById('highways-count').textContent = highwaysCount;
    document.getElementById('highways-distance').textContent = highwaysDistance.toFixed(2) + ' ' + t('controls.distanceUnit');
    document.getElementById('pending-count').textContent = Object.values(ROAD_TRACKS).flat().filter(isPending).length;
    document.getElementById('main-roads-count').textContent = mainRoadsCount;
    document.getElementById('main-roads-distance').textContent = mainRoadsDistance.toFixed(2) + ' ' + t('controls.distanceUnit');
}


// Handle window resize to auto-collapse/expand controls
function handleResize() {
    autoCollapseOnMobile();
}

// Close panels when clicking outside
function handleClickOutside(event) {
    const controlsElement = document.querySelector('.controls');
    const legendElement = document.querySelector('.legend');
    const controlsToggleButton = document.getElementById('controls-toggle');
    const legendToggleButton = document.getElementById('legend-toggle');

    // Check if click is outside controls panel
    if (controlsElement && !controlsElement.contains(event.target)) {
        if (controlsElement.classList.contains('expanded')) {
            controlsElement.classList.remove('expanded');
            if (controlsToggleButton) {
                controlsToggleButton.textContent = '▲';
                controlsToggleButton.classList.remove('expanded');
            }
        }
    }

    // Check if click is outside legend panel
    if (legendElement && !legendElement.contains(event.target)) {
        if (legendElement.classList.contains('expanded')) {
            legendElement.classList.remove('expanded');
            if (legendToggleButton) {
                legendToggleButton.textContent = '▲';
                legendToggleButton.classList.remove('expanded');
            }
        }
    }
}

// Auto-start when page loads
document.addEventListener('DOMContentLoaded', function () {
    initializeBulgariaMap();

    // Add resize listener for responsive behavior
    window.addEventListener('resize', handleResize);

    // Add click listener to close panels when clicking outside
    document.addEventListener('click', handleClickOutside);
});
