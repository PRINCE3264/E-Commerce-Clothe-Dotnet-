namespace Pandit.Models.DTOs
{


    //public class CartItemDto
    //{
    //    public int Id { get; set; }
    //    public int ProductId { get; set; }
    //    public string ProductName { get; set; }
    //    public string ProductImageUrl { get; set; }
    //    public decimal Price { get; set; }
    //    public int Quantity { get; set; }
    //    public decimal SubTotal { get; set; }
    //}

    public class CartItemDto
    {
        public int Id { get; set; }
        public int ProductId { get; set; }
        public string ProductName { get; set; }
        public string ProductImageUrl { get; set; }
        public decimal Price { get; set; }
        public int Quantity { get; set; }
        public decimal SubTotal { get; set; }
        public string? Color { get; set; }
        public string? Size { get; set; }
    }

}
