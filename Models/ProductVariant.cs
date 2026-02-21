using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Pandit.Models
{
    public class ProductVariant : BaseEntity
    {
        [ForeignKey(nameof(Product))]
        public int ProductId { get; set; }
        public Product? Product { get; set; }

        [Required, MaxLength(50)]
        public string Color { get; set; } = string.Empty; // e.g., "Red", "Blue"

        [Required, MaxLength(50)]
        public string Size { get; set; } = string.Empty; // e.g., "M", "L", "XL"

        public int StockQuantity { get; set; } = 0;

        [Column(TypeName = "decimal(18,2)")]
        public decimal? PriceOverride { get; set; } // If this variant has a different price

        //[MaxLength(300)]
        [Column(TypeName = "nvarchar(max)")]
        public string? ImageUrl { get; set; } // Color-specific image
    }
}
