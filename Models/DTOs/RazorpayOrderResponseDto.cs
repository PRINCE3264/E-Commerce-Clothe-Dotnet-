
namespace Pandit.Models.DTOs;

public class RazorpayOrderResponseDto
{
    internal string? Receipt;

    public string RazorpayOrderId { get; set; }
    public decimal Amount { get; set; }
    public string Key { get; set; }
    public string Currency { get; set; } = "INR";
    public int OrderId { get; set; }

    //public string Receipt { get; set; }
   

}

