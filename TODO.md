# TODO - SmartPark CRPMS Updates

## Planned changes (approved)
1. Update backend/serviceRecordController createServiceRecord (and optionally update) so ServiceRecords cannot be marked Paid/Partial via /service-records; only /payments will set paymentStatus/paymentDate.
2. Update backend/paymentController.getPayments to sort payments by nearest date to today (closest), with deterministic tie-break.
3. Update backend/paymentController.getPayments to include readable references (carPlate + service/serviceName) while keeping existing fields.
4. Update frontend/src/pages/Payments.jsx last column to display readable references instead of only SRV#.
5. Run tests/lint (if available) or start server and manually verify flows: login/register, add record, log payment, verify reports + payment sorting.
6. (Optional verification) Attempt to mark a record as Paid via /service-records update and confirm it remains Pending unless paid via /payments.


