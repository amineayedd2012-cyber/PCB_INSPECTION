import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from dotenv import load_dotenv

load_dotenv()


def create_in_app_notification(inspection_id, card_id, status, defects):
    """Create an in-app notification in Supabase with a title field."""
    try:
        from supabase_client import supabase
        if not supabase:
            return

        # Build a descriptive title
        if status == "REJETEE":
            title = f"🚨 Carte {card_id} rejetée"
        else:
            title = f"✅ Carte {card_id} validée"

        defect_names = list(set(d.get("name", "Inconnu") for d in defects))

        supabase.table("notifications").insert({
            "inspection_id": inspection_id,
            "card_id": card_id,
            "title": title,
            "message": f"Inspection terminée - {status} ({len(defects)} défaut(s))",
            "defect_count": len(defects),
            "defect_types": ", ".join(defect_names) if defect_names else "Aucun",
            "type": "defect_alert" if status == "REJETEE" else "info",
        }).execute()

        print(f"[NOTIF] ✅ Notification créée pour {card_id} ({status})")
    except Exception as e:
        print(f"[NOTIF] ❌ Notification locale ignorée (erreur Supabase): {e}")


def send_email_alert(card_id, status, defects):
    """Send email alert via SMTP when a card is rejected."""
    send_enabled = os.getenv("SEND_EMAIL_NOTIFICATIONS", "False").strip().lower()
    if send_enabled not in ("true", "1", "yes"):
        print(f"[NOTIF] 📧 Email désactivé (SEND_EMAIL_NOTIFICATIONS={send_enabled})")
        return

    smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_user = os.getenv("SMTP_USER", "")
    smtp_password = os.getenv("SMTP_PASSWORD", "")
    recipient = os.getenv("ALERT_EMAIL_TO", smtp_user)

    if not smtp_user or not smtp_password or smtp_user == "your-email@gmail.com":
        print("[NOTIF] ⚠️ Email non configuré - vérifiez SMTP_USER et SMTP_PASSWORD dans .env")
        return

    try:
        # Build defect summary
        defect_names = list(set(d.get("name", "Inconnu") for d in defects))
        defect_list_html = "".join(
            f"<li><strong>{name}</strong></li>" for name in defect_names
        )

        subject = f"🚨 PCB Inspector - Carte {card_id} REJETÉE ({len(defects)} défaut(s))"

        html_body = f"""
        <html>
        <body style="font-family: Arial, sans-serif; background: #0f172a; color: #e2e8f0; padding: 20px;">
            <div style="max-width: 600px; margin: 0 auto; background: #1e293b; border-radius: 12px; padding: 24px; border: 1px solid #334155;">
                <h2 style="color: #ef4444; margin-top: 0;">🚨 Alerte Inspection PCB</h2>
                <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #334155; color: #94a3b8;">Carte ID</td>
                        <td style="padding: 8px; border-bottom: 1px solid #334155; font-weight: bold;">{card_id}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #334155; color: #94a3b8;">Statut</td>
                        <td style="padding: 8px; border-bottom: 1px solid #334155; color: #ef4444; font-weight: bold;">{status}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #334155; color: #94a3b8;">Nombre de défauts</td>
                        <td style="padding: 8px; border-bottom: 1px solid #334155; font-weight: bold;">{len(defects)}</td>
                    </tr>
                </table>
                <h3 style="color: #f59e0b;">Types de défauts détectés :</h3>
                <ul style="color: #fca5a5;">
                    {defect_list_html}
                </ul>
                <hr style="border: 1px solid #334155; margin: 20px 0;">
                <p style="color: #64748b; font-size: 12px; text-align: center;">
                    PCB Automated Inspection System — Email automatique
                </p>
            </div>
        </body>
        </html>
        """

        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = smtp_user
        msg["To"] = recipient
        msg.attach(MIMEText(html_body, "html"))

        with smtplib.SMTP(smtp_server, smtp_port) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(smtp_user, smtp_password)
            server.sendmail(smtp_user, recipient, msg.as_string())

        print(f"[NOTIF] ✅ Email envoyé à {recipient} pour carte {card_id}")

    except smtplib.SMTPAuthenticationError:
        print(f"[NOTIF] ❌ Échec authentification SMTP - vérifiez SMTP_USER/SMTP_PASSWORD")
    except smtplib.SMTPException as e:
        print(f"[NOTIF] ❌ Erreur SMTP: {e}")
    except Exception as e:
        print(f"[NOTIF] ❌ Erreur envoi email: {e}")


def get_notification_for_frontend():
    """Get recent notifications for API response."""
    try:
        from supabase_client import supabase
        if not supabase:
            return []
        result = supabase.table("notifications").select("*").order(
            "created_at", desc=True
        ).limit(20).execute()
        return result.data or []
    except Exception as e:
        print(f"[NOTIF] ❌ Erreur récupération notifications: {e}")
        return []
