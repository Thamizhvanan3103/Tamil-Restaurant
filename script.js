
const defaultMenuItems = [
  { id: 1, name: 'Idly', price: 30, image: './assets/idly.jpg' }, 
  { id: 2, name: 'Puttu', price: 40, image: './assets/puttu.jpg' }, 
  { id: 3, name: 'Dosai', price: 50, image: './assets/dosa.jpg' }, 
  { id: 4, name: 'Vada', price: 30, image: './assets/vada.jpg' }, 
  { id: 5, name: 'Poori', price: 35, image: './assets/poori.jpg' }, 
  { id: 6, name: 'Coffee', price: 25, image: './assets/coffee.jpg' }, 
  { id: 7, name: 'Pazham pori', price: 35, image: './assets/pazhampori.jpg' } 
];


let menuItems = [];
let cart = [];
let salesData = [];


function loadData() {
    const savedMenu = localStorage.getItem('menuItems');
    const savedCart = localStorage.getItem('cart');
    const savedSales = localStorage.getItem('salesData');
    
    menuItems = savedMenu ? JSON.parse(savedMenu) : defaultMenuItems;
    cart = savedCart ? JSON.parse(savedCart) : [];
    salesData = savedSales ? JSON.parse(savedSales) : [];
    
    
    if (!savedMenu) {
        localStorage.setItem('menuItems', JSON.stringify(menuItems));
    }
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('menuItems', JSON.stringify(menuItems));
    localStorage.setItem('cart', JSON.stringify(cart));
    localStorage.setItem('salesData', JSON.stringify(salesData));
}

// Navigation
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const section = btn.dataset.section;
        showSection(section);
    });
});

function showSection(sectionName) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.getElementById(`${sectionName}-section`).classList.add('active');
    document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');
    
    if (sectionName === 'menu') {
        renderMenu();
    } else if (sectionName === 'cart') {
        renderCart();
    } else if (sectionName === 'manage') {
        renderManageMenu();
    } else if (sectionName === 'reports') {
        //  Reports will be generated on demand
    }
}

// Render Menu
function renderMenu() {
    const menuGrid = document.getElementById('menu-grid');
    menuGrid.innerHTML = '';
    
    menuItems.forEach(item => {
        const menuItem = document.createElement('div');
        menuItem.className = 'menu-item';
        menuItem.innerHTML = `
             <img src="${item.image}" alt="${item.name}" class="menu-item-image">
             <div class="menu-item-info">
                 <div class="menu-item-name">${item.name}</div>
                 <div class="menu-item-price">₹${item.price.toFixed(2)}</div>
             </div>
        `;
        menuItem.addEventListener('click', () => addToCart(item.id));
        menuGrid.appendChild(menuItem);
    });
}



// Cart Functions
function addToCart(itemId) {
    const item = menuItems.find(i => i.id === itemId);
    if (!item) return;
    
    const existingItem = cart.find(c => c.id === itemId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...item, quantity: 1 });
    }
    
    saveData();
    updateCartCount();
    renderCart();
    
    // Show notification
    showNotification(`${item.name} added to cart!`);
}

function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    saveData();
    updateCartCount();
    renderCart();
}

function updateQuantity(itemId, change) {
    const item = cart.find(c => c.id === itemId);
    if (!item) return;
    
    item.quantity += change;
    if (item.quantity <= 0) {
        removeFromCart(itemId);
    } else {
        saveData();
        renderCart();
    }
}

function clearCart() {
    if (cart.length === 0) return;
    if (confirm('Are you sure you want to clear the cart?')) {
        cart = [];
        saveData();
        updateCartCount();
        renderCart();
    }
}

