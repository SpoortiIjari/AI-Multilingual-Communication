from datetime import datetime
from sqlalchemy.orm import Session
from app.models.channel import ChannelConfig, ChannelDeliveryLog, WebBroadcast

DEFAULT_CHANNELS = [
    {
        "channel_key": "email",
        "channel_name": "Email",
        "enabled": True,
        "config_status": "Connected",
        "provider_info": "SMTP Gateway Service / Development Mock"
    },
    {
        "channel_key": "sms",
        "channel_name": "SMS",
        "enabled": True,
        "config_status": "Connected",
        "provider_info": "Twilio / Telecom Gateway Mock"
    },
    {
        "channel_key": "whatsapp",
        "channel_name": "WhatsApp",
        "enabled": False,
        "config_status": "Not Configured",
        "provider_info": "Meta WhatsApp Business Cloud API"
    },
    {
        "channel_key": "push",
        "channel_name": "Push Notification",
        "enabled": True,
        "config_status": "Connected",
        "provider_info": "Firebase Cloud Messaging (FCM) / Web Push Mock"
    },
    {
        "channel_key": "web",
        "channel_name": "Web Broadcast",
        "enabled": True,
        "config_status": "Connected",
        "provider_info": "JanSamvad Core Portal Announcement Network"
    }
]


def seed_default_channels(db: Session):
    existing_keys = {c.channel_key for c in db.query(ChannelConfig).all()}
    created = False
    for ch in DEFAULT_CHANNELS:
        if ch["channel_key"] not in existing_keys:
            new_ch = ChannelConfig(
                channel_key=ch["channel_key"],
                channel_name=ch["channel_name"],
                enabled=ch["enabled"],
                config_status=ch["config_status"],
                provider_info=ch["provider_info"],
                updated_at=datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            )
            db.add(new_ch)
            created = True
    if created:
        db.commit()


def get_all_configs(db: Session):
    seed_default_channels(db)
    return db.query(ChannelConfig).all()


def get_config_by_key(db: Session, channel_key: str):
    seed_default_channels(db)
    return db.query(ChannelConfig).filter(ChannelConfig.channel_key == channel_key.lower()).first()


def update_config(db: Session, channel_key: str, enabled: bool = None, config_status: str = None, provider_info: str = None):
    cfg = get_config_by_key(db, channel_key)
    if not cfg:
        return None
    
    if enabled is not None:
        cfg.enabled = enabled
    if config_status is not None:
        cfg.config_status = config_status
    if provider_info is not None:
        cfg.provider_info = provider_info
        
    cfg.updated_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    db.commit()
    db.refresh(cfg)
    return cfg


def log_delivery(db: Session, campaign_id: int, channel: str, recipient: str = None, status: str = "sent", details: str = None, error_message: str = None):
    log_entry = ChannelDeliveryLog(
        campaign_id=campaign_id,
        channel=channel.lower(),
        recipient=recipient,
        status=status,
        timestamp=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        details=details,
        error_message=error_message
    )
    db.add(log_entry)
    db.commit()
    db.refresh(log_entry)
    return log_entry


def create_web_broadcast(db: Session, campaign_id: int, title: str, message: str, category: str = None, district: str = None):
    broadcast = WebBroadcast(
        campaign_id=campaign_id,
        title=title,
        message=message,
        category=category or "General",
        district=district or "All Districts",
        created_at=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        is_active=True
    )
    db.add(broadcast)
    db.commit()
    db.refresh(broadcast)
    return broadcast


def get_active_web_broadcasts(db: Session, limit: int = 10):
    return db.query(WebBroadcast).filter(WebBroadcast.is_active == True).order_by(WebBroadcast.id.desc()).limit(limit).all()
