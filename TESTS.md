# Test checklist (fill in the Result column after running)
| Test | Expected | Result |
|---|---|---|
| Receive 20 charging cables | stock 20 | |
| Sell 4, pay 1200 | total 2000, due 800, stock 16 | |
| Pay 800 later | invoice paid, stock 16 | |
| Go back and submit the same sale again | no second invoice, stock 16 | |
| Sell more than stock | rejected, nothing changed | |
| Pay more than due | rejected | |
| Staff opens /users | sent to Home | |
| Staff sends an owner action request | rejected | |
| 5 known FAQ questions | correct answers | |
| 2 unknown questions | fallback answer | |
| Request a staff account, then log in | "Waiting for Owner approval" | |
| Owner approves, staff logs in | login works | |
| Owner makes staff inactive while logged in | next click goes to login | |
| Owner rejects a request | login refused | |
