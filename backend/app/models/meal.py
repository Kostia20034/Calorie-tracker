from enum import Enum

from sqlalchemy import Column, Date, Enum as SqlEnum, Float, ForeignKey, Integer, String

from app.db.session import Base


class MealCategory(str, Enum):
    BREAKFAST = "breakfast"
    LUNCH = "lunch"
    DINNER = "dinner"


class Food(Base):
    """A food someone saved, with the values for one serving."""

    __tablename__ = "foods"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String, nullable=False)
    calories = Column(Float, nullable=False)
    protein = Column(Float, nullable=False)
    carbs = Column(Float, nullable=False)
    fat = Column(Float, nullable=False)
    serving_size_grams = Column(Float, nullable=False)


class MealItem(Base):
    """One thing someone ate on one day.

    It keeps its own copy of the name and values, so changing or deleting a
    saved food never changes what was already logged.
    """

    __tablename__ = "meal_items"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    meal_date = Column(Date, nullable=False)
    category = Column(SqlEnum(MealCategory), nullable=False)
    quantity = Column(Float, nullable=False)
    food_name = Column(String, nullable=False)
    calories = Column(Float, nullable=False)
    protein = Column(Float, nullable=False)
    carbs = Column(Float, nullable=False)
    fat = Column(Float, nullable=False)
    photo_key = Column(String)  # the photo's name in S3, if it came from a photo
