from database import db
from models import Product, Customer, Order, OrderItem
from sqlalchemy import func


# ── Products ──────────────────────────────────────────────────────────────────

def get_products():
    return Product.query.all()

def get_product(pid):
    return Product.query.get(pid)

def get_product_by_sku(sku):
    return Product.query.filter_by(sku=sku).first()

def create_product(data):
    p = Product(
        name=data["name"],
        sku=data["sku"],
        description=data.get("description"),
        price=float(data["price"]),
        stock_quantity=int(data["stock_quantity"]),
        category=data.get("category"),
    )
    db.session.add(p)
    db.session.commit()
    return p

def update_product(pid, data):
    p = get_product(pid)
    for field in ("name", "sku", "description", "category"):
        if field in data:
            setattr(p, field, data[field])
    if "price" in data:
        p.price = float(data["price"])
    if "stock_quantity" in data:
        p.stock_quantity = int(data["stock_quantity"])
    db.session.commit()
    return p

def delete_product(pid):
    p = get_product(pid)
    db.session.delete(p)
    db.session.commit()


# ── Customers ─────────────────────────────────────────────────────────────────

def get_customers():
    return Customer.query.all()

def get_customer(cid):
    return Customer.query.get(cid)

def get_customer_by_email(email):
    return Customer.query.filter_by(email=email).first()

def create_customer(data):
    c = Customer(
        name=data["name"],
        email=data["email"],
        phone=data.get("phone"),
        address=data.get("address"),
    )
    db.session.add(c)
    db.session.commit()
    return c

def update_customer(cid, data):
    c = get_customer(cid)
    for field in ("name", "email", "phone", "address"):
        if field in data:
            setattr(c, field, data[field])
    db.session.commit()
    return c

def delete_customer(cid):
    c = get_customer(cid)
    db.session.delete(c)
    db.session.commit()


# ── Orders ────────────────────────────────────────────────────────────────────

def get_orders():
    return Order.query.order_by(Order.created_at.desc()).all()

def get_order(oid):
    return Order.query.get(oid)

def create_order(data):
    order = Order(
        customer_id=data["customer_id"],
        notes=data.get("notes"),
        status="pending",
        total_amount=0.0,
    )
    db.session.add(order)
    db.session.flush()

    total = 0.0
    for item in data["items"]:
        product = get_product(item["product_id"])
        qty = int(item["quantity"])
        total += product.price * qty

        db.session.add(OrderItem(
            order_id=order.id,
            product_id=product.id,
            quantity=qty,
            unit_price=product.price,
        ))
        product.stock_quantity -= qty

    order.total_amount = round(total, 2)
    db.session.commit()
    return order

def update_order_status(oid, status):
    order = get_order(oid)
    order.status = status
    db.session.commit()
    return order

def delete_order(oid):
    order = get_order(oid)
    for item in order.items:
        item.product.stock_quantity += item.quantity
    db.session.delete(order)
    db.session.commit()


# ── Dashboard ─────────────────────────────────────────────────────────────────

def get_dashboard_stats():
    total_products = db.session.query(func.count(Product.id)).scalar()
    total_customers = db.session.query(func.count(Customer.id)).scalar()
    total_orders = db.session.query(func.count(Order.id)).scalar()
    total_revenue = db.session.query(func.sum(Order.total_amount)).filter(
        Order.status != "cancelled"
    ).scalar() or 0.0

    low_stock = Product.query.filter(Product.stock_quantity <= 5).all()
    recent_orders = Order.query.order_by(Order.created_at.desc()).limit(5).all()

    statuses = ["pending", "confirmed", "shipped", "delivered", "cancelled"]
    orders_by_status = {
        s: db.session.query(func.count(Order.id)).filter(Order.status == s).scalar()
        for s in statuses
    }

    return {
        "total_products": total_products,
        "total_customers": total_customers,
        "total_orders": total_orders,
        "total_revenue": round(float(total_revenue), 2),
        "low_stock_products": [
            {"id": p.id, "name": p.name, "sku": p.sku, "stock_quantity": p.stock_quantity}
            for p in low_stock
        ],
        "orders_by_status": orders_by_status,
        "recent_orders": [
            {
                "id": o.id,
                "customer_name": o.customer.name if o.customer else "Unknown",
                "status": o.status,
                "total_amount": o.total_amount,
                "created_at": o.created_at.isoformat(),
            }
            for o in recent_orders
        ],
    }
