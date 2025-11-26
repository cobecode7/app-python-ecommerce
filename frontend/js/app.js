// Modern E-commerce Frontend Application
class ECommerceApp {
    constructor() {
        this.token = localStorage.getItem('token');
        this.currentUser = JSON.parse(localStorage.getItem('currentUser') || null);
        this.cart = JSON.parse(localStorage.getItem('cart') || '[]');
        this.currentPage = 'home';
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateUI();
        this.loadProducts();
        this.loadCart();
        this.checkAuthStatus();
    }

    setupEventListeners() {
        // Navigation
        document.getElementById('home-link')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showPage('home');
        });
        
        document.getElementById('products-link')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showPage('products');
            this.loadProducts();
        });
        
        document.getElementById('cart-link')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showPage('cart');
            this.loadCart();
        });
        
        document.getElementById('orders-link')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showPage('orders');
            this.loadOrders();
        });

        document.getElementById('view-products-btn')?.addEventListener('click', () => {
            this.showPage('products');
            this.loadProducts();
        });

        // Auth
        document.getElementById('auth-btn')?.addEventListener('click', () => {
            document.getElementById('authModal').classList.add('show');
            document.body.style.overflow = 'hidden';
        });

        document.getElementById('switch-auth-mode')?.addEventListener('click', () => {
            const isLogin = document.querySelector('#authForm .btn-primary').textContent === 'Login';
            const switchBtn = document.getElementById('switch-auth-mode');
            const submitBtn = document.querySelector('#authForm .btn-primary');
            
            if (isLogin) {
                switchBtn.textContent = 'Already have an account? Login';
                submitBtn.textContent = 'Register';
            } else {
                switchBtn.textContent = 'Need an account? Register';
                submitBtn.textContent = 'Login';
            }
        });

        document.getElementById('authForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAuth();
        });

        // Cart
        document.getElementById('checkout-btn')?.addEventListener('click', () => {
            this.checkout();
        });

        // Close modal when clicking outside
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal();
            }
        });
    }

    async handleAuth() {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const isLogin = document.querySelector('#authForm .btn-primary').textContent === 'Login';

        try {
            if (isLogin) {
                await this.login(username, password);
            } else {
                await this.register(username, password);
            }
            this.closeModal();
            this.checkAuthStatus();
            this.updateUI();
        } catch (error) {
            alert(error.message || 'Authentication failed');
        }
    }

    async login(username, password) {
        const response = await apiRequest('/api/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Login failed');
        }

        const data = await response.json();
        this.token = data.access_token;
        this.currentUser = { username };

        localStorage.setItem('token', this.token);
        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
    }

    async register(username, password) {
        const response = await apiRequest('/api/register', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Registration failed');
        }

        const data = await response.json();
        this.currentUser = { username, id: data.id };
        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
    }

    async loadProducts() {
        try {
            const response = await apiRequest('/api/products');
            const products = await response.json();
            this.displayProducts(products);
        } catch (error) {
            console.error('Error loading products:', error);
        }
    }

    displayProducts(products) {
        const container = document.getElementById('products-container');
        if (!container) return;

        container.innerHTML = products.map(product => `
            <div class="col-lg-4 col-md-6 mb-4">
                <div class="card product-card h-100">
                    <img src="${product.imageUrl || '/api/placeholder/300/200'}" 
                         class="card-img-top product-image" 
                         alt="${product.name}"
                         onerror="this.src='https://placehold.co/300x200?text=Product+Image'">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title product-title">${product.name}</h5>
                        <p class="card-text text-muted">$${product.price.toFixed(2)}</p>
                        <button class="btn btn-primary mt-auto" onclick="app.addToCart(${product.id}, '${product.name}', ${product.price})">
                            <i class="bi bi-cart-plus"></i> Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    addToCart(productId, productName, price) {
        if (!this.token) {
            alert('Please login to add items to cart');
            return;
        }

        const existingItem = this.cart.find(item => item.id === productId);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                id: productId,
                name: productName,
                price: price,
                quantity: 1
            });
        }

        this.updateCart();
    }

    async loadCart() {
        // Frontend cart for guest users or sync with backend if authenticated
        if (this.token) {
            try {
                const response = await apiRequest('/api/cart');

                if (response.ok) {
                    const cartData = await response.json();
                    // Process backend cart data
                    this.displayCart(cartData.cart_items || []);
                    return;
                }
            } catch (error) {
                console.error('Error loading cart from server:', error);
            }
        }

        this.displayCart(this.cart);
    }

    displayCart(items) {
        const container = document.getElementById('cart-items');
        const summary = document.getElementById('cart-summary');
        const totalElement = document.getElementById('cart-total');
        const checkoutBtn = document.getElementById('checkout-btn');

        if (!container) return;

        if (items.length === 0) {
            container.innerHTML = `
                <div class="text-center py-5">
                    <i class="bi bi-cart-x text-muted" style="font-size: 4rem;"></i>
                    <h4 class="mt-3">Your cart is empty</h4>
                    <p class="text-muted">Add some products to your cart</p>
                    <button class="btn btn-primary" onclick="app.showPage('products')">
                        Browse Products
                    </button>
                </div>
            `;
            summary.classList.add('d-none');
            return;
        }

        let total = 0;
        container.innerHTML = items.map(item => {
            const itemTotal = item.product ? item.product.price * item.quantity : item.price * item.quantity;
            total += itemTotal;
            
            return `
                <div class="cart-item">
                    <img src="${item.product?.imageUrl || '/api/placeholder/80/80'}" 
                         class="cart-item-image" 
                         alt="${item.product?.name || item.name}"
                         onerror="this.src='https://placehold.co/80x80?text=Item'">
                    <div class="cart-item-details flex-grow-1">
                        <h5 class="cart-item-title">${item.product?.name || item.name}</h5>
                        <p class="cart-item-price">$${item.product?.price.toFixed(2) || item.price.toFixed(2)}</p>
                        <div class="cart-item-quantity">
                            <span class="quantity-btn" onclick="app.updateQuantity(${item.id}, ${item.quantity - 1})">-</span>
                            <input type="number" class="quantity-input" value="${item.quantity}" min="1" 
                                   onchange="app.updateQuantity(${item.id}, this.value)">
                            <span class="quantity-btn" onclick="app.updateQuantity(${item.id}, ${item.quantity + 1})">+</span>
                        </div>
                    </div>
                    <div class="cart-item-total">
                        $${itemTotal.toFixed(2)}
                    </div>
                </div>
            `;
        }).join('');

        if (totalElement) totalElement.textContent = total.toFixed(2);
        summary.classList.remove('d-none');
    }

    updateQuantity(productId, newQuantity) {
        if (newQuantity <= 0) {
            this.removeFromCart(productId);
            return;
        }

        if (this.token) {
            // Update backend cart
            apiRequest('/api/cart/items', {
                method: 'PUT',
                body: JSON.stringify({
                    product_id: productId,
                    quantity: newQuantity
                })
            }).then(response => {
                if (!response.ok) {
                    console.error('Failed to update cart:', response);
                } else {
                    this.loadCart();
                }
            });
        } else {
            // Update frontend cart
            const item = this.cart.find(item => item.id === productId);
            if (item) {
                item.quantity = parseInt(newQuantity);
                this.updateCart();
            }
        }
    }

    removeFromCart(productId) {
        if (this.token) {
            // Remove from backend cart
            apiRequest(`/api/cart/items/${productId}`, {
                method: 'DELETE'
            }).then(response => {
                if (response.ok) {
                    this.loadCart();
                } else {
                    console.error('Failed to remove cart item:', response);
                }
            });
        } else {
            // Remove from frontend cart
            this.cart = this.cart.filter(item => item.id !== productId);
            this.updateCart();
        }
    }

    async checkout() {
        if (!this.token) {
            alert('Please login to checkout');
            return;
        }

        try {
            const response = await apiRequest('/api/orders', {
                method: 'POST'
            });

            if (response.ok) {
                const order = await response.json();
                alert('Order placed successfully!');
                this.cart = [];
                this.updateCart();
                this.showPage('orders');
                this.loadOrders();
            } else {
                const error = await response.json();
                alert(error.detail || 'Checkout failed');
            }
        } catch (error) {
            alert('Checkout failed: ' + error.message);
        }
    }

    async loadOrders() {
        if (!this.token) {
            document.getElementById('orders-container').innerHTML = `
                <div class="alert alert-info">
                    Please login to view your orders
                </div>
            `;
            return;
        }

        try {
            const response = await apiRequest('/api/orders');

            if (response.ok) {
                const orders = await response.json();
                this.displayOrders(orders);
            }
        } catch (error) {
            console.error('Error loading orders:', error);
        }
    }

    displayOrders(orders) {
        const container = document.getElementById('orders-container');
        if (!container) return;

        if (orders.length === 0) {
            container.innerHTML = `
                <div class="text-center py-5">
                    <i class="bi bi-receipt text-muted" style="font-size: 4rem;"></i>
                    <h4 class="mt-3">No orders yet</h4>
                    <p class="text-muted">Your order history will appear here</p>
                    <button class="btn btn-primary" onclick="app.showPage('products')">
                        Start Shopping
                    </button>
                </div>
            `;
            return;
        }

        container.innerHTML = orders.map(order => `
            <div class="card mb-4">
                <div class="card-header">
                    <div class="d-flex justify-content-between align-items-center">
                        <h5 class="mb-0">Order #${order.id}</h5>
                        <span class="text-muted">${new Date(order.order_date).toLocaleDateString()}</span>
                    </div>
                </div>
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-6">
                            <h6>Items:</h6>
                            ${order.order_items.map(item => `
                                <div class="order-item">
                                    <div class="d-flex justify-content-between">
                                        <span>${item.product.name} x ${item.quantity}</span>
                                        <span>$${(item.price_at_order * item.quantity).toFixed(2)}</span>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                        <div class="col-md-6">
                            <div class="card">
                                <div class="card-body">
                                    <h6>Order Summary</h6>
                                    <div class="d-flex justify-content-between">
                                        <strong>Total:</strong>
                                        <strong>$${order.total_amount.toFixed(2)}</strong>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    updateCart() {
        // Update frontend cart storage
        localStorage.setItem('cart', JSON.stringify(this.cart));
        this.updateCartCount();
        
        // If authenticated, sync with backend (simplified for demo)
        if (this.token) {
            // In a real app, you would sync with the backend API
        }
    }

    updateCartCount() {
        const count = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        document.getElementById('cart-count')?.textContent = count;
    }

    showPage(pageName) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.add('d-none');
        });
        
        // Show selected page
        document.getElementById(`${pageName}-page`)?.classList.remove('d-none');
        this.currentPage = pageName;
    }

    closeModal() {
        document.getElementById('authModal').classList.remove('show');
        document.body.style.overflow = 'auto';
    }

    checkAuthStatus() {
        const authBtn = document.getElementById('auth-btn');
        const userInfo = document.getElementById('user-info');
        
        if (this.token && this.currentUser) {
            authBtn.textContent = 'Logout';
            userInfo.textContent = this.currentUser.username;
            
            authBtn.onclick = () => {
                this.logout();
            };
        } else {
            authBtn.textContent = 'Login';
            userInfo.textContent = 'Guest';
            
            authBtn.onclick = () => {
                document.getElementById('authModal').classList.add('show');
                document.body.style.overflow = 'hidden';
            };
        }
    }

    logout() {
        this.token = null;
        this.currentUser = null;
        localStorage.removeItem('token');
        localStorage.removeItem('currentUser');
        
        this.checkAuthStatus();
        this.updateUI();
        this.showPage('home');
    }

    updateUI() {
        this.updateCartCount();
        this.checkAuthStatus();
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new ECommerceApp();
});

// Helper function to make API requests
async function apiRequest(url, options = {}) {
    // For API requests, the API routes remain at their original paths on the same server
    const fullUrl = url;

    const config = {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        }
    };

    // Add auth header if token exists
    if (window.app && window.app.token) {
        config.headers = {
            ...config.headers,
            'Authorization': `Bearer ${window.app.token}`
        };
    }

    return fetch(fullUrl, config);
}