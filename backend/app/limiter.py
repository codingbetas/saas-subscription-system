import os
import ssl
from slowapi import Limiter
from slowapi.util import get_remote_address

redis_url = os.getenv("UPSTASH_REDIS_URL")

# Pass SSL options for Upstash (rediss://)
storage_options = {}
if redis_url and redis_url.startswith("rediss://"):
    storage_options = {
        "ssl_cert_reqs": ssl.CERT_NONE
    }

limiter = Limiter(
    key_func=get_remote_address,
    storage_uri=redis_url,
    storage_options=storage_options
)