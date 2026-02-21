namespace Pandit.Models.DTOs
{
    public class ProductVariantDto
    {
        public int Id { get; set; }
        public int ProductId { get; set; }
        public string Color { get; set; } = string.Empty;
        public string Size { get; set; } = string.Empty;
        public int StockQuantity { get; set; }
        public decimal? PriceOverride { get; set; }
        public string? ImageUrl { get; set; }
    }
}
