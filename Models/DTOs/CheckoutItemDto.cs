    namespace Pandit.Models.DTOs
    {
        public class CheckoutItemDto
        {
            public int ProductId { get; set; }

            // Product basic info
            public string ProductName { get; set; }
            public string Description { get; set; }

            // Variant info (optional)
           // public string Sizes { get; set; }
            public List<string> Sizes { get; set; }
            // e.g. S, M, L, XL

            public string? Color { get; set; }
            public string? Size { get; set; }

            // Image
            public string ProductImage { get; set; }

            // Pricing
            public decimal Price { get; set; }
            public int Quantity { get; set; }
            public decimal TotalPrice { get; set; }
        }
    }


