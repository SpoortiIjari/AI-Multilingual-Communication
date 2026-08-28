import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart


class EmailService:
    def __init__(self):
        self.smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
        self.smtp_port = int(os.getenv("SMTP_PORT", "587"))
        self.smtp_username = os.getenv("SMTP_USERNAME", "")
        self.smtp_password = os.getenv("SMTP_PASSWORD", "")
        self.sender_email = os.getenv("SENDER_EMAIL", "notifications@jansamvad.gov.in")
        self.is_configured = bool(self.smtp_username and self.smtp_password)

    def test_connection(self):
        """Test SMTP server connectivity or report mock mode."""
        if not self.is_configured:
            return {
                "status": "success",
                "configured": False,
                "mode": "mock",
                "message": "Email channel connection verified (Development/Mock Mode)."
            }

        try:
            server = smtplib.SMTP(self.smtp_server, self.smtp_port, timeout=5)
            server.starttls()
            server.login(self.smtp_username, self.smtp_password)
            server.quit()
            return {
                "status": "success",
                "configured": True,
                "mode": "live",
                "message": f"Email channel connection successful ({self.smtp_server}:{self.smtp_port})."
            }
        except Exception as e:
            return {
                "status": "failed",
                "configured": True,
                "mode": "live",
                "message": f"Email service unavailable: {str(e)}"
            }

    def send_email(self, recipient_email: str, subject: str, message: str, campaign_id: int = None):
        """Send email via real SMTP or safe development mock."""
        recipient = recipient_email or "public-all@jansamvad.gov.in"
        
        if not self.is_configured:
            # Safe Development / Mock Mode
            return {
                "status": "sent",
                "mode": "mock",
                "recipient": recipient,
                "details": f"Email dispatched via Mock SMTP to {recipient}. Campaign #{campaign_id or 'N/A'}"
            }

        try:
            msg = MIMEMultipart()
            msg["From"] = self.sender_email
            msg["To"] = recipient
            msg["Subject"] = subject or "Public Awareness Campaign"
            msg.attach(MIMEText(message, "plain"))

            server = smtplib.SMTP(self.smtp_server, self.smtp_port, timeout=10)
            server.starttls()
            server.login(self.smtp_username, self.smtp_password)
            server.sendmail(self.sender_email, [recipient], msg.as_string())
            server.quit()

            return {
                "status": "sent",
                "mode": "live",
                "recipient": recipient,
                "details": f"Live email successfully delivered to {recipient} via {self.smtp_server}."
            }
        except Exception as e:
            return {
                "status": "failed",
                "mode": "live",
                "recipient": recipient,
                "error": str(e),
                "details": f"Email delivery failed: {str(e)}"
            }


email_service = EmailService()
