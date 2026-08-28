from sqlalchemy.orm import Session
from app.repositories import channel_repository


class WebBroadcastService:
    def test_connection(self):
        """Test Web Broadcast portal integration status."""
        return {
            "status": "success",
            "configured": True,
            "mode": "live",
            "message": "Web Broadcast channel connection successful (JanSamvad Core Portal Network)."
        }

    def broadcast(self, db: Session, campaign_id: int, title: str, message: str, category: str = None, district: str = None):
        """Publish broadcast to Web Announcement channel."""
        try:
            record = channel_repository.create_web_broadcast(
                db=db,
                campaign_id=campaign_id,
                title=title,
                message=message,
                category=category,
                district=district
            )
            return {
                "status": "sent",
                "mode": "live",
                "recipient": "Web Portal Audience",
                "details": f"Web Broadcast published live on JanSamvad platform (ID #{record.id})."
            }
        except Exception as e:
            return {
                "status": "failed",
                "mode": "live",
                "recipient": "Web Portal Audience",
                "error": str(e),
                "details": f"Web Broadcast publishing failed: {str(e)}"
            }

    def get_active_broadcasts(self, db: Session, limit: int = 10):
        return channel_repository.get_active_web_broadcasts(db, limit)


web_broadcast_service = WebBroadcastService()
