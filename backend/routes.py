from fastapi import APIRouter, HTTPException, Depends, Body
from database import order_collection, order_helper
from models import OrderCreateSchema, OrderUpdateSchema
from auth import get_current_user

router = APIRouter()

@router.post("/", response_description="Add new order")
async def create_order(order: OrderCreateSchema, current_user: dict = Depends(get_current_user)):
    order_data = order.dict()
    order_data["user_id"] = current_user["id"]
    order_data["user_full_name"] = current_user["full_name"]
    order_data["user_phone"] = current_user["phone"]
    order_data["status"] = "новая заявка"
    
    new_order = await order_collection.insert_one(order_data)
    created_order = await order_collection.find_one({"_id": new_order.inserted_id})
    return order_helper(created_order)

@router.get("/my", response_description="Get user orders")
async def get_my_orders(current_user: dict = Depends(get_current_user)):
    orders = []
    async for order in order_collection.find({"user_id": current_user["id"]}):
        orders.append(order_helper(order))
    return orders

@router.get("/admin/all", response_description="Get all orders (Admin)")
async def get_all_orders(current_user: dict = Depends(get_current_user)):
    if not current_user.get("is_admin"):
        raise HTTPException(status_code=403, detail="Доступ запрещен")
    
    orders = []
    async for order in order_collection.find():
        orders.append(order_helper(order))
    return orders

@router.patch("/admin/{id}", response_description="Update statement status")
async def update_order_status(id: str, status_update: OrderUpdateSchema, current_user: dict = Depends(get_current_user)):
    if not current_user.get("is_admin"):
        raise HTTPException(status_code=403, detail="Доступ запрещен")
        
    existing_order = await order_collection.find_one({"_id": ObjectId(id)})
    if not existing_order:
         raise HTTPException(status_code=404, detail="Заказ не найден")

    update_data = {"status": status_update.status}
    
    if status_update.status == "отменено":
        if not status_update.cancellation_reason:
            raise HTTPException(status_code=400, detail="При отмене заказа необходимо указать причину")
        update_data["cancellation_reason"] = status_update.cancellation_reason

    updated_order = await order_collection.find_one_and_update(
        {"_id": ObjectId(id)},
        {"$set": update_data},
        return_document=True
    )
    if updated_order:
        return order_helper(updated_order)
    raise HTTPException(status_code=404, detail="Заказ не найден")

from bson import ObjectId
