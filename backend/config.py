import os
from dotenv import load_dotenv

load_dotenv()

DATA_SOURCE_MODE = os.getenv('DATA_SOURCE_MODE', 'mock')
DB_MODE = os.getenv('DB_MODE', 'local')
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY', '')
BUFFER_RESERVE_PERCENT = int(os.getenv('BUFFER_RESERVE_PERCENT', '20'))
REVERSAL_THRESHOLD_PERCENT = int(os.getenv('REVERSAL_THRESHOLD_PERCENT', '15'))
