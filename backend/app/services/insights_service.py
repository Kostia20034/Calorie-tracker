from datetime import date, timedelta

from sqlalchemy.orm import Session

from app.models.meal import MealItem
from app.services.menu_service import add_up


def get_insights(db: Session, user_id: int, end_date: date) -> dict:
    """Totals for each of the last 7 days, and the average of the days with food logged."""
    dates = [end_date - timedelta(days=days_ago) for days_ago in range(6, -1, -1)]
    items = (
        db.query(MealItem)
        .filter(
            MealItem.user_id == user_id,
            MealItem.meal_date >= dates[0],
            MealItem.meal_date <= end_date,
        )
        .all()
    )

    days = [
        {"date": day, **add_up([item for item in items if item.meal_date == day])}
        for day in dates
    ]
    logged_days = len({item.meal_date for item in items})
    week = add_up(items)
    divide_by = logged_days or 1  # an empty week must not divide by zero

    return {
        "start_date": dates[0],
        "end_date": end_date,
        "logged_days": logged_days,
        "average_calories": week["calories"] / divide_by,
        "average_protein": week["protein"] / divide_by,
        "average_carbs": week["carbs"] / divide_by,
        "average_fat": week["fat"] / divide_by,
        "days": days,
    }
