using System.ComponentModel.DataAnnotations;

namespace YourNamespace.Models
{
    public class Book
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "Please enter the book title.")]
        [StringLength(150)]
        public string Title { get; set; } = string.Empty;

        [Required(ErrorMessage = "Please enter the author's name.")]
        [StringLength(100)]
        public string Author { get; set; } = string.Empty;

        [Required(ErrorMessage = "Please choose a genre.")]
        [StringLength(40)]
        public string Genre { get; set; } = "Fiction";

        [Range(0, 10000, ErrorMessage = "Price must be between 0 and 10,000.")]
        [DataType(DataType.Currency)]
        public decimal Price { get; set; }

        [Display(Name = "Published date")]
        [DataType(DataType.Date)]
        [DisplayFormat(DataFormatString = "{0:yyyy-MM-dd}", ApplyFormatInEditMode = true)]
        public DateTime PublishedDate { get; set; } = DateTime.Today;

        [Range(1, 5, ErrorMessage = "Please give a rating from 1 to 5.")]
        public int Rating { get; set; } = 3;

        [StringLength(500, ErrorMessage = "Keep the description under 500 characters.")]
        public string? Description { get; set; }
    }
}
