from sqlalchemy.orm import Session
from app.models.all_models import Notification

def send_notification(
    db: Session,
    user_id: int,
    title: str,
    message: str,
    notification_type: str = "general",
    link_url: str = None
) -> Notification:
    notification = Notification(
        user_id=user_id,
        title=title,
        message=message,
        type=notification_type,
        link_url=link_url
    )
    db.add(notification)
    db.commit()
    db.refresh(notification)
    return notification
