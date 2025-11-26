#!/usr/bin/env python3
"""
API Testing Script for E-commerce API
This script tests the main functionality of the e-commerce API
"""
import requests
import json
import time

BASE_URL = "http://127.0.0.1:8000"

def test_api():
    print("Testing E-commerce API...")
    print("="*50)
    
    # Test 1: Get products
    print("\n1. Testing products endpoint...")
    response = requests.get(f"{BASE_URL}/api/products")
    if response.status_code == 200:
        products = response.json()
        print(f"   ✓ Products endpoint: {len(products)} products found")
        for product in products:
            print(f"     - {product['name']}: ${product['price']}")
    else:
        print(f"   ✗ Failed to get products: {response.status_code}")
        return False

    # Test 2: Register a user
    print("\n2. Testing user registration...")
    user_data = {
        "username": "testuser_" + str(int(time.time())),
        "password": "testpassword123"
    }
    response = requests.post(f"{BASE_URL}/api/register", json=user_data)
    if response.status_code == 200:
        user = response.json()
        print(f"   ✓ User registered successfully: {user['username']}")
    else:
        print(f"   ✗ Failed to register user: {response.status_code}, {response.text}")
        return False

    # Test 3: Login
    print("\n3. Testing user login...")
    login_data = {
        "username": user_data["username"],  # Use the dynamically generated username
        "password": "testpassword123"
    }
    response = requests.post(f"{BASE_URL}/api/login", json=login_data)
    if response.status_code == 200:
        token_data = response.json()
        access_token = token_data["access_token"]
        print(f"   ✓ User logged in successfully, token type: {token_data['token_type']}")
    else:
        print(f"   ✗ Failed to login: {response.status_code}, {response.text}")
        return False

    # Test 4: Get user profile
    print("\n4. Testing user profile endpoint...")
    headers = {"Authorization": f"Bearer {access_token}"}
    response = requests.get(f"{BASE_URL}/api/users/me", headers=headers)
    if response.status_code == 200:
        user = response.json()
        print(f"   ✓ User profile retrieved: {user['username']}")
    else:
        print(f"   ✗ Failed to get user profile: {response.status_code}")
        return False

    # Test 5: Add item to cart
    print("\n5. Testing add item to cart...")
    cart_item_data = {
        "product_id": 1,
        "quantity": 2
    }
    response = requests.post(f"{BASE_URL}/api/cart/items", headers=headers, json=cart_item_data)
    if response.status_code == 200:
        cart_item = response.json()
        print(f"   ✓ Item added to cart: Product ID {cart_item['product_id']}, Quantity {cart_item['quantity']}")
    else:
        print(f"   ✗ Failed to add item to cart: {response.status_code}, {response.text}")
        return False

    # Test 6: Get user cart
    print("\n6. Testing get user cart...")
    response = requests.get(f"{BASE_URL}/api/cart", headers=headers)
    if response.status_code == 200:
        cart = response.json()
        print(f"   ✓ Cart retrieved with {len(cart['cart_items'])} items")
        for item in cart['cart_items']:
            print(f"     - Product {item['product_id']}: {item['quantity']} x ${item['product']['price']} = ${item['quantity'] * item['product']['price']}")
    else:
        print(f"   ✗ Failed to get cart: {response.status_code}")
        return False

    # Test 7: Create an order
    print("\n7. Testing create order from cart...")
    response = requests.post(f"{BASE_URL}/api/orders", headers=headers)
    if response.status_code == 200:
        order = response.json()
        print(f"   ✓ Order created successfully: ID {order['id']}, Total: ${order['total_amount']}")
    else:
        print(f"   ✗ Failed to create order: {response.status_code}, {response.text}")
        return False

    # Test 8: Get user orders
    print("\n8. Testing get user orders...")
    response = requests.get(f"{BASE_URL}/api/orders", headers=headers)
    if response.status_code == 200:
        orders = response.json()
        print(f"   ✓ Found {len(orders)} orders")
        for order in orders:
            print(f"     - Order ID {order['id']}: ${order['total_amount']}")
    else:
        print(f"   ✗ Failed to get orders: {response.status_code}")
        return False

    print("\n" + "="*50)
    print("✓ All tests passed! The API is working correctly.")
    return True

def main():
    print("Waiting for server to start...")
    time.sleep(5)  # Wait for server to start
    
    try:
        success = test_api()
        if success:
            print("\n🎉 API is fully functional and ready to use!")
        else:
            print("\n❌ Some tests failed.")
    except Exception as e:
        print(f"\n❌ Error during testing: {e}")

if __name__ == "__main__":
    main()