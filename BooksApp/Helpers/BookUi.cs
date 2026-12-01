using System.Text.Json;

namespace YourNamespace.Helpers
{
    public record GenreStyle(string From, string To, string Icon);

    /// <summary>Colours and icons used to draw generated book covers.</summary>
    public static class BookUi
    {
        private static readonly Dictionary<string, GenreStyle> Styles = new()
        {
            ["Fiction"]    = new("#3a5a8c", "#1d2f52", "bi-feather"),
            ["Classic"]    = new("#8c3b4a", "#4d1a26", "bi-bank"),
            ["Fantasy"]    = new("#6b4fa0", "#33235a", "bi-magic"),
            ["Science"]    = new("#1f7a74", "#0d3f3b", "bi-rocket-takeoff"),
            ["Technology"] = new("#2f6fb0", "#122f57", "bi-cpu"),
            ["History"]    = new("#a8702a", "#5a3a10", "bi-hourglass-split"),
            ["Self-Help"]  = new("#3f8a4f", "#1a4526", "bi-lightbulb"),
            ["Biography"]  = new("#b0533a", "#5c2415", "bi-person-badge"),
            ["Other"]      = new("#5f6b7a", "#2c333c", "bi-journal-bookmark")
        };

        public static GenreStyle Style(string? genre) =>
            genre != null && Styles.TryGetValue(genre, out var s) ? s : Styles["Other"];

        public static string StylesJson() => JsonSerializer.Serialize(Styles);
    }
}
