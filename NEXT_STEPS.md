# ✅ NEXT STEPS - Make Everything Work

## 🎯 Action Plan (Do These Steps in Order)

### Step 1: Install Dependencies
Navigate to backend folder and run:
```bash
cd backend
pip install -r requirements.txt
```

**What this does**: Installs opencv-python and all other required libraries

---

### Step 2: Setup Supabase Database (CRITICAL!)
1. Open your **Supabase Dashboard** in browser
2. Go to **SQL Editor** section
3. Open file: `backend/SUPABASE_SETUP.sql`
4. Copy ALL the SQL code
5. Paste into Supabase SQL Editor
6. Click **RUN**

**What this does**: Creates `notifications` table and extends `inspections` table

✅ **Verify**: In Supabase, check "Tables" section shows:
- `notifications` (new table)
- `inspections` (has new columns: video_source, defect_count, etc.)

---

### Step 3: Configure Email (Optional - Skip if Not Needed)
Edit `backend/.env` file:

For **Gmail**:
1. Go to https://myaccount.google.com/apppasswords
2. Create "App Password" for "Mail" + "Windows"
3. Copy the generated password
4. Update `backend/.env`:
```
SEND_EMAIL_NOTIFICATIONS=True
SMTP_USER=your-gmail@gmail.com
SMTP_PASSWORD=<paste-app-password-here>
```

For **Other Email Providers**: Update `SMTP_SERVER` and `SMTP_PORT` accordingly

✅ **Note**: Leave as `False` if you skip this step

---

### Step 4: Start Backend Server
1. Open Terminal/PowerShell
2. Navigate to backend folder:
```bash
cd c:\Users\DELL\Desktop\dashborad\backend
```
3. Activate virtual environment (if using one)
4. Run:
```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

**Expected Output**:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
```

✅ **Test**: Open browser → `http://localhost:8000` → Should show: `{"message": "Machine Vision API fonctionne ✅"}`

---

