import os
from supabase import create_client
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv('SUPABASE_URL')
SUPABASE_SERVICE_KEY = os.getenv('SUPABASE_SERVICE_KEY')

if not SUPABASE_URL or not SUPABASE_SERVICE_KEY:
    print("[BACKEND] WARNING: SUPABASE_URL ou SUPABASE_SERVICE_KEY non configures")
    supabase = None
else:
    try:
        supabase = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)
        print(f"[BACKEND] OK: Supabase connecte")
    except Exception as e:
        print(f"[BACKEND] ERROR: Erreur Supabase: {e}")
        supabase = None

def test_connection():
    """Test la connexion Supabase"""
    if not supabase:
        print("[BACKEND] ERROR: Supabase non initialise")
        return False
    try:
        supabase.table("inspections").select("id").limit(1).execute()
        print(f"[BACKEND] OK: Supabase accessible")
        return True
    except Exception as e:
        print(f"[BACKEND] ERROR: Erreur: {e}")
        return False
