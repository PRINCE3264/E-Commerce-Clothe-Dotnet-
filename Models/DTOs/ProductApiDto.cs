
using Microsoft.AspNetCore.Http;
using System.Collections.Generic;

namespace Pandit.Models.DTOs
{
    public class ProductApiDto
    {
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string? SKU { get; set; }

        public decimal Price { get; set; }
        public decimal? DiscountedPrice { get; set; }

        public int StockQuantity { get; set; }
        public string Brand { get; set; } = string.Empty;

        public List<string> Sizes { get; set; } = new List<string>();
        public List<string> Colors { get; set; } = new List<string>();
        public string Material { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public bool IsOnSale { get; set; }

        public int CategoryId { get; set; }

        public IFormFile? Image { get; set; }
        public string ImageUrl { get; set; } = string.Empty;
        public string ThumbnailUrl { get; set; } = string.Empty;

        public List<ProductVariantDto> Variants { get; set; } = new();
    }
}
