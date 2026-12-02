using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace HouseOfOrality.Database.Configurations;

internal static class JsonDocumentConfigurationExtensions
{
    private static readonly ValueConverter<JsonDocument, string> Converter = new(
        json => json.RootElement.GetRawText(),
        value => JsonDocument.Parse(string.IsNullOrWhiteSpace(value) ? "{}" : value));

    private static readonly ValueComparer<JsonDocument> Comparer = new(
        (left, right) => Normalize(left) == Normalize(right),
        document => Normalize(document).GetHashCode(StringComparison.Ordinal),
        document => JsonDocument.Parse(Normalize(document)));

    private static string Normalize(JsonDocument? document)
    {
        return document is null ? "{}" : document.RootElement.GetRawText();
    }

    public static PropertyBuilder<JsonDocument> HasJsonDocumentConversion(this PropertyBuilder<JsonDocument> builder)
    {
        builder.HasConversion(Converter);
        builder.Metadata.SetValueComparer(Comparer);
        builder.HasColumnType("jsonb");

        return builder;
    }
}
