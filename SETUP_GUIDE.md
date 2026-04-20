# Video Upload & Notification System - Setup & Testing Guide

## Overview
This guide will help you set up and test the new video upload and multi-channel notification system for PCB defect detection.

## ✅ Implementation Checklist

### Phase 1: Backend Setup ✓
- [x] Created `video_processor.py` - Frame extraction and defect grouping
- [x] Created `notifications.py` - Email and in-app notifications
- [x] Updated `main.py` - Video upload endpoint
- [x] Updated `model.py` - `analyze_video()` function for video processing
- [x] Updated `requirements.txt` - Added opencv-python dependency

### Phase 2: Frontend Setup ✓
- [x] Updated `Dashboard.jsx` - Video upload UI and mode switching
- [x] Created `NotificationPanel.jsx` - Real-time notification display
- [x] Updated `App.jsx` - Integrated NotificationPanel

### Phase 3: Configuration Setup
- [ ] **IMPORTANT**: Set up Supabase tables (SQL scripts provided)
- [ ] Configure email notifications (optional)
- [ ] Install Python dependencies
- [ ] Start backend server
- [ ] Start frontend dev server

---

## 🗂️ New Files Created

```
backend/
├── video_processor.py          ← Frame extraction & defect grouping
├── notifications.py             ← Email & notification service
├── SUPABASE_SETUP.sql          ← Database schema SQL
└── requirements.txt            ← Updated with opencv-python

frontend/src/
├── components/
│   └── NotificationPanel.jsx    ← Real-time notification display
└── pages/
    └── Dashboard.jsx           ← Updated with video upload UI
```

---

## 🚀 Setup Instructions

### 1. **Install Python Dependencies**

In your backend directory (with venv activated):
```bash
pip install -r requirements.txt
```

Or install manually:
```bash
pip install ultralytics pillow numpy fastapi uvicorn python-multipart supabase python-dotenv opencv-python
```

### 2. **Setup Supabase Database Tables**

> **⚠️ CRITICAL**: Run the SQL scripts to create database tables

1. Go to your **Supabase Dashboard** → **SQL Editor**
2. Copy and paste the contents of `backend/SUPABASE_SETUP.sql`
3. Run the SQL script
4. Verify tables were created:
   - `notifications` table (new)
   - `inspections` table (modifications)

**SQL Command Reference:**
```sql
-- Creates notifications table
-- Adds columns to inspections table: video_source, processed_frames, defect_count, image_url
-- Creates indexes for fast queries
-- Enables RLS policies
```

### 3. **Configure Environment Variables** (.env)

Update backend `.env` file with email configuration (optional):

```
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SERVICE_KEY=YOUR_SERVICE_KEY

# Email Configuration (optional - for defect notifications)
SEND_EMAIL_NOTIFICATIONS=False
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

**To enable email notifications:**
1. Set `SEND_EMAIL_NOTIFICATIONS=True`
2. For Gmail:
   - Enable 2-factor authentication
   - Generate an "App Password" at https://myaccount.google.com/apppasswords
   - Use app password in `SMTP_PASSWORD`

### 4. **Start Backend Server**

```bash
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000
```

**Expected Output:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
```

### 5. **Start Frontend Dev Server**

In a new terminal:
```bash
cd frontend
npm run dev
```

**Expected Output:**
```
  VITE v4.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
```

---

## 🧪 Testing Guide

### Test 1: Image Upload (Existing Feature) ✓
1. Go to Dashboard
2. Click "📷 Images" mode tab
3. Click "Lancer une inspection"
4. Verify:
   - Images are analyzed
   - Results display with defects
   - Dashboard updates with stats

### Test 2: Video Upload (New Feature) ⭐
1. Go to Dashboard
2. Click "🎥 Vidéo" mode tab
3. Select a PCB video file (.mp4, .avi, .mov, etc.)
4. (Optional) Enter email for notifications
5. Click "▶ Analyser"
6. Verify:
   - Video is processed
   - Frames are extracted at 500ms intervals
   - Defects are grouped by type
   - Results display with grouped defects
   - Notification appears in bottom-right panel
   - Supabase updates:
     - New row in `inspections` with `video_source=true`
     - New rows in `notifications` table

### Test 3: Defect Detection ✓
1. Upload video with known defects
2. Verify:
   - Defects are correctly identified
   - Confidence scores are shown
   - Positions (x, y, width, height) are recorded
   - Grouped defects show total instances

### Test 4: Notifications - In-App 📲
1. Upload video with defects detected
2. Verify:
   - Alert appears at top of dashboard
   - Notification badge appears in bottom-right panel
   - Clicking notification shows details
   - Details display defect types, count, timestamp

### Test 5: Notifications - Real-time Sync 🔄
1. Open dashboard in 2 browser windows (side-by-side)
2. Upload video in window 1
3. Verify:
   - Window 2 updates automatically without page refresh
   - Stats update in real-time
   - Notification appears in both windows

### Test 6: Notifications - Email 📧 (Optional)
1. Configure email in `.env` with `SEND_EMAIL_NOTIFICATIONS=True`
2. Upload video with defects
3. Verify:
   - Email received at configured address
   - Contains card ID, defect count, defect list
   - Email is formatted nicely

