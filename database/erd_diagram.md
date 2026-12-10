# Entity Relationship Diagram & Data Dictionary
## SIH26229: ECOCYCLE

```mermaid
erDiagram
    ROLES ||--o{ USERS : "assigned_to"
    USERS ||--o| CITIZENS : "has_profile"
    USERS ||--o| COLLECTORS : "has_profile"
    USERS ||--o| RECYCLERS : "has_profile"
    USERS ||--o| GOVERNMENT_ADMINS : "has_profile"
    USERS ||--o| WALLETS : "owns"
    
    CITIZENS ||--o{ PICKUP_REQUESTS : "requests"
    COLLECTORS ||--o{ PICKUP_REQUESTS : "assigned_to"
    WASTE_CATEGORIES ||--o{ PICKUP_REQUESTS : "categorizes"
    WASTE_CATEGORIES ||--o{ WASTE_ITEMS : "contains"
    
    PICKUP_REQUESTS ||--o{ PICKUP_HISTORY : "status_log"
    PICKUP_REQUESTS ||--o{ PAYMENTS : "generates"
    PICKUP_REQUESTS ||--o| FEEDBACK : "rated_by"
    
    COLLECTORS ||--o{ SCRAP_MARKETPLACE_LISTINGS : "lists_bulk_scrap"
    WASTE_CATEGORIES ||--o{ SCRAP_MARKETPLACE_LISTINGS : "categorizes"
    SCRAP_MARKETPLACE_LISTINGS ||--o{ RECYCLER_ORDERS : "purchased_in"
    RECYCLERS ||--o{ RECYCLER_ORDERS : "buys"
    RECYCLERS ||--o{ RECYCLING_BATCHES : "processes"
    
    USERS ||--o{ REWARD_POINTS : "earns"
    USERS ||--o{ USER_BADGES : "unlocks"
    BADGES ||--o{ USER_BADGES : "awarded_in"
    USERS ||--o{ CERTIFICATES : "receives"
    
    CITIZENS ||--o{ COMPLAINTS : "files"
    COLLECTORS ||--o{ COMPLAINTS : "named_in"
    COMPLAINTS ||--o{ COMPLAINT_REPLIES : "threads"
    
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ AI_PREDICTIONS : "performs"
    COLLECTORS ||--o{ COLLECTOR_LOCATIONS : "broadcasts_gps"
```

### Table Summary (28 Relational Entities):
1. `roles` - Role definitions (Citizen, Collector, Recycler, Government Admin, Super Admin)
2. `users` - Core authentication table with password hash, verification status, and tokens
3. `citizens` - Citizen demographics, coordinates, eco points, and lifetime carbon savings
4. `collectors` - EcoCycle Collector profile with Aadhaar, DL, vehicle, GPS coordinates, KYC status, and ratings
5. `recyclers` - Factory details, GSTIN, industrial license, and throughput metrics
6. `government_admins` - Municipal officers, ward jurisdiction, and inspection badges
7. `waste_categories` - Paper, Plastic, Metal, Glass, E-Waste, Organic, Textiles with carbon emission factors
8. `waste_items` - Specific items (e.g. Newspaper, PET bottles, Copper wire) with dynamic price ranges
9. `price_lists` - Municipal/State benchmark prices per kg
10. `pickup_requests` - End-to-end pickup lifecycle (Pending $\to$ Accepted $\to$ On the Way $\to$ Arrived $\to$ Collecting $\to$ Completed)
11. `pickup_history` - Audit log of status transitions with timestamps and coordinates
12. `waste_images` - Photos taken before, during, and after collection for tamper-proof verification
13. `wallets` - Digital wallet balance, frozen funds, and earnings ledger
14. `payments` - UPI, Cash, Bank, and Wallet transactions with reference IDs
15. `transactions` - Immutable credit/debit wallet transaction entries
16. `scrap_marketplace_listings` - Aggregated bulk scrap listed by collectors for recyclers
17. `recycler_orders` - Purchase orders placed by recycling plants
18. `recycling_batches` - Industrial processing pipeline (Baling $\to$ Shredding $\to$ Granulation)
19. `reward_points` - Eco points ledger with event sources
20. `badges` - Gamified milestone badges (100kg, 500kg, 1000kg)
21. `user_badges` - User unlocked badge records
22. `coupons` - Discount vouchers redeemable with Eco Points
23. `certificates` - Official Green Citizen Certificates with QR verification
24. `complaints` - Grievance ticketing system with priority levels
25. `complaint_replies` - Threaded discussion on complaints
26. `feedback` - Star ratings and textual reviews
27. `notifications` - In-app notification queue
28. `ai_predictions` - AI waste classification and weight/price inference logs
29. `collector_locations` - High-frequency live GPS tracking log
30. `campaigns` - Municipal cleanliness & recycling campaigns
31. `otp_verifications` - Multi-purpose verification OTP table
32. `audit_logs` - System-wide administrative action logs
33. `system_settings` - Global configuration key-values
