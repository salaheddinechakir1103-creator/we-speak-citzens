using System.Text.Json;
using FluentValidation;
using Microsoft.EntityFrameworkCore;
using HouseOfOrality.Common;
using HouseOfOrality.Common.Endpoints;
using HouseOfOrality.Common.Extensions;
using HouseOfOrality.Common.Messaging;
using HouseOfOrality.Database;
using HouseOfOrality.Authorization;

namespace HouseOfOrality.Features.Bookings;

#pragma warning disable IDE0011

public static class CreateBooking
{
    public sealed class Request
    {
        public Guid ActivityInstanceId { get; set; }
        public string? UserId { get; set; }
        public Guid? PartnerId { get; set; }
        public Guid? ContractId { get; set; }
        public int Seats { get; set; }
        public decimal TotalAmount { get; set; }
        public required string Currency { get; set; }
        public Dictionary<string, object?> Metadata { get; set; } = [];
    }

    public sealed class Response { public Guid Id { get; set; } }

    public sealed record Command(Guid ActivityInstanceId, string? UserId, Guid? PartnerId, Guid? ContractId, int Seats, decimal TotalAmount, string Currency, Dictionary<string, object?> Metadata) : ICommand<Response>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.ActivityInstanceId).NotEmpty();
            RuleFor(x => x.Seats).GreaterThan(0);
            RuleFor(x => x.Currency).NotEmpty().Length(3);
            RuleFor(x => x).Must(x => !string.IsNullOrWhiteSpace(x.UserId) || x.PartnerId.HasValue)
                .WithMessage("Either UserId or PartnerId must be provided.");
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            bool activityInstanceExists = await context.ActivityInstances.AnyAsync(x => x.Id == command.ActivityInstanceId, cancellationToken);
            if (!activityInstanceExists)
            {
                return Result.Failure<Response>(BookingWorkflowErrors.SessionNotFound);
            }

            if (command.PartnerId.HasValue)
            {
                bool partnerExists = await context.Partners.AnyAsync(x => x.Id == command.PartnerId.Value, cancellationToken);
                if (!partnerExists)
                {
                    return Result.Failure<Response>(BookingErrors.PartnerNotFound(command.PartnerId.Value));
                }
            }

            if (command.ContractId.HasValue)
            {
                bool contractExists = await context.Contracts.AnyAsync(x => x.Id == command.ContractId.Value, cancellationToken);
                if (!contractExists)
                {
                    return Result.Failure<Response>(BookingErrors.ContractNotFound(command.ContractId.Value));
                }
            }

            JsonDocument metadata = JsonDocument.Parse(JsonSerializer.Serialize(command.Metadata)).SetValue("contractId", command.ContractId);

            var booking = new Booking
            {
                Id = Guid.NewGuid(),
                ActivityInstanceId = command.ActivityInstanceId,
                ActivityInstance = null!,
                UserId = command.UserId,
                PartnerId = command.PartnerId,
                Seats = command.Seats,
                Status = BookingStatus.Draft,
                BookedAtUtc = DateTimeOffset.UtcNow,
                TotalAmount = command.TotalAmount,
                Currency = command.Currency,
                Metadata = metadata
            };

            context.Bookings.Add(booking);
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = booking.Id };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPost("bookings", async (Request request, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                var command = new Command(request.ActivityInstanceId, request.UserId, request.PartnerId, request.ContractId, request.Seats, request.TotalAmount, request.Currency, request.Metadata);
                Result<Response> result = await handler.Handle(command, cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Bookings).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.BookingsCreate));
        }
    }
}

public static class GetBooking
{
    public sealed class Request { }

    public sealed class Response
    {
        public Guid Id { get; set; }
        public Guid ActivityInstanceId { get; set; }
        public string? UserId { get; set; }
        public Guid? PartnerId { get; set; }
        public int Seats { get; set; }
        public BookingStatus Status { get; set; }
        public decimal TotalAmount { get; set; }
        public string Currency { get; set; }
    }

