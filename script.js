// Harga Produk (Simulasi)
const products = [
    { id: 'p1', name: 'Daging Sapi Premium (Wagyu)', price: 150000, img: 'prod_beef_1780710549693.png', category: 'Hasil Ternak', unit: 'Kg' },
    { id: 'p2', name: 'Susu Sapi Segar', price: 25000, img: 'prod_milk_1780710562625.png', category: 'Hasil Ternak', unit: 'Liter' },
    { id: 'p3', name: 'Pakan Konsentrat 50Kg', price: 250000, img: 'prod_feed_1780710571200.png', category: 'Pakan & Nutrisi', unit: 'Sak' },
    { id: 'p4', name: 'Multivitamin Cair', price: 85000, img: 'prod_vitamin_1780710581453.png', category: 'Vitamin & Obat', unit: 'Botol' }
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
    
    alert('Pembayaran Berhasil! Pesanan Anda sedang dikemas.');
    
    // Reset tab dan tampilkan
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

// Fitur Chat Dokter
function sendMessage() {
    const input = document.getElementById('chat-input');
    if (!input) return;
    const message = input.value.trim();
    if (!message) return;

    const chatBox = document.getElementById('chat-box');

    // Buat elemen bubble user
    const userHTML = `
        <div style="display: flex; gap: 10px; max-width: 85%; align-self: flex-end;">
            <div style="background: var(--blue-primary); padding: 12px 16px; border-radius: 16px 16px 0 16px; box-shadow: var(--shadow-sm);">
                <p style="font-size: 14px; color: white; margin: 0; line-height: 1.5;">${message}</p>
                <span style="font-size: 10px; color: rgba(255,255,255,0.7); margin-top: 5px; display: block; text-align: right;">Baru saja</span>
            </div>
        </div>
    `;
    
    // Tambahkan ke chatbox sebelum spacer
    const spacer = chatBox.lastElementChild;
    spacer.insertAdjacentHTML('beforebegin', userHTML);
    input.value = '';
    
    // Scroll ke bawah
    chatBox.scrollTop = chatBox.scrollHeight;

    // Tampilkan indikator mengetik
    const typingId = 'typing-' + Date.now();
    const typingHTML = `
        <div id="${typingId}" style="display: flex; gap: 10px; max-width: 85%;">
            <img src="https://images.unsplash.com/photo-1612349317150-e410f624c427?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80" alt="Drh" style="width: 30px; height: 30px; border-radius: 50%; object-fit: cover; align-self: flex-end;">
            <div style="background: white; padding: 12px 16px; border-radius: 16px 16px 16px 0; border: 1px solid #e2e8f0; display: flex; align-items: center;">
                <p style="font-size: 12px; color: #94a3b8; margin: 0; font-style: italic;">Sedang mengetik...</p>
            </div>
        </div>
    `;
    spacer.insertAdjacentHTML('beforebegin', typingHTML);
    chatBox.scrollTop = chatBox.scrollHeight;

    // Balasan otomatis dari dokter setelah 2 detik
    setTimeout(() => {
        // Hapus indikator mengetik
        const typingElement = document.getElementById(typingId);
        if (typingElement) typingElement.remove();

        const replyList = [
            "Baik, tolong pisahkan sapi tersebut ke kandang karantina untuk mencegah penularan jika itu gejala PMK.",
            "Saya akan segera ke peternakan Anda. Tolong siapkan air bersih dan biarkan kandang tetap terbuka untuk sirkulasi udara.",
            "Tolong periksa apakah ada luka melepuh di area mulut dan kukunya? Segera fotokan ke saya.",
            "Sementara berikan vitamin B-kompleks dan pastikan ia tetap minum air yang cukup."
        ];
        
        // Pilih balasan acak
        const replyText = replyList[Math.floor(Math.random() * replyList.length)];

        const doctorHTML = `
            <div style="display: flex; gap: 10px; max-width: 85%;">
                <img src="https://images.unsplash.com/photo-1612349317150-e410f624c427?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80" alt="Drh" style="width: 30px; height: 30px; border-radius: 50%; object-fit: cover; align-self: flex-end;">
                <div style="background: white; padding: 12px 16px; border-radius: 16px 16px 16px 0; box-shadow: var(--shadow-sm); border: 1px solid #e2e8f0;">
                    <p style="font-size: 14px; color: var(--text-dark); margin: 0; line-height: 1.5;">${replyText}</p>
                    <span style="font-size: 10px; color: #94a3b8; margin-top: 5px; display: block;">Baru saja</span>
                </div>
            </div>
        `;
        
        spacer.insertAdjacentHTML('beforebegin', doctorHTML);
        chatBox.scrollTop = chatBox.scrollHeight;
    }, 2000);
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
});