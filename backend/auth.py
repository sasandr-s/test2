from fastapi import APIRouter, HTTPException, Depends, status
from database import user_collection, user_helper
from models import UserSchema, UserLoginSchema
from security import get_password_hash, verify_password, create_access_token
from fastapi.security import OAuth2PasswordBearer

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

@router.post("/register", response_description="Register a user")
async def register(user: UserSchema):
    user_exists = await user_collection.find_one({"username": user.username})
    if user_exists:
        raise HTTPException(status_code=400, detail="Имя пользователя уже занято")
    
    new_user = user.dict()
    new_user["password"] = get_password_hash(new_user["password"])
    new_user["is_admin"] = False 
    
    new_user_db = await user_collection.insert_one(new_user)
    created_user = await user_collection.find_one({"_id": new_user_db.inserted_id})
    return user_helper(created_user)

@router.post("/login", response_description="Login user")
async def login(user: UserLoginSchema):
    db_user = await user_collection.find_one({"username": user.username})
    if not db_user or not verify_password(user.password, db_user["password"]):
        raise HTTPException(status_code=401, detail="Неверное имя пользователя или пароль")
    
    access_token = create_access_token(data={"sub": db_user["username"], "is_admin": db_user.get("is_admin", False)})
    return {"access_token": access_token, "token_type": "bearer", "is_admin": db_user.get("is_admin", False)}
async def get_current_user(token: str = Depends(oauth2_scheme)):
    from jose import JWTError, jwt
    from security import SECRET_KEY, ALGORITHM
    
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Не удалось проверить учетные данные",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
        
    user = await user_collection.find_one({"username": username})
    if user is None:
        raise credentials_exception
    return user_helper(user)
