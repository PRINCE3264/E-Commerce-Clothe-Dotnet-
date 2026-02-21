using System;
using System.Collections.Generic;

namespace Pandit.Models.ViewModels
{
    public class OrderViewVM
    {
        public AddressViewVM? ShippingAddress { get; set; }
        public string? OrderNumber { get; set; }

        public int OrderId { get; set; }
        public string UserEmail { get; set; } = string.Empty;
        public string UserName { get; set; } = string.Empty;
        public decimal TotalAmount { get; set; }
        public string OrderStatus { get; set; } = string.Empty;
        public string PaymentStatus { get; set; } = string.Empty;
        public string PaymentMethod { get; set; } = string.Empty;
        public string FullAddress { get; set; } = string.Empty;
        public string ShippingPhone { get; set; } = string.Empty;
        public decimal ShippingCharge { get; set; }
        public decimal TaxAmount { get; set; }
        public decimal DiscountAmount { get; set; }
        public DateTime CreatedAt { get; set; }

        public List<OrderItemViewVM> Items { get; set; } = new List<OrderItemViewVM>();
    }
}
