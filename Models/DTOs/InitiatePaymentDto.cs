
namespace Pandit.Models.DTOs;

public class InitiatePaymentDto
{
    public int OrderId { get; set; }
    public string PaymentMethod { get; set; } // Razorpay, COD
}
