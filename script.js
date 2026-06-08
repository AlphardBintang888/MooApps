const products = [
    { id: 'p1', name: 'Daging Sapi Premium (Wagyu)', price: 150000, img: 'prod_beef_1780710549693.png', category: 'Hasil Ternak', unit: 'Kg' },
    { id: 'p2', name: 'Susu Sapi Segar (Murni)', price: 25000, img: 'prod_milk_1780710562625.png', category: 'Hasil Ternak', unit: 'Liter' },
    { id: 'p3', name: 'Pakan Konsentrat 50Kg', price: 250000, img: 'prod_feed_1780710571200.png', category: 'Pakan & Nutrisi', unit: 'Sak' },
    { id: 'p4', name: 'Multivitamin Cair Sapi', price: 85000, img: 'prod_vitamin_1780710581453.png', category: 'Vitamin & Obat', unit: 'Botol' },
    { id: 'p5', name: 'Daging Sapi Has Dalam', price: 135000, img: 'https://images.unsplash.com/photo-1603048297172-c92544798d5e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80', category: 'Hasil Ternak', unit: 'Kg' },
    { id: 'p6', name: 'Rumput Odot Segar', price: 15000, img: 'https://images.unsplash.com/photo-1596558450250-9c16efdd6d7f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80', category: 'Pakan & Nutrisi', unit: 'Ikat' },
    { id: 'p7', name: 'Obat Cacing Sapi (Albendazole)', price: 45000, img: 'https://images.unsplash.com/photo-1584308666744-24d5e4a4c643?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80', category: 'Vitamin & Obat', unit: 'Strip' },
    { id: 'p8', name: 'Tali Tambang Sapi 10m', price: 35000, img: 'https://images.unsplash.com/photo-1518557984649-7b161c230cfa?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80', category: 'Peralatan', unit: 'Pcs' }
];

let cart = []; // Array of objects { product: Object, qty: Number, selected: Boolean }

let heartRateChartInstance = null;
let miniMap = null;
let modalMap = null;
let miniMarker = null;
let modalMarker = null;

// Navigasi antar layar (Screen Routing)
function navigateTo(screenId) {
    // Sembunyikan semua layar
    const screens = document.querySelectorAll('.screen');
    screens.forEach(screen => {
        screen.classList.remove('active');
        screen.classList.remove('auth-active');
    });

    // Tampilkan layar yang dituju
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        if(screenId === 'screen-auth') {
            targetScreen.classList.add('auth-active');
        } else {
            targetScreen.classList.add('active');
        }
        targetScreen.scrollTop = 0;
    }

    // Atur visibilitas Bottom Navigation
    const bottomNav = document.getElementById('bottom-nav');
    const navScreens = ['screen-home', 'screen-monitoring', 'screen-market', 'screen-user'];
    
    if (navScreens.includes(screenId)) {
        bottomNav.classList.remove('hidden');
    } else {
        bottomNav.classList.add('hidden');
    }

    // Render chart dan peta jika masuk ke halaman monitoring
    if (screenId === 'screen-monitoring') {
        setTimeout(() => {
            initChart();
            initMaps();
        }, 300); // Tunggu animasi selesai
    }
}

