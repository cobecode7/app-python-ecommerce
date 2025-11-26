# E-commerce API

A FastAPI-based e-commerce application with authentication, shopping cart, and order management.

## Features

- User registration and authentication
- Product catalog management
- Shopping cart functionality
- Order processing
- Modern API with FastAPI
- SQLModel for database management
- JWT-based authentication

## Requirements

- Python 3.8+
- pip

## Installation

1. Clone the repository
2. Install dependencies:

```bash
pip install -r requirements.txt
```

Or using the `--break-system-packages` flag if needed:

```bash
pip install -r requirements.txt --break-system-packages
```

## Running the Application

### Method 1: Using uvicorn directly

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Method 2: Using the run script

```bash
python run.py
```

## API Endpoints

- `GET /` - Root endpoint
- `GET /docs` - Interactive API documentation (Swagger UI)
- `POST /api/register` - User registration
- `POST /api/login` - User login
- `GET /api/users/me` - Get current user info
- `GET /api/products` - Get all products
- `POST /api/cart/items` - Add item to cart
- `GET /api/cart` - Get user's cart
- `DELETE /api/cart/items/{item_id}` - Remove item from cart
- `PUT /api/cart/items/{item_id}` - Update cart item quantity
- `POST /api/orders` - Create order from cart
- `GET /api/orders` - Get user's orders
- `GET /api/orders/{order_id}` - Get specific order

## Database

The application uses SQLite database stored in `database.db` file. The database will be created automatically when the application starts.

## License

This project is open source.