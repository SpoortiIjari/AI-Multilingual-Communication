import os
import requests


class WhatsAppService:
    def __init__(self):
        self.token = os.getenv("WHATSAPP_TOKEN", "")
        self.phone_id = os.getenv("WHATSAPP_PHONE_ID", "")
        self.business_account_id = os.getenv("WHATSAPP_BUSINESS_ACCOUNT_ID", "")
        self.is_configured = bool(self.token and self.phone_id)

    def test_connection(self):
        """Test WhatsApp Business API or report mock mode."""
        if not self.is_configured:
            return {
                "status": "failed" if os.getenv("REQUIRE_WHATSAPP_LIVE") else "success",
                "configured": False,
                "mode": "mock",
                "message": "WhatsApp Business API is not configured with real tokens (Development/Mock Mode)."
            }

        try:
            url = f"https://graph.facebook.com/v18.0/{self.phone_id}"
            headers = {"Authorization": f"Bearer {self.token}"}
            res = requests.get(url, headers=headers, timeout=5)
            if res.status_code == 200:
                return {
                    "status": "success",
                    "configured": True,
                    "mode": "live",
                    "message": "WhatsApp Business API connection successful."
                }
            else:
                return {
                    "status": "failed",
                    "configured": True,
                    "mode": "live",
                    "message": f"WhatsApp API authentication failed (HTTP {res.status_code})."
                }
        except Exception as e:
            return {
                "status": "failed",
                "configured": True,
                "mode": "live",
                "message": f"WhatsApp service unavailable: {str(e)}"
            }

    def send_message(self, phone_number: str, message: str, campaign_id: int = None):
        """Send WhatsApp message via Graph API or safe development mock."""
        target_phone = phone_number or "+91 98765 43210"

        if not self.is_configured:
            return {
                "status": "sent",
                "mode": "mock",
                "recipient": target_phone,
                "details": f"WhatsApp broadcast dispatched via Mock API to {target_phone}. Campaign #{campaign_id or 'N/A'}"
            }

        try:
            url = f"https://graph.facebook.com/v18.0/{self.phone_id}/messages"
            payload = {
                "messaging_product": "whatsapp",
                "recipient_type": "individual",
                "to": target_phone,
                "type": "text",
                "text": {"preview_url": False, "body": message}
            }
            headers = {
                "Authorization": f"Bearer {self.token}",
                "Content-Type": "application/json"
            }
            res = requests.post(url, json=payload, headers=headers, timeout=10)
            if res.status_code in [200, 201]:
                return {
                    "status": "sent",
                    "mode": "live",
                    "recipient": target_phone,
                    "details": f"WhatsApp message delivered to {target_phone}."
                }
            else:
                return {
                    "status": "failed",
                    "mode": "live",
                    "recipient": target_phone,
                    "error": f"Meta Graph API error (HTTP {res.status_code}): {res.text}",
                    "details": "WhatsApp delivery failed via Meta Cloud API."
                }
        except Exception as e:
            return {
                "status": "failed",
                "mode": "live",
                "recipient": target_phone,
                "error": str(e),
                "details": f"WhatsApp delivery failed: {str(e)}"
            }


whatsapp_service = WhatsAppService()
