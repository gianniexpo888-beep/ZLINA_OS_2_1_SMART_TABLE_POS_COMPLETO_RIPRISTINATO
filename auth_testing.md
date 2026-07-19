# ZLINA Manager Authorization Testing

## Credentials
- Email: `manager@zlina.local`
- Password: `ZlinaAdmin123!`
- Role: manager

## API flow
1. POST `/api/auth/manager-login`; retain `accessToken` and verify the `zlina_manager_access` httpOnly cookie.
2. Create a paid receipt through POST `/api/receipts`.
3. Call POST `/api/receipts/{receipt_id}/void` with `Authorization: Bearer <accessToken>` and a non-empty reason.
4. Verify the receipt is `voided`, inventory is restored, and movement history contains `void_restore` rows.
5. Verify five failed logins trigger the temporary lockout.

## MongoDB checks
- `manager_users.passwordHash` starts with a bcrypt prefix and plaintext is never stored.
- Unique indexes exist for manager email, receipt id, inventory SKU, and movement id.
- `receipt_audits` contains manager authorization, copy, payment, and authorized Storn events.
- Credentialed CORS reflects only `CORS_CREDENTIAL_ORIGINS`; wildcard origins are not used for manager cookies.