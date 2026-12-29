from pydantic import BaseModel, ConfigDict, Field


class FoodDescriptionRequest(BaseModel):
    description: str = Field(min_length=1)


class FoodValues(BaseModel):
    """A food's name and the values for one serving."""

    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1)
    calories: float = Field(ge=0)
    protein: float = Field(ge=0)
    carbs: float = Field(ge=0)
    fat: float = Field(ge=0)
    serving_size_grams: float = Field(gt=0)


class FoodResponse(FoodValues):
    model_config = ConfigDict(from_attributes=True)

    id: int