    public sealed record Query(Guid BookingId) : IQuery<Response>;

    public sealed class Validator : AbstractValidator<Query>
    {
        public Validator() => RuleFor(x => x.BookingId).NotEmpty();
    }

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, Response>
    {
        public async Task<Result<Response>> Handle(Query query, CancellationToken cancellationToken)
        {
            Response? booking = await context.Bookings
                .AsNoTracking()
                .Where(x => x.Id == query.BookingId)
                .Select(x => new Response
                {
                    Id = x.Id,
                    ActivityInstanceId = x.ActivityInstanceId,
                    UserId = x.UserId,
                    PartnerId = x.PartnerId,
                    Seats = x.Seats,
                    Status = x.Status,
                    TotalAmount = x.TotalAmount,
                    Currency = x.Currency
                })
                .SingleOrDefaultAsync(cancellationToken);

            if (booking is null)
            {
                return Result.Failure<Response>(BookingErrors.BookingNotFound(query.BookingId));
            }

            return booking;
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("bookings/{id:guid}", async (Guid id, IQueryHandler<Query, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Query(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Bookings).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.BookingsGet));
        }
    }
}

public static class RegisterBookingPayment
{
    public sealed class Request
    {
        public decimal Amount { get; set; }
        public required string Currency { get; set; }
        public int Method { get; set; }
        public int Status { get; set; }
        public required string ProviderReference { get; set; }
        public Dictionary<string, object?> Metadata { get; set; } = [];
    }

    public sealed class Response { public Guid Id { get; set; } }

    public sealed record Command(Guid BookingId, decimal Amount, string Currency, PaymentMethod Method, PaymentStatus Status, string ProviderReference, Dictionary<string, object?> Metadata) : ICommand<Response>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.BookingId).NotEmpty();
            RuleFor(x => x.Amount).GreaterThan(0);
            RuleFor(x => x.Currency).NotEmpty().Length(3);
            RuleFor(x => x.Method).IsInEnum();
            RuleFor(x => x.Status).IsInEnum();
            RuleFor(x => x.ProviderReference).NotEmpty().MaximumLength(256);
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            bool exists = await context.Bookings.AnyAsync(x => x.Id == command.BookingId, cancellationToken);
            if (!exists)
            {
                return Result.Failure<Response>(BookingErrors.BookingNotFound(command.BookingId));
            }

            var payment = new BookingPayment
            {
                Id = Guid.NewGuid(),
                BookingId = command.BookingId,
                Booking = null!,
                PaidAtUtc = DateTimeOffset.UtcNow,
                Amount = command.Amount,
                Currency = command.Currency,
                Method = command.Method,
                Status = command.Status,
                ProviderReference = command.ProviderReference,
                Metadata = JsonDocument.Parse(JsonSerializer.Serialize(command.Metadata))
            };

            context.BookingPayments.Add(payment);
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = payment.Id };
        }

#pragma warning restore IDE0011
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPost("bookings/{id:guid}/payments", async (Guid id, Request request, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                var command = new Command(id, request.Amount, request.Currency, (PaymentMethod)request.Method, (PaymentStatus)request.Status, request.ProviderReference, request.Metadata);
                Result<Response> result = await handler.Handle(command, cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Bookings).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.BookingsRegisterPayment));
        }
    }
}

public static class ConfirmBooking
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public BookingStatus Status { get; set; } }
    public sealed record Command(Guid BookingId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command> { public Validator() => RuleFor(x => x.BookingId).NotEmpty(); }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            Booking? booking = await context.Bookings.SingleOrDefaultAsync(x => x.Id == command.BookingId, cancellationToken);
            if (booking is null)
            {
                return Result.Failure<Response>(BookingErrors.BookingNotFound(command.BookingId));
            }

            booking.Status = BookingStatus.Confirmed;
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = booking.Id, Status = booking.Status };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("bookings/{id:guid}/confirm", async (Guid id, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Bookings).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.BookingsConfirm));
        }
    }
}

