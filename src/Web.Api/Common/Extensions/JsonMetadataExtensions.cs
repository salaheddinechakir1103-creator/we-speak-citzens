using System.Text.Json;

namespace HouseOfOrality.Common.Extensions;

internal static class JsonMetadataExtensions
{
    public static JsonDocument SetValue(this JsonDocument? source, string key, object? value)
    {
        Dictionary<string, JsonElement> metadata = source is null
            ? []
            : JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(source.RootElement.GetRawText()) ?? [];

        metadata[key] = JsonSerializer.SerializeToElement(value);

        return JsonDocument.Parse(JsonSerializer.Serialize(metadata));
    }
}
