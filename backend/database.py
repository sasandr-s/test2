import motor.motor_asyncio
from bson import ObjectId

MONGO_DETAILS = "mongodb://localhost:27017"

client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_DETAILS)

database = client.clining_service
user_collection = database.get_collection("users")
order_collection = database.get_collection("orders")

    
def order_helper(order) -> dict:
    return {
        "id": str(order["_id"]),
        "user_id": str(order["user_id"]),
        "user_full_name": order.get("user_full_name"),
        "user_phone": order.get("user_phone"),
        "address": order.get("address"),
        "contacts": order.get("contacts"),
        "service_type": order["service_type"],
        "date": order["date"],
        "pay": order["pay"],
        "status": order["status"],
        "cancellation_reason": order.get("cancellation_reason"),
    }

def user_helper(user) -> dict:
    return {
        "id": str(user["_id"]),
        "username": user["username"],
        "full_name": user["full_name"],
        "phone": user["phone"],
        "email": user["email"],
        "is_admin": user.get("is_admin", False),
    }
