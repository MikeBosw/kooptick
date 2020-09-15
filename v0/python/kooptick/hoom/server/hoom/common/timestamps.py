from datetime import datetime

import pytz

UTC = pytz.timezone('UTC')


def now_utc():
    return UTC.localize(datetime.now())
