namespace HouseOfOrality.Features.Bookings;

public enum BookingStatus
{
    Draft = 0,
    Confirmed = 1,
    Cancelled = 2,
    Completed = 3
}

public enum PaymentStatus
{
    Pending = 0,
    Succeeded = 1,
    Failed = 2,
    Refunded = 3
}

public enum PaymentMethod
{
    Card = 0,
    BankTransfer = 1,
    Cash = 2,
    Voucher = 3,
    Other = 4
}

/// <summary>Invoicing state of a partner (deferred-payment) booking.</summary>
public enum BillingStatus
{
    NotApplicable = 0,
    ToInvoice = 1,
    Invoiced = 2,
    Settled = 3
}
