namespace HouseOfOrality.Features.Partnerships;

public enum ContractStatus
{
    Draft = 0,
    Active = 1,
    Suspended = 2,
    Expired = 3,
    Terminated = 4
}

public enum PaymentTerms
{
    Invoice30Days = 0,
    MonthlyInvoice = 1,
    AdvanceTransfer = 2
}
