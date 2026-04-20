# 🚀 QUICK START (30 seconds)

## Step 1: Backend Environment
```bash
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
```

## Step 2: Configure Backend
```bash
# Edit backend/.env with your Supabase credentials:
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your_service_role_key
```

## Step 3: Start Backend
```bash
python -m uvicorn main:app --reload --port 8000
# Opens: http://localhost:8000/docs (Swagger UI)
```

## Step 4: Frontend Setup
```bash
cd frontend
npm install
```

## Step 5: Configure Frontend
```bash
# Edit frontend/.env:
VITE_SUPABASE_URL=your_project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_API_URL=http://localhost:8000
```

## Step 6: Start Frontend
```bash
npm run dev
# Opens: http://localhost:5173
```

## Step 7: Create Database
Run in Supabase SQL Editor:
```sql
CREATE TABLE IF NOT EXISTS inspections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  card_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('BONNE','REJETEE')),
  defects JSONB DEFAULT '[]',
  total_defects INTEGER DEFAULT 0,
  image_component_url TEXT,
  image_solder_url TEXT
);

CREATE TABLE IF NOT EXISTS notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  type TEXT CHECK (type IN ('defect','success','info')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE
);

ALTER TABLE inspections REPLICA IDENTITY FULL;
ALTER TABLE notifications REPLICA IDENTITY FULL;
```

## Done! ✅
Open http://localhost:5173 and upload test images!

---

**Need help?** → See `COMPLETE_SETUP_GUIDE.md`
**What's included?** → See `README.md`
**Project structure?** → See `PROJECT_STRUCTURE.md`
