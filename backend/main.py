import io
import base64
import time
from datetime import datetime, timedelta
from typing import Optional
from fastapi import FastAPI, File, UploadFile, Form, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, ImageDraw, ImageFont
from model import analyze_card, models_loaded
from notifications import create_in_app_notification, send_email_alert
from supabase_client import supabase, test_connection
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="PCB Inspection API")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# HEALTH CHECK ENDPOINTS

@app.get("/health")
async def health_check():
    """System health check"""
    try:
        supabase_ok = test_connection() if supabase else False
    except:
        supabase_ok = False
    
    return {
        "status": "operational",
        "models_loaded": {
            "composant": models_loaded(),
            "soudure": models_loaded(),
        },
        "supabase_connected": supabase_ok,
        "timestamp": datetime.now().isoformat(),
    }

# IMAGE ANNOTATION

def draw_defects_on_image(image_bytes: bytes, defects: list, face: str) -> str:
    """Draw defect bounding boxes on image and return base64"""
    try:
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    except:
        img = Image.new("RGB", (400, 300), color=(100, 100, 100))
    
    draw = ImageDraw.Draw(img)
    
    for defect in defects:
        if defect.get("face") != face:
            continue
        
        x, y = defect.get("x", 0), defect.get("y", 0)
        w, h = defect.get("width", 40), defect.get("height", 30)
        name = defect.get("name", "Defaut")
        conf = defect.get("confidence", 0)
        
        # Draw red rectangle
        draw.rectangle([x, y, x + w, y + h], outline="#ef4444", width=3)
        
        # Draw label background
        label_text = f"{name} {conf}%"
        label_y = max(y - 25, 0)
        draw.rectangle([x, label_y, x + len(label_text) * 6 + 8, label_y + 20], fill="#ef4444")
        draw.text((x + 4, label_y + 2), label_text, fill="#ffffff")
    
    buffered = io.BytesIO()
    img.save(buffered, format="JPEG", quality=92)
    return base64.b64encode(buffered.getvalue()).decode()

# INSPECTION ENDPOINTS

@app.post("/inspect")
async def inspect_card(
    card_id: str = Form(...),
    confidence: float = Form(0.5),
    input_type: str = Form("image"),
    image_component: UploadFile = File(None),
    image_solder: UploadFile = File(None),
    background_tasks: BackgroundTasks = BackgroundTasks(),
):
    """
    Inspect a PCB card
    - input_type: "image" or "video"
    - For image: provide image_component and image_solder
    - For video: provide video_component and video_solder (same files for both)
    """
    try:
        if not image_component or not image_solder:
            raise HTTPException(status_code=400, detail="Merci de télécharger les deux images")
        
        comp_bytes = await image_component.read()
        sold_bytes = await image_solder.read()
        
        if not comp_bytes or not sold_bytes:
            raise HTTPException(status_code=400, detail="Les images sont vides")
        
        start_time = time.time()
        
        # Run analysis
        status, all_defects, comp_count, sold_count = analyze_card(
            comp_bytes, 
            sold_bytes, 
            confidence=confidence
        )
        
        # Draw annotations
        annotated_comp = draw_defects_on_image(comp_bytes, all_defects, "composant")
        annotated_sold = draw_defects_on_image(sold_bytes, all_defects, "soudure")
        
        duration_ms = int((time.time() - start_time) * 1000)
        
        inspection_id = None
        
        # Save to Supabase
        if supabase:
            try:
                # Fetch existing columns from schema to avoid PGRST204 errors
                inspection_data = {
                    "status": status,
                    "input_type": "image",
                    "image_component_url": f"data:image/jpeg;base64,{annotated_comp}",
                    "image_solder_url": f"data:image/jpeg;base64,{annotated_sold}",
                    "defects": all_defects,
                    "total_defects": len(all_defects),
                    "composant_defects_count": comp_count,
                    "soudure_defects_count": sold_count,
                    "confidence_threshold": confidence,
                    "inspection_duration_ms": duration_ms,
                    "video_frames_analyzed": 0,
                    "model_composant_version": "1.0",
                    "model_soudure_version": "1.0",
                }
                
                # Try inserting with card_id first; fall back without it if column missing
                try:
                    result = supabase.table("inspections").insert({"card_id": card_id, **inspection_data}).execute()
                except Exception as schema_err:
                    err_str = str(schema_err)
                    if "card_id" in err_str or "PGRST204" in err_str:
                        print(f"[BACKEND] WARNING: 'card_id' column absent, inserting without it")
                        result = supabase.table("inspections").insert(inspection_data).execute()
                    else:
                        raise
                
                inspection_id = result.data[0]["id"] if result.data else None
                
                # Create in-app notification
                if inspection_id:
                    create_in_app_notification(inspection_id, card_id, status, all_defects)
                    
                    # Send email in background
                    if status == "REJETEE":
                        background_tasks.add_task(send_email_alert, card_id, status, all_defects)
            except Exception as e:
                print(f"[BACKEND] ERROR: Erreur Supabase (sauvegarde OK ignoree): {e}")
        else:
            print("[BACKEND] WARNING: Supabase non disponible, resultats non sauvegardes")
        
        return {
            "success": True,
            "id": inspection_id,
            "card_id": card_id,
            "status": status,
            "defects": all_defects,
            "total_defects": len(all_defects),
            "composant_defects": comp_count,
            "soudure_defects": sold_count,
            "image_component_url": f"data:image/jpeg;base64,{annotated_comp}",
            "image_solder_url": f"data:image/jpeg;base64,{annotated_sold}",
            "confidence_used": confidence,
            "duration_ms": duration_ms,
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"[BACKEND] ERROR: Erreur inspection: {e}")
        raise HTTPException(status_code=500, detail=f"Erreur: {str(e)}")

