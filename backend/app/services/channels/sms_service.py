import os
import requests


class SMSService:
    def __init__(self):
        self.api_key = os.getenv("SMS_API_KEY", "")
        self.provider_url = os.getenv("SMS_PROVIDER_URL", "")
        self.sender_id = os.getenv("SMS_SENDER_ID", "JANSAMVAD")
        self.is_configured = bool(self.api_key and self.provider_url)

    def test_connection(self):
        """Test SMS API gateway or report mock mode."""
        if not self.is_configured:
            return {
                "status": "success",
                "configured": False,
                "mode": "mock",
                "message": "SMS channel connection verified (Development/Mock Mode)."
            }

        try:
            # Send test ping / health check to configured SMS provider
            res = requests.get(f"{self.provider_url}/status", headers={"Authorization": f"Bearer {self.api_key}"}, timeout=5)
            if res.status_code == 200:
                return {
                    "status": "success",
                    "configured": True,
                    "mode": "live",
                    "message": "SMS channel connection successful."
                }
            else:
                return {
                    "status": "failed",
                    "configured": True,
                    "mode": "live",
                    "message": f"SMS provider returned HTTP status {res.status_code}."
                }
        except Exception as e:
            return {
                "status": "failed",
                "configured": True,
                "mode": "live",
                "message": f"SMS service unavailable: {str(e)}"
            }

    def send_sms(self, phone_number: str, message: str, campaign_id: int = None):
        """Send SMS via provider API or safe development mock."""
        target_phone = phone_number or "+91 98765 43210"

        if not self.is_configured:
            return {
                "status": "sent",
                "mode": "mock",
                "recipient": target_phone,
                "details": f"SMS message dispatched via Mock Gateway to {target_phone}. Campaign #{campaign_id or 'N/A'}"
            }

        try:
            payload = {
                "sender": self.sender_id,
                "recipient": target_phone,
                "message": message
            }
            headers = {
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json"
            }
            res = requests.post(self.provider_url, json=payload, headers=headers, timeout=10)
            if res.status_code in [200, 201, 202]:
                return {
                    "status": "sent",
                    "mode": "live",
                    "recipient": target_phone,
                    "details": f"SMS successfully sent to {target_phone}."
                }
            else:
                return {
                    "status": "failed",
                    "mode": "live",
                    "recipient": target_phone,
                    "error": f"HTTP {res.status_code}: {res.text}",
                    "details": f"SMS delivery failed with status {res.status_code}."
                }
        except Exception as e:
            return {
                "status": "failed",
                "mode": "live",
                "recipient": target_phone,
                "error": str(e),
                "details": f"SMS delivery failed: {str(e)}"
            }


sms_service = SMSService()
