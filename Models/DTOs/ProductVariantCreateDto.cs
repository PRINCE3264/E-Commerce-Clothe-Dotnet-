using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace Pandit.Models.DTOs
{
    public class ProductVariantCreateDto
    {
        public int Id { get; set; } // For update

        [Required]
        public int ProductId { get; set; }

        [Required]
        public string Color { get; set; } = string.Empty;

        [Required]
        public string Size { get; set; } = string.Empty;

        public int StockQuantity { get; set; } = 0;

        public decimal? PriceOverride { get; set; }

        public IFormFile? Image { get; set; }
        public string? ImageUrl { get; set; }
    }
}
