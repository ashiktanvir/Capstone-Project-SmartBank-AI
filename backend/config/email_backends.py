import json
import urllib.request
from django.conf import settings
from django.core.mail.backends.base import BaseEmailBackend


class GmailAppsScriptBackend(BaseEmailBackend):
    def send_messages(self, email_messages):
        webhook_url = getattr(settings, 'GMAIL_APPS_SCRIPT_URL', '').strip()
        secret_token = getattr(settings, 'GMAIL_WEBHOOK_SECRET', '').strip()
        if not webhook_url or not email_messages:
            return 0

        sent_count = 0
        for msg in email_messages:
            if not msg.to:
                continue
            payload = json.dumps({
                'token': secret_token,
                'to': ','.join(msg.to),
                'subject': msg.subject,
                'body': msg.body,
            }).encode('utf-8')

            req = urllib.request.Request(
                webhook_url,
                data=payload,
                headers={'Content-Type': 'application/json'},
                method='POST',
            )
            try:
                with urllib.request.urlopen(req, timeout=10) as resp:
                    if resp.status == 200:
                        sent_count += 1
            except Exception as exc:
                if not self.fail_silently:
                    raise exc
                print(f"Gmail webhook email error: {exc}")

        return sent_count