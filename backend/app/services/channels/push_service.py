import os
import requests


class PushNotificationService:
    def __init__(self):
        self.server_key = os.getenv("PUSH_SERVER_KEY", "")
        self.fcm_project_id = os.getenv("FCM_PROJECT_ID", "")
        self.is_configured = bool(self.server_key or self.fcm_project_id)

    def test_connection(self):
        """Test Push Notification Provider or report mock mode."""
        if not self.is_configured:
            return {
                "status": "success",
                "configured": False,
                "mode": "mock",
                "message": "Push Notification channel connection verified (Development/Mock Mode)."
            }

        try:
            # FCM legacy HTTP ping check
            headers = {
                "Authorization": f"key={self.server_key}",
                "Content-Type": "application/json"
            }
            res = requests.post("https://fcm.googleapis.com/fcm/send", json={"dry_run": True}, headers=headers, timeout=5)
            if res.status_code in [200, 400]:
                return {
                    "status": "success",
                    "configured": True,
                    "mode": "live",
                    "message": "Push Notification provider connection successful."
                }
            else:
                return {
                    "status": "failed",
                    "configured": True,
                    "mode": "live",
                    "message": f"Push Notification service returned HTTP status {res.status_code}."
                }
        except Exception as e:
            return {
                "status": "failed",
                "configured": True,
                "mode": "live",
                "message": f"Push Notification service unavailable: {str(e)}"
            }

    def send_notification(self, title: str, message: str, target: str = None, campaign_id: int = None):
        """Send Push Notification via FCM/APNS or safe development mock."""
        target_topic = target or "all_citizens"

        if not self.is_configured:
            return {
                "status": "sent",
                "mode": "mock",
                "recipient": f"Topic: {target_topic}",
                "details": f"Push Notification broadcast dispatched to '{target_topic}'. Campaign #{campaign_id or 'N/A'}"
            }

        try:
            url = "https://fcm.googleapis.com/fcm/send"
            payload = {
                "to": f"/topics/{target_topic}",
                "notification": {
                    "title": title or "Public Announcement",
                    "body": message,
                    "sound": "default"
                },
                "data": {
                    "campaign_id": str(campaign_id or "")
                }
            }
            headers = {
                "Authorization": f"key={self.server_key}",
                "Content-Type": "application/json"
            }
            res = requests.post(url, json=payload, headers=headers, timeout=10)
            if res.status_code == 200:
                return {
                    "status": "sent",
                    "mode": "live",
                    "recipient": f"Topic: {target_topic}",
                    "details": f"Push notification successfully delivered to FCM topic '{target_topic}'."
                }
            else:
                return {
                    "status": "failed",
                    "mode": "live",
                    "recipient": f"Topic: {target_topic}",
                    "error": f"FCM Error HTTP {res.status_code}: {res.text}",
                    "details": "Push notification delivery failed."
                }
        except Exception as e:
            return {
                "status": "failed",
                "mode": "live",
                "recipient": f"Topic: {target_topic}",
                "error": str(e),
                "details": f"Push notification delivery failed: {str(e)}"
            }


push_notification_service = PushNotificationService()