// Navigasi dari dalam halaman yang juga mengubah status Nav Bawah
function navigateNavTo(screenId, navIndex) {
    navigateTo(screenId);
    
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach((item, index) => {
        if(index === navIndex) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

// Navigasi dari Tab Bawah (diklik langsung pada nav)
function navigateNav(element, screenId) {
    navigateTo(screenId);
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.classList.remove('active');
    });
    element.classList.add('active');
}

// Fitur Modal (Pop-up)
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if(modal) {
        modal.classList.add('active');
        if (modalId === 'map-modal' && modalMap) {
            setTimeout(() => {
                modalMap.invalidateSize();
            }, 200);
        }
        if (modalId === 'notif-modal') {
            const badge = document.getElementById('notif-badge');
            if (badge) badge.style.display = 'none';
        }
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if(modal) {
        modal.classList.remove('active');
    }
}

// Simulasi AI Analysis
function analyzeAI() {
    openModal('ai-modal');
    
    const loader = document.getElementById('ai-loader');
    const result = document.getElementById('ai-result');
    
    // Reset state
    loader.classList.remove('hidden');
    result.classList.add('hidden');
    
    // Simulasi waktu proses 2 detik
    setTimeout(() => {
        loader.classList.add('hidden');
        result.classList.remove('hidden');
    }, 2000);
}

// Data Ternak untuk Simulasi Perubahan State
const cattleData = {
    'mumu': {
        iconBg: 'bg-blue-light',
        iconBorder: 'var(--blue-primary)',
        emoji: '🐮',
        title: 'Ternak Sehat',
        titleColor: 'var(--blue-primary)',
        desc: 'Kondisi tubuh ternak terpantau normal dan aktif hari ini.',
        temp: 39,
        bpm: 60,
        tempColor: 'var(--yellow)',
        bpmColor: 'var(--green)',
        chartData: [58, 59, 62, 65, 63, 61, 60],
        chartColor: '#3b82f6',
        chartBg: 'rgba(59, 130, 246, 0.1)',
        lat: -6.200000,
        lng: 106.816666,
        mapZone: 'Padang Rumput Utara',
        mapTime: '2 menit yang lalu'
    },
    'boni': {
        iconBg: 'bg-red-light',
        iconBorder: 'var(--red)',
        emoji: '🐂',
        title: 'Butuh Perhatian',
        titleColor: 'var(--red)',
        desc: 'Suhu tubuh meningkat. Indikasi demam ringan dan kurang aktif.',
        temp: 40.5,
        bpm: 85,
        tempColor: 'var(--red)',
        bpmColor: 'var(--red)',
        chartData: [60, 65, 70, 75, 82, 85, 85],
        chartColor: '#ef4444',
        chartBg: 'rgba(239, 68, 68, 0.1)',
        lat: -6.205000,
        lng: 106.820000,
        mapZone: 'Area Karantina Timur',
        mapTime: 'Baru saja'
    },
    'susi': {
        iconBg: 'bg-green-light',
        iconBorder: 'var(--green)',
        emoji: '🐄',
        title: 'Sangat Sehat',
        titleColor: 'var(--green)',
        desc: 'Pola makan sangat baik dan memproduksi susu secara optimal.',
        temp: 38.5,
        bpm: 55,
        tempColor: 'var(--green)',
        bpmColor: 'var(--green)',
        chartData: [55, 54, 56, 55, 53, 54, 55],
        chartColor: '#10b981',
        chartBg: 'rgba(16, 185, 129, 0.1)',
        lat: -6.210000,
        lng: 106.810000,
        mapZone: 'Kandang Perah Utama',
        mapTime: '10 menit yang lalu'
    }
};

// Fungsi Mengubah Ternak (Dropdown)
function changeCattle() {
    const selected = document.getElementById('cattle-select').value;
    const data = cattleData[selected];
    
    if(!data) return;
    
    // Update UI Status
    const statusCard = document.getElementById('health-status-card');
    statusCard.className = `health-status ${data.iconBg}`;
    
    const emojiIcon = document.getElementById('cattle-emoji');
    emojiIcon.innerText = data.emoji;
    emojiIcon.style.borderColor = data.iconBorder;
    
    const title = document.getElementById('health-title');
    title.innerText = data.title;
    title.style.color = data.titleColor;
    
    document.getElementById('health-desc').innerText = data.desc;
    
    const vitalTemp = document.getElementById('vital-temp');
    vitalTemp.innerText = data.temp;
    vitalTemp.style.color = data.tempColor;
    
    const vitalBpm = document.getElementById('vital-bpm');
    vitalBpm.innerText = data.bpm;
    vitalBpm.style.color = data.bpmColor;
    
    // Update Chart
    if (heartRateChartInstance) {
        heartRateChartInstance.data.datasets[0].data = data.chartData;
        heartRateChartInstance.data.datasets[0].borderColor = data.chartColor;
        heartRateChartInstance.data.datasets[0].backgroundColor = data.chartBg;
        heartRateChartInstance.data.datasets[0].pointBorderColor = data.chartColor;
        heartRateChartInstance.update();
    }
    
    // Update Map
    const lat = data.lat;
    const lng = data.lng;
    
    if (miniMap && miniMarker) {
        miniMap.setView([lat, lng], 15);
        miniMarker.setLatLng([lat, lng]);
    }
    
    if (modalMap && modalMarker) {
        modalMap.setView([lat, lng], 15);
        modalMarker.setLatLng([lat, lng]);
    }
    
    const gpsText = document.getElementById('gps-text');
    if (gpsText) gpsText.innerHTML = `<i class="fa-regular fa-clock"></i> Diperbarui ${data.mapTime}. Zona: ${data.mapZone}.`;
    
    // Update Modal text
    const modalTitle = document.getElementById('modal-map-title');
    if(modalTitle) modalTitle.innerText = `Lokasi: ${data.mapZone}`;
    const modalTime = document.getElementById('modal-map-time');
    if(modalTime) modalTime.innerText = `Diperbarui ${data.mapTime}.`;
}

// Inisialisasi Map (Leaflet)
function initMaps() {
    if (miniMap) return;

    // Mini Map (disabled interactions)
    miniMap = L.map('mini-map', {
        zoomControl: false,
        dragging: false,
        scrollWheelZoom: false,
        doubleClickZoom: false,
        boxZoom: false,
        keyboard: false,
        tap: false
    }).setView([-6.200000, 106.816666], 15);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(miniMap);
    
    miniMarker = L.marker([-6.200000, 106.816666]).addTo(miniMap);

    // Modal Map (interactive)
    modalMap = L.map('modal-map').setView([-6.200000, 106.816666], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(modalMap);
    
    modalMarker = L.marker([-6.200000, 106.816666]).addTo(modalMap);
}

// Inisialisasi Chart.js
function initChart() {
    const ctx = document.getElementById('heartRateChart');
    if(!ctx) return;

    // Destroy existing chart if any to avoid duplication
    if (heartRateChartInstance) {
        heartRateChartInstance.destroy();
    }

    // Mock data
    const labels = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00'];
    const data = [58, 59, 62, 65, 63, 61, 60];

    heartRateChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'BPM',
                data: data,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#fff',
                pointBorderColor: '#3b82f6',
                pointRadius: 4,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    min: 50,
                    max: 80,
                    grid: { borderDash: [5, 5], color: '#f1f5f9' },
                    ticks: { color: '#64748b', font: {family: 'Inter', size: 11} }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#64748b', font: {family: 'Inter', size: 11} }
                }
            }
        }
    });
}

// --- SHOPPING CART LOGIC (Shopee-Like) ---

function renderMarketplace() {
    const list = document.getElementById('market-product-list');
    if (!list) return;
    list.innerHTML = '';
    
    products.forEach(prod => {
        const item = document.createElement('div');
        item.className = 'product-item';
        item.innerHTML = `
            <img src="${prod.img}" alt="${prod.name}" class="prod-img">
            <div class="prod-details">
                <h4>${prod.name}</h4>
                <p><i class="fa-solid fa-box text-blue"></i> ${prod.category} (${prod.unit})</p>
                <h4 class="text-blue mt-10">Rp ${prod.price.toLocaleString('id-ID')}</h4>
            </div>
            <button class="btn-add-cart" onclick="addToCart('${prod.id}')">+ Keranjang</button>
        `;
        list.appendChild(item);
    });
}

function addToCart(productId) {
    const prod = products.find(p => p.id === productId);
    if (!prod) return;
    
    const existing = cart.find(item => item.product.id === productId);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ product: prod, qty: 1, selected: true });
    }
    
    updateCartBadge();
    renderCart();
    
    // Feedback animasi kecil pada ikon keranjang
    const badge = document.getElementById('nav-cart-badge');
    if(badge) {
        badge.style.transform = 'scale(1.5)';
        setTimeout(() => badge.style.transform = 'scale(1)', 200);
    }
}

