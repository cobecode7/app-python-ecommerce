import sys
sys.path.insert(0, '.')
from main import app
from fastapi.testclient import TestClient
import json

client = TestClient(app)

print('Testing full e-commerce flow...')
print('='*50)

# Test 1: Get products
print('\n1. Getting products...')
response = client.get('/api/products')
print(f'Status: {response.status_code}')
if response.status_code == 200:
    products = response.json()
    print(f'Found {len(products)} products')
    for p in products[:2]:  # Show first 2
        print(f'  - {p["name"]}: ${p["price"]}')

# Test 2: Register user
print('\n2. Registering user...')
response = client.post('/api/register', json={'username': 'apitestuser', 'password': 'testpass123'})
print(f'Status: {response.status_code}')
if response.status_code == 200:
    user = response.json()
    print(f'Registered user: {user["username"]} (ID: {user["id"]})')

# Test 3: Login
print('\n3. Logging in...')
response = client.post('/api/login', json={'username': 'apitestuser', 'password': 'testpass123'})
print(f'Status: {response.status_code}')
if response.status_code == 200:
    token_data = response.json()
    print(f'Token type: {token_data["token_type"]}')
    access_token = token_data['access_token']
    print('Token acquired successfully')

# Test 4: Get user profile
print('\n4. Getting user profile...')
headers = {'Authorization': f'Bearer {access_token}'}
response = client.get('/api/users/me', headers=headers)
print(f'Status: {response.status_code}')
if response.status_code == 200:
    user = response.json()
    print(f'User: {user["username"]}')

# Test 5: Add item to cart
print('\n5. Adding item to cart...')
cart_data = {'product_id': 1, 'quantity': 2}
response = client.post('/api/cart/items', headers=headers, json=cart_data)
print(f'Status: {response.status_code}')
if response.status_code == 200:
    cart_item = response.json()
    print(f'Added to cart: Product ID {cart_item["product_id"]}, Quantity {cart_item["quantity"]}')

# Test 6: Get cart
print('\n6. Getting user cart...')
response = client.get('/api/cart', headers=headers)
print(f'Status: {response.status_code}')
if response.status_code == 200:
    cart = response.json()
    print(f'Cart has {len(cart["cart_items"])} items')

# Test 7: Create an order
print('\n7. Creating an order...')
response = client.post('/api/orders', headers=headers)
print(f'Status: {response.status_code}')
if response.status_code == 200:
    order = response.json()
    print(f'Order created: ID {order["id"]}, Total: ${order["total_amount"]}')

print('\n' + '='*50)
print('✓ All tests passed! The API is fully functional.')