# Security

This repository is a local chat-flow demo. It does not connect to Telegram or to a ledger.

- The webhook check compares the secret header in constant time. The demo secret is `demo_webhook_secret`.
- Sample orders and balances live in memory and reset when the process exits.
- Do not put a live bot token or a private account name in this repository.