### Test 7: Video Processing Time
1. Test with different video lengths:
   - 10 sec video → ~2 sec processing
   - 30 sec video → ~5 sec processing
2. Monitor backend console for:
   - Frame extraction count
   - Defect detection results per frame
   - Total processing time

### Test 8: Edge Cases
1. **Empty video** → Error message shown (no frames extracted)
2. **Video with no defects** → Status "BONNE", no notification
3. **Large video file** → Verify it doesn't crash backend
4. **Invalid video format** → Proper error message

---

## 🔍 Troubleshooting

### Issue: `ModuleNotFoundError: No module named 'cv2'`
**Solution:** Install opencv-python
```bash
pip install opencv-python
```

### Issue: Backend won't start
**Solution:** Check:
1. Python venv is activated
2. All dependencies installed: `pip install -r requirements.txt`
3. Port 8000 is not in use: `netstat -an | grep 8000`
4. Check errors in terminal output

### Issue: Video upload fails
**Solution:** Check:
1. Video file is valid (try in VLC player first)
2. Video format is supported (MP4, AVI, MOV, etc.)
3. Backend console shows error details
4. Check file size isn't too large

### Issue: Notifications not appearing
**Solution:** Check:
1. Supabase `notifications` table exists
2. Supabase connection is working
3. Browser console for JavaScript errors
4. Check network tab for failed API requests

### Issue: Email not being sent
**Solution:** Check:
1. `SEND_EMAIL_NOTIFICATIONS=True` in `.env`
2. SMTP credentials are correct
3. Gmail: App Password created (not regular password)
4. Firewall allows SMTP port 587
5. Backend console shows email send attempt

### Issue: Frames not extracting
**Solution:** Check:
1. Video file isn't corrupted
2. OpenCV can read the file
3. Video duration > 500ms

---

## 📊 API Endpoints

### POST `/inspect` - Analyze Image or Video

**Image Mode:**
```bash
curl -X POST http://localhost:8000/inspect \
  -F "card_id=CARTE-123" \
  -F "image_component=@component.jpg" \
  -F "image_solder=@solder.jpg"
```

**Video Mode:**
```bash
curl -X POST http://localhost:8000/inspect \
  -F "card_id=VIDEO-123" \
  -F "video_file=@inspection.mp4" \
  -F "recipient_email=user@example.com"
```

**Response Example:**
```json
{
  "status": "REJETEE",
  "id": 123,
  "defect_count": 3,
  "video_source": true,
  "frame_count": 45,
  "defects": [
    {
      "name": "Soudure froide",
      "face": "soudure",
      "total_instances": 2,
      "confidence_avg": 87,
      "instances": [...]
    }
  ],
  "notification": {
    "type": "DEFECT_DETECTED",
    "severity": "critical",
    "message": "⚠️ 3 defect(s) detected on VIDEO-123"
  }
}
```

### GET `/stats` - Get inspection statistics
```bash
curl http://localhost:8000/stats
```

### GET `/history` - Get inspection history
```bash
curl http://localhost:8000/history
```

---

## 📈 Performance Metrics

**Expected Performance:**
- Video frame extraction: ~50-100 frames/sec
- YOLO inference per frame: ~100-300ms
- Full video analysis (30 sec): ~5-10 sec
- Database insertion: ~50-100ms
- Email send: ~1-2 sec

**Optimization Tips:**
1. Reduce video resolution before upload
2. Use H.264 codec (most efficient)
3. Lower frame extraction interval if needed (modify `FRAME_INTERVAL_MS` in `video_processor.py`)

---

## 🎯 Key Features Implemented

✅ **Video Upload & Processing**
- Extract frames at fixed 500ms intervals
- Process multiple frames through YOLO models
- Group defects by type and location

✅ **Multi-Channel Notifications**
- In-app notifications (Supabase + real-time sync)
- Desktop notifications (browser-based)
- Email notifications (SMTP)

✅ **Real-time Dashboard Updates**
- Live stats updates via Supabase
- Notification panel with expandable details
- Video/Image mode switching

✅ **Database Schema**
- Notifications table with full audit trail
- Extended inspections table for video metadata
- RLS policies for security

---

## 🔐 Security Notes

1. **Environment Variables**: Never commit `.env` to git
2. **Service Key**: Only use in backend, never expose to frontend
3. **Email Passwords**: Use app-specific passwords, not account passwords
4. **File Upload**: Add file size limits if serving production
5. **CORS**: Currently allows localhost:5173 - configure for production

---

## 📝 Next Steps

1. Run setup SQL in Supabase
2. Install dependencies
3. Configure email (optional)
4. Start backend & frontend
5. Test each scenario in Testing Guide
6. Deploy to production

---

## ❓ Support & Debugging

**Check Logs:**
- Backend: Terminal output when running `uvicorn main:app`
- Frontend: Browser console (F12)
- Database: Supabase dashboard SQL editor

**Verify Setup:**
1. Backend: `http://localhost:8000` should return `{"message": "Machine Vision API fonctionne ✅"}`
2. Frontend: `http://localhost:5173` should load dashboard
3. Database: Check Supabase for `notifications` and `inspections` tables

---

**Last Updated**: April 12, 2026
**Version**: 1.0 - Initial Release
