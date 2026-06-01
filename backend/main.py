import os
from flask import Flask, jsonify, request
from flask_cors import CORS
from database import db
import models, crud

def create_app():
    app = Flask(__name__)
    app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv(
         "DATABASE_URL", "sqlite:///:memory:"
    )
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    CORS(app)
    db.init_app(app)

    with app.app_context():
        db.create_all()

    # ── Products ──────────────────────────────────────────────────────────────

    @app.get("/api/products")
    def list_products():
        return jsonify([p.to_dict() for p in crud.get_products()])

    @app.get("/api/products/<int:pid>")
    def get_product(pid):
        p = crud.get_product(pid)
        if not p:
            return jsonify({"detail": "Product not found"}), 404
        return jsonify(p.to_dict())

    @app.post("/api/products")
    def create_product():
        data = request.get_json()
        if not data:
            return jsonify({"detail": "No data provided"}), 400
        for field in ("name", "sku", "price", "stock_quantity"):
            if field not in data:
                return jsonify({"detail": f"Missing field: {field}"}), 400
        if crud.get_product_by_sku(data["sku"]):
            return jsonify({"detail": "SKU already exists"}), 400
        try:
            price = float(data["price"])
            stock = int(data["stock_quantity"])
            if price < 0 or stock < 0:
                raise ValueError
        except (ValueError, TypeError):
            return jsonify({"detail": "price must be >= 0, stock_quantity must be >= 0"}), 400
        p = crud.create_product(data)
        return jsonify(p.to_dict()), 201

    @app.put("/api/products/<int:pid>")
    def update_product(pid):
        p = crud.get_product(pid)
        if not p:
            return jsonify({"detail": "Product not found"}), 404
        data = request.get_json() or {}
        if "sku" in data and data["sku"] != p.sku:
            if crud.get_product_by_sku(data["sku"]):
                return jsonify({"detail": "SKU already exists"}), 400
        p = crud.update_product(pid, data)
        return jsonify(p.to_dict())

    @app.delete("/api/products/<int:pid>")
    def delete_product(pid):
        if not crud.get_product(pid):
            return jsonify({"detail": "Product not found"}), 404
        crud.delete_product(pid)
        return "", 204

    # ── Customers ─────────────────────────────────────────────────────────────

    @app.get("/api/customers")
    def list_customers():
        return jsonify([c.to_dict() for c in crud.get_customers()])

    @app.get("/api/customers/<int:cid>")
    def get_customer(cid):
        c = crud.get_customer(cid)
        if not c:
            return jsonify({"detail": "Customer not found"}), 404
        return jsonify(c.to_dict())

    @app.post("/api/customers")
    def create_customer():
        data = request.get_json()
        if not data:
            return jsonify({"detail": "No data provided"}), 400
        for field in ("name", "email"):
            if field not in data:
                return jsonify({"detail": f"Missing field: {field}"}), 400
        if crud.get_customer_by_email(data["email"]):
            return jsonify({"detail": "Email already registered"}), 400
        c = crud.create_customer(data)
        return jsonify(c.to_dict()), 201

    @app.put("/api/customers/<int:cid>")
    def update_customer(cid):
        c = crud.get_customer(cid)
        if not c:
            return jsonify({"detail": "Customer not found"}), 404
        data = request.get_json() or {}
        if "email" in data and data["email"] != c.email:
            if crud.get_customer_by_email(data["email"]):
                return jsonify({"detail": "Email already registered"}), 400
        c = crud.update_customer(cid, data)
        return jsonify(c.to_dict())

    @app.delete("/api/customers/<int:cid>")
    def delete_customer(cid):
        if not crud.get_customer(cid):
            return jsonify({"detail": "Customer not found"}), 404
        crud.delete_customer(cid)
        return "", 204

    # ── Orders ────────────────────────────────────────────────────────────────

    @app.get("/api/orders")
    def list_orders():
        return jsonify([o.to_dict() for o in crud.get_orders()])

    @app.get("/api/orders/<int:oid>")
    def get_order(oid):
        o = crud.get_order(oid)
        if not o:
            return jsonify({"detail": "Order not found"}), 404
        return jsonify(o.to_dict())

    @app.post("/api/orders")
    def create_order():
        data = request.get_json()
        if not data:
            return jsonify({"detail": "No data provided"}), 400
        if "customer_id" not in data:
            return jsonify({"detail": "Missing field: customer_id"}), 400
        if not data.get("items"):
            return jsonify({"detail": "Order must have at least one item"}), 400
        if not crud.get_customer(data["customer_id"]):
            return jsonify({"detail": "Customer not found"}), 404
        # Validate stock for every item
        for item in data["items"]:
            p = crud.get_product(item.get("product_id"))
            if not p:
                return jsonify({"detail": f"Product {item.get('product_id')} not found"}), 404
            qty = int(item.get("quantity", 0))
            if qty <= 0:
                return jsonify({"detail": "Quantity must be positive"}), 400
            if p.stock_quantity < qty:
                return jsonify({
                    "detail": f"Insufficient stock for '{p.name}'. Available: {p.stock_quantity}, Requested: {qty}"
                }), 400
        o = crud.create_order(data)
        return jsonify(o.to_dict()), 201

    @app.put("/api/orders/<int:oid>/status")
    def update_order_status(oid):
        o = crud.get_order(oid)
        if not o:
            return jsonify({"detail": "Order not found"}), 404
        data = request.get_json() or {}
        status = data.get("status")
        valid = ("pending", "confirmed", "shipped", "delivered", "cancelled")
        if status not in valid:
            return jsonify({"detail": f"Invalid status. Must be one of: {', '.join(valid)}"}), 400
        o = crud.update_order_status(oid, status)
        return jsonify(o.to_dict())

    @app.delete("/api/orders/<int:oid>")
    def delete_order(oid):
        if not crud.get_order(oid):
            return jsonify({"detail": "Order not found"}), 404
        crud.delete_order(oid)
        return "", 204

    # ── Dashboard ─────────────────────────────────────────────────────────────

   # ── Home Route (For Recruiters) ───────────────────────────────────────────
    @app.get("/")
    def home():
        return jsonify({
            "message": "Welcome to the Inventory Management System API",
            "status": "Running Successfully",
            "author": "Nishant Kumar",
            "endpoints": {
                "products": "/api/products",
                "customers": "/api/customers",
                "orders": "/api/orders",
                "dashboard_stats": "/api/dashboard/stats",
                "health_check": "/health"
            }
        }), 200

    @app.get("/health")
    def health():
        return jsonify({"status": "ok"})

    return app

app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=False)