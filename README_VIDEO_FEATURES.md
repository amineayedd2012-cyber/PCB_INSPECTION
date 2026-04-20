# 🎥 PCB Inspection System - Video Upload & Notifications

## ⚡ Quick Start (5 minutes)

### 1️⃣ Install Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 2️⃣ Setup Supabase (Critical!)
1. Go to Supabase Dashboard → SQL Editor
2. Copy-paste `backend/SUPABASE_SETUP.sql`
3. Execute

### 3️⃣ Start Backend
```bash
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000
```

### 4️⃣ Start Frontend (new terminal)
```bash
cd frontend
npm run dev
```

### 5️⃣ Use the System
- Open `http://localhost:5173`
- Switch to "🎥 Vidéo" tab
- Upload a video file
- Watch for notifications in bottom-right corner ✨

---

## 📋 What's New

### Backend
✅ **`video_processor.py`** - Extract frames from video, group defects
✅ **`notifications.py`** - Send alerts via in-app, email, desktop  
✅ **Updated `/inspect` endpoint** - Accepts images AND videos
✅ **`analyze_video()` function** - Process videos frame-by-frame

### Frontend
✅ **Video mode UI** - Upload videos with optional email
✅ **NotificationPanel** - Real-time alerts in bottom-right
✅ **Real-time sync** - Updates across all browser windows

### Database
✅ **`notifications` table** - Store all alerts
✅ **Extended `inspections` table** - Track video metadata

---

## 🎯 Features

| Feature | Status |
|---------|--------|
| Image inspection | ✅ Still works |
| Video upload | ✅ NEW |
| Frame extraction | ✅ 500ms intervals |
| Defect grouping | ✅ By type + location |
| In-app notifications | ✅ Real-time |
| Email notifications | ✅ Optional |
| Desktop notifications | ✅ Ready |
| Live dashboard sync | ✅ Supabase Real-time |

---

## 🚀 How to Upload Video

1. **Open Dashboard** → Click "🎥 Vidéo" tab
2. **Select Video**: Click "📹 Sélectionnez une vidéo"
3. **Optional Email**: Enter email for notifications
4. **Analyze**: Click "▶ Analyser"
5. **Watch**: Results appear with notification alert

---

## 📧 Enable Email Notifications (Optional)

Edit `backend/.env`:
```env
SEND_EMAIL_NOTIFICATIONS=True
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

For Gmail:
1. Enable 2-factor auth
2. Generate app password: https://myaccount.google.com/apppasswords
3. Use app password in `SMTP_PASSWORD`

---

## 📊 Expected Results

**Video Processing:**
- 10 sec video → ~2 sec analysis
- 30 sec video → ~5 sec analysis
- 60 sec video → ~10 sec analysis

**Defects Detected:**
- Grouped by type (e.g., "Soudure froide" x 3)
- Average confidence shown
- Frame indices tracked
- Position coordinates recorded

**Notifications:**
1. **Alert Banner** - Top of dashboard
2. **Notification Panel** - Bottom-right corner
3. **Email** - If configured
4. **Real-time Sync** - Other browser windows update instantly

---

## 🔧 Troubleshooting

### "ModuleNotFoundError: No module named 'cv2'"
```bash
pip install opencv-python
```

### Video upload fails
- Verify file is valid (try in VLC player)
- Check video format is supported
- See backend console for error details

### Notifications not appearing
- Confirm `notifications` table exists in Supabase
- Check browser console for JS errors
- Verify Supabase connection

### No real-time updates
- Check Supabase project URL in `.env`
- Verify network connection
- Check browser network tab

---

## 📁 New Files

```
backend/
  ├─ video_processor.py         ← Frame extraction
  ├─ notifications.py            ← Alert system
  ├─ SUPABASE_SETUP.sql         ← Database setup
  └─ SETUP_GUIDE.md             ← Detailed guide

frontend/src/
  ├─ components/
  │  └─ NotificationPanel.jsx    ← Alert display
  └─ pages/
     └─ Dashboard.jsx            ← Video UI
```

---

## 🔗 API Reference

### Upload Video
```bash
curl -X POST http://localhost:8000/inspect \
  -F "card_id=VIDEO-123" \
  -F "video_file=@video.mp4" \
  -F "recipient_email=user@example.com"
```

### Response
```json
{
  "status": "REJETEE",
  "defect_count": 3,
  "video_source": true,
  "frame_count": 45,
  "defects": [...]
}
```

---

## 📚 Documentation

- **Full Setup Guide**: `backend/SETUP_GUIDE.md`
- **Implementation Details**: `IMPLEMENTATION_SUMMARY.md`
- **Database Schema**: `backend/SUPABASE_SETUP.sql`

---

## ✅ Verification Checklist

After setup, verify:
- [ ] `http://localhost:8000` loads (API working)
- [ ] `http://localhost:5173` loads (Frontend working)
- [ ] Supabase dashboard shows `notifications` table
- [ ] Can switch between Image/Video tabs
- [ ] Video file picker works
- [ ] Can upload and analyze video
- [ ] Notification appears in ~10 seconds
- [ ] Results display with grouped defects
- [ ] Refreshing page keeps notification history
- [ ] Multi-window: Upload in window 1, updates in window 2

---

## 🎓 Learning Resources

**Video Processing Flow:**
1. Extract frames at fixed intervals
2. Pass each frame through YOLO detectors
3. Group results by defect class
4. Aggregate confidence scores
5. Save to database with frame tracking

**Notification Flow:**
1. Defects detected → Create notification
2. Store in Supabase `notifications` table
3. Send email if configured
4. Prepare desktop notification
5. Frontend subscribes to DB changes
6. Real-time display updates

---

## 🎉 That's It!

You now have a complete video inspection system with notifications. 

**Pro Tips:**
- Use short videos for faster testing
- Check backend console for detailed processing info
- Monitor Supabase for notification records
- Test email notifications with your address

---

**Need Help?**
1. Check `SETUP_GUIDE.md` for troubleshooting
2. Review backend console output
3. Check browser console (F12) for errors
4. Verify Supabase connection and tables

🚀 **Happy inspecting!**