### Step 5: Start Frontend Server (New Terminal)
1. Open **New Terminal** (don't close backend one)
2. Navigate to frontend:
```bash
cd c:\Users\DELL\Desktop\dashborad\frontend
```
3. Run:
```bash
npm run dev
```

**Expected Output**:
```
VITE v4.x.x  ready in xxx ms
➜  Local:   http://localhost:5173/
```

✅ **Test**: Open browser → `http://localhost:5173` → Should load Dashboard

---

### Step 6: Test Video Upload Feature
1. Open Dashboard in browser (http://localhost:5173)
2. Look for **"🎥 Vidéo"** tab at the top
3. Click it (should switch from 📷 Images to 🎥 Vidéo mode)
4. Select a video file (.mp4, .avi, .mov)
5. (Optional) Enter your email
6. Click **"▶ Analyser"**
7. Wait for processing (~2-10 seconds depending on video length)
8. Look for **notification alert in bottom-right corner** 📲

✅ **Success Indicators**:
- ✅ Video processes without errors
- ✅ Results display with grouped defects
- ✅ Notification appears automatically
- ✅ Dashboard stats update in real-time

---

### Step 7: Test Multi-Window Real-Time Sync
1. Open TWO browser windows with Dashboard
2. In Window 1: Upload a video
3. In Window 2: Watch stats update automatically WITHOUT refresh
4. Both windows should show the notification

✅ **This confirms**: Real-time Supabase sync is working

---

### Step 8: Check Supabase Data
1. Open Supabase Dashboard
2. Go to **"inspections"** table → Should see new row with:
   - `video_source: true`
   - `defect_count: X`
   - Grouped defects in JSON
3. Go to **"notifications"** table → Should see new row with:
   - Message about defects
   - All defect types
   - Status: "delivered"

✅ **This confirms**: Data is being saved correctly

---

## 🐛 If Something Goes Wrong

### Backend Won't Start
**Problem**: `ModuleNotFoundError: No module named 'cv2'`
**Solution**: Run `pip install opencv-python` in backend folder

**Problem**: `Port 8000 is already in use`
**Solution**: Kill process or use different port: `uvicorn main:app --port 8001`

### Frontend Won't Load
**Problem**: `npm: command not found`
**Solution**: Install Node.js from https://nodejs.org/

**Problem**: Blank page or "Cannot find module"
**Solution**: Run `npm install` in frontend folder

### Notifications Don't Appear
**Problem**: No alert shows up
**Solution**: 
1. Check backend console for errors
2. Check Supabase `notifications` table - is new row created?
3. Check browser console (F12) for JavaScript errors

### Video Upload Fails
**Problem**: Upload button doesn't work
**Solution**:
1. Verify backend is running (`http://localhost:8000` responds)
2. Check file is valid video (try in VLC player)
3. Check backend console for error details
4. File might be too large - try smaller video

### Email Not Working
**Problem**: Configured email but no email received
**Solution**:
1. Verify `SEND_EMAIL_NOTIFICATIONS=True`
2. Check your email spam/junk folder
3. Verify "App Password" if using Gmail
4. Check backend console for SMTP errors

---

## ✨ Key Features to Try

### Feature 1: Image Upload (Original)
- Still works exactly as before
- Click "📷 Images" tab
- Click "Lancer une inspection"
- Automatic test images generated

### Feature 2: Video Upload (NEW)
- Click "🎥 Vidéo" tab
- Select any MP4/AVI/MOV file
- Optional: Enter email for alerts
- Results display grouped defects

### Feature 3: Real-Time Notifications (NEW)
- Check bottom-right corner
- Click to expand details
- Shows defect types and count
- Auto-dismisses in 10 seconds

### Feature 4: Live Dashboard Sync (NEW)
- Open 2 browser windows
- Upload in one window
- Other window updates without refresh
- Stats sync in real-time

---

## 📊 What Happens Behind the Scenes

```
You Upload Video
    ↓
Backend extracts frames (500ms intervals)
    ↓
YOLO detects defects on each frame
    ↓
Defects grouped by type + location
    ↓
Results saved to Supabase
    ↓
Notification created in `notifications` table
    ↓
Email sent (if configured)
    ↓
Frontend displays results
    ↓
Notification panel shows alert
    ↓
Browser windows sync automatically
```

---

## 🎓 Understanding the System

**Video Processing:**
- Takes video file
- Extracts frames every 500ms
- Runs 2 YOLO models on each frame
- Groups similar defects together
- Saves everything to database

**Notifications:**
- Triggered when defects found
- Sent via 3 channels:
  1. **In-app**: Supabase table + real-time sync
  2. **Email**: SMTP (optional)
  3. **Desktop**: Browser notification format

**Real-Time Sync:**
- Frontend subscribes to Supabase
- When database changes, subscribers notified
- All connected browsers update instantly
- No page refresh needed

---

## ✅ Before You Start Production

- [ ] All 8 steps completed
- [ ] Backend running without errors
- [ ] Frontend loads in browser
- [ ] Can upload and test videos
- [ ] Notifications appear
- [ ] Real-time sync works
- [ ] Supabase tables have data
- [ ] Email works (if configured)

---

## 🚀 You're Ready!

Once all steps complete, your PCB inspection system supports:
- ✅ Image uploads (original feature)
- ✅ Video uploads (new!)
- ✅ Multi-frame analysis
- ✅ Grouped defect detection
- ✅ Real-time notifications
- ✅ Email alerts
- ✅ Live dashboard sync
- ✅ Complete inspection history

---

## 💡 Pro Tips

1. **Test with short videos first** (10 seconds) - faster feedback
2. **Check backend console** - shows detailed processing info
3. **Watch Supabase** - verify data being saved
4. **Try multi-window testing** - confirms real-time sync
5. **Test email** - helps confirm notification system
6. **Monitor performance** - typical 30-sec video = 5-10 sec processing

---

## 📞 Having Issues?

Check these files for detailed info:
1. `README_VIDEO_FEATURES.md` - Quick reference
2. `SETUP_GUIDE.md` - Comprehensive troubleshooting
3. `IMPLEMENTATION_SUMMARY.md` - Technical details
4. Backend console output - Shows what's happening

---

**Ready to go?** Start with Step 1! 🚀
