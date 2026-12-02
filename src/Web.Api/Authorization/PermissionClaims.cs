namespace HouseOfOrality.Authorization;

public static class PermissionClaims
{
    public const string ActivitiesCreateType = "Activities.CreateType";
    public const string ActivitiesGetTypes = "Activities.GetTypes";
    public const string ActivitiesCreate = "Activities.Create";
    public const string ActivitiesGet = "Activities.Get";
    public const string ActivitiesCreateInstance = "Activities.CreateInstance";
    public const string ActivitiesGetInstances = "Activities.GetInstances";
    public const string ActivitiesActivate = "Activities.Activate";
    public const string ActivitiesDeactivate = "Activities.Deactivate";
    public const string ActivitiesPublish = "Activities.Publish";
    public const string ActivitiesArchive = "Activities.Archive";
    public const string ActivitiesCancelInstance = "Activities.CancelInstance";
    public const string ActivitiesCloseInstance = "Activities.CloseInstance";
    public const string ActivitiesCompleteInstance = "Activities.CompleteInstance";

    public const string CalendarCreateResource = "Calendar.CreateResource";
    public const string CalendarGetResources = "Calendar.GetResources";
    public const string CalendarCreateEvent = "Calendar.CreateEvent";
    public const string CalendarGetEvents = "Calendar.GetEvents";
    public const string CalendarActivateResource = "Calendar.ActivateResource";
    public const string CalendarDeactivateResource = "Calendar.DeactivateResource";
    public const string CalendarCancelEvent = "Calendar.CancelEvent";
    public const string CalendarRescheduleEvent = "Calendar.RescheduleEvent";

    public const string BookingsCreate = "Bookings.Create";
    public const string BookingsGet = "Bookings.Get";
    public const string BookingsRegisterPayment = "Bookings.RegisterPayment";
    public const string BookingsConfirm = "Bookings.Confirm";
    public const string BookingsCancel = "Bookings.Cancel";
    public const string BookingsClose = "Bookings.Close";
    public const string BookingsRefund = "Bookings.Refund";
    public const string BookingsComplete = "Bookings.Complete";

    public const string PartnersCreate = "Partners.Create";
    public const string PartnersGet = "Partners.Get";
    public const string PartnersGetById = "Partners.GetById";
    public const string PartnersUpdate = "Partners.Update";
    public const string PartnersActivate = "Partners.Activate";
    public const string PartnersDeactivate = "Partners.Deactivate";

    public const string ContractsCreate = "Contracts.Create";
    public const string ContractsGet = "Contracts.Get";
    public const string ContractsGetById = "Contracts.GetById";
    public const string ContractsUpdate = "Contracts.Update";
    public const string ContractsGetQuotas = "Contracts.GetQuotas";
    public const string ContractsCreateQuota = "Contracts.CreateQuota";
    public const string ContractsActivate = "Contracts.Activate";
    public const string ContractsDeactivate = "Contracts.Deactivate";
    public const string ContractsClose = "Contracts.Close";
    public const string ContractsRenew = "Contracts.Renew";

    public const string PartnerSpaceAccess = "PartnerSpace.Access";

    public const string ResourcesUpload = "Resources.Upload";
    public const string ResourcesGet = "Resources.Get";
    public const string ResourcesGetById = "Resources.GetById";
    public const string ResourcesAssignTag = "Resources.AssignTag";
    public const string ResourcesLinkToActivity = "Resources.LinkToActivity";
    public const string ResourcesPublish = "Resources.Publish";
    public const string ResourcesArchive = "Resources.Archive";
    public const string ResourcesActivate = "Resources.Activate";
    public const string ResourcesDeactivate = "Resources.Deactivate";

    public const string AuditGetLogs = "Audit.GetLogs";

    public const string ShopManageProducts = "Shop.ManageProducts";
    public const string ShopGetOrders = "Shop.GetOrders";
    public const string ShopUpdateOrders = "Shop.UpdateOrders";

    public const string BookingsUpdate = "Bookings.Update";
    public const string ChartsGet = "Charts.Get";

    public const string TodosCreate = "Todos.Create";
    public const string TodosGet = "Todos.Get";
    public const string TodosGetById = "Todos.GetById";
    public const string TodosUpdate = "Todos.Update";
    public const string TodosDelete = "Todos.Delete";
    public const string TodosComplete = "Todos.Complete";
    public const string TodosCopy = "Todos.Copy";

    /// <summary>
    /// Granted to every authenticated user: Todo handlers already scope data to the caller's own items.
    /// </summary>
    public static readonly IReadOnlyList<string> SelfService =
    [
        TodosCreate,
        TodosGet,
        TodosGetById,
        TodosUpdate,
        TodosDelete,
        TodosComplete,
        TodosCopy
    ];

    public const string UsersRegister = "Users.Register";
    public const string UsersLogin = "Users.Login";
    public const string UsersRefreshToken = "Users.RefreshToken";
    public const string UsersGetById = "Users.GetById";

    public static readonly IReadOnlyList<string> All =
    [
        ActivitiesCreateType,
        ActivitiesGetTypes,
        ActivitiesCreate,
        ActivitiesGet,
        ActivitiesCreateInstance,
        ActivitiesGetInstances,
        ActivitiesActivate,
        ActivitiesDeactivate,
        ActivitiesPublish,
        ActivitiesArchive,
        ActivitiesCancelInstance,
        ActivitiesCloseInstance,
        ActivitiesCompleteInstance,
        CalendarCreateResource,
        CalendarGetResources,
        CalendarCreateEvent,
        CalendarGetEvents,
        CalendarActivateResource,
        CalendarDeactivateResource,
        CalendarCancelEvent,
        CalendarRescheduleEvent,
        BookingsCreate,
        BookingsGet,
        BookingsRegisterPayment,
        BookingsConfirm,
        BookingsCancel,
        BookingsClose,
        BookingsRefund,
        BookingsComplete,
        PartnersCreate,
        PartnersGet,
        PartnersGetById,
        PartnersUpdate,
        PartnersActivate,
        PartnersDeactivate,
        ContractsCreate,
        ContractsGet,
        ContractsGetById,
        ContractsUpdate,
        ContractsGetQuotas,
        ContractsCreateQuota,
        ContractsActivate,
        ContractsDeactivate,
        ContractsClose,
        ContractsRenew,
        PartnerSpaceAccess,
        ResourcesUpload,
        ResourcesGet,
        ResourcesGetById,
        ResourcesAssignTag,
        ResourcesLinkToActivity,
        ResourcesPublish,
        ResourcesArchive,
        ResourcesActivate,
        ResourcesDeactivate,
        AuditGetLogs,
        ShopManageProducts,
        ShopGetOrders,
        ShopUpdateOrders,
        BookingsUpdate,
        ChartsGet,
        TodosCreate,
        TodosGet,
        TodosGetById,
        TodosUpdate,
        TodosDelete,
        TodosComplete,
        TodosCopy,
        UsersRegister,
        UsersLogin,
        UsersRefreshToken,
        UsersGetById
    ];

    public static string ToPolicyName(string permission) => $"Permission:{permission}";
}
