import logging
from pathlib import Path

from pythonjsonlogger import jsonlogger

try:
    from config import get_settings
except ModuleNotFoundError as exc:
    if exc.name != "config":
        raise
    from models.config import get_settings

settings = get_settings()

def setup_logging():
    logger = logging.getLogger()
    logger.setLevel(logging.INFO)
    
    # File handler with JSON format
    log_dir = Path(settings.log_path)
    log_dir.mkdir(parents=True, exist_ok=True)
    file_handler = logging.FileHandler(log_dir / "queries.log")
    formatter = jsonlogger.JsonFormatter(
        '%(asctime)s %(name)s %(levelname)s %(message)s'
    )
    file_handler.setFormatter(formatter)
    logger.addHandler(file_handler)
    
    # Also console for debugging
    console = logging.StreamHandler()
    console.setLevel(logging.INFO)
    logger.addHandler(console)
