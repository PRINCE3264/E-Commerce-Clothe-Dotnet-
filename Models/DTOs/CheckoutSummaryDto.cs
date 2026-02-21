
using Pandit.Models.DTOs;


public class CheckoutSummaryDto
{
    // Product Details
    public List<CheckoutItemDto> Items { get; set; } = new();

    // Amount Calculation
    public decimal SubTotal { get; set; }
    public decimal Tax { get; set; }
    public decimal Discount { get; set; }
    public decimal Shipping { get; set; }
    public decimal Total { get; set; }
}