function renderCart() {
    const cartItems = document.getElementById('cart-items');
    const totalEl = document.getElementById('total');
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        totalEl.textContent = '₹0.00';
        return;
    }
    
    cartItems.innerHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₹${item.price.toFixed(2)} × ${item.quantity} = ₹${itemTotal.toFixed(2)}</div>
            </div>
            <div class="cart-item-controls">
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span class="quantity">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                </div>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
        `;
        cartItems.appendChild(cartItem);
    });
    
    totalEl.textContent = `₹${total.toFixed(2)}`;
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').textContent = count;
}

// Billing Functions
function calculateBill() {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    return { total };
}

// Print Bill
document.getElementById('print-bill').addEventListener('click', () => {
    if (cart.length === 0) {
        alert('Cart is empty!');
        return;
    }
    
    const bill = calculateBill();
    const billContent = generateBillHTML(bill);
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(billContent);
    printWindow.document.close();
    printWindow.print();
});

function generateBillHTML(bill) {
    const date = new Date().toLocaleString();
    let itemsHTML = '';
    cart.forEach(item => {
        itemsHTML += `
            <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>₹${item.price.toFixed(2)}</td>
                <td>₹${(item.price * item.quantity).toFixed(2)}</td>
            </tr>
        `;
    });
    
    return `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Bill</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                .bill-header { text-align: center; margin-bottom: 30px; }
                .bill-header h1 { color: #667eea; }
                table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
                th { background: #667eea; color: white; }
                .bill-summary { float: right; margin-top: 20px; }
                .summary-row { display: flex; justify-content: space-between; width: 300px; margin-bottom: 10px; }
                .total { font-weight: bold; font-size: 1.2em; border-top: 2px solid #333; padding-top: 10px; }
            </style>
        </head>
        <body>
            <div class="bill-header">
                <h1>🍽️ Restaurant Bill</h1>
                <p>Date: ${date}</p>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Item</th>
                        <th>Quantity</th>
                        <th>Price</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemsHTML}
                </tbody>
            </table>
            <div class="bill-summary">
                <div class="summary-row total">
                    <span>Total:</span>
                    <span>₹${bill.total.toFixed(2)}</span>
                </div>
            </div>
        </body>
        </html>
    `;
}

// Pay Now with QR Code
document.getElementById('pay-now').addEventListener('click', () => {
    if (cart.length === 0) {
        alert('Cart is empty!');
        return;
    }
    
    const bill = calculateBill();
    showQRCode(bill.total);
});

function showQRCode(amount) {
    const modal = document.getElementById('qr-modal');
    const qrCodeDiv = document.getElementById('qr-code');
    const qrAmount = document.getElementById('qr-amount');
    
    qrAmount.textContent = amount.toFixed(2);
    modal.style.display = 'block';
    
    // Generate QR Code
    // Using a simple QR code API or library
    // For demo purposes, we'll create a simple visual QR code
    qrCodeDiv.innerHTML = '';
    
    // Create QR code using qrcode.js library (we'll load it via CDN)
    if (typeof QRCode !== 'undefined') {
        new QRCode(qrCodeDiv, {
            text: `upi://pay?pa=restaurant@upi&pn=Restaurant&am=${amount}&cu=INR`,
            width: 250,
            height: 250
        });
    } else {
        // Fallback: Create a simple visual representation
        qrCodeDiv.innerHTML = `
            <div style="width: 250px; height: 250px; background: repeating-linear-gradient(
                0deg,
                #000 0px, #000 10px,
                #fff 10px, #fff 20px
            ), repeating-linear-gradient(
                90deg,
                #000 0px, #000 10px,
                #fff 10px, #fff 20px
            ); border-radius: 10px; display: flex; align-items: center; justify-content: center; color: #667eea; font-weight: bold;">
                <div style="text-align: center; background: white; padding: 20px; border-radius: 10px;">
                    <div style="font-size: 24px; margin-bottom: 10px;">₹${amount.toFixed(2)}</div>
                    <div style="font-size: 14px;">Scan to Pay</div>
                </div>
            </div>
        `;
    }
    
    // Record sale
    recordSale(amount);
}

// Close modal
document.querySelector('.close').addEventListener('click', () => {
    document.getElementById('qr-modal').style.display = 'none';
});

window.addEventListener('click', (e) => {
    const modal = document.getElementById('qr-modal');
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});

// Record Sale
function recordSale(amount) {
    const sale = {
        id: Date.now(),
        date: new Date().toISOString(),
        items: [...cart],
        amount: amount,
        timestamp: new Date()
    };
    
    salesData.push(sale);
    saveData();
    
    // Clear cart after payment
    setTimeout(() => {
        cart = [];
        saveData();
        updateCartCount();
        renderCart();
        document.getElementById('qr-modal').style.display = 'none';
        showNotification('Payment successful! Cart cleared.');
    }, 2000);
}

// Menu Management
document.getElementById('menu-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const id = document.getElementById('item-id').value;
    const name = document.getElementById('item-name').value;
    const price = parseFloat(document.getElementById('item-price').value);
    const image = document.getElementById('item-image').value || `https://via.placeholder.com/400x300?text=${name}`;
    
    if (id) {
        // Update existing item
        const index = menuItems.findIndex(item => item.id === parseInt(id));
        if (index !== -1) {
            menuItems[index] = { id: parseInt(id), name, price, image };
        }
    } else {
        // Add new item
        const newId = menuItems.length > 0 ? Math.max(...menuItems.map(i => i.id)) + 1 : 1;
        menuItems.push({ id: newId, name, price, image });
    }
    
    saveData();
    renderManageMenu();
    document.getElementById('menu-form').reset();
    document.getElementById('item-id').value = '';
    showNotification('Menu item saved!');
});

document.getElementById('reset-form').addEventListener('click', () => {
    document.getElementById('menu-form').reset();
    document.getElementById('item-id').value = '';
});

