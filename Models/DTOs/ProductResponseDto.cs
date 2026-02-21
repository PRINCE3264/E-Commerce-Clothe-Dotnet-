using Pandit.Models;
using System.Collections.Generic;

namespace Pandit.Models.DTOs
{
    public class ProductResponseDto
    {
        public int Id { get; set; }

        public string Name { get; set; }
        public string Description { get; set; }

        public decimal Price { get; set; }
        public decimal? DiscountedPrice { get; set; }

        public string Brand { get; set; }
        public int StockQuantity { get; set; }
        public bool IsOnSale { get; set; }
        public bool IsActive { get; set; }

        public string Material { get; set; }

        public List<string> Sizes { get; set; } = new();
        public List<string> Colors { get; set; } = new();
        public string ImageUrl { get; set; }
        public string ThumbnailUrl { get; set; }

        public List<ProductVariantDto> Variants { get; set; } = new();

        public int CategoryId { get; set; }
        public string CategoryName { get; set; }
    }
}
