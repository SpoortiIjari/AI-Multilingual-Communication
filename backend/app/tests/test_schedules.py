import os
import unittest
from datetime import datetime, timedelta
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
from app.repositories import schedule_repository
from app.services import scheduler_service

# Create SQLite test database
SQLALCHEMY_DATABASE_URL = "sqlite:///./test_schedules.db"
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


class TestSchedulesModule(unittest.TestCase):

    def setUp(self):
        app.dependency_overrides[get_db] = override_get_db
        Base.metadata.create_all(bind=engine)
        # Create test campaigns
        db = TestingSessionLocal()

        self.approved_camp = Campaign(
            title="Dengue Awareness Notice",
            message="Clean standing water around your home.",
            language="English",
            district="Bengaluru",
            category="Health",
            status="Approved",
            created_by="admin@jansamvad.gov.in",
            campaign_type="Awareness"
        )
        self.draft_camp = Campaign(
            title="Draft Notice",
            message="Unapproved draft campaign.",
            language="English",
            district="All",
            category="General",
            status="Draft",
            created_by="manager@jansamvad.gov.in",
            campaign_type="Awareness"
        )
        db.add(self.approved_camp)
        db.add(self.draft_camp)
        db.commit()
        db.refresh(self.approved_camp)
        db.refresh(self.draft_camp)
        db.close()

    def test_01_create_schedule_success(self):
        tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
        payload = {
            "campaign_id": self.approved_camp.id,
            "scheduled_date": tomorrow,
            "scheduled_time": "10:00",
            "timezone": "Asia/Kolkata",
            "frequency": "One Time",
            "channels": ["email", "sms", "push"],
            "priority": "High"
        }
        res = client.post("/schedules/", json=payload)
        self.assertEqual(res.status_code, 200)
        data = res.json()["data"]
        self.assertEqual(data["campaign_id"], self.approved_camp.id)
        self.assertEqual(data["status"], "scheduled")
        self.assertEqual(data["priority"], "High")

    def test_02_validation_no_channels(self):
        tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
        payload = {
            "campaign_id": self.approved_camp.id,
            "scheduled_date": tomorrow,
            "scheduled_time": "10:00",
            "channels": []
        }
        res = client.post("/schedules/", json=payload)
        self.assertIn(res.status_code, [400, 422])


    def test_03_validation_past_date(self):
        payload = {
            "campaign_id": self.approved_camp.id,
            "scheduled_date": "2020-01-01",
            "scheduled_time": "10:00",
            "frequency": "One Time",
            "channels": ["email"]
        }
        res = client.post("/schedules/", json=payload)
        self.assertEqual(res.status_code, 400)
        self.assertIn("Scheduled time must be in the future.", res.json()["detail"])

    def test_04_get_all_schedules(self):
        res = client.get("/schedules/")
        self.assertEqual(res.status_code, 200)
        self.assertIn("data", res.json())

    def test_05_cancel_schedule(self):
        tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
        payload = {
            "campaign_id": self.approved_camp.id,
            "scheduled_date": tomorrow,
            "scheduled_time": "14:00",
            "channels": ["email"]
        }
        res = client.post("/schedules/", json=payload)
        sch_id = res.json()["data"]["id"]

        cancel_res = client.post(f"/schedules/{sch_id}/cancel")
        self.assertEqual(cancel_res.status_code, 200)
        self.assertEqual(cancel_res.json()["data"]["status"], "cancelled")

    def test_06_priority_queue_sorting(self):
        db = TestingSessionLocal()
        past_utc = "2020-01-01 10:00:00"
        
        # Schedule Normal priority
        sch_normal = schedule_repository.create_schedule(db, {
            "campaign_id": self.approved_camp.id,
            "campaign_name": self.approved_camp.title,
            "scheduled_at_utc": past_utc,
            "scheduled_date": "2020-01-01",
            "scheduled_time": "10:00",
            "priority": "Normal",
            "channels": ["email"]
        })
        # Schedule Critical priority
        sch_critical = schedule_repository.create_schedule(db, {
            "campaign_id": self.approved_camp.id,
            "campaign_name": self.approved_camp.title,
            "scheduled_at_utc": past_utc,
            "scheduled_date": "2020-01-01",
            "scheduled_time": "10:00",
            "priority": "Critical",
            "channels": ["email"]
        })

        now_utc = "2030-01-01 00:00:00"
        due_schedules = schedule_repository.get_due_schedules(db, now_utc)
        
        # Critical should appear before Normal
        critical_idx = next(i for i, s in enumerate(due_schedules) if s.id == sch_critical.id)
        normal_idx = next(i for i, s in enumerate(due_schedules) if s.id == sch_normal.id)
        self.assertLess(critical_idx, normal_idx)
        db.close()

    def test_07_duplicate_execution_prevention_lock(self):
        db = TestingSessionLocal()
        past_utc = "2020-01-01 10:00:00"
        sch = schedule_repository.create_schedule(db, {
            "campaign_id": self.approved_camp.id,
            "campaign_name": self.approved_camp.title,
            "scheduled_at_utc": past_utc,
            "scheduled_date": "2020-01-01",
            "scheduled_time": "10:00",
            "channels": ["email"]
        })

        # First lock attempt -> True
        lock1 = schedule_repository.lock_schedule_for_processing(db, sch.id)
        self.assertTrue(lock1)

        # Second lock attempt -> False (Duplicate execution blocked!)
        lock2 = schedule_repository.lock_schedule_for_processing(db, sch.id)
        self.assertFalse(lock2)
        db.close()

    def test_08_unapproved_campaign_blocked(self):
        db = TestingSessionLocal()
        sch = schedule_repository.create_schedule(db, {
            "campaign_id": self.draft_camp.id,
            "campaign_name": self.draft_camp.title,
            "scheduled_at_utc": "2020-01-01 10:00:00",
            "scheduled_date": "2020-01-01",
            "scheduled_time": "10:00",
            "channels": ["email"]
        })
        
        res = scheduler_service.execute_scheduled_campaign(db, sch.id)
        self.assertEqual(res["status"], "blocked")
        self.assertIn("has not been approved", res["message"])
        db.close()


if __name__ == "__main__":
    unittest.main()
