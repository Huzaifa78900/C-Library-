namespace YourNamespace.Models
{
    public class BookIndexViewModel
    {
        public List<Book> Books { get; set; } = new();

        // Current filters
        public string? Search { get; set; }
        public string? Genre { get; set; }
        public string Sort { get; set; } = "title";

        // Dashboard statistics (calculated from the whole library)
        public int TotalBooks { get; set; }
        public decimal TotalValue { get; set; }
        public double AverageRating { get; set; }
        public string TopGenre { get; set; } = "-";

        public bool HasFilters =>
            !string.IsNullOrWhiteSpace(Search) || !string.IsNullOrWhiteSpace(Genre);
    }
}
