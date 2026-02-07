from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from auth import router as auth_router
from routes import router as statements_router
from database import user_collection
from security import get_password_hash

app = FastAPI()

origins = [
    "http://localhost:5173",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, tags=["Authentication"], prefix="/auth")
app.include_router(statements_router, tags=["Statements"], prefix="/statements")

@app.on_event("startup")
async def on_startup():
    admin_exists = await user_collection.find_one({"username": "adminka"})
    if not admin_exists:
        admin_data = {
            "username": "adminka",
            "password": get_password_hash("cleanservic"),
            "full_name": "Администратор",
            "phone": "+7(000)-000-00-00",
            "email": "admin@cleanservic.com",
            "is_admin": True
        }
        await user_collection.insert_one(admin_data)
        print("Admin user created: adminka / cleanservic")

@app.get("/")
def read_root():
    return {"message": "Traffic Violation API is running"}
