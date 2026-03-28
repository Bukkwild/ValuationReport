import ipaddress

from starlette.requests import Request
from slowapi import Limiter


def _get_remote_address(request: Request) -> str:
    forwarded_for = request.headers.get("X-Forwarded-For")
    if forwarded_for:
        client_ip = forwarded_for.split(",")[0].strip()
        peer = request.client.host if request.client else "127.0.0.1"
        try:
            addr = ipaddress.ip_address(peer)
            if addr.is_private:
                return client_ip
        except ValueError:
            pass
    return request.client.host if request.client else "127.0.0.1"


limiter = Limiter(key_func=_get_remote_address)
