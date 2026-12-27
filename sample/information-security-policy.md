# 1. Purpose and approval
Harborline Clinics is a made-up company used to demonstrate this tool. This Information Security Policy applies to all staff and contractors. It is published on the intranet, reviewed every year, and was last approved by the Chief Information Officer on 2026-03-12.

# 2. Network security
Firewall standards are documented and approved by the Director of Infrastructure. Firewall rules are reviewed once a year by the network team. The payment network is separated from the office network.

# 3. System configuration
Default vendor passwords must be changed before any system is placed into production. Servers are built from a hardened image based on the CIS Benchmarks. All systems in the payment network use this image.

# 4. Card data
Harborline Clinics does not keep card verification codes or PIN data after a payment is authorized, including in application logs. Card numbers are replaced with tokens by our payment processor and full card numbers are never stored on our systems. Card data is kept only as long as business and legal needs require.

# 5. Data in transit
All card data sent over public networks is encrypted with TLS 1.2 or higher. Staff must never send card numbers by email, chat or text message.

# 6. Malware protection
Endpoint protection is installed on all workstations and servers. Signatures update automatically every four hours and staff cannot turn the software off.

# 7. Access
Access is granted by role, using the least privilege needed for the job. Every user has a unique ID and shared accounts are prohibited. Multi-factor authentication is required for remote access. We plan to extend multi-factor authentication to all payment network access in 2027. Accounts inactive for 90 days are disabled automatically.

# 8. Physical security
Server rooms are locked, badge controlled and monitored by camera. Visitors sign in at reception and wear a visitor badge.

# 9. Training
All staff complete security awareness training when hired and every year after that.
