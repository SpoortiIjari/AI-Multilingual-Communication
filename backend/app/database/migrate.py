from sqlalchemy import text
from app.database.database import engine


def run_migrations():
    """Safely apply column additions to PostgreSQL / SQLite database tables."""
    print(f"[DB Migration] Database engine dialect: {engine.name}")

    feedback_columns = [
        ("campaign_title", "VARCHAR"),
        ("sentiment", "VARCHAR DEFAULT 'Neutral'"),
        ("sentiment_score", "FLOAT DEFAULT 0.0"),
        ("channel", "VARCHAR DEFAULT 'web'"),
        ("language", "VARCHAR DEFAULT 'English'"),
        ("location", "VARCHAR DEFAULT 'All'"),
        ("category_tag", "VARCHAR")
    ]

    delivery_log_columns = [
        ("retry_count", "INTEGER DEFAULT 0"),
        ("max_retries", "INTEGER DEFAULT 3"),
        ("opened", "BOOLEAN DEFAULT FALSE"),
        ("clicked", "BOOLEAN DEFAULT FALSE"),
        ("responded", "BOOLEAN DEFAULT FALSE"),
        ("participated", "BOOLEAN DEFAULT FALSE"),
        ("updated_at", "VARCHAR")
    ]

    with engine.begin() as conn:
        # 1. Update feedback table
        for col_name, col_type in feedback_columns:
            try:
                conn.execute(text(f"ALTER TABLE feedback ADD COLUMN IF NOT EXISTS {col_name} {col_type};"))
                print(f"[DB Migration] Checked/Added column '{col_name}' in feedback table.")
            except Exception as e:
                # Fallback for SQLite which doesn't support IF NOT EXISTS in ALTER TABLE
                try:
                    conn.execute(text(f"ALTER TABLE feedback ADD COLUMN {col_name} {col_type};"))
                    print(f"[DB Migration] Added column '{col_name}' in feedback table.")
                except Exception as ex:
                    pass  # Column already exists

        # 2. Update channel_delivery_logs table
        for col_name, col_type in delivery_log_columns:
            try:
                conn.execute(text(f"ALTER TABLE channel_delivery_logs ADD COLUMN IF NOT EXISTS {col_name} {col_type};"))
                print(f"[DB Migration] Checked/Added column '{col_name}' in channel_delivery_logs table.")
            except Exception as e:
                try:
                    conn.execute(text(f"ALTER TABLE channel_delivery_logs ADD COLUMN {col_name} {col_type};"))
                    print(f"[DB Migration] Added column '{col_name}' in channel_delivery_logs table.")
                except Exception as ex:
                    pass


if __name__ == "__main__":
    run_migrations()