function updateCartBadge() {
    const badge = document.getElementById('nav-cart-badge');
    if (!badge) return;
    
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    if (totalItems > 0) {
        badge.innerText = totalItems;
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}

function renderCart() {
    const list = document.getElementById('cart-list');
    const emptyState = document.getElementById('cart-empty-state');
    const bottomBar = document.getElementById('cart-bottom-bar');
    
    if (!list) return;
    
    if (cart.length === 0) {
        list.style.display = 'none';
        bottomBar.style.display = 'none';
        emptyState.style.display = 'flex';
        return;
    }
    
    list.style.display = 'block';
    bottomBar.style.display = 'flex';
    emptyState.style.display = 'none';
    
    list.innerHTML = '';
    
    cart.forEach(item => {
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <div class="custom-checkbox ${item.selected ? 'checked' : ''}" onclick="toggleCartCheck('${item.product.id}')">
                <i class="fa-solid fa-check"></i>
            </div>
            <img src="${item.product.img}" class="cart-prod-img">
            <div class="cart-prod-info">
                <h4>${item.product.name}</h4>
                <p>Rp ${item.product.price.toLocaleString('id-ID')}</p>
                <div class="cart-qty-control">
                    <button onclick="updateCartQty('${item.product.id}', -1)">-</button>
                    <input type="text" value="${item.qty}" readonly>
                    <button onclick="updateCartQty('${item.product.id}', 1)">+</button>
                </div>
            </div>
        `;
        list.appendChild(div);
    });
    
    updateCartTotal();
}

function toggleCartCheck(productId) {
    const item = cart.find(i => i.product.id === productId);
    if (item) {
        item.selected = !item.selected;
        renderCart();
    }
}

function toggleAllCartCheck() {
    const allSelected = cart.length > 0 && cart.every(i => i.selected);
    cart.forEach(i => i.selected = !allSelected);
    renderCart();
}

function updateCartQty(productId, change) {
    const item = cart.find(i => i.product.id === productId);
    if (item) {
        item.qty += change;
        if (item.qty <= 0) {
            cart = cart.filter(i => i.product.id !== productId);
        }
        updateCartBadge();
        renderCart();
    }
}

function updateCartTotal() {
    const selectedItems = cart.filter(i => i.selected);
    const total = selectedItems.reduce((sum, item) => sum + (item.product.price * item.qty), 0);
    const count = selectedItems.length;
    
    const allSelected = cart.length > 0 && selectedItems.length === cart.length;
    const checkAll = document.getElementById('cart-check-all');
    if (checkAll) {
        if (allSelected) checkAll.classList.add('checked');
        else checkAll.classList.remove('checked');
    }
    
    const priceEl = document.getElementById('cart-total-price');
    if (priceEl) priceEl.innerText = 'Rp ' + total.toLocaleString('id-ID');
    
    const btn = document.getElementById('cart-btn-checkout');
    if (btn) {
        btn.innerText = 'Checkout (' + count + ')';
        btn.disabled = count === 0;
    }
}

// Navigasi ke Checkout
function proceedToCheckout() {
    const selectedItems = cart.filter(i => i.selected);
    if (selectedItems.length === 0) return;
    
    const checkoutList = document.getElementById('checkout-item-list');
    if (checkoutList) {
        checkoutList.innerHTML = '';
        selectedItems.forEach(item => {
            const div = document.createElement('div');
            div.className = 'order-item-list';
            div.style.marginBottom = '16px';
            div.innerHTML = `
                <img src="${item.product.img}" class="order-item-img" style="width: 50px; height: 50px;">
                <div class="order-item-info">
                    <h4 style="font-size: 13px; font-weight: 600;">${item.product.name}</h4>
                    <p style="font-size: 12px; color: var(--gray-text); margin-top: 4px;">${item.qty} x Rp ${item.product.price.toLocaleString('id-ID')}</p>
                </div>
            `;
            checkoutList.appendChild(div);
        });
    }
    
    const total = selectedItems.reduce((sum, item) => sum + (item.product.price * item.qty), 0);
    const totalPriceEl = document.getElementById('checkout-total-price');
    if (totalPriceEl) totalPriceEl.innerText = 'Rp ' + total.toLocaleString('id-ID');
    
    navigateTo('screen-checkout');
}

// Fungsi Pills di Edukasi & Marketplace
function switchPill(element) {
    // Cari parent dari pill yang diklik agar tidak mengubah pill di tempat lain
    const parent = element.parentElement;
    const pills = parent.querySelectorAll('.pill');
    pills.forEach(pill => {
        pill.classList.remove('active');
    });
    element.classList.add('active');
}


// --- ORDER TRACKING LOGIC ---
let myOrders = []; // Array of { id, items, total, status, date }
let currentOrderTab = 'all';

function processPayment() {
    const selectedItems = cart.filter(i => i.selected);
    if (selectedItems.length === 0) return;

    const total = selectedItems.reduce((sum, item) => sum + (item.product.price * item.qty), 0);
    const orderId = 'MOO-' + Math.floor(100000 + Math.random() * 900000);
    
    // Simpan ke daftar pesanan
    myOrders.unshift({
        id: orderId,
        items: [...selectedItems],
        total: total,
        status: 'dikemas', // dikemas, dikirim, selesai
        date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
    });
    
    // Kosongkan barang yang dibeli dari keranjang
    cart = cart.filter(i => !i.selected);
    updateCartBadge();
    renderCart();
    
    // Tampilkan screen pesanan
    currentOrderTab = 'all';
    const pills = document.querySelectorAll('#screen-orders .pill');
    if (pills && pills.length > 0) {
        pills.forEach(p => p.classList.remove('active'));
        pills[0].classList.add('active');
    }
    
    renderOrders();
    navigateTo('screen-orders');
}

function renderOrders() {
    const list = document.getElementById('orders-list');
    if (!list) return;
    
    list.innerHTML = '';
    
    const filteredOrders = currentOrderTab === 'all' 
        ? myOrders 
        : myOrders.filter(o => o.status === currentOrderTab);
        
    if (filteredOrders.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-box-open text-gray" style="font-size: 50px; margin-bottom: 15px;"></i>
                <h4 class="text-gray">Tidak ada pesanan</h4>
            </div>
        `;
        return;
    }
    
    filteredOrders.forEach(order => {
        let statusText, statusClass;
        if (order.status === 'dikemas') {
            statusText = 'Sedang Dikemas'; statusClass = 'status-dikemas';
        } else if (order.status === 'dikirim') {
            statusText = 'Sedang Dikirim'; statusClass = 'status-dikirim';
        } else {
            statusText = 'Selesai'; statusClass = 'status-selesai';
        }
        
        let itemsHtml = '';
        order.items.forEach(item => {
            itemsHtml += `
                <div class="order-item-list">
                    <img src="${item.product.img}" class="order-item-img">
                    <div class="order-item-info">
                        <h4>${item.product.name}</h4>
                        <p>${item.qty} ${item.product.unit} x Rp ${item.product.price.toLocaleString('id-ID')}</p>
                    </div>
                </div>
            `;
        });
        
        const card = document.createElement('div');
        card.className = 'order-card';
        card.innerHTML = `
            <div class="order-header">
                <span class="order-id"><i class="fa-solid fa-store text-gray"></i> Koperasi Mekar Jaya <br><small class="text-gray" style="font-weight:400;">${order.id}</small></span>
                <span class="order-status ${statusClass}">${statusText}</span>
            </div>
            ${itemsHtml}
            <div class="order-footer">
                <p class="text-small text-gray">${order.items.length} Produk</p>
                <div style="text-align: right;">
                    <p class="text-small text-gray" style="margin-bottom: 2px;">Total Pesanan:</p>
                    <h3 class="order-total-price">Rp ${order.total.toLocaleString('id-ID')}</h3>
                </div>
            </div>
            ${order.status === 'dikirim' ? `<button class="btn-primary btn-full mt-10" onclick="completeOrder('${order.id}')" style="height: 40px; border-radius: 8px;">Pesanan Diterima</button>` : ''}
            ${order.status === 'dikemas' ? `<button class="btn-secondary btn-full mt-10" onclick="simulateShipping('${order.id}')" style="height: 40px; border-radius: 8px; font-size: 13px; background: #e2e8f0; color: #475569; border: none;">[Simulasi] Kirim Pesanan</button>` : ''}
        `;
        list.appendChild(card);
    });
}

function switchOrderTab(element, tabId) {
    const parent = element.parentElement;
    const pills = parent.querySelectorAll('.pill');
    pills.forEach(pill => pill.classList.remove('active'));
    element.classList.add('active');
    
    currentOrderTab = tabId;
    renderOrders();
}

function completeOrder(orderId) {
    const order = myOrders.find(o => o.id === orderId);
    if (order) {
        order.status = 'selesai';
        renderOrders();
    }
}

function simulateShipping(orderId) {
    const order = myOrders.find(o => o.id === orderId);
    if (order) {
        order.status = 'dikirim';
        renderOrders();
    }
}

// Simpan Profil
function saveProfile() {
    alert('Profil berhasil diperbarui!');
    navigateTo('screen-user');
}

// --- KONSULTASI LOGIC ---
let isEmergencyMode = false;
let selectedDoctorName = '';

function bukaKonsultasiNormal() {
    isEmergencyMode = false;
    navigateTo('screen-doctor-list');
}

function selectDoctor(docName) {
    selectedDoctorName = docName;
    const modalTitle = document.getElementById('confirm-doctor-name');
    if(modalTitle) modalTitle.innerText = `Mulai konsultasi dengan ${docName}?`;
    openModal('doctor-confirm-modal');
}

function proceedToConsultation() {
    closeModal('doctor-confirm-modal');
    startConsultation(selectedDoctorName, false);
}

function bukaKonsultasiDarurat() {
    isEmergencyMode = true;
    
    let criticalCattle = null;
    for (const key in cattleData) {
        if (cattleData[key].title === 'Butuh Perhatian') {
            criticalCattle = { name: key.charAt(0).toUpperCase() + key.slice(1), data: cattleData[key] };
            break;
        }
    }
    
    startConsultation('Drh. Wahyu S.', true, criticalCattle);
}

function startConsultation(doctorName, isEmergency, criticalCattle = null) {
    navigateTo('screen-konsultasi');
    
    const doctorNameEl = document.querySelector('#screen-konsultasi h3');
    if(doctorNameEl) doctorNameEl.innerText = doctorName;
    
    const banner = document.getElementById('emergency-banner');
    const chips = document.getElementById('quick-reply-chips');
    const chatBox = document.getElementById('chat-box');
    
    chatBox.innerHTML = `
        <div style="text-align: center; margin-bottom: 10px;">
            <span style="background: #e2e8f0; color: #64748b; font-size: 11px; padding: 4px 10px; border-radius: 12px;">Hari Ini</span>
        </div>
        <div id="chat-spacer" style="height: 10px;"></div>
    `;
    
    if (isEmergency) {
        if (banner) banner.style.display = 'block';
        if (chips) chips.style.display = 'flex';
        
        let initialMessage = '';
        if (criticalCattle) {
            if (banner) {
                banner.style.background = 'var(--red)';
                banner.innerText = `${criticalCattle.name} — Suhu ${criticalCattle.data.temp}°C · ${criticalCattle.data.mapZone}`;
            }
            initialMessage = `Halo Sandi, saya melihat ada peringatan dari ${criticalCattle.name}. Tolong ceritakan kondisinya saat ini — apakah sapi tampak lesu atau ada gejala lain?`;
        } else {
            if (banner) {
                banner.style.background = '#f59e0b';
                banner.innerText = "Semua ternak dalam kondisi normal. Apakah ada kekhawatiran tertentu?";
            }
            initialMessage = "Halo Sandi, saya lihat status ternak Anda aman. Apakah ada kekhawatiran darurat yang ingin Anda sampaikan?";
        }
        
        appendDoctorMessage(initialMessage);
    } else {
        if (banner) banner.style.display = 'none';
        if (chips) chips.style.display = 'none';
        appendDoctorMessage("Halo Sandi! Ada yang bisa saya bantu hari ini?");
    }
}

function appendDoctorMessage(text) {
    const chatBox = document.getElementById('chat-box');
    const spacer = document.getElementById('chat-spacer');
    const timeString = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const doctorHTML = `
        <div style="display: flex; gap: 10px; max-width: 85%;">
            <img src="https://images.unsplash.com/photo-1612349317150-e410f624c427?auto=format&fit=crop&w=150&q=80" style="width: 30px; height: 30px; border-radius: 50%; object-fit: cover; align-self: flex-start; margin-top: 2px;">
            <div style="background: white; padding: 6px 12px 8px; border-radius: 0 8px 8px 8px; box-shadow: 0 1px 1px rgba(0,0,0,0.1); position: relative; border: 1px solid #e2e8f0;">
                <p style="font-size: 14.5px; color: var(--text-dark); margin: 0; line-height: 1.4;">${text}</p>
                <span style="font-size: 11px; color: #94a3b8; display: block; text-align: right; margin-top: -5px; margin-bottom: -4px; float: right; margin-left: 10px;">${timeString}</span>
                <div style="clear: both;"></div>
            </div>
        </div>
    `;
    if (spacer) spacer.insertAdjacentHTML('beforebegin', doctorHTML);
    else chatBox.insertAdjacentHTML('beforeend', doctorHTML);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function sendQuickReply(text) {
    const input = document.getElementById('chat-input');
    if(input) input.value = text;
    sendMessage();
}

// Fitur Chat Dokter
function sendMessage() {
    const input = document.getElementById('chat-input');
    if (!input) return;
    const message = input.value.trim();
    if (!message) return;

    const chatBox = document.getElementById('chat-box');
    const spacer = document.getElementById('chat-spacer');
    const timeString = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    // Buat elemen bubble user
    const userHTML = `
        <div style="display: flex; gap: 10px; max-width: 85%; align-self: flex-end;">
            <div style="background: var(--blue-primary); padding: 6px 12px 8px; border-radius: 8px 0 8px 8px; box-shadow: 0 1px 1px rgba(0,0,0,0.1); position: relative;">
                <p style="font-size: 14.5px; color: white; margin: 0; line-height: 1.4;">${message}</p>
                <span style="font-size: 11px; color: rgba(255,255,255,0.7); display: block; text-align: right; margin-top: -5px; margin-bottom: -4px; float: right; margin-left: 10px;">${timeString} <i class="fa-solid fa-check-double" style="font-size: 10px; color: white;"></i></span>
                <div style="clear: both;"></div>
            </div>
        </div>
    `;
    
    if (spacer) spacer.insertAdjacentHTML('beforebegin', userHTML);
    else chatBox.insertAdjacentHTML('beforeend', userHTML);
    input.value = '';
    
    // Scroll ke bawah
    chatBox.scrollTop = chatBox.scrollHeight;

    // Tampilkan indikator mengetik
    const typingId = 'typing-' + Date.now();
    const typingHTML = `
        <div id="${typingId}" style="display: flex; gap: 10px; max-width: 85%;">
            <img src="https://images.unsplash.com/photo-1612349317150-e410f624c427?auto=format&fit=crop&w=150&q=80" style="width: 30px; height: 30px; border-radius: 50%; object-fit: cover; align-self: flex-start; margin-top: 2px;">
            <div style="background: white; padding: 8px 16px; border-radius: 0 8px 8px 8px; box-shadow: 0 1px 1px rgba(0,0,0,0.1); display: flex; align-items: center; border: 1px solid #e2e8f0;">
                <p style="font-size: 13px; color: #94a3b8; margin: 0; font-style: italic;">Sedang mengetik...</p>
            </div>
        </div>
    `;
    if (spacer) spacer.insertAdjacentHTML('beforebegin', typingHTML);
    else chatBox.insertAdjacentHTML('beforeend', typingHTML);
    chatBox.scrollTop = chatBox.scrollHeight;

    // Balasan otomatis dari dokter setelah 1.5 detik
    setTimeout(() => {
        // Hapus indikator mengetik
        const typingElement = document.getElementById(typingId);
        if (typingElement) typingElement.remove();

        const msgLower = message.toLowerCase();
        let replyText = "Baik, tolong pisahkan sapi tersebut ke kandang karantina untuk mencegah penularan jika itu gejala awal. Saya akan segera ke peternakan Anda.";
        
        // 5 pasang QA dummy
        if (msgLower.includes("demam") || msgLower.includes("panas")) {
            replyText = "Jika sapi mengalami demam, segera kompres atau berikan air minum yang cukup. Tolong periksa suhu pastinya, lalu informasikan ke saya agar saya bisa menyiapkan obat penurun panas (antipiretik).";
        } else if (msgLower.includes("pmk") || msgLower.includes("mulut") || msgLower.includes("kuku") || msgLower.includes("luka")) {
            replyText = "Tolong periksa apakah ada luka melepuh di area mulut dan sela kuku? Jika iya, segera pisahkan sapi tersebut dari kawanannya dan semprotkan desinfektan di sekitar kandang.";
        } else if (msgLower.includes("pakan") || msgLower.includes("makan") || msgLower.includes("nafsu")) {
            replyText = "Nafsu makan menurun bisa jadi gejala awal cacingan atau masalah pencernaan. Coba berikan pakan hijauan segar dan sedikit tetes tebu (molase) untuk memancing seleranya.";
        } else if (msgLower.includes("bunting") || msgLower.includes("hamil") || msgLower.includes("lahir")) {
            replyText = "Untuk sapi bunting, pastikan asupan nutrisinya ditambah 20% dan jangan biarkan kandang licin. Apakah sudah masuk trimester terakhir?";
        } else if (msgLower.includes("vaksin") || msgLower.includes("suntik")) {
            replyText = "Vaksinasi rutin sangat penting. Saya bisa jadwalkan kunjungan minggu depan untuk vaksinasi PMK dan Anthrax. Apakah semua sapi di Kandang B sudah siap?";
        }

        if (isEmergencyMode) {
            if (msgLower.includes("membaik")) {
                replyText = "Syukurlah. Sesi konsultasi darurat saya akhiri untuk saat ini. Mohon tetap pantau kondisi ternak secara berkala.";
                setTimeout(() => {
                    alert("Pengingat: Pantau kondisi ternak dalam 24 jam ke depan.");
                }, 1000);
            }
        }

        appendDoctorMessage(replyText);
    }, 1500);
}

// Menutup modal jika klik di luar area modal content
window.onclick = function(event) {
    if (event.target.classList.contains('modal-overlay')) {
        event.target.classList.remove('active');
    }
}

// Set Inisiasi saat halaman pertama dimuat
document.addEventListener('DOMContentLoaded', () => {
    navigateTo('screen-auth');
    renderMarketplace();
    renderCart();
    
    // Listener untuk tekan enter pada input chat
    const chatInput = document.getElementById('chat-input');
    if (chatInput) {
        chatInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    }

    // Tambahkan efek ripple secara dinamis ke tombol & elemen interaktif
    const interactiveElements = document.querySelectorAll('.btn-primary, .btn-secondary, .btn-add-cart, .menu-item, .summary-box, .nav-item, .list-item, .edu-tab');
    interactiveElements.forEach(el => {
        if(!el.classList.contains('ripple')) el.classList.add('ripple');
    });
    
    // Initialize heart rate animation
    setTimeout(initHeartRateChart, 100);
    
    // Initialize Edukasi Tab
    renderEdu();
});

// --- ANIMATED HEART RATE CHART ---
let heartRateInterval;
function initHeartRateChart() {
    const canvas = document.getElementById('heartRateChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    
    const w = rect.width;
    const h = rect.height;
    
    let data = Array(40).fill(60);
    if (heartRateInterval) clearInterval(heartRateInterval);
    
    heartRateInterval = setInterval(() => {
        let isSpike = Math.random() > 0.7;
        let newValue = 60 + (Math.random() * 8 - 4);
        if (isSpike) newValue += (Math.random() > 0.5 ? 25 : -15);
        
        data.push(newValue);
        data.shift();
        
        const bpmEl = document.getElementById('vital-bpm');
        if (bpmEl) bpmEl.innerText = Math.round(newValue);
        
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = '#f1f5f9';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i < h; i += 20) {
            ctx.moveTo(0, i);
            ctx.lineTo(w, i);
        }
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, h - (data[0] / 120) * h);
        for (let i = 1; i < data.length; i++) {
            let x = (i / (data.length - 1)) * w;
            let y = h - (data[i] / 120) * h;
            if(y < 10) y = 10;
            if(y > h - 10) y = h - 10;
            ctx.lineTo(x, y);
        }
        ctx.strokeStyle = 'var(--blue-primary)';
        ctx.lineWidth = 3;
        ctx.stroke();
    }, 3000);
}

// --- EDUKASI DATA ---
const eduArticles = [
    { id: 1, title: 'Tindakan Pencegahan PMK Berdasarkan Analisis Cuaca Saat Ini', category: 'Rekomendasi AI', views: 273, author: 'Sistem AI MooApps', date: '06 Juni 2026', img: 'https://images.unsplash.com/photo-1570044565651-7f0535dc6a2c?auto=format&fit=crop&w=400&q=80', content: 'Penyakit Mulut dan Kuku (PMK) sangat mudah menyebar pada musim peralihan. Pastikan sanitasi kandang dijaga dan vitamin ditingkatkan...' },
    { id: 2, title: 'Formulasi Pakan Hijauan untuk Penggemukan Sapi Potong', category: 'Pakan', views: 1450, author: 'Drh. Wahyu', date: '02 Juni 2026', img: 'https://images.unsplash.com/photo-1596558450250-9c16efdd6d7f?auto=format&fit=crop&w=400&q=80', content: 'Penggemukan sapi potong membutuhkan komposisi nutrisi yang tepat. Campuran rumput gajah, lamtoro, dan konsentrat dengan rasio 60:40...' },
    { id: 3, title: 'Peluang Usaha Peternakan Menjelang Idul Adha 2026', category: 'Bisnis', views: 890, author: 'Budi Santoso', date: '28 Mei 2026', img: 'https://images.unsplash.com/photo-1603048297172-c92544798d5e?auto=format&fit=crop&w=400&q=80', content: 'Meningkatnya permintaan sapi qurban tahun ini menjadi peluang emas. Persiapkan sapi dengan berat minimal 250kg mulai dari sekarang...' },
    { id: 4, title: 'Gejala Awal Sapi Terkena Cacingan Hati', category: 'Penyakit', views: 520, author: 'Drh. Andi', date: '25 Mei 2026', img: 'https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=400&q=80', content: 'Fasciolosis atau cacing hati sering menyerang sapi yang digembalakan di area basah. Perhatikan tanda-tanda bulu kusam dan nafsu makan turun...' },
    { id: 5, title: 'Tips Menjaga Siklus Reproduksi Sapi Betina', category: 'Reproduksi', views: 312, author: 'Drh. Sari', date: '20 Mei 2026', img: 'https://images.unsplash.com/photo-1543329977-cfc8163f9b2f?auto=format&fit=crop&w=400&q=80', content: 'Keberhasilan Inseminasi Buatan (IB) sangat bergantung pada ketepatan deteksi birahi. Pastikan Anda mengamati tanda-tanda birahi setiap pagi...' },
    { id: 6, title: 'Memilih Peralatan Cukur Kuku Sapi yang Tepat', category: 'Peralatan', views: 201, author: 'Tim MooApps', date: '15 Mei 2026', img: 'https://images.unsplash.com/photo-1628169145199-a8c62c3e414c?auto=format&fit=crop&w=400&q=80', content: 'Perawatan kuku (hoof trimming) sangat penting untuk mencegah kepincangan. Gunakan gerinda khusus dengan mata pisau tumpul...' }
];

const eduVideos = [
    { id: 1, title: 'Cara Pasang Kalung Sensor IoT', duration: '3:45', img: 'https://images.unsplash.com/photo-1596558450250-9c16efdd6d7f?auto=format&fit=crop&w=400&q=80' },
    { id: 2, title: 'Teknik Palpasi Rektal Sapi Bunting', duration: '8:12', img: 'https://images.unsplash.com/photo-1543329977-cfc8163f9b2f?auto=format&fit=crop&w=400&q=80' },
    { id: 3, title: 'Manajemen Kandang Sapi Potong', duration: '12:30', img: 'https://images.unsplash.com/photo-1603048297172-c92544798d5e?auto=format&fit=crop&w=400&q=80' },
    { id: 4, title: 'Membaca Data Sensor di MooApps', duration: '5:20', img: 'https://images.unsplash.com/photo-1628169145199-a8c62c3e414c?auto=format&fit=crop&w=400&q=80' }
];

const eduModules = [
    { id: 1, title: 'Dasar Pemeliharaan Pedet (Anak Sapi)', desc: 'Panduan lengkap merawat anak sapi dari lahir hingga lepas sapih.', total: 5, completed: 2, items: ['Pemberian Kolostrum', 'Pemotongan Tali Pusar', 'Pengenalan Pakan Padat', 'Vaksinasi Awal', 'Penyapihan'] },
    { id: 2, title: 'Manajemen Pakan Fermentasi', desc: 'Cara membuat silase berkualitas tinggi untuk musim kemarau.', total: 4, completed: 0, items: ['Pemilihan Rumput', 'Proses Pelayuan', 'Pencampuran EM4', 'Penyimpanan Drum'] },
    { id: 3, title: 'Deteksi Dini Penyakit Mulut & Kuku', desc: 'Modul AI interaktif untuk mengenali gejala PMK sejak dini.', total: 3, completed: 3, items: ['Pengenalan Gejala', 'Tindakan Karantina', 'Laporan ke Dinas'] }
];

let currentEduTab = 'artikel';
let currentArticleCat = 'Semua';

function switchEduTab(el, tab) {
    document.querySelectorAll('.edu-tab').forEach(e => {
        e.classList.remove('active');
        e.style.color = 'var(--gray-text)';
        e.style.borderBottom = 'none';
        e.style.fontWeight = '500';
    });
    el.classList.add('active');
    el.style.color = 'var(--blue-primary)';
    el.style.borderBottom = '2px solid var(--blue-primary)';
    el.style.fontWeight = '600';
    
    currentEduTab = tab;
    
    const articleFilters = document.getElementById('edu-article-filters');
    if(tab === 'artikel') {
        articleFilters.style.display = 'flex';
    } else {
        articleFilters.style.display = 'none';
    }
    
    renderEdu();
}

function filterArticleCat(el, cat) {
    document.getElementById('edu-article-filters').querySelectorAll('.pill').forEach(e => e.classList.remove('active'));
    el.classList.add('active');
    currentArticleCat = cat;
    renderEdu();
}

function filterEdu() {
    renderEdu();
}

function renderEdu() {
    const container = document.getElementById('edu-content-container');
    if(!container) return;
    const query = document.getElementById('edu-search').value.toLowerCase();
    let html = '';
    
    if(currentEduTab === 'artikel') {
        let filtered = eduArticles.filter(a => {
            const matchQuery = a.title.toLowerCase().includes(query) || a.content.toLowerCase().includes(query);
            const matchCat = currentArticleCat === 'Semua' || a.category === currentArticleCat;
            return matchQuery && matchCat;
        });
        
        if(filtered.length === 0) {
            html = `<div class="text-center text-gray" style="padding: 40px 0;"><i class="fa-solid fa-file-excel mb-10" style="font-size:40px;"></i><p>Artikel tidak ditemukan</p></div>`;
        } else {
            html = '<div class="article-list">';
            filtered.forEach(a => {
                html += `
                <div class="article-card ripple" onclick="openArticle(${a.id})" style="cursor:pointer;">
                    <img src="${a.img}" class="article-img">
                    <div class="article-top">
                        <span class="tag bg-blue-light text-blue">${a.category.toUpperCase()}</span>
                        <span class="views"><i class="fa-regular fa-eye"></i> ${a.views}</span>
                    </div>
                    <h4>${a.title}</h4>
                    <p class="author"><i class="fa-solid fa-user"></i> ${a.author}</p>
                </div>`;
            });
            html += '</div>';
        }
    } else if(currentEduTab === 'video') {
        let filtered = eduVideos.filter(v => v.title.toLowerCase().includes(query));
        if(filtered.length === 0) {
             html = `<div class="text-center text-gray" style="padding: 40px 0;"><p>Video tidak ditemukan</p></div>`;
        } else {
             html = '<div class="grid-menu" style="grid-template-columns: 1fr;">';
             filtered.forEach(v => {
                 html += `
                 <div class="card p-0 ripple" style="overflow:hidden; cursor:pointer;" onclick="openVideo('${v.title}', '${v.duration}')">
                     <div style="position:relative; height: 160px;">
                         <img src="${v.img}" style="width:100%; height:100%; object-fit:cover;">
                         <div style="position:absolute; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.3); display:flex; align-items:center; justify-content:center;">
                             <i class="fa-solid fa-play" style="font-size:30px; color:white;"></i>
                         </div>
                         <div style="position:absolute; bottom:10px; right:10px; background:rgba(0,0,0,0.7); color:white; font-size:11px; padding:2px 6px; border-radius:4px;">${v.duration}</div>
                     </div>
                     <div style="padding: 15px;">
                         <h4 class="text-dark">${v.title}</h4>
                     </div>
                 </div>`;
             });
             html += '</div>';
        }
    } else if(currentEduTab === 'modul') {
        let filtered = eduModules.filter(m => m.title.toLowerCase().includes(query));
        if(filtered.length === 0) {
             html = `<div class="text-center text-gray" style="padding: 40px 0;"><p>Modul tidak ditemukan</p></div>`;
        } else {
             html = '<div style="display:flex; flex-direction:column; gap:16px;">';
             filtered.forEach(m => {
                 let perc = Math.round((m.completed/m.total)*100);
                 html += `
                 <div class="card ripple" style="cursor:pointer;" onclick="openModul(${m.id})">
                     <h4 class="text-dark mb-5">${m.title}</h4>
                     <p class="text-small text-gray mb-10">${m.desc}</p>
                     <div class="d-flex-between mb-5">
                         <span class="text-small" style="font-weight:600; color:var(--blue-primary);">${m.completed}/${m.total} Selesai</span>
                         <span class="text-small text-gray">${perc}%</span>
                     </div>
                     <div style="width:100%; height:4px; background:#f1f5f9; border-radius:2px; overflow:hidden;">
                         <div style="width:${perc}%; height:100%; background:var(--blue-primary);"></div>
                     </div>
                 </div>`;
             });
             html += '</div>';
        }
    }
    
    container.innerHTML = html;
}

function openArticle(id) {
    const a = eduArticles.find(x => x.id === id);
    if(!a) return;
    
    document.getElementById('article-detail-img').style.background = `linear-gradient(rgba(15, 23, 42, 0.4), rgba(15, 23, 42, 0.8)), url('${a.img}') center/cover`;
    document.getElementById('article-detail-title').innerText = a.title;
    document.getElementById('article-detail-author').innerHTML = `<i class="fa-solid fa-user"></i> ${a.author}`;
    document.getElementById('article-detail-date').innerText = a.date;
    document.getElementById('article-detail-tags').innerHTML = `<span class="tag bg-blue-light text-blue">${a.category.toUpperCase()}</span>`;
    
    document.getElementById('article-detail-body').innerHTML = `
        <p style="margin-bottom: 15px;">${a.content}</p>
        <p style="margin-bottom: 15px;">MooApps menyediakan fitur pintar untuk mendukung keseharian peternak. Dalam panduan ini, Anda akan belajar langkah-langkah krusial untuk menjaga produktivitas ternak Anda tetap optimal.</p>
        <h4 style="color: var(--text-dark); margin: 20px 0 10px;">Langkah Penting</h4>
        <ul style="padding-left: 20px; margin-bottom: 15px;">
            <li>Periksa kondisi lingkungan kandang secara rutin.</li>
            <li>Gunakan data IoT dari MooApps untuk memantau anomali kesehatan.</li>
            <li>Konsultasikan gejala yang mencurigakan kepada dokter hewan secepatnya.</li>
        </ul>
        <p>Dengan menerapkan prinsip-prinsip tersebut, Anda telah berinvestasi pada masa depan peternakan yang lebih sehat dan menguntungkan.</p>
    `;
    
    navigateTo('screen-article-detail');
}

let isBookmarked = false;
function toggleBookmark() {
    isBookmarked = !isBookmarked;
    const btn = document.getElementById('article-bookmark-btn');
    if(isBookmarked) {
        btn.classList.remove('fa-regular');
        btn.classList.add('fa-solid');
        btn.style.color = 'var(--yellow)';
    } else {
        btn.classList.remove('fa-solid');
        btn.classList.add('fa-regular');
        btn.style.color = 'white';
    }
}

// Video Player logic
let videoInterval;
function openVideo(title, duration) {
    document.getElementById('video-modal-title').innerText = title;
    document.getElementById('video-duration').innerText = duration;
    document.getElementById('video-time').innerText = '0:00';
    document.getElementById('video-progress').style.width = '0%';
    document.getElementById('video-play-btn').className = "fa-solid fa-play text-white ripple";
    openModal('video-modal');
}

document.getElementById('video-play-btn')?.addEventListener('click', function() {
    const isPlaying = this.classList.contains('fa-pause');
    if(isPlaying) {
        this.className = "fa-solid fa-play text-white ripple";
        clearInterval(videoInterval);
    } else {
        this.className = "fa-solid fa-pause text-white ripple";
        const progress = document.getElementById('video-progress');
        const timeEl = document.getElementById('video-time');
        let w = parseFloat(progress.style.width) || 0;
        
        videoInterval = setInterval(() => {
            w += 0.5;
            if(w >= 100) {
                w = 100;
                clearInterval(videoInterval);
                this.className = "fa-solid fa-rotate-right text-white ripple";
            }
            progress.style.width = w + '%';
            let totalSecs = Math.floor(w * 2); // dummy duration map
            let mins = Math.floor(totalSecs / 60);
            let secs = totalSecs % 60;
            timeEl.innerText = `${mins}:${secs.toString().padStart(2, '0')}`;
        }, 100);
    }
});

function stopVideo() {
    clearInterval(videoInterval);
}

// Modul Edukasi Logic
function openModul(id) {
    const m = eduModules.find(x => x.id === id);
    if(!m) return;
    
    document.getElementById('modul-modal-title').innerText = m.title;
    document.getElementById('modul-modal-progress-text').innerText = `${m.completed}/${m.total} Selesai`;
    let perc = Math.round((m.completed/m.total)*100);
    document.getElementById('modul-modal-progress-bar').style.width = perc + '%';
    
    let listHTML = '';
    m.items.forEach((item, idx) => {
        let isDone = idx < m.completed;
        listHTML += `
        <div class="list-item" style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; display: flex; align-items: center; gap: 12px; cursor:pointer;" onclick="toggleModulItem(${m.id}, ${idx}, this)">
            <i class="${isDone ? 'fa-solid fa-circle-check text-green' : 'fa-regular fa-circle text-gray'}" style="font-size: 20px;"></i>
            <span style="font-size: 14px; font-weight:500; color: ${isDone ? 'var(--gray-text)' : 'var(--text-dark)'}; text-decoration: ${isDone ? 'line-through' : 'none'};">${item}</span>
        </div>`;
    });
    
    document.getElementById('modul-modal-list').innerHTML = listHTML;
    openModal('modul-modal');
}

function toggleModulItem(modulId, itemIdx, el) {
    const m = eduModules.find(x => x.id === modulId);
    let isDone = el.querySelector('i').classList.contains('fa-solid');
    
    if(isDone) {
        m.completed--;
        el.querySelector('i').className = 'fa-regular fa-circle text-gray';
        el.querySelector('span').style.color = 'var(--text-dark)';
        el.querySelector('span').style.textDecoration = 'none';
    } else {
        m.completed++;
        el.querySelector('i').className = 'fa-solid fa-circle-check text-green';
        el.querySelector('span').style.color = 'var(--gray-text)';
        el.querySelector('span').style.textDecoration = 'line-through';
    }
    
    document.getElementById('modul-modal-progress-text').innerText = `${m.completed}/${m.total} Selesai`;
    let perc = Math.round((m.completed/m.total)*100);
    document.getElementById('modul-modal-progress-bar').style.width = perc + '%';
    
    renderEdu();
}