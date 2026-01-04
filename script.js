
document.addEventListener("DOMContentLoaded", () => {
    const navLinks = document.querySelectorAll(".nav-link");
    const currentPath = window.location.pathname.split("/").pop() || "index.html";

    navLinks.forEach(link => {
        const linkPath = link.getAttribute("href");
        if (linkPath === currentPath || (currentPath === "" && linkPath === "index.html")) {
            link.classList.add("active");
        } else {
            link.classList.remove("active");
        }
    });
});

// Inicialização do mapa (apenas na página Onde Descartar)
function initializeMap() {
    if (document.getElementById("map")) {
        // Aguarda o Leaflet carregar
        if (typeof L !== 'undefined') {
            initMap();
        } else {
            // Se o Leaflet ainda não carregou, aguarda um pouco e tenta novamente
            setTimeout(() => {
                if (typeof L !== 'undefined') {
                    initMap();
                } else {
                    console.error('Leaflet não foi carregado. Verifique se o script está incluído na página.');
                }
            }, 100);
        }
    }
}

// Tenta inicializar quando o DOM estiver pronto
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeMap);
} else {
    initializeMap();
}

// Também tenta quando a página estiver totalmente carregada
window.addEventListener('load', initializeMap);

function initMap() {
    // Coordenadas de Viçosa - MG
    const vicosaLat = -20.7542;
    const vicosaLng = -42.8820;
    
    // Inicializa o mapa centralizado em Viçosa
    const map = L.map('map').setView([vicosaLat, vicosaLng], 13);

    // Adiciona camada do OpenStreetMap
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(map);

    // Pontos de coleta em Viçosa - MG
    const pontos = [
        {
            lat: -20.748354,
            lng: -42.883137,
            nome: "ACAT - Associação dos Catadores de Materiais Recicláveis de Viçosa",
            endereco: "R. Santana, 1000 - São Sebastião, Viçosa - MG"
        },
        {
            lat: -20.742147,
            lng: -42.852009,
            nome: "ACAMARE - Associação de Catadores de Materiais Recicláveis",
            endereco: "ROD BR 120, KM 06 VIÇOSA/COIMBRA - TREVO, Viçosa - MG"
        }
    ];

    // Ícone personalizado para os marcadores
    const greenIcon = L.icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
    });

    // Adiciona marcadores para cada ponto de coleta
    pontos.forEach(function(ponto) {
        const marker = L.marker([ponto.lat, ponto.lng], { icon: greenIcon }).addTo(map);
        
        // Popup com informações do ponto
        marker.bindPopup(`
            <div style="font-family: 'Segoe UI', sans-serif;">
                <strong style="color: #2E7D32; font-size: 1.1em;">${ponto.nome}</strong><br>
                <span style="color: #666; font-size: 0.9em;">${ponto.endereco}</span>
            </div>
        `);
    });

    // Tenta obter a localização do usuário
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                const userLat = position.coords.latitude;
                const userLng = position.coords.longitude;

                // Ícone azul para o usuário
                const blueIcon = L.icon({
                    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
                    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                    iconSize: [25, 41],
                    iconAnchor: [12, 41],
                    popupAnchor: [1, -34],
                    shadowSize: [41, 41]
                });

                // Adiciona marcador do usuário
                const userMarker = L.marker([userLat, userLng], { icon: blueIcon })
                    .addTo(map)
                    .bindPopup('Você está aqui')
                    .openPopup();

                // Ajusta o zoom para mostrar usuário e pontos de coleta
                const group = new L.featureGroup([userMarker, ...pontos.map(p => 
                    L.marker([p.lat, p.lng], { icon: greenIcon })
                )]);
                map.fitBounds(group.getBounds().pad(0.1));
            },
            function(error) {
                console.log('Não foi possível obter a localização do usuário:', error);
                // Continu sem a localização do usuário
            },
            {
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 0
            }
        );
    }
}

// Validação do formulário de contato
const suggestionForm = document.getElementById('suggestionForm');
if (suggestionForm) {
    suggestionForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Coleta os dados do formulário
        const formData = {
            nome: document.getElementById('nome').value,
            email: document.getElementById('email').value,
            local: document.getElementById('local').value,
            endereco: document.getElementById('endereco').value,
            informacoes: document.getElementById('informacoes').value
        };

        // Validação básica
        if (!formData.nome || !formData.email || !formData.local || !formData.endereco) {
            alert('Por favor, preencha todos os campos obrigatórios.');
            return;
        }

        // Validação de email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            alert('Por favor, insira um email válido.');
            return;
        }

        // Simula envio do formulário
        alert('Obrigado pela sua sugestão! Em uma versão futura, este ponto de coleta será adicionado ao nosso site!');
        
        // Limpa o formulário
        suggestionForm.reset();
    });
}

// Animação ao rolar a página
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Aplica animação aos cards de pesquisa
document.addEventListener('DOMContentLoaded', () => {
    const researchCards = document.querySelectorAll('.research-card');
    researchCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
});
