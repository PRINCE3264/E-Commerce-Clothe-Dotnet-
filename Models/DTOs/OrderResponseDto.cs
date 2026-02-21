





//    namespace Pandit.Models.DTOs
//    {


//    //public class OrderResponseDto
//    //{
//    //    public int OrderId { get; set; }
//    //    public string? OrderNumber { get; set; }
//    //    public string Status { get; set; }
//    //    public decimal TotalAmount { get; set; }
//    //    public decimal ShippingCharge { get; set; }
//    //    public decimal TaxAmount { get; set; }
//    //    public decimal DiscountAmount { get; set; }
//    //    public DateTime CreatedAt { get; set; }

//    //    public AddressDto ShippingAddress { get; set; }
//    //    public List<OrderItemDto> Items { get; set; }
//    //}



//}

using System;
using System.Collections.Generic;

namespace Pandit.Models.DTOs
{
    public class OrderResponseDto
    {
        public int OrderId { get; set; }
        public string OrderNumber { get; set; }
        public string Status { get; set; }
        public decimal TotalAmount { get; set; }
        public decimal ShippingCharge { get; set; }
        public decimal TaxAmount { get; set; }
        public decimal DiscountAmount { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }

        public AddressDto ShippingAddress { get; set; }
        public List<OrderItemDto> Items { get; set; }
    }
}
