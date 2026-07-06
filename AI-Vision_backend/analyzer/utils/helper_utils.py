import datetime as dt

from zoneinfo import ZoneInfo


IST = ZoneInfo("Asia/Kolkata")


def is_friday_today():

    weekday = dt.datetime.now(
        IST
    ).weekday()

    return weekday == 4


def get_current_ist_time():

    return dt.datetime.now(IST)


def format_response(
    success=True,
    data=None,
    error=None
):

    return {

        "success": success,

        "data": data,

        "error": error
    }