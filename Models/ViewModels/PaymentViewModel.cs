//namespace Pandit.Models.ViewModels;

//public class PaymentViewModel
//{
//    internal DateTime? UpdatedAt;
//    internal string TransactionId;

//    public int PaymentId { get; set; }
//    public int OrderId { get; set; }
//    public string PaymentMethod { get; set; }
//    public string PaymentStatus { get; set; }
//    public decimal Amount { get; set; }
//    public DateTime CreatedAt { get; set; }
//}




namespace Pandit.Models.ViewModels
{
    public class PaymentViewModel
    {
        public int PaymentId { get; set; }
        public int OrderId { get; set; }
        public string OrderStatus { get; set; } = string.Empty;
        public string PaymentMethod { get; set; } = string.Empty;
        public string PaymentStatus { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public string TransactionId { get; set; } = string.Empty;
        public string? RazorpayOrderId { get; set; }
        public string? RazorpayPaymentId { get; set; }
        public DateTime PaymentDate { get; set; }
        public string Currency { get; set; } = "INR";
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public bool IsActive { get; set; }
    }
}