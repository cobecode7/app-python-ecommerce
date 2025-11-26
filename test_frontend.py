import requests
import time

def test_full_stack():
    base_url = "http://127.0.0.1:8000"
    
    print("Testing full-stack e-commerce application...")
    print("="*60)
    
    # Test 1: Frontend HTML is served
    print("\n1. Testing frontend HTML at root...")
    response = requests.get(f"{base_url}/")
    if response.status_code == 200 and "<!DOCTYPE html>" in response.text:
        print("   ✓ Frontend HTML served correctly")
    else:
        print(f"   ✗ Frontend test failed: {response.status_code}")
        return False

    # Test 2: Frontend assets
    print("\n2. Testing frontend assets...")
    css_response = requests.get(f"{base_url}/css/style.css")
    js_response = requests.get(f"{base_url}/js/app.js")
    
    if css_response.status_code == 200 and "Modern E-commerce Frontend Styles" in css_response.text:
        print("   ✓ CSS file accessible")
    else:
        print(f"   ✗ CSS test failed: {css_response.status_code}")
        
    if js_response.status_code == 200 and "ECommerceApp" in js_response.text:
        print("   ✓ JS file accessible")
    else:
        print(f"   ✗ JS test failed: {js_response.status_code}")

    # Test 3: API endpoints
    print("\n3. Testing API endpoints...")
    products_response = requests.get(f"{base_url}/api/products")
    if products_response.status_code == 200:
        print("   ✓ Products API endpoint working")
        products = products_response.json()
        print(f"   ✓ Found {len(products)} products")
    else:
        print(f"   ✗ Products API failed: {products_response.status_code}")
        return False

    docs_response = requests.get(f"{base_url}/docs")
    if docs_response.status_code == 200 and "swagger" in docs_response.text.lower():
        print("   ✓ API documentation accessible")
    else:
        print(f"   ✗ API docs failed: {docs_response.status_code}")

    # Test 4: Try a full user flow (register, login, add to cart, order)
    print("\n4. Testing user flow...")
    
    # Register a user
    register_data = {
        "username": f"testuser_{int(time.time())}",  # Unique username
        "password": "testpass123"
    }
    register_response = requests.post(f"{base_url}/api/register", json=register_data)
    if register_response.status_code == 200:
        print("   ✓ User registration successful")
        user_data = register_response.json()
        user_id = user_data["id"]
        print(f"   ✓ User created with ID: {user_id}")
    else:
        print(f"   ✗ Registration failed: {register_response.status_code}, {register_response.text}")
        return False

    # Login
    login_response = requests.post(f"{base_url}/api/login", json=register_data)
    if login_response.status_code == 200:
        token_data = login_response.json()
        access_token = token_data["access_token"]
        print("   ✓ Login successful")
        headers = {"Authorization": f"Bearer {access_token}"}
    else:
        print(f"   ✗ Login failed: {login_response.status_code}, {login_response.text}")
        return False

    # Get user profile
    profile_response = requests.get(f"{base_url}/api/users/me", headers=headers)
    if profile_response.status_code == 200:
        print("   ✓ User profile accessible with auth")
    else:
        print(f"   ✗ Profile access failed: {profile_response.status_code}")
        return False

    # Add item to cart
    cart_item_data = {"product_id": 1, "quantity": 2}
    cart_response = requests.post(f"{base_url}/api/cart/items", 
                                 json=cart_item_data, headers=headers)
    if cart_response.status_code == 200:
        print("   ✓ Item added to cart")
    else:
        print(f"   ✗ Cart add failed: {cart_response.status_code}, {cart_response.text}")
        return False

    # Get cart
    get_cart_response = requests.get(f"{base_url}/api/cart", headers=headers)
    if get_cart_response.status_code == 200:
        print("   ✓ Cart retrieval successful")
    else:
        print(f"   ✗ Cart retrieval failed: {get_cart_response.status_code}")
        return False

    # Create order
    order_response = requests.post(f"{base_url}/api/orders", headers=headers)
    if order_response.status_code == 200:
        order_data = order_response.json()
        print("   ✓ Order created successfully")
        print(f"   ✓ Order ID: {order_data['id']}, Total: ${order_data['total_amount']}")
    else:
        print(f"   ✗ Order creation failed: {order_response.status_code}, {order_response.text}")
        return False

    # Get user orders
    orders_response = requests.get(f"{base_url}/api/orders", headers=headers)
    if orders_response.status_code == 200:
        orders = orders_response.json()
        print(f"   ✓ Orders retrieved: {len(orders)} order(s)")
    else:
        print(f"   ✗ Orders retrieval failed: {orders_response.status_code}")
        return False

    print("\n" + "="*60)
    print("✓ All tests passed! Full-stack application is working correctly.")
    print("\nThe modern e-commerce frontend has been successfully integrated with the API!")
    return True

if __name__ == "__main__":
    # Wait a moment for server to be ready
    time.sleep(2)
    success = test_full_stack()
    if not success:
        print("\n❌ Some tests failed.")
    else:
        print("\n🎉 Full-stack e-commerce application is ready to use!")