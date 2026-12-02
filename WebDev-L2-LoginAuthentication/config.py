
import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
DB_NAME = os.getenv("DB_NAME")

client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)

# Test MongoDB connection
client.admin.command("ping")

database = client[DB_NAME]
users_collection = database["users"]

print("MongoDB Connected Successfully!")
