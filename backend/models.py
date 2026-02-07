from pydantic import BaseModel, EmailStr, Field
from typing import Optional

class UserSchema(BaseModel):
    username: str = Field(..., min_length=1)
    password: str = Field(..., min_length=6)
    full_name: str = Field(..., min_length=1)
    phone: str = Field(..., pattern=r"^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$")
    email: EmailStr

    class Config:
        json_schema_extra = {
            "example": {
                "username": "ivanov_ii",
                "password": "strongpassword",
                "full_name": "Иванов Иван Иванович",
                "phone": "+7(999)-999-99-99",
                "email": "ivanov@example.com"
            }
        }

class UserLoginSchema(BaseModel):
    username: str
    password: str

class OrderCreateSchema(BaseModel):
    address: str = Field(..., min_length=1)
    contacts: str = Field(..., min_length=1)
    service_type: str = Field(..., min_length=1)
    date: str = Field(..., min_length=1)
    pay: str = Field(..., min_length=1)

    class Config:
        json_schema_extra = {
            "example": {
                "address": "г. Москва, ул. Пушкинская, д. 1",
                "contacts": "+7(999)-999-99-99",
                "service_type": "Уборка",
                "date": "2022-01-01.12.00",
                "pay": "Наличные"
            }
        }

class OrderUpdateSchema(BaseModel):
    status: str
    cancellation_reason: Optional[str] = None
