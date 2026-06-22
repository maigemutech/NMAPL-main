# Security Spec - NMA Properties Management Ltd

## Data Invariants
1. A user can only access their own profile and applications.
2. Only Admins can create or modify properties.
3. An application must reference a valid user and property.
4. Timestamps must be server-generated.
5. Critical fields like `role` in User profile are immutable for non-admins.
6. Email must be verified for certain operations.

## Access Patterns
- **Public**: Read properties (available ones).
- **Customer**: Create/Read own applications, Read own payments, Read/Update own profile.
- **Admin**: Read/Write everything.

## Dirty Dozen Payloads (Red Team Test Cases)
1. **Identity Spoofing**: Attempt to create an application with someone else's `userId`.
2. **Privilege Escalation**: Attempt to update own user profile to `role: 'admin'`.
3. **Shadow Field Injection**: Attempt to create a property with a `isDiscounted: true` hidden field.
4. **ID Poisoning**: Attempt to use a 2MB string as a document ID.
5. **Orphaned Write**: Create an application for a property ID that doesn't exist.
6. **Bypassing Validation**: Create a property without a price.
7. **Temporal Fraud**: Update `updatedAt` to a past date.
8. **PII Leak**: Attempt to list all user profiles as a customer.
9. **State Shortcut**: Update an application status from `pending` directly to `approved` as a customer.
10. **Resource Exhaustion**: Send a 1MB string in a `description` field that should be max 500 chars.
11. **Cross-Tenant Access**: Access another user's document by knowing its ID.
12. **Unverified Email**: Perform a write operation without a verified email.