function renderManageMenu() {
    const manageList = document.getElementById('manage-menu-list');
    manageList.innerHTML = '';
    
    menuItems.forEach(item => {
        const manageItem = document.createElement('div');
        manageItem.className = 'manage-item';
        manageItem.innerHTML = `
            <div class="manage-item-info">
                <div class="manage-item-name">${item.name}</div>
                <div class="manage-item-price">₹${item.price.toFixed(2)}</div>
            </div>
            <div class="manage-item-actions">
                <button class="btn-edit" onclick="editMenuItem(${item.id})">Edit</button>
                <button class="btn-delete" onclick="deleteMenuItem(${item.id})">Delete</button>
            </div>
        `;
        manageList.appendChild(manageItem);
    });
}

function editMenuItem(id) {
    const item = menuItems.find(i => i.id === id);
    if (!item) return;
    
    document.getElementById('item-id').value = item.id;
    document.getElementById('item-name').value = item.name;
    document.getElementById('item-price').value = item.price;
    document.getElementById('item-image').value = item.image;
    
    document.getElementById('menu-form').scrollIntoView({ behavior: 'smooth' });
}

function deleteMenuItem(id) {
    if (confirm('Are you sure you want to delete this item?')) {
        menuItems = menuItems.filter(item => item.id !== id);
        saveData();
        renderManageMenu();
        renderMenu();
        showNotification('Item deleted!');
    }
}

// Sales Report
document.getElementById('generate-report').addEventListener('click', () => {
    const monthInput = document.getElementById('report-month').value;
    if (!monthInput) {
        alert('Please select a month');
        return;
    }
    
    generateReport(monthInput);
});

function generateReport(monthInput) {
    const [year, month] = monthInput.split('-').map(Number);
    const reportContent = document.getElementById('report-content');
    
    // Filter sales for the selected month
    const monthSales = salesData.filter(sale => {
        const saleDate = new Date(sale.date);
        return saleDate.getFullYear() === year && saleDate.getMonth() === month - 1;
    });
    
    if (monthSales.length === 0) {
        reportContent.innerHTML = '<p>No sales data found for the selected month.</p>';
        return;
    }
    
    // Calculate statistics
    const totalSales = monthSales.reduce((sum, sale) => sum + sale.amount, 0);
    const totalOrders = monthSales.length;
    const averageOrder = totalSales / totalOrders;
    
    // Get item-wise sales
    const itemSales = {};
    monthSales.forEach(sale => {
        sale.items.forEach(item => {
            if (!itemSales[item.name]) {
                itemSales[item.name] = { quantity: 0, revenue: 0 };
            }
            itemSales[item.name].quantity += item.quantity;
            itemSales[item.name].revenue += item.price * item.quantity;
        });
    });
    
    // Generate report HTML
    let itemsTable = '';
    Object.entries(itemSales).forEach(([name, data]) => {
        itemsTable += `
            <tr>
                <td>${name}</td>
                <td>${data.quantity}</td>
                <td>₹${data.revenue.toFixed(2)}</td>
            </tr>
        `;
    });
    
    let salesTable = '';
    monthSales.forEach(sale => {
        const date = new Date(sale.date).toLocaleDateString();
        salesTable += `
            <tr>
                <td>${date}</td>
                <td>${sale.items.length} items</td>
                <td>₹${sale.amount.toFixed(2)}</td>
            </tr>
        `;
    });
    
    reportContent.innerHTML = `
        <div class="report-summary">
            <div class="summary-card">
                <h3>Total Sales</h3>
                <p>₹${totalSales.toFixed(2)}</p>
            </div>
            <div class="summary-card">
                <h3>Total Orders</h3>
                <p>${totalOrders}</p>
            </div>
            <div class="summary-card">
                <h3>Average Order</h3>
                <p>₹${averageOrder.toFixed(2)}</p>
            </div>
        </div>
        <h3 style="margin-top: 30px; margin-bottom: 15px;">Item-wise Sales</h3>
        <table class="report-table">
            <thead>
                <tr>
                    <th>Item</th>
                    <th>Quantity Sold</th>
                    <th>Revenue</th>
                </tr>
            </thead>
            <tbody>
                ${itemsTable}
            </tbody>
        </table>
        <h3 style="margin-top: 30px; margin-bottom: 15px;">Daily Sales</h3>
        <table class="report-table">
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Amount</th>
                </tr>
            </thead>
            <tbody>
                ${salesTable}
            </tbody>
        </table>
    `;
}

// Notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #667eea;
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(400px); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Load QR Code library
const qrScript = document.createElement('script');
qrScript.src = 'https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js';
document.head.appendChild(qrScript);

// Initialize app
loadData();
renderMenu();
updateCartCount();

