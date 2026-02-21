
//namespace Pandit.Models.DTOs
//{
//    public class OrderItemDto
//    {

//        public int OrderItemId { get; set; }
//        public int ProductId { get; set; }
//        public string ProductName { get; set; } = string.Empty;
//        public int Quantity { get; set; }
//        public decimal Price { get; set; }

//        public decimal Subtotal => Price * Quantity;
//    }
//}

namespace Pandit.Models.DTOs
{
    public class OrderItemDto
    {
        public int OrderItemId { get; set; }
        public int ProductId { get; set; }
        public string ProductName { get; set; }
        public string ProductImage { get; set; }
        public int Quantity { get; set; }
        public decimal Price { get; set; }
        public string? Color { get; set; }
        public string? Size { get; set; }
    }
}

