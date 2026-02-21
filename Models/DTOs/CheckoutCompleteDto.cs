namespace Pandit.Models.DTOs
{
    public class CheckoutCompleteDto
    {
        public string RazorpayPaymentId { get; set; } = string.Empty;
        public string RazorpayOrderId { get; set; } = string.Empty;
        public string RazorpaySignature { get; set; } = string.Empty;
        public int AddressId { get; set; }
    }
}
