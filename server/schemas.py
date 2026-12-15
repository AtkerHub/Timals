from pydantic import BaseModel, EmailStr, ConfigDict, Field, model_validator
from datetime import date, datetime, time

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str = Field(min_length = 8, max_length = 72)
    first_name: str | None
    last_name: str | None
    #is_admin - not displayed here, safety reasons

class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    email: EmailStr
    #password - not displayed here, safety reasons
    first_name: str | None
    last_name: str | None
    is_admin: bool

    # Note for future: "None" in here; "null" in JSON

class UserUpdate(BaseModel):
    username: str | None = None
    new_password: str | None = Field(default = None, min_length = 8, max_length = 72)
    first_name: str | None = None
    last_name: str | None = None

class UserRoleUpdate(BaseModel):
    is_admin: bool


class CategoryCreate(BaseModel):
    name: str
    #user_id: int

class CategoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    user_id: int

class CategoryUpdate(BaseModel):
    name: str | None = None


class TimerPresetCreate(BaseModel):
    name: str
    worktime: int
    breaktime: int
    resttime: int
    cycle: int
    #user_id: int

class TimerPresetResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    worktime: int
    breaktime: int
    resttime: int
    cycle: int
    user_id: int

class TimerPresetUpdate(BaseModel):
    name: str | None = None
    worktime: int | None = None
    breaktime: int | None = None
    resttime: int | None = None
    cycle: int | None = None


class ActivityCreate(BaseModel):
    name: str | None
    #user_id: int 
    category_id: int | None

class ActivityResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    user_id: int
    category_id: int | None

class ActivityUpdate(BaseModel):
    name: str | None = None
    category_id: int | None = None


class ActivityLogCreate(BaseModel):
    #user_id: int
    activity_id: int
    finished: bool = False
    date: date

class ActivityLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    activity_id: int
    finished: bool
    date: date

class ActivityLogUpdate(BaseModel):
    finished: bool


class CalendarReminderCreate(BaseModel):
    minutes_before: int

class CalendarReminderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    event_id: int
    minutes_before: int | None

class CalendarReminderUpdate(BaseModel):
    id: int | None = None
    minutes_before: int | None = None


class CalendarEventCreate(BaseModel):
    name: str | None
    #user_id: int
    category_id: int | None
    start_time: datetime
    end_time: datetime
    whole_day: bool
    repeat: str | None
    note: str | None
    place: str | None
    calendarreminders: list[CalendarReminderCreate] | None

    @model_validator(mode="after")
    def validate_dates(self):
        if self.end_time < self.start_time:
            raise ValueError("End time cannot be earlier than start time")
        return self

class CalendarEventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str | None
    user_id: int
    category_id: int | None
    start_time: datetime
    end_time: datetime
    whole_day: bool
    repeat: str | None
    note: str | None
    place: str | None
    calendarreminders: list[CalendarReminderResponse] | None

class CalendarEventSimpleResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str | None
    user_id: int
    category_id: int | None
    start_time: datetime
    end_time: datetime

class CalendarEventUpdate(BaseModel):
    name: str | None = None
    category_id: int | None = None
    start_time: datetime | None = None
    end_time: datetime | None = None
    whole_day: bool | None = None
    repeat: str | None = None
    note: str | None = None
    place: str | None = None
    calendarreminders: list[CalendarReminderUpdate] | None = None

    @model_validator(mode="after")
    def validate_dates(self):
        if self.start_time is not None and self.end_time is not None:
            if self.end_time < self.start_time:
                raise ValueError("End time cannot be earlier than start time")
        return self