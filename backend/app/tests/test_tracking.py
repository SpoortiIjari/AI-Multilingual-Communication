import unittest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.database.session import get_db
from app.database.base import Base
from app.models.user import User
from app.models.audience import Audience
from app.models.campaign import Campaign
from app.models.notification import Notification
from app.models.translation import Translation
from app.models.feedback import Feedback
from app.models.template import Template
from app.models.channel import ChannelConfig, ChannelDeliveryLog, WebBroadcast
from app.models.schedule import CampaignSchedule

# SQLite test database for tracking tests
SQLALCHEMY_DATABASE_URL = "sqlite:///./test_tracking.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)


def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


class TestTrackingModule(unittest.TestCase):

    def setUp(self):
        app.dependency_overrides[get_db] = override_get_db
        Base.metadata.create_all(bind=engine)
        db = TestingSessionLocal()

        db.query(ChannelDeliveryLog).delete()
        db.commit()

        # Seed test logs
        l1 = ChannelDeliveryLog(
            campaign_id=1,
            channel="email",
            recipient="test1@example.com",
            status="Delivered",
            timestamp="2026-08-24 10:00:00",
            opened=True,
            clicked=True,
            responded=False,
            participated=False
        )
        l2 = ChannelDeliveryLog(
            campaign_id=1,
            channel="sms",
            recipient="+919876543210",
            status="Failed",
            timestamp="2026-08-24 10:05:00",
            opened=False,
            clicked=False,
            responded=False,
            participated=False,
            error_message="Gateway timeout"
        )
        l3 = ChannelDeliveryLog(
            campaign_id=1,
            channel="whatsapp",
            recipient="+919876543211",
            status="Pending",
            timestamp="2026-08-24 10:10:00"
        )
        l4 = ChannelDeliveryLog(
            campaign_id=1,
            channel="push",
            recipient="device_token_xyz",
            status="Retrying",
            timestamp="2026-08-24 10:15:00"
        )
        db.add_all([l1, l2, l3, l4])
        db.commit()

        self.l1_id = l1.id
        self.l2_id = l2.id
        db.close()

    def test_01_get_tracking_metrics(self):
        res = client.get("/tracking/metrics")
        self.assertEqual(res.status_code, 200)
        data = res.json()["data"]

        self.assertIn("delivery_status", data)
        self.assertIn("engagement_metrics", data)

        ds = data["delivery_status"]
        self.assertIn("delivered", ds)
        self.assertIn("failed", ds)
        self.assertIn("pending", ds)
        self.assertIn("retrying", ds)
        self.assertGreater(ds["delivered"]["count"], 0)

        em = data["engagement_metrics"]
        self.assertIn("open_rate", em)
        self.assertIn("click_through_rate", em)
        self.assertIn("responses", em)
        self.assertIn("participation", em)

    def test_02_get_tracking_logs(self):
        res = client.get("/tracking/logs")
        self.assertEqual(res.status_code, 200)
        logs = res.json()["data"]
        self.assertIsInstance(logs, list)
        self.assertGreaterEqual(len(logs), 4)

    def test_03_record_engagement_event(self):
        res = client.post(f"/tracking/simulate-event?log_id={self.l1_id}&event_type=click")
        self.assertEqual(res.status_code, 200)
        data = res.json()["data"]
        self.assertTrue(data["opened"])
        self.assertTrue(data["clicked"])

    def test_04_single_log_retry(self):
        res = client.post(f"/tracking/retry/{self.l2_id}")
        self.assertEqual(res.status_code, 200)
        data = res.json()["data"]
        self.assertEqual(data["status"], "Delivered")
        self.assertGreaterEqual(data["retry_count"], 1)

    def test_05_batch_retry_failed(self):
        res = client.post("/tracking/retry-all-failed")
        self.assertEqual(res.status_code, 200)
        self.assertIn("count", res.json())


if __name__ == "__main__":
    unittest.main()
