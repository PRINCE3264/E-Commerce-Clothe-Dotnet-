
using Pandit.Models;

public class Order : BaseEntity
{
    public string UserId { get; set; }
    public ApplicationUser User { get; set; }

    public decimal TotalAmount { get; set; }
    public string OrderStatus { get; set; } = "Pending";

    public int ShippingAddressId { get; set; }
    public Address ShippingAddress { get; set; }

    public ICollection<OrderItem> OrderItems { get; set; }
        = new List<OrderItem>();

    public int? PaymentId { get; set; }
    public Payment Payment { get; set; }

    // Optional business fields
    public string? OrderNumber { get; set; }
    public decimal ShippingCharge { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal TaxAmount { get; set; }
    public string? Notes { get; set; }

    public int? BillingAddressId { get; set; }
    public Address BillingAddress { get; set; }

    //public static implicit operator Order(Order v)
    //{
    //    throw new NotImplementedException();
    //}
}
