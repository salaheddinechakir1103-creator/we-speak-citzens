using HouseOfOrality.Features.Bookings;
using HouseOfOrality.Features.Shop;

namespace HouseOfOrality.UnitTests.Bookings;

public sealed class BookingRulesTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 1, 10, 0, 0, TimeSpan.Zero);

    [Fact]
    public void SellableSeats_Should_AddTheOverbookingShare()
    {
        var rules = new BookingRules(OverbookingPercent: 10, BookingDeadlineHours: 2, FreeCancellationHours: 48, LatePenaltyPercent: 50);

        rules.SellableSeats(20).ShouldBe(22);
        (rules with { OverbookingPercent = 0 }).SellableSeats(20).ShouldBe(20);
    }

    [Fact]
    public void TooLateToBook_Should_BlockTheLastHours()
    {
        var rules = new BookingRules(0, BookingDeadlineHours: 2, FreeCancellationHours: 48, LatePenaltyPercent: 50);

        rules.TooLateToBook(Now.AddHours(1), Now).ShouldBeTrue();
        rules.TooLateToBook(Now.AddHours(3), Now).ShouldBeFalse();
    }

    [Fact]
    public void CancellationPenalty_Should_OnlyApplyInsideTheLateWindow()
    {
        var rules = new BookingRules(0, 2, FreeCancellationHours: 48, LatePenaltyPercent: 50);

        rules.CancellationPenalty(300m, Now.AddDays(5), Now).ShouldBe(0m);
        rules.CancellationPenalty(300m, Now.AddHours(24), Now).ShouldBe(150m);
    }

    [Theory]
    [InlineData("toPrepare", OrderStatus.ToPrepare)]
    [InlineData("handedOver", OrderStatus.HandedOver)]
    [InlineData("cancelled", OrderStatus.Cancelled)]
    public void ShopVocabulary_Should_ReadAndWriteTheSameWords(string word, OrderStatus status)
    {
        ShopVocabulary.ParseStatus(word).ShouldBe(status);
        ShopVocabulary.Of(status).ShouldBe(word);
    }

    [Fact]
    public void ShopVocabulary_Should_RejectUnknownWords()
    {
        ShopVocabulary.ParseStatus("lost").ShouldBeNull();
        ShopVocabulary.ParseFulfilment("drone").ShouldBeNull();
    }
}
