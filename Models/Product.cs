using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Pandit.Models
{
    public class Product : BaseEntity
    {
        // ================= BASIC INFO =================
        [Required, MaxLength(150)]
        public string Name { get; set; } = string.Empty;

        [MaxLength(2000)]
        public string Description { get; set; } = string.Empty;

        [Required, MaxLength(50)]
        public string SKU { get; set; } = string.Empty;

        // ================= PRICING =================
        [Column(TypeName = "decimal(18,2)")]
        public decimal Price { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal? DiscountedPrice { get; set; }

        // ================= INVENTORY =================
        public int StockQuantity { get; set; } = 0;
        public bool IsOnSale { get; set; } = false;

        // ================= VARIANTS =================
        [MaxLength(200)]
        public string Sizes { get; set; } = "";

        [MaxLength(200)]
        public string Colors { get; set; } = "";

        [MaxLength(100)]
        public string Brand { get; set; } = string.Empty;

        [MaxLength(100)]
        public string Material { get; set; } = string.Empty;

        // ================= MEDIA =================
        public string ImageUrl { get; set; } = string.Empty;

        public string? ThumbnailUrl { get; set; }

        // ================= FLAGS =================
        public string? Slug { get; set; }

        public string? MetaTitle { get; set; }

        public string? MetaDescription { get; set; }

        public bool IsFeatured { get; set; } = false;
        public bool IsNewArrival { get; set; } = false;

        // ================= RELATIONSHIPS =================
        [ForeignKey(nameof(Category))]
        public int CategoryId { get; set; }
        public Category? Category { get; set; }

        public ICollection<ProductReview> Reviews { get; set; } = new List<ProductReview>();
        public ICollection<ProductVariant> Variants { get; set; } = new List<ProductVariant>();
        public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
    }
}
