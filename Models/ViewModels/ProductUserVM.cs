
//public class ProductUserVM
//{
//    internal int ReviewCount;

//    public int Id { get; set; }
//    public string Name { get; set; }

//    public string ImageUrl { get; set; }

//    public decimal Price { get; set; }
//    public decimal? DiscountedPrice { get; set; }

//    public string CategoryName { get; set; }
//}




using Pandit.Models;

namespace Pandit.Models.ViewModels
{
    public class ProductUserVM
    {
        public int Id { get; set; }

        public string Name { get; set; }
        public string Description { get; set; }

        public string ImageUrl { get; set; }
        public string? ThumbnailUrl { get; set; }

        public decimal Price { get; set; }
        public decimal? DiscountedPrice { get; set; }

        public int StockQuantity { get; set; }

        public bool IsOnSale { get; set; }

        public string CategoryName { get; set; }

        public string Brand { get; set; }
        public List<string> Sizes { get; set; } = new();
        public List<string> Colors { get; set; } = new();

        public List<ProductVariant> Variants { get; set; } = new();

        public List<ProductReviewViewModel> Reviews { get; set; } = new();

    }
}
