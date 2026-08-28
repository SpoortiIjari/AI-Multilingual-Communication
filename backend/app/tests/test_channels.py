import os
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

# Create SQLite test database
SQLALCHEMY_DATABASE_URL = "sqlite:///./test_channels.db"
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


class TestChannelsModule(unittest.TestCase):

    def setUp(self):
        app.dependency_overrides[get_db] = override_get_db
        Base.metadata.create_all(bind=engine)

    def test_01_get_channel_configurations(self):

        response = client.get("/channels/config")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("data", data)
        self.assertEqual(len(data["data"]), 5)
        keys = {c["channel_key"] for c in data["data"]}
        self.assertEqual(keys, {"email", "sms", "whatsapp", "push", "web"})

    def test_02_update_channel_configuration(self):
        # Toggle whatsapp channel to enabled
        res = client.patch("/channels/config/whatsapp", json={"enabled": True, "config_status": "Connected"})
        self.assertEqual(res.status_code, 200)
        self.assertTrue(res.json()["data"]["enabled"])

        # Check via GET /channels/config
        get_res = client.get("/channels/config")
        cfg = next(c for c in get_res.json()["data"] if c["channel_key"] == "whatsapp")
        self.assertTrue(cfg["enabled"])

    def test_03_test_channel_connections(self):
        res = client.post("/channels/test", json={"channels": ["email", "sms", "push"]})
        self.assertEqual(res.status_code, 200)
        results = res.json()["results"]
        self.assertIn("email", results)
        self.assertIn("sms", results)
        self.assertIn("push", results)
        self.assertEqual(results["email"]["status"], "success")

    def test_04_send_multi_channel_validation_no_channels(self):
        res = client.post("/channels/send", json={"campaign_id": 1, "channels": []})
        self.assertEqual(res.status_code, 400)
        self.assertIn("Please select at least one communication channel.", res.json()["detail"])

    def test_05_send_multi_channel_campaign_not_found(self):
        res = client.post("/channels/send", json={"campaign_id": 99999, "channels": ["email", "sms"]})
        self.assertEqual(res.status_code, 404)
        self.assertIn("not found", res.json()["detail"].lower())

    def test_06_send_multi_channel_success(self):
        # 1. Create a test campaign directly in test db
        db = TestingSessionLocal()
        camp = Campaign(
            title="Dengue Awareness Public Notice",
            message="Heavy rainfall expected. Stay safe and avoid stagnant water.",
            language="English",
            district="Bengaluru",
            category="Emergency",
            status="Approved",
            created_by="admin@jansamvad.gov.in",
            campaign_type="Awareness"
        )
        db.add(camp)
        db.commit()
        db.refresh(camp)
        db.close()

        # 2. Dispatch multi-channel send
        res = client.post("/channels/send", json={
            "campaign_id": camp.id,
            "channels": ["email", "sms", "push", "web"]
        })
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["campaign_id"], camp.id)
        self.assertIn(data["overall_status"], ["success", "partial_success"])
        self.assertIn("channels", data)
        self.assertEqual(data["channels"]["email"]["status"], "sent")
        self.assertEqual(data["channels"]["sms"]["status"], "sent")
        self.assertEqual(data["channels"]["push"]["status"], "sent")
        self.assertEqual(data["channels"]["web"]["status"], "sent")

    def test_07_web_broadcasts_endpoint(self):
        res = client.get("/channels/web-broadcasts")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("data", data)
        self.assertGreaterEqual(len(data["data"]), 1)


if __name__ == "__main__":
    unittest.main()
