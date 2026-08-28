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

# SQLite test database for feedback tests
SQLALCHEMY_DATABASE_URL = "sqlite:///./test_feedback.db"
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


class TestFeedbackModule(unittest.TestCase):

    def setUp(self):
        app.dependency_overrides[get_db] = override_get_db
        Base.metadata.create_all(bind=engine)
        db = TestingSessionLocal()

        db.query(Feedback).delete()
        db.commit()

        fb1 = Feedback(
            comment="The health broadcast was extremely clear and helpful! Thank you.",
            rating=5,
            sentiment="Positive",
            sentiment_score=0.9,
            channel="whatsapp",
            language="English",
            location="Bengaluru"
        )
        fb2 = Feedback(
            comment="When will the distribution drive start in Mysuru?",
            rating=3,
            sentiment="Neutral",
            sentiment_score=0.0,
            channel="sms",
            language="English",
            location="Mysuru"
        )
        fb3 = Feedback(
            comment="The notification link failed to open on my mobile browser.",
            rating=1,
            sentiment="Negative",
            sentiment_score=-0.8,
            channel="web",
            language="English",
            location="Bengaluru"
        )
        db.add_all([fb1, fb2, fb3])
        db.commit()
        db.close()

    def test_01_create_feedback_ai_sentiment(self):
        payload = {
            "comment": "Great emergency broadcast! Kept our family safe.",
            "rating": 5,
            "channel": "sms",
            "language": "English",
            "location": "Bengaluru"
        }
        res = client.post("/feedback/", json=payload)
        self.assertEqual(res.status_code, 200)
        data = res.json()["data"]
        self.assertIn("sentiment", data)
        self.assertEqual(data["sentiment"], "Positive")

    def test_02_get_feedback_analytics(self):
        res = client.get("/feedback/analytics")
        self.assertEqual(res.status_code, 200)
        data = res.json()["data"]

        self.assertIn("summary_cards", data)
        self.assertIn("sentiment_overview", data)
        self.assertIn("engagement_trend", data)

        so = data["sentiment_overview"]
        self.assertIn("positive", so)
        self.assertIn("neutral", so)
        self.assertIn("negative", so)

    def test_03_feedback_filters(self):
        res = client.get("/feedback/?sentiment=Positive")
        self.assertEqual(res.status_code, 200)
        logs = res.json()["data"]
        self.assertGreaterEqual(len(logs), 1)

    def test_04_reanalyze_feedback(self):
        res = client.post("/feedback/reanalyze")
        self.assertEqual(res.status_code, 200)
        self.assertIn("count", res.json())


if __name__ == "__main__":
    unittest.main()
