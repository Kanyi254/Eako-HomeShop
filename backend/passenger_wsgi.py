# passenger_wsgi.py
#
# Entry point used by A2 Hosting / cPanel "Setup Python App" (Passenger).
# Passenger imports this module and looks for a WSGI callable named `application`.
import sys
import os

# Optionally point Passenger at the virtualenv interpreter. On A2/cPanel this is
# the python path shown in "Setup Python App" — set it via the PASSENGER_PYTHON
# environment variable. If unset, Passenger's current interpreter is used.
INTERP = os.environ.get('PASSENGER_PYTHON', '')
if INTERP and os.path.exists(INTERP) and sys.executable != INTERP:
    os.execl(INTERP, INTERP, *sys.argv)

from app import create_app
application = create_app('production')