public static class CancelBooking
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public BookingStatus Status { get; set; } public decimal Penalty { get; set; } }
    public sealed record Command(Guid BookingId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command> { public Validator() => RuleFor(x => x.BookingId).NotEmpty(); }

    internal sealed class Handler(ApplicationDbContext context, IDateTimeProvider dateTimeProvider, IConfiguration configuration) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            Booking? booking = await context.Bookings
                .Include(x => x.ActivityInstance)
                .SingleOrDefaultAsync(x => x.Id == command.BookingId, cancellationToken);
            if (booking is null)
            {
                return Result.Failure<Response>(BookingErrors.BookingNotFound(command.BookingId));
            }

            if (booking.Status == BookingStatus.Cancelled)
            {
                return new Response { Id = booking.Id, Status = booking.Status };
            }

            if (booking.Status == BookingStatus.Completed)
            {
                return Result.Failure<Response>(BookingWorkflowErrors.NotModifiable);
            }

            // Late cancellation rule: a share of the amount is kept as a penalty.
            DateTimeOffset now = dateTimeProvider.UtcNow;
            decimal penalty = BookingRules.From(configuration)
                .CancellationPenalty(booking.TotalAmount, booking.ActivityInstance.StartsAtUtc, now);

            booking.Status = BookingStatus.Cancelled;
            booking.CancelledAtUtc = now;
            if (penalty > 0)
            {
                booking.Metadata = booking.Metadata.SetValue("cancellationPenalty", penalty);
            }

            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = booking.Id, Status = booking.Status, Penalty = penalty };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("bookings/{id:guid}/cancel", async (Guid id, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Bookings).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.BookingsCancel));
        }
    }
}

public static class CloseBooking
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public string State { get; set; } }
    public sealed record Command(Guid BookingId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command> { public Validator() => RuleFor(x => x.BookingId).NotEmpty(); }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            Booking? booking = await context.Bookings.SingleOrDefaultAsync(x => x.Id == command.BookingId, cancellationToken);
            if (booking is null)
            {
                return Result.Failure<Response>(BookingErrors.BookingNotFound(command.BookingId));
            }

            booking.Metadata = booking.Metadata.SetValue("lifecycle", "closed");
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = booking.Id, State = "closed" };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("bookings/{id:guid}/close", async (Guid id, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Bookings).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.BookingsClose));
        }
    }
}

public static class RefundBooking
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public string State { get; set; } }
    public sealed record Command(Guid BookingId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command> { public Validator() => RuleFor(x => x.BookingId).NotEmpty(); }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            Booking? booking = await context.Bookings.SingleOrDefaultAsync(x => x.Id == command.BookingId, cancellationToken);
            if (booking is null)
            {
                return Result.Failure<Response>(BookingErrors.BookingNotFound(command.BookingId));
            }

            List<BookingPayment> payments = await context.BookingPayments
                .Where(x => x.BookingId == booking.Id)
                .ToListAsync(cancellationToken);

            foreach (BookingPayment payment in payments)
            {
                payment.Status = PaymentStatus.Refunded;
            }

            booking.Metadata = booking.Metadata.SetValue("paymentState", "refunded");
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = booking.Id, State = "refunded" };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("bookings/{id:guid}/refund", async (Guid id, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Bookings).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.BookingsRefund));
        }
    }
}

public static class CompleteBooking
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public BookingStatus Status { get; set; } }
    public sealed record Command(Guid BookingId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command> { public Validator() => RuleFor(x => x.BookingId).NotEmpty(); }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            Booking? booking = await context.Bookings.SingleOrDefaultAsync(x => x.Id == command.BookingId, cancellationToken);
            if (booking is null)
            {
                return Result.Failure<Response>(BookingErrors.BookingNotFound(command.BookingId));
            }

            booking.Status = BookingStatus.Completed;
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = booking.Id, Status = booking.Status };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("bookings/{id:guid}/complete", async (Guid id, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Bookings).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.BookingsComplete));
        }
    }
}
