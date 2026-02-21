//namespace Pandit.Models.DTOs
//{
//    public class OrderDto
//    {
//        public int Id { get; set; }
//        public string UserId { get; set; }

//        public decimal TotalAmount { get; set; }
//        public string Status { get; set; }

//        public DateTime CreatedAt { get; set; }

//        public List<Pandit.Models.DTOs.OrderItemDto> Items { get; set; }
//    }
//}



namespace Pandit.Models.DTOs
{
    public class OrderDto
    {
        public int Id { get; set; }
        public string UserId { get; set; }

        public decimal TotalAmount { get; set; }
        public string Status { get; set; }

        public DateTime CreatedAt { get; set; }

        public List<OrderItemDto> Items { get; set; }
    }
}
