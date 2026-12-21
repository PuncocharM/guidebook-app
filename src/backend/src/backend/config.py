import logging
import pathlib
import sys

log = logging.getLogger()
# logger.setLevel(logging.DEBUG)
logging.basicConfig(stream=sys.stdout, level=logging.INFO)


class Config:
    # Server
    DEFAULT_PORT = 8080
    DATABASE_PATH = pathlib.Path("../../../../database/")
