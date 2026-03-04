from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timedelta, timezone
from passlib.context import CryptContext
from jose import JWTError, jwt
from better_profanity import profanity
from bson import ObjectId

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = os.environ.get("SECRET_KEY", "avous-sans-filtre-secret-key-2025")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 30  # 30 days

# Initialize profanity filter
profanity.load_censor_words()

# Rate limiting
limiter = Limiter(key_func=get_remote_address)

# Create the main app
app = FastAPI(title="AvousSansFiltre API")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Create API router
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


# ============== MODELS ==============

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    unique_link: str = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    push_token: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserInDB(User):
    hashed_password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    unique_link: str
    created_at: datetime

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class MessageCreate(BaseModel):
    content: str
    recipient_link: str

class Message(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    recipient_id: str
    content: str
    sender_ip: str
    is_blocked: bool = False
    report_count: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MessageResponse(BaseModel):
    id: str
    content: str
    created_at: datetime
    is_blocked: bool
    report_count: int

class ReportCreate(BaseModel):
    reason: Optional[str] = None

class Report(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    message_id: str
    reason: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PushTokenUpdate(BaseModel):
    push_token: str


# ============== UTILITIES ==============

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> UserResponse:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = await db.users.find_one({"id": user_id})
    if user is None:
        raise credentials_exception
    
    return UserResponse(**user)


# ============== AUTH ROUTES ==============

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_create: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_create.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create user
    user_dict = user_create.dict()
    hashed_password = get_password_hash(user_dict.pop("password"))
    user_obj = User(**user_dict)
    user_in_db = UserInDB(**user_obj.dict(), hashed_password=hashed_password)
    
    await db.users.insert_one(user_in_db.dict())
    
    # Create token
    access_token = create_access_token(data={"sub": user_obj.id})
    
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse(**user_obj.dict())
    )

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(user_login: UserLogin):
    # Find user
    user = await db.users.find_one({"email": user_login.email})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    # Verify password
    if not verify_password(user_login.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    # Create token
    access_token = create_access_token(data={"sub": user["id"]})
    
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse(**user)
    )

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: UserResponse = Depends(get_current_user)):
    return current_user


# ============== USER ROUTES ==============

@api_router.get("/user/profile", response_model=UserResponse)
async def get_profile(current_user: UserResponse = Depends(get_current_user)):
    return current_user

@api_router.post("/user/push-token")
async def update_push_token(
    push_token_update: PushTokenUpdate,
    current_user: UserResponse = Depends(get_current_user)
):
    await db.users.update_one(
        {"id": current_user.id},
        {"$set": {"push_token": push_token_update.push_token}}
    )
    return {"message": "Push token updated successfully"}


# ============== MESSAGE ROUTES ==============

@api_router.post("/messages/send")
@limiter.limit("5/hour")
async def send_message(message_create: MessageCreate, request: Request):
    # Find recipient by unique link
    recipient = await db.users.find_one({"unique_link": message_create.recipient_link})
    if not recipient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Check message length
    if len(message_create.content) > 300:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Message too long (max 300 characters)"
        )
    
    # Check for profanity
    if profanity.contains_profanity(message_create.content):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Message contains inappropriate content"
        )
    
    # Get sender IP
    sender_ip = request.client.host if request.client else "unknown"
    
    # Create message
    message = Message(
        recipient_id=recipient["id"],
        content=message_create.content,
        sender_ip=sender_ip
    )
    
    await db.messages.insert_one(message.dict())
    
    # TODO: Send push notification to recipient
    logger.info(f"Message sent to user {recipient['id']} from IP {sender_ip}")
    
    return {"message": "Message sent successfully"}

@api_router.get("/messages", response_model=List[MessageResponse])
async def get_messages(current_user: UserResponse = Depends(get_current_user)):
    messages = await db.messages.find(
        {"recipient_id": current_user.id, "is_blocked": False}
    ).sort("created_at", -1).to_list(1000)
    
    return [MessageResponse(**msg) for msg in messages]

@api_router.delete("/messages/{message_id}")
async def delete_message(message_id: str, current_user: UserResponse = Depends(get_current_user)):
    message = await db.messages.find_one({"id": message_id})
    if not message:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message not found"
        )
    
    if message["recipient_id"] != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this message"
        )
    
    await db.messages.delete_one({"id": message_id})
    return {"message": "Message deleted successfully"}

@api_router.post("/messages/{message_id}/report")
async def report_message(
    message_id: str,
    report_create: ReportCreate,
    current_user: UserResponse = Depends(get_current_user)
):
    message = await db.messages.find_one({"id": message_id})
    if not message:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message not found"
        )
    
    if message["recipient_id"] != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to report this message"
        )
    
    # Create report
    report = Report(message_id=message_id, reason=report_create.reason)
    await db.reports.insert_one(report.dict())
    
    # Increment report count
    new_report_count = message["report_count"] + 1
    update_data = {"$set": {"report_count": new_report_count}}
    
    # Block message if 3 or more reports
    if new_report_count >= 3:
        update_data["$set"]["is_blocked"] = True
    
    await db.messages.update_one({"id": message_id}, update_data)
    
    return {"message": "Message reported successfully"}


# ============== HEALTH CHECK ==============

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "service": "AvousSansFiltre API"}


# Include router
app.include_router(api_router)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