# STATISTICS ENDPOINTS

@app.get("/stats")
async def get_stats():
    """Get inspection statistics"""
    if not supabase:
        raise HTTPException(status_code=500, detail="Base de donnes indisponible")
    
    try:
        result = supabase.table("inspections").select("*").execute()
        inspections = result.data or []
        
        today = datetime.now().date()
        
        total = len(inspections)
        bonnes = sum(1 for i in inspections if i["status"] == "BONNE")
        rejetees = total - bonnes
        
        today_total = sum(1 for i in inspections 
                         if datetime.fromisoformat(i["created_at"][:19]).date() == today)
        today_bonnes = sum(1 for i in inspections 
                          if i["status"] == "BONNE" and 
                          datetime.fromisoformat(i["created_at"][:19]).date() == today)
        today_rejetees = today_total - today_bonnes
        
        # Defect frequency
        defects_freq = {}
        for insp in inspections:
            for defect in insp.get("defects", []):
                name = defect.get("name", "Unknown")
                defects_freq[name] = defects_freq.get(name, 0) + 1
        
        # Last 30 days trend
        inspections_by_day = {}
        for i in range(30):
            date = today - timedelta(days=i)
            inspections_by_day[date.isoformat()] = {"bonnes": 0, "rejetees": 0, "total": 0}
        
        for insp in inspections:
            date_str = insp["created_at"][:10]
            try:
                if date_str in inspections_by_day:
                    inspections_by_day[date_str]["total"] += 1
                    if insp["status"] == "BONNE":
                        inspections_by_day[date_str]["bonnes"] += 1
                    else:
                        inspections_by_day[date_str]["rejetees"] += 1
            except:
                pass
        
        daily_list = sorted([{"date": k, **v} for k, v in inspections_by_day.items()], key=lambda x: x["date"], reverse=True)
        
        taux = (rejetees / total * 100) if total > 0 else 0
        avg_duration = sum(i.get("inspection_duration_ms", 0) for i in inspections) / total if total > 0 else 0
        
        return {
            "total": total,
            "bonnes": bonnes,
            "rejetees": rejetees,
            "taux_defauts": round(taux, 1),
            "avg_duration_ms": int(avg_duration),
            "defects_frequency": dict(sorted(defects_freq.items(), key=lambda x: x[1], reverse=True)),
            "today_total": today_total,
            "today_bonnes": today_bonnes,
            "today_rejetees": today_rejetees,
            "inspections_by_day": daily_list,
        }
        
    except Exception as e:
        print(f"[BACKEND] ERROR: Erreur stats: {e}")
        raise HTTPException(status_code=500, detail=f"Erreur: {str(e)}")

@app.get("/history")
async def get_history(limit: int = 50, status: str = "all", search: str = ""):
    """Get inspection history with filters"""
    if not supabase:
        raise HTTPException(status_code=500, detail="Base de donnes indisponible")
    
    try:
        result = supabase.table("inspections").select("*").order("created_at", desc=True).execute()
        inspections = result.data or []
        
        # Filters
        if status != "all":
            inspections = [i for i in inspections if i["status"] == status]
        
        if search:
            inspections = [i for i in inspections if search.lower() in i.get("card_id", "").lower()]
        
        return inspections[:limit]
        
    except Exception as e:
        print(f"[BACKEND] ERROR: Erreur historique: {e}")
        raise HTTPException(status_code=500, detail=f"Erreur: {str(e)}")

@app.get("/inspection/{inspection_id}")
async def get_inspection(inspection_id: str):
    """Get single inspection"""
    if not supabase:
        raise HTTPException(status_code=500, detail="Base de donnes indisponible")
    
    try:
        result = supabase.table("inspections").select("*").eq("id", inspection_id).execute()
        if result.data:
            return result.data[0]
        raise HTTPException(status_code=404, detail="Inspection non trouvee")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur: {str(e)}")

@app.delete("/inspection/{inspection_id}")
async def delete_inspection(inspection_id: str):
    """Delete inspection"""
    if not supabase:
        raise HTTPException(status_code=500, detail="Base de donnes indisponible")
    
    try:
        supabase.table("inspections").delete().eq("id", inspection_id).execute()
        return {"success": True, "deleted_id": inspection_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur: {str(e)}")

# NOTIFICATION ENDPOINTS

@app.get("/notifications")
async def get_notifications(unread_only: bool = False):
    """Get notifications"""
    if not supabase:
        raise HTTPException(status_code=500, detail="Base de donnes indisponible")
    
    try:
        result = supabase.table("notifications").select("*").order("created_at", desc=True).execute()
        notifications = result.data or []
        
        if unread_only:
            notifications = [n for n in notifications if not n.get("read", False)]
        
        return notifications
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur: {str(e)}")

@app.patch("/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: str):
    """Mark notification as read"""
    if not supabase:
        raise HTTPException(status_code=500, detail="Base de donnes indisponible")
    
    try:
        supabase.table("notifications").update({"read": True}).eq("id", notification_id).execute()
        return {"success": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur: {str(e)}")

@app.patch("/notifications/read-all")
async def mark_all_read():
    """Mark all notifications as read"""
    if not supabase:
        raise HTTPException(status_code=500, detail="Base de donnes indisponible")
    
    try:
        supabase.table("notifications").update({"read": True}).neq("read", True).execute()
        return {"success": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur: {str(e)}")

# ROOT

@app.get("/")
async def root():
    """API root"""
    return {
        "status": "operational",
        "name": "PCB Automated Inspection System",
        "version": "1.0.0",
        "docs": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    print("[BACKEND] INFO: Demarrage du serveur...")
    print("[BACKEND] INFO: Docs: http://localhost:8000/docs")
    uvicorn.run(app, host="0.0.0.0", port=8000)
